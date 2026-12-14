// Run after npm run build. The generated, self-contained gallery contains
// only public artwork, the presentation code, and in-memory playback controls.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import assert from 'node:assert/strict';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const file=resolve(process.argv[2]||'VOIDLINE-Capsules.html');
const samples=JSON.parse(read('art/v4/manifest.json')).items.filter(m=>m.type==='gift'&&m.familyId);
const families=new Set(samples.map(m=>m.familyId));
const assets={};
const catalog=samples.map(({id,familyId,familyName,name,alt,tier,description,backdrop,variants})=>{
  for(const {url,sha256} of [variants.detail,variants.card]){
    assert.match(url,/^\/art\/v\d+\/[a-z\d.-]+\.svg$/);
    const text=read(url.slice(1));
    assert.equal(createHash('sha256').update(text).digest('hex'),sha256,url);
    assets[url]=text;
  }
  return {id,familyId,familyName,name,alt,tier,description,backdrop,card:variants.card.url};
});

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
  const plate=m=>{
    const wrap=el('span','plate');
    wrap.style.background='radial-gradient(circle at 45% 36%, '+m.backdrop.center+', '+m.backdrop.edge+')';
    const img=new Image();img.alt='';img.src=m.url;img.draggable=false;
    wrap.append(img);
    return wrap;
  };
  function control(text,glyph){
    play.innerHTML=icon(glyph)+'<span>'+text+'</span>';
    play.disabled=reduced();
    play.setAttribute('aria-label',text);
  }
  function cancel(){
    clearTimeout(advance);
    screen=null;
    stopAnimation();
    stage.stop();
    frame.removeAttribute('aria-busy');
  }
  function still(label='Open capsule'){
    frame.innerHTML=artStage(selected,true);
    control(reduced()?'Reduced motion':label,reduced()?'still':label==='Open capsule'?'play':'replay');
  }
  function finish(s,reason=''){
    if(!visible(s))return;
    const complete=!reason;
    cancel();still(complete?'Replay':'Try again');
    $('note').textContent=complete?'':reduced()?'Reduced motion is on. Showing the still artwork.':'This animation could not play. Try reopening the file in a current browser.';
    if(complete&&$('auto').checked&&!document.hidden&&!reduced()){
      advance=setTimeout(()=>step(1),950);
    }
  }
  function start(){
    if(document.hidden||reduced())return;
    cancel();
    if(sound)stage.prime();
    frame.setAttribute('aria-busy','true');
    control('Skip','skip');
    $('note').textContent='';
    const s=screen={node:frame,opening:{familyId:selected.familyId,modelId:selected.id,model:selected}};
    reveal(s).catch(()=>finish(s,'unavailable'));
  }
  function halt(){
    cancel();
    still('Replay');
    $('note').textContent=reduced()?'Reduced motion is on. Showing the still artwork.':'';
  }
  const familyButtons=new Map(),remember=new Map();
  for(const [familyId,models] of groups){
    const b=el('button','family');
    const m=models[0];
    b.append(plate(m),el('span','family-name',m.familyName),el('span','count',String(models.length)));
    b.onclick=()=>select(remember.get(familyId)||m,true);
    familyButtons.set(familyId,b);
    $('families').append(b);
    $('choose').add(new Option(m.familyName,familyId));
  }
  $('choose').onchange=e=>{
    const f=e.target.value;
    select(remember.get(f)||groups.get(f)[0],true);
  };
  function select(m,animate){
    cancel();
    const changed=selected?.familyId!==m.familyId;
    selected=m;
    remember.set(m.familyId,m);
    if(changed){
      $('family').textContent=m.familyName;
      $('choose').value=m.familyId;
      for(const [id,button] of familyButtons)button.setAttribute('aria-pressed',id===m.familyId);
      const rail=$('families'),b=familyButtons.get(m.familyId);
      if(b.offsetTop<rail.scrollTop||b.offsetTop+b.offsetHeight>rail.scrollTop+rail.clientHeight){
        rail.scrollTop=b.offsetTop-rail.clientHeight/2+b.offsetHeight/2;
      }
      $('variants').replaceChildren();
      for(const v of groups.get(m.familyId)){
        const choice=el('button','variant');
        choice.title=v.name+' · '+v.tier;
        choice.setAttribute('aria-label','Open '+v.name+' · '+v.tier);
        choice.dataset.model=v.id;
        choice.append(plate(v),el('span','variant-tier',v.tier));
        choice.onclick=()=>select(v,true);
        $('variants').append(choice);
      }
    }
    for(const v of $('variants').children)v.setAttribute('aria-pressed',v.dataset.model===m.id);
    $('model').textContent=m.name;
    $('tier').textContent=m.tier;
    $('tier').dataset.tier=m.tier;
    $('description').textContent=m.description;
    $('counter').textContent=String(catalog.indexOf(m)+1).padStart(2,'0')+' / '+catalog.length;
    $('note').textContent=reduced()?'Reduced motion is on. Showing the still artwork.':'';
    $('auto').disabled=reduced();
    // On small screens a lower variant may be selected after scrolling.
    // Bring its opening into view before the short entrance begins.
    const bounds=frame.getBoundingClientRect();
    if(animate&&(bounds.top<0||bounds.bottom>innerHeight))frame.scrollIntoView({block:'center'});
    if(animate&&!reduced()&&!document.hidden)start();else still();
  }
  function step(dir){select(catalog[(catalog.indexOf(selected)+dir+catalog.length)%catalog.length],true);}
  $('prev').onclick=()=>step(-1);
  $('next').onclick=()=>step(1);
  play.onclick=()=>screen?halt():start();
  soundButton.onclick=()=>{
    sound=!sound;
    soundButton.setAttribute('aria-pressed',sound);
    soundButton.title=sound?'Mute gift sounds':'Turn on sound and replay';
    soundButton.innerHTML=icon(sound?'sound':'mute')+'<span>Sound '+(sound?'on':'off')+'</span>';
    if(!sound)stage.mute();
    else if(!reduced())start();
  };
  $('auto').onchange=()=>{
    if(!$('auto').checked)clearTimeout(advance);
    else if(!screen)start();
  };
  function motion(){
    halt();
    $('auto').checked=false;
    $('auto').disabled=reduced();
    soundButton.disabled=reduced();
  }
  preference.addEventListener?.('change',motion);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
  window.addEventListener('pagehide',halt);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('select,input'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
    if(e.key==='Escape'&&screen)halt();
  });
  soundButton.disabled=reduced();
  select(model(location.hash.slice(1))||model('gift-buffer-cat-midnight-velvet')||catalog[0],true);
}

const style=`
:root{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#f4f6f4;background:#111316;color-scheme:dark;--lime:#d1f892;--dim:#a9b1b7;--rule:#2c3034;--control:#22262a;--soft:#181b1e}
*{box-sizing:border-box}
body{margin:0}
button,input,select{font:inherit;cursor:pointer;color:inherit}
button{border:0;background:none;transition:background-color .12s,color .12s;padding:0}
button:disabled{opacity:.6;cursor:default}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #d1f892;outline-offset:3px}
button>svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
header{display:flex;align-items:center;gap:20px;padding:0 clamp(20px,3.2vw,64px);height:76px;border-bottom:1px solid var(--rule);background:#131518}
.wordmark{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:820;letter-spacing:.14em}
.wordmark svg{width:32px;fill:var(--lime)}
header>small{border-left:1px solid #373b3e;padding-left:19px;color:#c6cbcf;font-size:15px}
#sound{margin-left:auto;display:flex;gap:9px;align-items:center;font-size:14px;font-weight:600;border:1px solid #373b40;padding:10px 15px;border-radius:22px;min-height:44px}
#sound[aria-pressed=true]{color:var(--lime)}
main{display:grid;grid-template-columns:clamp(260px,23vw,336px) minmax(0,1fr);min-height:calc(100vh - 76px);min-height:calc(100dvh - 76px)}
aside{border-right:1px solid var(--rule);background:#15171a;position:sticky;top:0;align-self:start;display:flex;flex-direction:column;height:calc(100vh - 76px);height:calc(100dvh - 76px)}
h2,.overline{font-size:12px;font-weight:720;letter-spacing:.1em;text-transform:uppercase;color:var(--dim)}
h2{display:flex;align-items:center;justify-content:space-between;padding:26px 26px 13px;margin:0}
h2 small{font-size:13px;letter-spacing:0;font-variant-numeric:tabular-nums}
#families{position:relative;overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#383c40 transparent;padding:4px 13px 14px}
.family{display:flex;align-items:center;text-align:left;width:100%;padding:8px 12px;min-height:58px;border-radius:12px;gap:12px;color:#d4d8dc;line-height:1.35;margin-bottom:2px}
.family .plate{width:42px}
.family-name{font-size:14px;font-weight:580}
.family .count{margin-left:auto;font-size:13px;color:#969da4}
.family[aria-pressed=true]{background:#273126;color:var(--lime)}
.family[aria-pressed=true] .count{color:var(--lime)}
.family:focus-visible{outline-offset:-2px}
.plate{display:block;aspect-ratio:1;border-radius:10px;overflow:hidden;flex:none}
.plate>img{display:block;width:100%;height:auto}
#choose{display:none}
#exhibit{width:100%;min-width:0;padding:clamp(26px,4vw,78px);display:flex;justify-content:center;align-items:center}
#show{width:100%;max-width:1100px;display:grid;grid-template-columns:minmax(0,1.32fr) minmax(300px,1fr);align-items:center;gap:clamp(24px,4vw,80px)}
#theater{min-width:0}
#frame{position:relative;aspect-ratio:1;isolation:isolate;overflow:hidden;background:var(--soft);border-radius:clamp(18px,2vw,32px);box-shadow:0 22px 35px -20px #0009}
#frame:after{position:absolute;content:"";inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px #ffffff15;border-radius:inherit}
#frame .cl-reveal,#frame .cl-art.cl-art-lg{width:100%;height:100%;max-width:none;border-radius:inherit;margin:0}
#frame .cl-reveal{display:block}
#frame [data-cl-status]{display:none}
#controls{display:grid;align-items:center;grid-template-columns:48px minmax(0,1fr) 48px;gap:10px;margin-top:18px}
#controls button{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:15px;font-size:15px;font-weight:680;line-height:1.3;gap:8px;background:var(--control);padding:6px}
#controls #play{background:var(--lime);color:#16200c}
#controls #play:enabled:hover{background:#e0ffb6}
#utility{display:flex;gap:12px;justify-content:space-between;align-items:center;font-size:14px;color:var(--dim);margin:4px 2px 0}
label{display:flex;align-items:center;gap:8px;cursor:pointer;min-height:42px}
input{accent-color:var(--lime);width:17px;height:17px;margin:0}
#counter{font-size:13px;letter-spacing:.06em;font-variant-numeric:tabular-nums}
#note{color:#f3c982;font-size:14px;line-height:1.4}
#details{min-width:0;padding-bottom:30px}
#meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
#family{color:var(--lime);font-size:15px;font-weight:600}
#tier{color:#e4e6e9;background:#ffffff0d;border:1px solid #ffffff13;border-radius:22px;padding:4px 10px;font-size:12px;font-weight:660}
#tier[data-tier=Uncommon]{color:#b4f1b9}
#tier[data-tier=Rare]{color:#9fd8ff}
#tier[data-tier=Epic]{color:#d8bcff}
#tier[data-tier=Legendary]{color:#ffda87}
#tier[data-tier=Mythic]{color:#ffa6c4}
h1{font-size:clamp(34px,3.55vw,62px);line-height:1.05;letter-spacing:-.045em;overflow-wrap:anywhere;margin:18px 0 14px;font-weight:700;text-wrap:balance}
#description{font-size:clamp(15px,1.18vw,18px);line-height:1.52;color:#bcc2c7;margin:0;max-width:40ch}
.overline{margin:clamp(22px,3vw,42px) 0 14px}
#variants{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 10px;max-width:350px}
.variant{display:grid;justify-items:center;gap:8px;font-size:13px;color:#b1b7bd;border-radius:12px;padding:2px 0 4px}
.variant .plate{width:min(90px,90%);border-radius:14px}
.variant[aria-pressed=true] .plate{outline:2px solid var(--lime);outline-offset:3px}
.variant[aria-pressed=true]{color:var(--lime);font-weight:600}
.fine{font-size:13px;line-height:1.45;color:#91999f;margin:27px 0 0}
@media(hover:hover){
  #controls button:hover,#sound:hover,.family:not([aria-pressed=true]):hover,.variant:hover{background:#303438}
}
@media(max-width:1100px){
  #exhibit{padding:26px}
  #show{grid-template-columns:minmax(0,1fr) minmax(276px,.87fr);gap:24px}
  #controls{grid-template-columns:44px minmax(0,1fr) 44px;gap:7px}
}
@media(min-width:941px) and (min-height:531px){
  #exhibit{padding-block:22px}
  #theater{width:100%;max-width:max(255px,calc(100dvh - 240px));justify-self:center}
}
@media(max-width:940px),(max-height:530px){
  header{height:62px;padding:0 20px}
  #sound{font-size:13px;padding:8px 12px;min-height:42px}
  main{display:block;min-height:0}
  aside{position:relative;height:auto;display:block;border:0;background:none;padding:17px 20px 0}
  aside h2,#families{display:none}
  #choose{display:block;min-height:44px;border:1px solid #393e44;background:#1d2024;padding:10px 14px;width:100%;border-radius:12px;font-size:15px}
  #exhibit{padding:24px 20px}
  #details{padding-bottom:0}
}
@media(max-width:690px) and (orientation:portrait),(max-width:548px){
  #show{display:flex;flex-direction:column;align-items:stretch;gap:10px;max-width:420px}
  header>small{display:none}
  #exhibit{padding:14px 18px 30px}
  aside{padding:13px 18px 0}
  #theater{width:100%}
  #frame{max-width:min(100%,46vh);margin:auto}
  #controls{margin-top:14px}
  #controls button{min-height:44px}
  h1{font-size:32px;margin:9px 0}
  #description{font-size:15px}
  .overline{margin:20px 0 12px}
  #variants{max-width:100%}
  .fine{margin-top:18px}
}
@media(max-height:530px) and (min-width:549px){
  header{height:54px}
  aside{position:absolute;right:145px;top:5px;padding:0;width:min(38vw,280px)}
  header>small{display:none}
  #show{align-items:start}
  #frame{max-width:max(150px,calc(100dvh - 172px));margin:auto}
  #theater{position:sticky;top:8px}
  #utility{font-size:12px;gap:5px}
  #counter{font-size:12px;white-space:nowrap}
  #exhibit{padding:13px 20px}
  h1{font-size:27px}
  #controls{margin-top:10px}
  #controls button{min-height:44px;font-size:13px}
  .variant .plate{width:62px}
}
@media(max-height:375px) and (max-width:548px) and (orientation:landscape){
  header{height:48px}
  #sound{padding:5px 10px}
  aside{padding-top:6px}
  #choose{min-height:38px;padding:7px 10px}
  #exhibit{padding-top:6px}
  #frame{max-width:max(116px,calc(100dvh - 166px))}
  #controls{margin-top:9px}
}
@media(prefers-reduced-motion:reduce){button{transition:none}}
`;
const serialize=obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const content=viewer.toString()
  .replace('/*APP_CODE*/',()=>read('collectible-art.js')+'\n;'+read('capsule-stage.js'))
  .replace('/*REVEAL_CODE*/',()=>revealCode);
const js=`(${content})(${serialize(catalog)},${serialize(assets)});`.replaceAll(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash=createHash('sha256').update(js).digest('base64');
const exactCSS=['art-motion.css','collector.css','capsule-stage.css'].map(read).join('\n');
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src blob: data:; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>VOIDLINE · Capsule gallery</title>
<style>${exactCSS}\n${style}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol viewBox="0 0 24 24" id="i-mute"><path d="M11 5 6 9H3v6h3l5 4ZM16 10l5 5M16 15l5-5"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-sound"><path d="M11 5 6 9H3v6h3l5 4ZM15 8q4 4 0 8m3-11q7 7 0 14"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-replay"><path d="M4 4v6h6M4 10a8.25 8.25 0 1 1 2 8"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-play"><path d="M7 4 20 12 7 20Z" fill="currentColor"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-skip"><path d="M6 5 16 12 6 19Z" fill="currentColor"/><path d="M19 5V19"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-still"><path d="M4 4h16v16H4ZM4 16l5-5 4 4 2-2 5 5"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-prev"><path d="m15 5-7 7 7 7"/></symbol>
  <symbol viewBox="0 0 24 24" id="i-next"><path d="m9 5 7 7-7 7"/></symbol>
</svg>
<header>
  <div class="wordmark"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M0 2h10l11 20H11zm17 0h10l11 20H28z"/></svg>VOIDLINE</div>
  <small>Capsule gallery</small>
  <button id="sound" aria-pressed="false" title="Turn on sound and replay"><svg aria-hidden="true"><use href="#i-mute"/></svg><span>Sound off</span></button>
</header>
<main>
  <aside aria-label="Family selection">
    <h2>Families <small>${families.size}</small></h2>
    <nav id="families" aria-label="Capsule families"></nav>
    <select id="choose" aria-label="Capsule family"></select>
  </aside>
  <section id="exhibit" aria-label="Capsule opening">
    <div id="show">
      <div id="theater">
        <div id="frame"></div>
        <div id="controls">
          <button id="prev" title="Previous gift (Left arrow)" aria-label="Previous gift"><svg aria-hidden="true"><use href="#i-prev"/></svg></button>
          <button id="play">Open capsule</button>
          <button id="next" title="Next gift (Right arrow)" aria-label="Next gift"><svg aria-hidden="true"><use href="#i-next"/></svg></button>
        </div>
        <div id="utility"><label><input id="auto" type="checkbox">Play next automatically</label><span id="counter"></span></div>
        <div role="status" id="note"></div>
      </div>
      <div id="details">
        <div aria-live="polite" aria-atomic="true">
          <div id="meta"><span id="family"></span><span id="tier"></span></div>
          <h1 id="model">Capsule gallery</h1>
        </div>
        <p id="description"></p>
        <div class="overline">Choose a rarity</div>
        <div id="variants" role="group" aria-label="Available variants"></div>
        <p class="fine">Offline preview · No capsules spent or gifts awarded.</p>
      </div>
    </div>
  </section>
</main>
<noscript>Open this file in a browser with JavaScript enabled to watch the animations.</noscript>
<script>${js}</script>
</body></html>`;
mkdirSync(dirname(file),{recursive:true});
writeFileSync(file,html);
console.log(`Built ${file} · ${families.size} families · ${catalog.length} gifts · ${Buffer.byteLength(html)} bytes`);
