import {AuthError} from './auth.mjs';
import {expiryClock} from './capsule-rules.mjs';
import {collectibleFamilies,collectibleModels} from '../src/collectibles/models.mjs';

const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const check=(ok,status,code,message)=>{if(!ok)throw new AuthError(status,code,message);};
const requireFresh=ok=>check(ok,409,'review_changed','The balance or choice catalogue changed. Review the exact gift and remaining balance again.');
const version='choice.1';
const requestUUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export const actorSQL=`EXISTS(SELECT 1 FROM auth_sessions s JOIN live_accounts a ON a.id=s.account_id
 WHERE s.id=? AND a.id=? AND s.revoked_at IS NULL AND s.expires_at>${expiryClock}
 AND a.account_status='active' AND a.onboarding_complete=1)`;
export async function requireActor(db,user) {
  check(await q(db,'SELECT 1 AS ok WHERE '+actorSQL,user.sessionId,user.id).first(),409,'account_changed','Sign in to your completed account again.');
}

export async function earnedFinishes(db,accountId) {
  const rows=await q(db,'SELECT finish_id FROM family_finishes WHERE account_id=? ORDER BY earned_at,finish_id',accountId).all();
  return rows.results.map(r=>r.finish_id);
}

// The membership of a choice set, its costs and completion requirement live
// in the migration. A new draw table never changes these prices or goals.
export async function stampState(db,user,offset=null){
  const id=user.id;
  // Read a consistent snapshot even if another session spends or transfers.
  const statements=[
    q(db,`SELECT c.family_id,c.model_id,c.cost,c.tier,c.finish_id,t.model_id AS target,
         f.finish_id IS NOT NULL AS earned, d.model_id IS NOT NULL AS discovered,
         count(i.id) AS copies,count(i.pending_transfer_id) AS reserved
       FROM family_stamp_catalogue c
       LEFT JOIN family_stamp_targets t ON t.account_id=? AND t.family_id=c.family_id
       LEFT JOIN family_finishes f ON f.account_id=? AND f.finish_id=c.finish_id
       LEFT JOIN collectible_discoveries d ON d.account_id=? AND d.model_id=c.model_id
       LEFT JOIN gift_instances i ON i.owner_id=? AND i.catalog_id=c.model_id
       WHERE c.version=? GROUP BY c.family_id,c.model_id`,id,id,id,id,version),
    q(db,`SELECT family_id,sum(amount) AS balance,count(*) AS entries FROM family_stamp_ledger WHERE account_id=? GROUP BY family_id`,id),
    q(db,'SELECT family_id AS familyId,credits AS count FROM family_stamp_summary WHERE account_id=? ORDER BY family_id',id)
  ];
  if(offset!==null)statements.push(q(db,`SELECT id,instance_id AS instanceId,family_id AS familyId,
      model_id AS modelId,at,amount,source FROM family_stamp_ledger
      WHERE account_id=? ORDER BY at DESC,id DESC LIMIT 50 OFFSET ?`,id,offset));
  const [catalogue,balances,notice,events]=await db.batch(statements);
  await requireActor(db,user);
  const families=new Map();
  for(const row of catalogue.results){
    const familyId=row.family_id,model=collectibleModels[row.model_id];
    if(!families.has(familyId)){
      families.set(familyId,{
        id:familyId,name:collectibleFamilies[familyId]?.name||familyId,
        balance:balances.results.find(b=>b.family_id===familyId)?.balance??0,
        targetId:row.target,models:[],
        completion:{id:row.finish_id,modelIds:[],earned:!!row.earned}
      });
    }
    const family=families.get(familyId);
    family.models.push({id:row.model_id,name:model?.name||row.model_id,tier:row.tier,cost:row.cost,
      copies:row.copies,reserved:row.reserved,discovered:!!row.discovered});
    family.completion.modelIds.push(row.model_id);
  }
  for(const family of families.values())family.models.sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id));
  const stamps={version,families:[...families.values()],historical:notice.results};
  if(!events)return {stamps};
  const total=balances.results.reduce((sum,row)=>sum+row.entries,0);
  return {stamps,history:events.results,page:{offset,limit:50,total,hasMore:offset+50<total}};
}

export async function editStampTarget(db,user,{familyId,modelId}){
  check(typeof familyId==='string'&&Object.hasOwn(collectibleFamilies,familyId),400,'invalid_family','Choose an available family.');
  const actor=[user.sessionId,user.id];
  if(modelId===null){
    await q(db,`DELETE FROM family_stamp_targets WHERE account_id=? AND family_id=? AND ${actorSQL}`,user.id,familyId,...actor).run();
  }else{
    check(typeof modelId==='string'&&collectibleModels[modelId]?.familyId===familyId,400,'invalid_target','Choose an available design from this family.');
    const result=await q(db,`INSERT INTO family_stamp_targets(account_id,family_id,model_id)
      SELECT ?,family_id,model_id FROM family_stamp_catalogue
      WHERE version=? AND family_id=? AND model_id=? AND ${actorSQL}
      ON CONFLICT(account_id,family_id) DO UPDATE SET model_id=excluded.model_id`,user.id,version,familyId,modelId,...actor).run();
    requireFresh(result.meta?.changes===1);
  }
  return stampState(db,user);
}

export async function dismissStampSummary(db,user){
  await q(db,`DELETE FROM family_stamp_summary WHERE account_id=? AND ${actorSQL}`,user.id,user.sessionId,user.id).run();
  return stampState(db,user);
}

export async function chooseWithStamps(db,user,body){
  const {familyId,modelId,clientId,balance}=body;
  check(typeof clientId==='string'&&requestUUID.test(clientId),400,'invalid_request_id','Keep the same request ID until the choice is confirmed.');
  check(typeof familyId==='string'&&typeof modelId==='string'&&typeof body.version==='string'&&Number.isSafeInteger(balance)&&balance>=0,
    400,'invalid_choice','Review an exact model, catalogue and stamp balance.');
  const id=crypto.randomUUID(),instanceId=crypto.randomUUID();
  // The conditional INSERT and trigger that mints the copy form a single
  // statement. A stale balance or replay inserts no row. Look up the key even
  // for retired catalogues so a lost response can still be recovered.
  const [_,receipt]=await db.batch([
    q(db,`INSERT INTO family_stamp_choices(id,account_id,client_id,family_id,model_id,version,cost,reviewed_balance,instance_id,chosen_at)
       SELECT ?,?,?,c.family_id,c.model_id,c.version,c.cost,?,?,${expiryClock}
       FROM family_stamp_catalogue c
       WHERE c.family_id=? AND c.model_id=? AND c.version=? AND c.cost<=? AND ${actorSQL}
       AND NOT EXISTS(SELECT 1 FROM family_stamp_choices WHERE account_id=? AND client_id=?)
       AND ?=(SELECT coalesce(sum(amount),0) FROM family_stamp_ledger WHERE account_id=? AND family_id=?)`,
      id,user.id,clientId,balance,instanceId,familyId,modelId,body.version,balance,user.sessionId,user.id,
      user.id,clientId,balance,user.id,familyId),
    q(db,`SELECT id,family_id AS familyId,model_id AS modelId,instance_id AS instanceId,cost,chosen_at AS at,
       version,reviewed_balance AS balance FROM family_stamp_choices WHERE account_id=? AND client_id=?`,user.id,clientId)
  ]);
  const choice=receipt.results[0];
  requireFresh(choice);
  check(choice.familyId===familyId&&choice.modelId===modelId&&choice.version===body.version&&choice.balance===balance,
    409,'idempotency_conflict','That request already selected a different gift or balance. Review your stamp history.');
  return {...await stampState(db,user),choice,alreadyChosen:choice.id!==id};
}
