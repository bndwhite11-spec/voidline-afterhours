'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM}=require('jsdom');
const source=readFileSync(join(__dirname,'../dist/collector.js'),'utf8');
const families=require('../src/collectibles/choice-v4-tables.json');
const cases=[];
const delay=ms=>new Promise(done=>setTimeout(done,ms));
const held=()=>{let done;const promise=new Promise(resolve=>done=resolve);return {promise,done};};
async function wait(fn){for(let i=0;i<180;i++){if(fn())return;await delay(5);}assert.fail('Timed out waiting for expected UI');}
function fixture({reduced=false,media='fail',opened=false}={}){
 const dom=new JSDOM('<body><main id="home-main"></main><dialog id="home-dialog"></dialog></body>',{runScripts:'outside-only',url:'https://collectible.example/chats',pretendToBeVisual:true});
 const w=dom.window,d=w.document,main=d.querySelector('main'),dialog=d.querySelector('dialog'),requests=[],announcements=[],mediaLoad=held(),resultAccount={id:'a'},uiState={account:resultAccount,dialogGeneration:0},flags={won:opened,owned:true,lost:false,delayed:null,online:true},browserMoves=[];
 w.matchMedia=()=>({matches:reduced,addEventListener(){}});
 Object.defineProperty(w.navigator,'onLine',{get:()=>flags.online,configurable:true});
 w.VoidlineCapsuleStage={create(){const n=d.createElement('div');n.className='capsule-object';return n;}};
 const model={id:'frog-model',type:'gift',name:'Desk Green',familyId:'frog',familyName:'Pepe Keycap',tier:'Common',description:'A molded key',motif:'Key legends',backdrop:{name:'Terminal'}};
 const capsule={id:'capsule-1',name:'Choice Capsule',source:'welcome',earnedAt:2,openedAt:0};
 const byFamily=['plush','frog'].map(key=>({id:key,name:key==='frog'?'Pepe Keycap':'Chudjak Plush',tableVersion:key+'-frozen-1',models:[{id:key==='frog'?model.id:'plush-model',name:key==='frog'?model.name:'Original Chudjak',tier:'Common',weight:9780},{id:key+'-rare',name:'Held catalog variation',tier:'Mythic',weight:220}]}));
 function receipt(){return {id:'opening-1',capsuleId:capsule.id,instanceId:'copy-12345678901234567890',familyId:'frog',tableVersion:'frog-frozen-1',weight:9780,totalWeight:10000,modelId:model.id,model,currentlyOwned:flags.owned,currentlyReserved:false,discovery:'first',acknowledgedAt:0};}
 w.VoidCollectibleArt={prepare:async()=>media==='slow'?await mediaLoad.promise:media==='fail'?{svg:null}:{svg:true},stop(){},preview:async()=>({played:false,reason:'unsupported'})};
 const app={state:uiState,guard(){const id=uiState.account.id;return ()=>id===uiState.account?.id;},announce(text){announcements.push(text);},request:async(path,body)=>{
  requests.push({path,body,account:uiState.account?.id});
  if(path==='/api/capsules')return {capsules:[{...capsule,openedAt:flags.won?3:0}],progress:{required:3,days:flags.checked?2:1,nextWeek:3456,checkInAvailable:true,checkedInToday:!!flags.checked,milestone:{modelId:'gift-copium-cartridge',available:true,earned:false},qualifyingAction:'Record community participation or check in.'},welcomeEligible:true};
  if(path==='/api/capsules/reconcile')return {};
  if(path==='/api/capsules/check-in'){flags.checked=true;return {};}
  if(path.startsWith('/api/cosmetics/instances?'))return {total:1,instances:[{id:'owned-a',catalog_id:model.id,is_new:true}]};
  if(path.endsWith('/open')){if(flags.delayed)await flags.delayed.promise;if(flags.lost==='before'){flags.lost=false;throw Error('lost before commit');}flags.won=true;if(flags.lost){flags.lost=false;throw Error('lost response');}return {opening:receipt()};}
  if(path.endsWith('/ack'))return {opening:{...receipt(),acknowledgedAt:20}};
  if(path==='/api/capsules/'+capsule.id)return {capsule,families:byFamily,opening:flags.won?receipt():null};
  throw Error('Unhandled request '+path);
 }};
 const host={app,esc:v=>String(v??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;'),items:()=>[model],art:()=>'<img alt="" width="64" height="64">',familyName:()=>model.familyName,model:id=>id===model.id?model:null,summary:()=>({totalCopies:212,duplicateCopies:211,newArrivals:1,modelCounts:{[model.id]:212},families:[{familyId:'frog',ownedModels:1,totalModels:6}]}),visibility:()=>'private',activate(){},active:()=>true,page(html){uiState.dialogGeneration++;main.innerHTML=html;dialog.removeAttribute('open');return uiState.dialogGeneration;},dialog(title,copy,html){uiState.dialogGeneration++;dialog.setAttribute('open','');dialog.innerHTML=html;return uiState.dialogGeneration;},refresh:async()=>{},invalidate(){},inspect:(...a)=>browserMoves.push(['inspect',...a]),display:id=>browserMoves.push(['display',id]),gift:id=>browserMoves.push(['gift',id])};
 w.eval(source);const client=w.VoidCollector.create(host);
 const has=s=>d.querySelector(s),click=async(s)=>{await wait(()=>has(s));has(s).click();await delay(0);},text=()=>dialog.textContent;
 const panel=async()=>{await client.open();await click('[data-cl="capsule"]');await wait(()=>has('[data-cl="open"]')||has('[data-cl-state="result"]'));};
 const choose=async()=>{await panel();await click('[data-family="frog"]');};
 const opens=()=>requests.filter(r=>r.path.endsWith('/open'));
 const end=()=>{client.reset();dom.window.close();};
 return {client,main,dialog,uiState,flags,requests,announcements,has,click,text,panel,choose,opens,end,mediaLoad,browserMoves,w,receipt,host};
}
cases.push(['frozen historical contents precede one user-confirmed opening and reduced-motion result',async()=>{
 const f=fixture({reduced:true});try{await f.choose();assert.match(f.text(),/frog-frozen-1/);assert.match(f.text(),/97\.8%/);assert.match(f.text(),/2\.2%/);assert.equal(f.opens().length,0);await f.click('[data-cl="open"]');await wait(()=>f.has('[data-cl-state="result"]'));const o=f.receipt();assert.equal(f.opens().length,1);assert.equal(f.opens()[0].body.familyId,'frog');assert(f.opens()[0].body.clientId);assert.equal(f.has('[data-cl-state="result"]').dataset.instance,o.instanceId);assert.match(f.text(),/New model discovered/);await f.click('[data-cl="view-copy"]');await f.click('[data-cl="display"]');await f.click('[data-cl="gift"]');assert.equal(f.browserMoves[0][2],o.instanceId);assert.equal(f.browserMoves[1][1],o.instanceId);assert.equal(f.browserMoves[2][1],o.instanceId);assert.equal(f.announcements.length,1);await f.click('[data-cl="replay"]');assert.equal(f.opens().length,1);assert.equal(f.announcements.length,1);}finally{f.end();}
}]);
cases.push(['an old receipt retains its original name, odds, revision and archived poster after an art update',async()=>{
 const f=fixture({opened:true});
 try{
  const committed=f.receipt().model,digest='a'.repeat(64);
  committed.artRevision='first-edition';
  committed.originalArt={card:{sha256:digest,url:'/art/v4/frog-model-card.aaaaaaaaaaaa.svg'},detail:{sha256:'b'.repeat(64)}};
  f.host.model=()=>({...committed,name:'Later design',artRevision:'new-edition'});
  f.w.VoidCollectibleArt.items=()=>[{id:committed.id,cardURL:'/art/v4/frog-model-card.cccccccccccc.svg',detailSHA256:'d'.repeat(64)}];
  await f.panel();
  assert.match(f.text(),/Desk Green/);assert.doesNotMatch(f.text(),/Later design/);
  assert.match(f.text(),/first-edition/);assert.match(f.text(),/97\.8%/);
  assert.equal(f.has('.cl-original-poster').getAttribute('src'),committed.originalArt.card.url);
  assert(!f.has('[data-cl="replay"]'));assert(f.has('[data-cl="view-copy"]'));
 }finally{f.end();}
}]);
cases.push(['post-commit response loss recovers by GET; reopening a transferred receipt has no ownership buttons',async()=>{
 const f=fixture();try{f.flags.lost=true;await f.choose();await f.click('[data-cl="open"]');await wait(()=>f.has('[data-cl-state="result"]'));assert.equal(f.opens().length,1);f.flags.owned=false;await f.click('[data-cl="replay"]');await wait(()=>f.text().includes('Historical award'));assert(!f.has('[data-cl="display"]'));assert(!f.has('[data-cl="view-copy"]'));assert(!f.has('[data-cl="gift"]'));assert.equal(f.opens().length,1);}finally{f.end();}
}]);
cases.push(['uncommitted uncertain request can be retried after reload with the original key and family',async()=>{
 const f=fixture({reduced:true});try{f.flags.lost='before';await f.choose();await f.click('[data-cl="open"]');await wait(()=>f.text().includes('Retry same opening'));const old=f.opens()[0].body.clientId;assert(f.has('[data-family="plush"]').disabled);await f.client.open();await f.click('[data-cl="capsule"]');await wait(()=>f.text().includes('Retry same opening'));await f.click('[data-cl="open"]');await wait(()=>f.has('[data-cl-state="result"]'));assert.equal(f.opens()[1].body.clientId,old);assert.equal(f.opens()[1].body.familyId,'frog');}finally{f.end();}
}]);
cases.push(['a different family submitted from another tab is reconciled without sending that family from this review',async()=>{
 const f=fixture();try{
  await f.choose();f.w.localStorage.setItem('voidline.capsule.pending.v1.a.capsule-1',JSON.stringify({familyId:'plush',clientId:'another-tab'}));
  await f.click('[data-cl="open"]');await wait(()=>f.text().includes('Retry same opening'));assert.equal(f.opens().length,0);
  assert.equal(f.has('[data-family="plush"]').getAttribute('aria-pressed'),'true');
 }finally{f.end();}
}]);
// Exercise the actual packaging and verified local detail renderer. Control the
// handoff timer and animation promises independently so Skip can race either.
function revealFixture(family,reduced=false,selected=family.models[0]){
 const f=fixture({reduced}),{w,host}=f;
 const model={...selected,type:'gift',familyName:family.name};
 const request=host.app.request;
 host.app.request=async(path,body)=>{
  const data=await request(path,body);
  if(data.families)data.families=[family];
  if(data.opening)Object.assign(data.opening,{model,modelId:model.id,familyId:family.id,tableVersion:family.tableVersion,weight:model.weight});
  return data;
 };
 const timers=new Map(),tracks=[],loads=[];
 w.setTimeout=(fn,ms)=>{timers.set(fn,ms);return fn;};
 w.clearTimeout=fn=>timers.delete(fn);
 Object.defineProperty(w,'crypto',{value:require('node:crypto').webcrypto});
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;
 w.fetch=async url=>{
  assert.match(url,/^\/art\/v4\/[a-z\d-]+-detail\.[a-f\d]{12}\.svg$/);
  loads.push(url);
  return new Response(readFileSync(join(__dirname,'../dist',url)),{headers:{'content-type':'image/svg+xml'}});
 };
 w.Element.prototype.animate=function(){
  const {promise,done}=held();
  tracks.push({node:this,done});
  return {finished:promise,cancel:done};
 };
 for(const script of ['capsule-stage.js','collectible-art.js'])w.eval(readFileSync(join(__dirname,'../dist',script),'utf8'));
 host.items=()=>[model];
 host.model=id=>id===model.id?model:null;
 host.art=(id,large,label)=>large?w.VoidCollectibleArt.detail(id,label):w.VoidCollectibleArt.render(id,false,label);
 function handoff(){
  const resume=[...timers.keys()].find(fn=>timers.get(fn)===820);
  assert(resume,family.id+' missing timed handoff');
  return resume;
 }
 return {...f,model,tracks,timers,loads,handoff};
}
cases.push(['all capsule families open over the selected gift and play its verified detail once',async()=>{
 const entries=new Set(),tiers=new Set();
 for(const family of families){
  // Exercise the highest untested tier available in each edition table.
  const selected=family.models.findLast(m=>!tiers.has(m.tier));
  const f=revealFixture(family,false,selected);
  try{
   // An old receipt wins over a changed live catalogue entry.
   const savedTier=f.model.tier;
   f.host.model=()=>({...f.model,tier:savedTier==='Rare'?'Common':'Rare'});
   await f.panel();await f.click('[data-cl="open"]');
   await wait(()=>f.has('.cl-reveal[data-cl-state="revealing"]'));
   assert.equal(f.opens()[0].body.familyId,family.id);
   const stage=f.has('.cl-reveal[data-vc-entry]');
   assert(stage,family.id);
   entries.add(stage.dataset.vcEntry);
   assert.equal(stage.dataset.vcFamily,family.id);
   assert.equal(stage.dataset.vcRarity,savedTier.toLowerCase());
   assert.equal(stage.querySelector('[data-cl-status]').textContent,'Opening…');
   assert(!stage.querySelector('.vc-tier-revealed'));
   // The prepared, hidden artwork includes a named fallback for failed assets.
   const visible=stage.cloneNode(true);
   for(const hidden of visible.querySelectorAll('[hidden],[aria-hidden="true"]'))hidden.remove();
   assert(!visible.textContent.includes(f.model.name),family.id);
   const front=stage.querySelector('.vc-case-front-plane[aria-hidden="true"] use');
   const drawing=stage.querySelector('.vc-capsule-stage.is-open svg > g[id]');
   assert.equal(front?.getAttribute('href'),'#'+drawing.id,family.id);
   assert(drawing.matches('.vc-case-shell,.vc-case-insert'),family.id+' projected fasteners must not reappear');
   assert(stage.querySelector('.cl-art[aria-hidden="true"] .va-scene'),family.id);
   assert(stage.querySelector('[data-cl="skip"]'));
   assert.equal(f.announcements.length,0);assert.equal(f.tracks.length,0);
   const resume=f.handoff();
   f.timers.delete(resume);
   const playing=resume();
   await wait(()=>f.tracks.length);
   assert.equal(stage.querySelector('[data-cl-status].vc-tier-revealed')?.textContent,savedTier);
   tiers.add(savedTier);
   for(const track of f.tracks){
    assert.equal(track.node.closest('.va-scene').dataset.artObject,f.model.id);
    track.done();
   }
   await wait(()=>f.has('.cl-result'));
   await playing;
   assert.equal(f.has('.cl-result').dataset.model,f.model.id);
   assert.equal(f.has('.cl-result').dataset.instance,f.receipt().instanceId);
   assert.equal(f.loads.length,1);assert.equal(f.opens().length,1);
   assert.equal(f.announcements.length,1);
  }finally{f.end();}
 }
 assert.deepEqual(entries,new Set(['soft','switch','hinge','weight','sleeve','glass','lift']));
 assert.deepEqual(tiers,new Set(['Common','Uncommon','Rare','Epic','Legendary','Mythic']));
}]);
cases.push(['Skip cancels a prepared entrance and Replay reuses the same copy despite a late handoff',async()=>{
 const f=revealFixture(families.find(a=>a.id==='buffer-cat'));
 try{
  await f.panel();await f.click('[data-cl="open"]');
  await wait(()=>f.has('.cl-reveal[data-cl-state="revealing"]'));
  const stale=f.handoff();
  await f.click('[data-cl="skip"]');
  assert(!f.timers.has(stale));assert(!f.has('.cl-reveal'));
  const instance=f.has('.cl-result').dataset.instance;
  assert.equal(f.w.document.activeElement.dataset.cl,'view-copy');
  await f.click('[data-cl="replay"]');
  await wait(()=>f.has('.cl-reveal[data-cl-state="revealing"]'));
  const obsolete=stale();
  await delay(0);assert.equal(f.tracks.length,0);
  await obsolete;
  const current=f.handoff();
  f.w.document.documentElement.classList.add('vh-reduced-motion');
  f.w.dispatchEvent(new f.w.Event('voidline:theme'));
  assert(!f.timers.has(current));assert.equal(f.has('.cl-result').dataset.instance,instance);
  assert.equal(f.loads.length,1);assert.equal(f.opens().length,1);
  assert.equal(f.announcements.length,1);
 }finally{f.end();}
}]);
cases.push(['reduced motion bypasses the entire capsule entrance and detail download',async()=>{
 const f=revealFixture(families[0],true);
 try{
  await f.panel();await f.click('[data-cl="open"]');
  assert.equal(f.has('.cl-result').dataset.model,f.model.id);
  assert(!f.has('.cl-reveal'));assert.equal(f.loads.length,0);assert.equal(f.tracks.length,0);
 }finally{f.end();}
}]);
cases.push(['skip aborts pending media immediately and a late load never restarts presentation',async()=>{
 const f=fixture({media:'slow'});try{await f.choose();await f.click('[data-cl="open"]');await f.click('[data-cl="skip"]');await wait(()=>f.has('[data-cl-state="result"]'));f.mediaLoad.done({svg:true});await delay(15);assert(f.has('[data-cl-state="result"]'));assert(!f.has('[data-cl="skip"]'));assert.equal(f.opens().length,1);assert.equal(f.announcements.length,1);}finally{f.end();}
}]);
cases.push(['slow artwork exposes the receipt and keeps late presentation deliberate',async()=>{
 const f=fixture({media:'slow'});try{
  await f.choose();await f.click('[data-cl="open"]');await delay(1050);
  assert.match(f.text(),/Animation loading/);assert(f.has('[data-cl="display"]'));assert(!f.has('[data-cl="replay"]'));
  f.mediaLoad.done({svg:true});await wait(()=>f.has('[data-cl="replay"]'));
  assert.equal(f.opens().length,1);assert.equal(f.announcements.length,1);
 }finally{f.end();}
}]);
cases.push(['unavailable detail retains the named collectible, its receipt and actions',async()=>{
 const f=fixture();try{await f.choose();await f.click('[data-cl="open"]');await wait(()=>f.has('[data-cl-state="result"]'));assert.match(f.text(),/motion could not load/);assert.match(f.text(),/Desk Green/);assert(f.has('[data-cl="view-copy"]'));const img=f.has('.cl-result img');img.dispatchEvent(new f.w.Event('error'));assert(!f.has('.cl-result .cl-art-missing').hidden);assert.match(f.has('.cl-result .cl-art-missing').textContent,/Desk Green/);}finally{f.end();}
}]);
cases.push(['an opening interrupted while going offline can be checked in place without sending it again',async()=>{
 const f=fixture({reduced:true});try{
  await f.choose();f.flags.delayed=held();f.flags.lost=true;
  await f.click('[data-cl="open"]');f.flags.online=false;f.flags.delayed.done();
  await wait(()=>f.text().includes('Reconnect'));assert(f.has('[data-cl="recover"]'));
  const sent=f.requests.length;await f.click('[data-cl="recover"]');assert.equal(f.requests.length,sent);
  f.flags.online=true;f.w.dispatchEvent(new f.w.Event('online'));await delay(0);assert.equal(f.requests.length,sent);
  await f.click('[data-cl="recover"]');await wait(()=>f.has('[data-cl-state="result"]'));
  assert.equal(f.opens().length,1);assert.equal(f.has('[data-cl-state="result"]').dataset.instance,f.receipt().instanceId);
 }finally{f.end();}
}]);
cases.push(['switching family offline allows manual opening after reconnect and marking seen explains offline status',async()=>{
 const f=fixture({reduced:true});try{
  await f.panel();f.flags.online=false;await f.click('[data-family="frog"]');assert(f.has('[data-cl="open"]').disabled);
  f.flags.online=true;f.w.dispatchEvent(new f.w.Event('online'));await delay(0);assert.equal(f.opens().length,0);
  assert(!f.has('[data-cl="open"]').disabled);await f.click('[data-cl="open"]');assert.equal(f.opens()[0].body.familyId,'frog');
  f.flags.online=false;await f.click('[data-cl="ack"]');assert.match(f.text(),/Reconnect/);assert(!f.requests.some(r=>r.path.endsWith('/ack')));
  f.flags.online=true;await f.click('[data-cl="ack"]');assert(!f.has('[data-cl="ack"]'));assert.equal(f.opens().length,1);
 }finally{f.end();}
}]);
cases.push(['known-offline submission never enqueues an opening or a surprise reconnect request',async()=>{
 const f=fixture();try{await f.choose();f.flags.online=false;await f.click('[data-cl="open"]');assert.equal(f.opens().length,0);assert.match(f.text(),/Connect before opening/);f.flags.online=true;f.w.dispatchEvent(new f.w.Event('online'));await delay(0);assert.equal(f.opens().length,0);}finally{f.end();}
}]);
cases.push(['a late response after switching account cannot present or acknowledge another person’s copy',async()=>{
 const f=fixture();try{await f.choose();f.flags.delayed=held();await f.click('[data-cl="open"]');f.uiState.account={id:'b'};f.client.reset();f.dialog.innerHTML='<p>Second account</p>';f.flags.delayed.done();await delay(20);assert.equal(f.text(),'Second account');assert(!f.requests.some(r=>r.path.endsWith('/ack')));assert.equal(f.announcements.length,0);}finally{f.end();}
}]);
cases.push(['server-wide family and copy counts precede paginated filtered rows; viewing a tile never acknowledges it',async()=>{
 const f=fixture();try{await f.client.open();assert.match(f.main.textContent,/212 owned copies/);assert.match(f.main.textContent,/1 of 6 models owned/);await f.click('[data-cl="mode"][data-mode="arrivals"]');await wait(()=>f.has('[data-copy="owned-a"]'));assert(f.requests.some(r=>r.path.includes('arrival=1')));assert(f.main.textContent.includes('New arrival'));assert(!f.requests.some(r=>r.path.endsWith('/seen')));await f.click('[data-copy="owned-a"]');assert.equal(f.browserMoves.at(-1)[2],'owned-a');}finally{f.end();}
}]);
cases.push(['My gifts opens exact owned copies independently of the earning service',async()=>{
 const f=fixture();
 try{
  await f.client.open({surface:'copies'});
  assert(f.has('[data-copy="owned-a"]'));
  assert(!f.requests.some(r=>r.path==='/api/capsules'));
  assert(!f.has('[data-cl="mode"][data-mode="models"]'));
  await f.click('[data-copy="owned-a"]');
  assert.equal(f.browserMoves.at(-1)[2],'owned-a');
 }finally{f.end();}
}]);
cases.push(['Earn displays a guaranteed milestone and checks in only after a deliberate click',async()=>{
 const f=fixture();
 try{
  await f.client.open({surface:'earn'});
  assert(!f.requests.some(r=>r.path.startsWith('/api/cosmetics/instances?')));
  assert(!f.has('[data-cl="mode"]'));
  assert.match(f.main.textContent,/Guaranteed reward/);
  assert(!f.requests.some(r=>r.body));
  await f.click('[data-cl="check-in"]');
  await wait(()=>f.main.textContent.includes('Today’s participation is recorded.'));
  assert.equal(f.requests.filter(r=>r.path==='/api/capsules/check-in').length,1);
  assert(!f.has('[data-cl="check-in"]'));
 }finally{f.end();}
}]);
function stampFixture({lost=false,stale=false}={}){
 const f=fixture({reduced:true});
 const family={id:'frog',name:'Pepe Keycap',balance:12,targetId:null,models:[
  {id:'frog-model',name:'Desk Green',cost:2,tier:'Common',discovered:true,copies:3,reserved:1},
  {id:'frog-rare',name:'Black Opal Eclipse',cost:12,tier:'Mythic',discovered:false,copies:0,reserved:0}
 ],completion:{modelIds:['frog-model','frog-rare'],earned:false}};
 const stamps={version:'choice.1',historical:[{familyId:'frog',count:2}],families:[family]};
 const original=f.host.app.request;
 const chosen=[];
 let award;
 f.host.app.request=async(path,body)=>{
  if(!path.startsWith('/api/capsules/stamps')){
   const result=await original(path,body);
   if(path==='/api/capsules')return {...result,stamps};
   return result;
  }
  f.requests.push({path,body});
  if(path.endsWith('/target')){family.targetId=body.modelId;return {stamps};}
  if(path.endsWith('/ack')){stamps.historical=[];return {stamps};}
  if(path.endsWith('/choose')){
   chosen.push(body);
   if(stale){stale=false;family.balance+=1;throw Object.assign(Error('stale'),{code:'review_changed',status:409});}
   if(!award){
    award={familyId:body.familyId,modelId:body.modelId,instanceId:'exact-choice',cost:12};family.balance-=12;
   }
   if(lost){lost=false;throw Error('Response interrupted');}
   return {stamps,choice:award};
  }
  return {stamps,history:[{modelId:'frog-model',familyId:'frog',source:'opening',amount:1,at:1000,instanceId:'copy-abc'}]};
 };
 return {...f,family,chosen};
}
cases.push(['stamp catalogue separates reserved copies, free targets, discovery and historical credit',async()=>{
 const f=stampFixture();try{
  await f.client.open({surface:'earn'});assert.match(f.main.textContent,/Credit for earlier openings/);
  await f.click('[data-cl="credit-ack"]');assert.doesNotMatch(f.main.textContent,/Credit for earlier openings/);
  await f.click('[data-cl="history"]');assert.match(f.text(),/Capsule opened/);
  await f.click('[data-cl="choices"]');assert.match(f.text(),/3 owned copies · 1 reserved/);
  await f.click('[data-cl-new-only]');assert.equal(f.has('[data-cl="target"][data-model="frog-model"]'),null);
  await f.click('[data-cl="target"][data-model="frog-rare"]');
  assert.equal(f.family.targetId,'frog-rare');assert.equal(f.family.balance,12);
  assert.match(f.text(),/12 of 12 stamps/);assert.equal(f.chosen.length,0);
 }finally{f.end();}
}]);
for(const mode of ['lost','stale'])cases.push(['exact stamp choice handles '+mode+' response without substitution',async()=>{
 const f=stampFixture({[mode]:true});try{
  await f.client.open({surface:'earn'});await f.click('[data-cl="choices"]');
  await f.click('[data-cl="review-choice"][data-model="frog-rare"]');
  assert.equal(f.chosen.length,0);assert.match(f.text(),/After choice0 stamps/);
  await f.click('[data-cl="choose"]');
  if(mode==='lost')await f.click('[data-cl="retry-choice"]');
  else {assert.match(f.text(),/confirm again/);assert.match(f.text(),/After choice1 stamp/);await f.click('[data-cl="choose"]');}
  assert.equal(f.chosen.length,2);assert.equal(f.chosen[0].clientId===f.chosen[1].clientId,mode==='lost');
  assert.equal(f.chosen[1].modelId,'frog-rare');assert.equal(f.chosen[1].version,'choice.1');
  assert.equal(f.family.balance,mode==='lost'?0:1);assert.match(f.text(),/Chosen with stamps/);
  await f.click('[data-cl="view-choice"]');assert.equal(f.browserMoves.at(-1)[2],'exact-choice');
 }finally{f.end();}
}]);
cases.push(['aggregate copy cards navigate to paged per-model instances',async()=>{
 const f=fixture();try{
  const original=f.host.summary;f.host.summary=()=>({...original(),arrivalModelIds:['frog-model']});
  await f.client.open({surface:'copies'});assert.equal(f.main.querySelectorAll('[data-cl="copies"]').length,1);
  assert.match(f.main.textContent,/212 owned copies/);await f.click('[data-cl="copies"]');
  assert(f.requests.some(r=>r.path.includes('catalogId=frog-model')));await f.click('[data-cl="copy"]');
  assert.equal(f.browserMoves.at(-1)[2],'owned-a');
 }finally{f.end();}
}]);
(async()=>{let pass=0;for(const [name,test] of cases){try{await test();pass++;console.log('PASS '+name);}catch(e){process.exitCode=1;console.error('FAIL '+name,e);}}console.log(pass+'/'+cases.length+' collector interactions passed in jsdom with controlled HTTP and motion.');})();
