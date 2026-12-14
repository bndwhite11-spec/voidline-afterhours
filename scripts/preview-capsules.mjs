// Generate a standalone file, or use --site to split it for the Worker CSP.
// The gallery contains
// only public artwork, the presentation code, and in-memory playback controls.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const site=process.argv[2]==='--site';
const file=site?fileURLToPath(new URL('../dist/capsules.html',import.meta.url)):resolve(process.argv[2]||'VOIDLINE-Capsules.html');
const samples=JSON.parse(read('art/v4/manifest.json')).items.filter(m=>m.type==='gift');
const series=new Map([
  ['Afterhours Objects','afterhours-objects'],['Internet Relics','internet-relics'],
  ['Afterhours Guild','afterhours-guild'],['Chain Signals','chain-signals'],
  ['Ego Archive','ego-archive'],['Copium Cartridges','classic-cartridges']
]);
const assets={card:{},detail:{}};
const catalog=samples.map(m=>{
  const {id,name,alt,variants,description,backdrop}=m;
  // Free editions can share a display name with a capsule model. Keep their
  // original ID and series independent of capsule odds and collectionFamilyId.
  const standard=!m.familyId,familyId=m.familyId||series.get(m.series);
  const familyName=standard?m.series:m.familyName,tier=m.tier||'Standard';
  assert(familyId&&familyName&&tier,'Missing exhibition metadata for '+id);
  for(const kind of ['detail','card']){
    const {url,sha256}=variants[kind];
    assert.match(url,/^\/art\/v\d+\/[a-z\d.-]+\.svg$/);
    const text=read(url.slice(1));
    assert.equal(createHash('sha256').update(text).digest('hex'),sha256,url);
    assets[kind][url]=text;
  }
  return {id,familyId,familyName,name,alt,tier,standard,description:description||alt,backdrop,card:variants.card.url};
});
const families=new Map();
for(const m of catalog){
  if(!families.has(m.familyId))families.set(m.familyId,[]);
  families.get(m.familyId).push(m);
}
const groups=[...families.values()].sort(([a],[b])=>Number(a.standard)-Number(b.standard));
const total=groups.filter(([m])=>!m.standard).length;

// Take the real collector dialogue's reveal and cancellation functions verbatim.
// No account, award, messaging, or receipt handlers are included in the viewer.
const collector=read('collector.js');
function section(start,end){
  const a=collector.indexOf(start),b=collector.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'Collector changed, check '+start);
  return collector.slice(a,b);
}
const revealCode=[
  section('function stopAnimation()','function close()'),
  section('function archivedPoster(','function formatModel('),
  section('function status(s,message)','function choiceFamily('),
  section('async function reveal(s)','function onVisibility()'),
].join('\n');

function viewer(catalog,assets){
  'use strict';
  const $=id=>document.getElementById(id);
  const el=(name,className,text)=>{
    const node=document.createElement(name);
    if(className)node.className=className;
    if(text)node.textContent=text;
    return node;
  };
  const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  // Bind the renderer to the embedded files. Its size, digest, SVG and motion
  // validation run unchanged. The document policy also blocks remote connections.
  const fetch=async(url,{signal}={})=>{
    if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
    if(!own(assets,url))throw new Error('Missing embedded illustration');
    return new Response(assets[url],{headers:{'Content-Type':'image/svg+xml'}});
  };
  let sound=false;
  // The preview's sound toggle is session-only, even on file: URLs.
  const localStorage={getItem:key=>sound&&key==='voidline.collectible.sound.gallery'?'1':null};
  window.VoidHome={state:{account:{id:'gallery'}}};
  /*APP_CODE*/
  const art=window.VoidCollectibleArt,stage=window.VoidlineCapsuleStage;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>preference.matches;
  const groups=new Map();
  const esc=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  for(const m of catalog){
    m.url=URL.createObjectURL(new Blob([assets[m.card]],{type:'image/svg+xml'}));
    if(!groups.has(m.familyId))groups.set(m.familyId,[]);
    groups.get(m.familyId).push(m);
  }
  const model=id=>catalog.find(m=>m.id===id);
  const host={art(id,large,label){
    const m=model(id);
    return art.detail(id,label).replace(m.card,m.url);
  }};
  const stageArt=()=>art,resultModel=o=>o.model;
  const button=()=>''; // The persistent play control also handles Skip.
  let timer=null,playback=null,screen=null,selected,advance;
  const visible=s=>screen===s&&s.node.isConnected;
  /*REVEAL_CODE*/
  const frame=$('frame'),play=$('play'),soundButton=$('sound');
  const library=$('library'),panel=$('panel'),rail=$('families'),query=$('search');
  const compact=matchMedia('(max-width:1050px), (max-height:520px)');
  const remember=new Map();
  let filter='all',view='sealed';
  const plate=m=>{
    const wrap=el('span','plate');
    if(m.backdrop)wrap.style.background='radial-gradient(circle at 45% 36%, '+m.backdrop.center+', '+m.backdrop.edge+')';
    const img=new Image();img.alt='';img.src=m.url;img.draggable=false;img.decoding='async';
    wrap.append(img);
    return wrap;
  };
  function control(label,glyph){
    play.innerHTML=icon(glyph)+'<span>'+label+'</span>';
    play.setAttribute('aria-label',label);
    play.disabled=reduced()&&view!=='sealed';
    for(const id of ['sealed','gift'])$(id).setAttribute('aria-pressed',id===view);
    frame.dataset.view=view;
  }
  function cancel(){
    clearTimeout(advance);screen=null;stopAnimation();stage.stop();
    frame.removeAttribute('aria-busy');
  }
  function setView(next){
    cancel();view=next;
    $('note').textContent=reduced()?'Reduced motion is on. You can still switch between cases and gifts.':'';
    if(view==='sealed'){
      const box=el('div','case-preview');
      box.setAttribute('role','img');
      box.setAttribute('aria-label',selected.familyName+' sealed case');
      frame.replaceChildren(box);
      let drawn=false;
      if(!reduced()){
        try{drawn=window.VoidCapsule3D?.still?.(box,selected.familyId,selected.id);}
        catch{/* Static SVGs also work without WebGL. */}
      }
      if(!drawn)box.replaceChildren(stage.create(document,selected.familyId));
      control(reduced()?'Show gift':'Open case',reduced()?'still':'box');
    }else{
      frame.innerHTML=artStage(selected,true);
      control(reduced()?'Reduced motion':'Replay opening',reduced()?'still':'replay');
    }
  }
  function finish(s,reason=''){
    if(!visible(s))return;
    setView('gift');
    if(reason&&!reduced()){
      $('note').textContent='Playback stopped. Select Replay opening to try again.';
    }else if(!reason&&$('auto').checked&&!document.hidden&&!reduced()){
      advance=setTimeout(()=>step(1,true),1050);
    }
  }
  function start(){
    if(document.hidden||reduced())return setView('gift');
    cancel();view='playing';
    if(sound)stage.prime();
    frame.setAttribute('aria-busy','true');
    control('Skip','skip');
    $('note').textContent='';
    const s=screen={node:frame,opening:{familyId:selected.familyId,modelId:selected.id,model:selected}};
    reveal(s).catch(()=>finish(s,'unavailable'));
  }
  function step(dir,auto=false){
    const m=catalog[(catalog.indexOf(selected)+dir+catalog.length)%catalog.length];
    select(m,auto||view!=='sealed',auto?'replace':'push');
  }
  function closeLibrary(){if(library.open)library.close();}
  function select(m,animate=false,route='push'){
    closeLibrary();cancel();
    if(route&&location.hash!=='#'+m.id){
      try{history[route+'State'](null,'','#'+m.id);}catch{/* Local document with opaque origin. */}
    }
    const changed=selected?.familyId!==m.familyId;
    selected=m;
    remember.set(m.familyId,m);
    if(changed){
      $('family').textContent=m.familyName;
      $('collection').textContent=m.standard?'Standard series':'Capsule family';
      $('variantLabel').textContent=m.standard?'Gifts in this series':'Choose a variant';
      const variants=groups.get(m.familyId);
      $('total').textContent=String(variants.length);
      $('variants').replaceChildren();
      for(const v of variants){
        const choice=el('button','variant');
        choice.title=v.name+' · '+v.tier;
        choice.setAttribute('aria-label','Open '+choice.title);
        choice.dataset.model=v.id;
        const info=el('span','variant-info');
        info.append(el('span','variant-name',v.name),el('span','variant-tier',v.tier));
        choice.append(plate(v),info);
        choice.onclick=()=>select(v,true);
        $('variants').append(choice);
      }
    }
    highlight();
    for(const v of $('variants').children){
      v.setAttribute('aria-pressed',v.dataset.model===m.id);
      if(v.dataset.model===m.id)showIn($('variants'),v);
    }
    $('model').textContent=m.name;
    $('tier').textContent=m.tier;
    $('tier').dataset.tier=m.tier;
    $('description').textContent=m.description;
    $('counter').textContent=String(catalog.indexOf(m)+1).padStart(2,'0')+' / '+catalog.length;
    document.title=m.name+' · VOIDLINE gift gallery';
    const bounds=frame.getBoundingClientRect();
    if(route&&(bounds.top<0||bounds.bottom>innerHeight))frame.scrollIntoView({block:'center'});
    if(animate&&!document.hidden)start();else setView('sealed');
  }
  function showIn(container,node){
    if(!container.clientHeight)return;
    const low=node.offsetTop,high=low+node.offsetHeight;
    if(low<container.scrollTop||high>container.scrollTop+container.clientHeight){
      container.scrollTop=low-(container.clientHeight-node.offsetHeight)/2;
    }
  }
  function highlight(){
    if(!selected)return;
    for(const b of rail.querySelectorAll('button')){
      const current=b.dataset.model?b.dataset.model===selected.id:b.dataset.family===selected.familyId;
      b.setAttribute('aria-pressed',current);
      if(current&&!rail.contains(document.activeElement))showIn(rail,b);
    }
  }
  function normalize(text){
    return text.normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }
  function shelf(){
    const terms=normalize(query.value).split(' ').filter(Boolean);
    const fragment=document.createDocumentFragment();
    let hits=0;
    for(const standard of [false,true]){
      if(filter!=='all'&&standard!==(filter==='standard'))continue;
      const grid=el('div',terms.length?'matches':'case-grid');
      let count=0;
      for(const [id,variants] of groups){
        if(variants[0].standard!==standard)continue;
        const matches=terms.length?variants.filter(m=>{
          const text=normalize([m.familyName,m.name,m.tier].join(' '));
          return terms.every(word=>text.includes(word));
        }):[variants[0]];
        for(const m of matches){
          const b=el('button',terms.length?'match':'family');
          b.dataset.family=id;
          if(terms.length){
            b.dataset.model=m.id;
            const info=el('span','variant-info');
            info.append(el('span','variant-name',m.name),el('span','variant-tier',m.familyName+' · '+m.tier));
            b.append(plate(m),info);
            b.onclick=()=>select(m);
          }else{
            const illustration=el('span','case-mini');
            illustration.append(stage.create(document,id));
            b.append(illustration,el('span','family-name',m.familyName),el('span','count',String(variants.length)));
            b.setAttribute('aria-label',m.familyName+' · '+variants.length+' gifts');
            b.onclick=()=>select(remember.get(id)||m);
          }
          grid.append(b);count++;
        }
      }
      if(!count)continue;
      const heading=el('h2','',standard?'Standard series':'Capsule families');
      heading.append(el('small','',String(count)));
      fragment.append(heading,grid);hits+=count;
    }
    rail.replaceChildren(fragment);
    rail.scrollTop=0;
    $('empty').hidden=!!hits;
    $('searchStatus').textContent=hits+(terms.length?' matching gifts':' cases');
    highlight();
  }
  function filterBy(value){
    filter=value;
    for(const b of $('filters').children)b.setAttribute('aria-pressed',b.dataset.scope===filter);
    shelf();
  }
  function movePanel(){
    closeLibrary();
    (compact.matches?library:$('dock')).append(panel);
    highlight();
  }
  function openLibrary(){
    if(compact.matches&&!library.open){
      if(screen||advance)setView('gift');
      library.showModal();highlight();
    }
    query.focus();
  }
  function fromHash(){
    const m=model(location.hash.slice(1))||model('gift-buffer-cat-midnight-velvet')||catalog[0];
    select(m,false,null);
  }
  query.oninput=shelf;
  $('clear').onclick=()=>{query.value='';filterBy('all');query.focus();};
  $('browse').onclick=openLibrary;
  $('close').onclick=closeLibrary;
  for(const b of $('filters').children)b.onclick=()=>filterBy(b.dataset.scope);
  compact.addEventListener?.('change',movePanel);
  $('prev').onclick=()=>step(-1);
  $('next').onclick=()=>step(1);
  $('sealed').onclick=()=>setView('sealed');
  $('gift').onclick=()=>setView('gift');
  play.onclick=()=>screen?setView('gift'):start();
  soundButton.onclick=()=>{
    sound=!sound;
    soundButton.setAttribute('aria-pressed',sound);
    soundButton.title=sound?'Mute gift sounds':'Enable gift sounds';
    soundButton.innerHTML=icon(sound?'sound':'mute')+'<span>Sound '+(sound?'on':'off')+'</span>';
    if(!sound)stage.mute();else if(screen)start();
  };
  $('auto').onchange=()=>{
    if(!$('auto').checked)clearTimeout(advance);
    else if(!screen)start();
  };
  function motion(){
    $('auto').checked=false;
    $('auto').disabled=soundButton.disabled=reduced();
    if(selected)setView('gift');
  }
  preference.addEventListener?.('change',motion);
  function pause(){if(screen)setView('gift');else clearTimeout(advance);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',pause);
  window.addEventListener('hashchange',fromHash);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='/'&&e.target!==query){e.preventDefault();openLibrary();return;}
    if(e.target.matches('input')){
      if(e.target===query&&e.key==='Enter')rail.querySelector('button')?.click();
      return;
    }
    const grid=e.target.closest('.case-grid,.matches,#variants');
    if(grid&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      const buttons=[...grid.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
      const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const to={ArrowUp:i-cols,ArrowDown:i+cols,ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1};
      e.preventDefault();
      buttons[Math.min(buttons.length-1,Math.max(0,to[e.key]))]?.focus();
      return;
    }
    if(library.open)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
    if(e.key==='Escape'&&screen)setView('gift');
  });
  motion();movePanel();shelf();fromHash();
}

const content=viewer.toString()
  .replace('/*APP_CODE*/',()=>read('collectible-art.js')+'\n;'+read('capsule-stage.js'))
  .replace('/*REVEAL_CODE*/',()=>revealCode).replace(/[ \t]+$/gm,'');
const exactCSS=['art-motion.css','collector.css','capsule-stage.css'].map(read).join('\n');
const style=`
:root {
  font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;
  color:#f2f5f4;background:#101214;color-scheme:dark;
  --lime:#cef88c;--dim:#a3abb0;--rule:#2b3034;--surface:#1c2023;--base:#15181a;
  --bar:72px;--pad:clamp(18px,2.15vw,44px);
}
*{box-sizing:border-box}
[hidden]{display:none!important}
.sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;white-space:nowrap}
body,h1,h2,h3,p{margin:0}
button,input{font:inherit;color:inherit;min-width:0}
button{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:transparent;border:none;cursor:pointer;padding:0;font-weight:580}
button[disabled]{opacity:.56;cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
button>svg,.lookup svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round;flex:none}
.mast{display:flex;align-items:center;gap:20px;padding:0 var(--pad);height:var(--bar);border-bottom:1px solid var(--rule);background:var(--base)}
.wordmark{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:820;letter-spacing:.14em}
.wordmark svg{width:32px;fill:var(--lime)}
.title{padding:2px 20px;border-left:1px solid #373b3e;font-size:15px;color:#bdc4c8}
#sound,#browse,#close{font-size:14px;min-height:42px;border:1px solid #383d40;border-radius:24px;padding:8px 15px}
#sound{margin-left:auto}
#sound[aria-pressed=true]{color:var(--lime)}
#browse,#close{display:none}
main{display:grid;grid-template-columns:clamp(302px,26vw,445px) minmax(0,1fr);min-height:calc(100dvh - var(--bar))}
#dock{background:var(--base);border-right:1px solid var(--rule)}
#panel{height:calc(100vh - var(--bar));height:calc(100dvh - var(--bar));position:sticky;top:0;display:flex;flex-direction:column;padding:20px 0 0;gap:15px;min-width:0}
#panel>:is(.panel-head,.lookup,#filters,#empty){margin-inline:20px;flex:none}
.panel-head,#meta,.variant-heading,.theater-head{display:flex;align-items:center;gap:10px}
.panel-head h1{font-size:21px;line-height:1.3;letter-spacing:-.04em}
.panel-head>span,.variant-heading>span,.count{color:var(--dim);font-size:12px;font-weight:500}
.panel-head>span{font-size:13px}
.lookup{display:flex;align-items:center;background:#101315;border-radius:12px;padding:0 12px;color:var(--dim);border:1px solid #31373b}
.lookup svg{width:17px}
.lookup input{background:none;border:0;padding:5px 9px;outline:none;width:100%;font-size:14px;color:#f0f5fa;min-height:44px}
.lookup:focus-within{border-color:var(--lime)}
.lookup kbd{border:1px solid #343c41;border-radius:5px;text-align:center;padding:2px 5px;font-size:12px}
.segments{display:flex;background:#101315;border-radius:13px;padding:3px;gap:3px;border:1px solid var(--rule)}
.segments button{border-radius:10px;color:#aab2b7;flex:auto;font-size:13px;font-weight:600;padding:5px 8px;min-height:33px}
.segments button[aria-pressed=true]{background:#303537;color:#f4f7f7;box-shadow:0 1px 4px #0003}
#families,#variants{position:relative;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#434849 transparent}
#families{padding:4px 16px 23px;min-height:0;overscroll-behavior:contain}
#families h2,.variant-heading,#collection{font-size:11.5px;font-weight:720;letter-spacing:.095em;text-transform:uppercase;color:var(--dim)}
#families h2{display:flex;align-items:center;justify-content:space-between;margin:1px 4px 11px}
#families h2:not(:first-child){padding-top:24px}
#families h2 small{font-size:12px;font-variant-numeric:tabular-nums;letter-spacing:normal}
.case-grid,.matches,#variants{display:grid;gap:9px;grid-template-columns:repeat(2,minmax(0,1fr))}
.matches{grid-template-columns:minmax(0,1fr)}
.family,.match,.variant{position:relative;border-radius:14px;border:1px solid #2b3034;background:var(--surface);min-width:0;text-align:left;line-height:1.25}
.family{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:4px 8px 7px;justify-content:start}
.case-mini{width:100%;display:grid;place-items:center;aspect-ratio:1.4;overflow:hidden;pointer-events:none}
.case-mini .vc-capsule-stage{width:100%;max-width:150px;aspect-ratio:208/166}
.family-name{font-size:13px;display:block;line-height:1.28;margin:auto;text-align:center;min-height:2.56em;text-wrap:balance;align-content:center}
.count{position:absolute;top:7px;right:9px;font-size:11px;color:#aeb7bc}
#panel button[aria-pressed=true]:not(#filters button),.variant[aria-pressed=true]{
  border-color:#addb79;background:linear-gradient(125deg,#2c372b,#212924);color:var(--lime)
}
#empty{font-size:14px;line-height:1.6;color:var(--dim);padding:10px 5px}
#clear{display:block;color:var(--lime);min-height:44px}
#exhibit{min-width:0;display:grid;place-items:center;padding:24px var(--pad);background:radial-gradient(ellipse at 38% 48%,#232a2a54,transparent 63%)}
#show{width:100%;max-width:1290px;display:grid;grid-template-columns:minmax(0,1.24fr) minmax(318px,1fr);align-items:center;gap:clamp(18px,3vw,62px)}
#theater{width:100%;max-width:max(310px,calc(100dvh - 296px));min-width:0;justify-self:center}
.theater-head{justify-content:space-between;margin-bottom:12px}
.theater-head .segments button{padding-inline:16px}
#counter{font-size:13px;letter-spacing:.05em;color:var(--dim);font-variant-numeric:tabular-nums}
#frame{position:relative;isolation:isolate;aspect-ratio:1;width:100%;overflow:hidden;border-radius:clamp(20px,2.15vw,32px);background:var(--surface);box-shadow:0 24px 45px -22px #000c}
#frame:after{position:absolute;content:"";inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px #fff2;border-radius:inherit;z-index:9}
#frame .cl-reveal,#frame .cl-art.cl-art-lg{width:100%;height:100%;max-width:none;border-radius:inherit;margin:0}
#frame .cl-reveal{display:block}
#frame [data-cl-status]{display:none}
.case-preview{position:absolute;inset:0;isolation:isolate;display:grid;place-items:center;background:radial-gradient(ellipse at 48% 36%,#424c54 0%,#303a40 34%,#1d232a 72%,#191c22 100%)}
.case-preview:before{content:"";position:absolute;z-index:-1;inset:9%;border:1px solid #fff1;border-radius:50%;box-shadow:0 0 0 3.1vw #161a2112,0 0 80px #e7ffe50a inset}
.case-preview>.vc-capsule-stage{width:96%;max-width:100%}
.case-preview canvas{display:block;width:100%;height:100%}
#controls{display:grid;align-items:center;grid-template-columns:50px minmax(0,1fr) 50px;gap:10px;margin-top:18px}
#controls button{min-height:50px;border-radius:15px;font-size:15px;font-weight:680;line-height:1.25;background:#252a2d;padding:6px}
#controls #play{background:var(--lime);color:#152008}
#controls #play:enabled:hover{background:#e0ffb6}
.toggle{display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;min-height:43px;color:#bac1c4;font-size:13px;margin-top:5px}
.toggle input{accent-color:var(--lime);width:17px;height:17px;margin:0;cursor:pointer}
#note{color:#f3c982;font-size:14px;line-height:1.4}
#details{min-width:0;width:100%;justify-self:center}
#collection{color:var(--lime)}
#tier{font-size:12px;font-weight:620;color:#dbe2e5;border-radius:24px;padding:4px 10px;background:#ffffff0b;border:1px solid #ffffff15}
#tier[data-tier=Uncommon]{color:#91f3b2}
#tier[data-tier=Rare]{color:#72d6ff}
#tier[data-tier=Epic]{color:#d2a0ff}
#tier[data-tier=Legendary]{color:#ffd16b}
#tier[data-tier=Mythic]{color:#ffaadf}
#family{font-size:clamp(34px,3.2vw,58px);line-height:1.05;letter-spacing:-.046em;overflow-wrap:anywhere;margin:13px 0 9px;font-weight:700;text-wrap:balance}
#model{font-size:clamp(17px,1.45vw,24px);font-weight:580;letter-spacing:-.015em;color:#d6dce1}
#description{font-size:clamp(14px,1.12vw,17px);line-height:1.5;color:#abb3b9;margin:10px 0 0;max-width:43ch}
.variant-heading{margin:clamp(20px,2.15vw,38px) 0 10px}
.variant-heading h3{font:inherit}
.variant-heading>span{margin-left:auto}
#variants{max-height:clamp(230px,41dvh,376px);padding:4px 4px 5px;margin-inline:-4px;grid-template-columns:repeat(auto-fit,minmax(min(100%,149px),1fr));grid-auto-rows:minmax(70px,auto)}
.match,.variant{justify-content:flex-start;gap:9px;padding:7px}
.plate{display:block;width:clamp(42px,3.7vw,62px);aspect-ratio:1;flex:none;border-radius:9px;background:radial-gradient(ellipse at 48% 34%,#545a5c,#292d35);overflow:hidden}
.plate img{display:block;width:100%;height:100%}
.variant-info{display:flex;flex-direction:column;gap:4px;min-width:0;overflow-wrap:anywhere}
.variant-name{font-size:13px;line-height:1.22;font-weight:580;text-wrap:balance}
.variant-tier{font-size:12px;color:var(--dim);font-weight:400}
.fine{font-size:13px;line-height:1.4;color:#969ea4;margin-top:19px}
#library{background:var(--base);color:inherit;padding:0;border:1px solid #373f42;width:min(94vw,590px);border-radius:20px;max-height:94dvh}
#library::backdrop{background:#06080bd4}
@media(hover:hover){
  #controls button:hover,#sound:hover,#browse:hover,.family:hover,.variant:hover,.match:hover,.segments button:hover{background-color:#303739}
}
@media(min-width:1490px){.case-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:1050px),(max-height:520px){
  :root{--bar:62px}
  .mast{gap:12px}
  .mast .title{display:none}
  #sound{margin-left:0}
  #browse{display:inline-flex;margin-left:auto}
  #close{display:inline-flex;width:42px;padding:0;margin-left:auto}
  main{display:block}
  #library #panel{height:min(90dvh,780px);padding-top:12px;gap:12px}
  .case-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,118px),1fr))}
  .lookup input{font-size:16px}
  .lookup kbd{display:none}
  #exhibit{min-height:calc(100dvh - var(--bar))}
  #theater{max-width:max(280px,calc(100dvh - 264px))}
}
@media(max-width:730px) and (orientation:portrait),(max-width:549px){
  .title{display:none}
  .wordmark{font-size:13px;gap:6px}
  .wordmark svg{width:25px}
  .mast{gap:8px}
  #browse{padding:8px 12px}
  #sound{padding:9px;width:42px}
  #sound span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  #show{display:flex;flex-direction:column;align-items:stretch;max-width:440px;gap:14px}
  #exhibit{padding:12px 16px 28px}
  #theater{max-width:none}
  #frame{max-width:min(100%,45dvh);margin:auto}
  #controls{margin-top:12px;grid-template-columns:44px minmax(0,1fr) 44px}
  #controls button{min-height:44px}
  #family{font-size:31px;margin:10px 0 7px}
  .theater-head .segments button{padding-inline:12px}
  #variants{grid-template-columns:repeat(2,minmax(0,1fr));max-height:none}
  .variant{gap:6px;padding:6px}
  .variant-name{font-size:12.5px}
  .plate{width:38px}
  #description{font-size:15px}
  .fine{margin-top:14px}
}
@media(max-height:520px) and (min-width:550px){
  :root{--bar:52px}
  #exhibit{padding:10px 18px}
  #show{align-items:start;grid-template-columns:minmax(0,1fr) minmax(255px,1fr);gap:16px}
  #theater{position:sticky;top:6px}
  #frame{max-width:max(135px,calc(100dvh - 220px));margin:auto}
  #controls{margin-top:8px}
  #controls button{min-height:42px}
  #controls #play{font-size:13px}
  .theater-head{margin-bottom:8px}
  .theater-head .segments button{padding-inline:7px}
  #family{font-size:27px}
  #variants{max-height:none}
  .variant{min-height:52px}
  .toggle{min-height:30px}
}
@media(prefers-reduced-motion:no-preference){button{transition:background-color .13s,border-color .13s,color .13s}}
`;
const css=exactCSS+'\n'+style;
let policy='',styles,scripts;
if(site){
  // Keep each Worker asset under 2 MB. SVG responses are entirely local
  // to the viewer after these two plain scripts have been loaded.
  function emit(name,body){
    assert(Buffer.byteLength(body)<2000000,name+' exceeds the per-file limit');
    writeFileSync(resolve(dirname(file),name),body);
  }
  emit('capsules.css',css);
  emit('capsules-cards.js',`window.VoidCapsuleCards=${JSON.stringify(assets.card)};`);
  emit('capsules-details.js',`window.VoidCapsuleDetails=${JSON.stringify(assets.detail)};`);
  emit('capsules.js',`(${content})(${JSON.stringify(groups.flat())},Object.assign(window.VoidCapsuleCards,window.VoidCapsuleDetails));
delete window.VoidCapsuleCards;delete window.VoidCapsuleDetails;`);
  styles='<link rel="stylesheet" href="/capsules.css">';
  scripts=['capsule-3d','capsules-cards','capsules-details','capsules'].map(name=>`<script defer src="/${name}.js"></script>`).join('\n');
}else{
  const js=`${read('capsule-3d.js')}\n;(${content})(${JSON.stringify(groups.flat())},${JSON.stringify({...assets.card,...assets.detail})});`
    .replaceAll(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
  const hash=createHash('sha256').update(js).digest('base64');
  policy=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data:; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`;
  styles=`<style>${css}</style>`;
  scripts=`<script>${js}</script>`;
}
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${policy}
<title>VOIDLINE · Gift gallery</title>
${styles}
</head>
<body>
<svg width="0" height="0" class="sr" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol viewBox="0 0 24 24" id="i-mute"><path d="M11 5 6 9H3v6h3l5 4ZM16 10l5 5M16 15l5-5"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-sound"><path d="M11 5 6 9H3v6h3l5 4ZM15 8q4 4 0 8m3-11q7 7 0 14"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-replay"><path d="M4 4v6h6M4 10a8.25 8.25 0 1 1 2 8"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-play"><path d="M7 4 20 12 7 20Z" fill="currentColor"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-skip"><path d="M6 5 16 12 6 19Z" fill="currentColor"/><path d="M19 5V19"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-still"><path d="M4 4h16v16H4ZM4 16l5-5 4 4 2-2 5 5"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-prev"><path d="m15 5-7 7 7 7"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-next"><path d="m9 5 7 7-7 7"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-grid"><rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-close"><path d="M6 6l12 12M18 6 6 18"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-search"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-box"><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10L3 7m9 5 9-5m-9 5v10M7.5 4.5l9 5"/></symbol>
</svg>
<header class="mast">
  <div class="wordmark"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M0 2h10l11 20H11zm17 0h10l11 20H28z"/></svg>VOIDLINE</div>
  <span class="title">Gift gallery</span>
  <button id="browse" aria-haspopup="dialog"><svg aria-hidden="true"><use href="#i-grid"/></svg>Cases</button>
  <button id="sound" aria-pressed="false" title="Enable gift sounds"><svg aria-hidden="true"><use href="#i-mute"/></svg><span>Sound off</span></button>
</header>
<main>
  <div id="dock">
    <aside id="panel" aria-label="All cases">
      <div class="panel-head"><h1>All cases</h1><span>${catalog.length} gifts</span>
        <button id="close" aria-label="Close cases"><svg aria-hidden="true"><use href="#i-close"/></svg></button>
      </div>
      <label class="lookup">
        <svg aria-hidden="true"><use href="#i-search"/></svg>
        <input id="search" type="search" autocomplete="off" aria-label="Search gifts, families and rarities" placeholder="Search gifts or rarities">
        <kbd>/</kbd>
      </label>
      <div id="filters" class="segments" role="group" aria-label="Case filters">
        <button data-scope="all" aria-pressed="true">All</button>
        <button data-scope="capsule" aria-pressed="false">Capsules</button>
        <button data-scope="standard" aria-pressed="false">Standard</button>
      </div>
      <nav id="families" aria-label="Choose a case"></nav>
      <p class="sr" id="searchStatus" role="status"></p>
      <div id="empty" hidden>No matching gifts. Try another name or rarity.<button id="clear">Clear filters</button></div>
    </aside>
  </div>
  <section id="exhibit" aria-label="Opening preview">
    <div id="show">
      <div id="theater">
        <div class="theater-head">
          <div class="segments" role="group" aria-label="Artwork view"><button id="sealed">Sealed case</button><button id="gift">Gift</button></div>
          <span id="counter"></span>
        </div>
        <div id="frame"></div>
        <div id="controls">
          <button id="prev" title="Previous gift (Left arrow)" aria-label="Previous gift"><svg aria-hidden="true"><use href="#i-prev"/></svg></button>
          <button id="play">Open case</button>
          <button id="next" title="Next gift (Right arrow)" aria-label="Next gift"><svg aria-hidden="true"><use href="#i-next"/></svg></button>
        </div>
        <label class="toggle"><input id="auto" type="checkbox">Play next automatically</label>
        <div role="status" id="note"></div>
      </div>
      <div id="details">
        <div aria-live="polite" aria-atomic="true">
          <div id="meta"><span id="collection"></span><span id="tier"></span></div>
          <h2 id="family"></h2>
          <h3 id="model"></h3>
        </div>
        <p id="description"></p>
        <div class="variant-heading"><h3 id="variantLabel">Choose a variant</h3><span id="total"></span></div>
        <div id="variants" role="group" aria-label="Available gifts"></div>
        <p class="fine">Preview only · No capsules spent or gifts awarded.</p>
      </div>
    </div>
  </section>
</main>
<dialog id="library" aria-label="Browse cases"></dialog>
<noscript>Open this gallery in a browser with JavaScript enabled to watch the animations.</noscript>
${scripts}
</body></html>`;
mkdirSync(dirname(file),{recursive:true});
writeFileSync(file,html);
console.log(`Built ${file} · ${total} capsule families · ${groups.length-total} standard series · ${catalog.length} gifts · ${Buffer.byteLength(html)} bytes`);
