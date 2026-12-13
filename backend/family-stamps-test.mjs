// Run the bundled production handlers against a private workerd D1 binding.
// Historical receipts are inserted before applying the stamp migration.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {build} from 'esbuild';
import {authHash} from '../worker/auth.mjs';
import {collectorEdition,collectorReleaseTables} from '../worker/capsule-rules.mjs';
import frozenDesigns from '../src/collectibles/choice-v4-tables.json' with {type:'json'};

const require=createRequire(import.meta.url),wrangler=createRequire(require.resolve('wrangler'));
const {Miniflare}=await import(pathToFileURL(wrangler.resolve('miniflare')).href);
const root=new URL('../',import.meta.url),origin='https://stamp-test.example';
const compiled=await build({stdin:{resolveDir:root.pathname,contents:`
 import {handleCapsulesRequest} from './worker/capsules.mjs';
 export default {fetch:handleCapsulesRequest};`},bundle:true,format:'esm',platform:'browser',target:'es2022',write:false});
const mf=new Miniflare({modules:true,script:compiled.outputFiles[0].text,d1Databases:{DB:'stamps'},d1Persist:false,compatibilityDate:'2026-05-15',bindings:{CAPSULE_AFTERHOURS_EDITION:'0',CAPSULE_COLLECTOR_EDITION:'1'}});
try{
 const db=await mf.getD1Database('DB');
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const random=()=>crypto.randomUUID(),token=()=>random().replaceAll('-','')+random().replaceAll('-','');
 const clock=Date.now(),accounts=new Map(),familyId='pepe-keycap';
 const family=collectorReleaseTables.find(f=>f.id===familyId);
 const common=family.models[0],last=family.models.at(-1);
 const grant=async(model,index)=>{
  const id=random(),instance=random();
  await q("INSERT INTO collectible_capsules(id,account_id,source,period,edition_id,earned_at) VALUES(?,'alice','weekly',?,?,?)",id,'week'+index,collectorEdition,clock+index).run();
  await q(`INSERT INTO capsule_openings(id,capsule_id,instance_id,family_id,model_id,table_version,snapshot,weight,total_weight,discovery,opened_at)
    VALUES(?,?,?,?,?,?,?,?,10000,'first',?)`,random(),id,instance,familyId,model.id,family.tableVersion,JSON.stringify(model),model.weight,clock+index).run();
  return instance;
 };
 async function seed(){
  for(const name of ['alice','ben']){
   const bearer=token(),csrf=token();
   await q('INSERT INTO live_accounts(id,username,display_name,onboarding_complete,created_at,updated_at) VALUES(?,?,?,1,?,?)',name,name,name,clock,clock).run();
   await q('INSERT INTO auth_sessions(id,account_id,token_hash,csrf_hash,device_name,created_at,last_active_at,reauthenticated_at,expires_at) VALUES(?,?,?,?,?,?,?,?,?)',random(),name,await authHash(bearer),await authHash(csrf),'Stamp verification',clock,clock,clock,clock+3600000).run();
   accounts.set(name,{bearer,csrf});
  }
  await q('INSERT INTO capsule_editions(id,families_json) VALUES(?,?)',collectorEdition,JSON.stringify(collectorReleaseTables)).run();
  const copy=await grant(common,0);
  await q("UPDATE gift_instances SET owner_id='ben' WHERE id=?",copy).run();
  for(let i=1;i<12;i++)await grant(family.models[i%(family.models.length-1)],i);
 }
 const entries=JSON.parse(readFileSync(new URL('../drizzle/meta/_journal.json',import.meta.url))).entries;
 for(const {tag} of entries){
  if(tag==='0016_family_stamps')await seed();
  const sql=readFileSync(new URL('../drizzle/'+tag+'.sql',import.meta.url),'utf8');
  for(const part of sql.split('--> statement-breakpoint').map(s=>s.trim()).filter(Boolean))await db.prepare(part).run();
 }
 async function call(path='/stamps',body,name='alice',headers={}){
  const {bearer,csrf}=accounts.get(name);
  const r=await mf.dispatchFetch(origin+'/api/capsules'+path,{method:body?'POST':'GET',
   headers:{cookie:'__Host-voidline_session='+bearer,origin,'content-type':'application/json','x-voidline-auth':'1','x-voidline-csrf':csrf,...headers},
   ...(body?{body:JSON.stringify({expectedAccountId:name,...body})}:{})});
  const data=await r.json();
  return {status:r.status,...data};
 }
 const progress=data=>{assert.equal(data.status,200,JSON.stringify(data.error));return data.stamps.families.find(f=>f.id===familyId);};
 const initial=await call(),version=initial.stamps.version;
 assert.deepEqual(initial.stamps.historical,[{familyId,count:12}]);
 assert.equal(progress(initial).balance,12);
 assert.equal(progress(await call('/stamps',undefined,'ben')).balance,0);
 assert.equal(initial.history.length,12);
 const prices={Common:2,Uncommon:3,Rare:4,Epic:6,Legendary:8,Mythic:12};
 assert.equal(initial.stamps.families.length,frozenDesigns.length);
 for(const family of frozenDesigns){
  const s=initial.stamps.families.find(f=>f.id===family.id);
  assert.deepEqual(s.completion.modelIds.slice().sort(),family.models.map(m=>m.id).sort());
  for(const m of family.models)assert.equal(s.models.find(row=>row.id===m.id).cost,prices[m.tier]);
 }
 assert.equal((await call('/stamps/ack',{},'alice',{'x-voidline-csrf':''})).status,403);
 assert.deepEqual((await call('/stamps/ack',{})).stamps.historical,[]);
 assert.equal(progress(await call()).balance,12);
 console.log('PASS historical opening receipts credit only the opener, including copies since transferred, with dismissible summary and frozen cost schedule');

 const target={familyId,modelId:last.id};
 assert.equal(progress(await call('/stamps/target',target)).targetId,last.id);
 assert.equal(progress(await call('/stamps/target',{...target,modelId:null})).balance,12);
 assert.equal((await call('/stamps/target',{...target,modelId:'gift-rose'})).status,400);
 const choice={...target,clientId:random(),balance:12,version};
 assert.equal((await call('/stamps/choose',{...choice,balance:13})).error.code,'review_changed');
 assert.equal((await call('/stamps/choose',{...choice,version:'retired'})).error.code,'review_changed');
 assert.equal((await call('/stamps/choose',{...choice,cost:1})).status,400);
 await db.prepare("CREATE TRIGGER fail_choice_copy BEFORE INSERT ON gift_instances WHEN NEW.origin_kind='choice' BEGIN SELECT RAISE(ABORT,'disk_failure'); END;").run();
 assert.equal((await call('/stamps/choose',choice)).status,503);
 assert.equal(progress(await call()).balance,12);
 await db.prepare("DROP TRIGGER fail_choice_copy").run();
 const races=await Promise.all([choice,{...choice,clientId:random()}].map(b=>call('/stamps/choose',b)));
 assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);
 const index=races.findIndex(r=>r.status===200),win=races[index];
 const key=(await q('SELECT client_id FROM family_stamp_choices WHERE id=?',win.choice.id).first()).client_id;
 const again=await call('/stamps/choose',{...choice,clientId:key});
 assert.equal(again.alreadyChosen,true);assert.equal(again.choice.instanceId,win.choice.instanceId);
 assert.equal(progress(again).balance,0);
 assert.equal((await call('/stamps/choose',{...choice,clientId:key,modelId:common.id})).error.code,'idempotency_conflict');
 assert.equal((await q("SELECT count(*) n FROM gift_instances WHERE origin_kind='choice'").first()).n,1);
 assert.equal((await call()).history.filter(r=>r.source==='choice')[0].amount,-12);
 assert.ok(progress(again).completion.earned);
 await q("UPDATE gift_instances SET owner_id='ben' WHERE id=?",win.choice.instanceId).run();
 const former=progress(await call());
 assert.ok(former.completion.earned);
 const design=former.models.find(m=>m.id===last.id);
 assert.ok(design.discovered);assert.equal(design.copies,0);
 assert.equal(progress(await call('/stamps',undefined,'ben')).balance,0);
 console.log('PASS guarded target changes, failed mint rollback, stale review, double-spend race, retry receipt and permanent finish after transfer');

 const welcome=(await call('/reconcile',{})).capsules.find(c=>c.source==='welcome');
 const opening={clientId:random(),familyId};
 const outcomes=await Promise.all([1,2].map(()=>call('/'+welcome.id+'/open',opening)));
 assert.equal(outcomes[0].opening.instanceId,outcomes[1].opening.instanceId);
 assert.equal(progress(await call('/'+welcome.id+'/ack',{})).balance,1);
 assert.equal(progress(await call('/'+welcome.id)).balance,1);
 assert.deepEqual((await call()).stamps.historical,[]);
 await q("INSERT INTO gift_instances(id,owner_id,catalog_id,origin_kind,created_at) VALUES('free','alice','gift-rose','claim',?)",clock).run();
 assert.equal(progress(await call()).balance,1);
 const today=await call('/check-in',{});
 assert.equal(today.progress.checkedInToday,true);assert.equal(today.progress.dates.length,1);
 assert.deepEqual((await call('/check-in',{})).progress.dates,today.progress.dates);
 console.log('PASS concurrent opening, acknowledgement, re-fetch, free claim and weekly check-in preserve one live credit');
}finally{await mf.dispose();}
