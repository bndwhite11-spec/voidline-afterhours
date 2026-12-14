/* Presentation only. No request, entitlement or transfer state lives here. */
import {standardCases} from './standard.mjs';
import {craftCases} from './craft.mjs';
import {techCases} from './tech.mjs';
import {softCases} from './soft.mjs';
import {natureCases} from './nature.mjs';
import {makeAudio} from './audio.mjs';
import {addFinishes,rarities} from './finishes.mjs';

const ns='http://www.w3.org/2000/svg';
const bands = '#c6e58b', brass='#e6b260', paper='#eee3cd';
const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line=(d,color,width=1)=>path(d,'none',color,width);
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const part=(name,body)=>`<g class="vc-case-${name}">${body}</g>`;
const stitch=(d,color=paper)=>`<path d="${d}" stroke="${color}" fill="none" stroke-dasharray="2 2"/>`;
const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
const brand=(x,y,ink=paper)=>`<g transform="translate(${x} ${y}) skewY(-8)">${path('M0 0h4l4 7h-4Zm7 0h4l4 7h-4Z',ink)}</g>`;
const shadow=part('shadow','<ellipse cx="108" cy="133" rx="81" ry="14" fill="#060b11" opacity=".53"/>');
const profile='M28 72 140 54 182 76 69 95Z';
const base=(body='#394955',side='#22303a',rim='#8a9ba2')=>
  part('shell',path('M28 72 69 95 182 76 181 112Q181 116 177 117L74 136Q70 137 66 135L31 115Q28 114 28 109Z',body,'#192028',1.3)+
    path('M28 72 69 95 69 136 31 115Q28 114 28 109Z',side)+
    path('M28 72 69 95 182 76 181 113 177 117 70 136 29 114Z','url(#case-side)')+
    path('M69 95 182 76 181 113 70 132Z','url(#case-shine)')+
    path(profile,rim)+path('M33 72 139 56 176 76 70 92Z','#18252c')+
    line('M31 81 68 102 179 84M69 96V133','#120f2266',2)+
    line('M71 99 180 80M70 100V132',rim)+line('M72 132 178 113','#151f29',2)+
    line('M32 111 65 129M75 134 175 116','#ffefc233',1));
const lid=(face,edge,inset='')=>part('lid',path('M28 65 69 88 182 69 182 77 69 96 28 73Z',edge)+
  path('M28 65 140 47 182 69 69 88Z',face,'#c5d2d275')+
  path('M28 65 140 47 182 69 69 88Z','url(#case-shine)')+inset+
  line('M30 66 69 88 181 69','#fff9df8c',1.5)+line('M70 93 181 74','#ffecce40'));
const latch=(color=brass)=>part('latch',path('M110 85 133 81 133 98Q133 101 130 102L114 105Q110 106 110 102Z','#162127')+
  path('M112 85 131 82 131 99 112 102Z',color)+path('M115 90 128 88 128 94 115 96Z','#495557')+line('M115 88 128 86',paper,1.5));
const seal=(color)=>part('seal',path('M90 66 107 63 130 78 130 104 126 102 122 105 118 103 114 106 114 81Z',color)+
  line('M114 81 130 78','#fff9df')+stitch('M118 85v14M126 83v14','#453933'));
function carton(color,lining,label,emboss=''){
  const gold='url(#case-rim)';
  const inside=part('suede',path('M28 65 140 47 182 69 69 88Z','#432c3c',lining)+
    path('M36 66 139 50 173 68 70 84Z','url(#case-liner)')+stitch('M41 66 138 52 167 68 71 82Z',lining)+
    path('M77 70 98 66 103 57 111 64 132 62 114 68 110 76 102 70Z',gold));
  const cap=stitch('M37 66 139 50 171 68 70 84Z',lining)+
    path('M58 65 128 54 150 66 79 78Z','#17142650')+emboss+inside;
  const corner=path('M28 103 35 107V117L30 114Q28 113 28 110ZM61 122 69 126 78 124V135L70 136 61 132ZM172 107 181 105V113Q181 116 177 117L172 118Z',gold)+
    circle(74,130,1.2,'#764b32')+circle(176,111,1.2,'#764b32');
  const badge=path('M101 101 147 93 147 113 101 121Z','#201a29',gold,1.1)+
    brand(116,107,'#ffdc90')+circle(105,111,1,'#dba35b')+circle(143,104,1,'#dba35b');
  const ribbon=path('M49 62 66 59 108 82 108 102 104 106 99 104 94 108 94 85Z',label,'#392238',.7)+
    path('M49 62 66 59 108 82 94 85Z','url(#case-shine)')+
    line('M54 62 97 85V103M62 60 105 83V100','#ffedb898',1)+
    path('M94 85 108 82V89L94 92Z','#401b322e')+circle(101,93,5,gold)+circle(101,93,3,'#57362a')+circle(101,93,1.35,paper);
  return base(color,'#35293a',lining)+
    part('lining',path('M38 74Q53 63 85 66L133 59Q145 59 168 77L107 82Q78 93 65 87Z',lining)+
      path('M38 74Q53 63 85 66L133 59Q145 59 168 77L107 82Q78 93 65 87Z','url(#case-liner)')+
      stitch('M46 73 137 61 161 75 68 87Z'))+
    part('flap-left',path('M28 72 72 65 110 87 69 95Z',color)+line('M34 72 71 92',lining))+
    part('flap-right',path('M140 54 182 76 144 83 106 61Z',color)+line('M144 59 176 76',lining))+
    part('front',path('M69 95 182 76 165 66 53 85Z',color)+line('M69 94 181 75',lining))+
    part('plate',stitch('M34 82 64 99V123L34 106ZM75 103 176 85V106L75 124Z',lining)+corner+badge)+
    lid(color,'#281f32',cap)+part('seal',ribbon);
}
function sleeve(cover,edge,detail){
  return part('insert',path('M38 103 132 81 174 109 80 131Z','#ded7c5')+path('M56 102 130 86 157 106 81 124Z','#33404d'))+
    part('sleeve',path('M31 59 135 37 177 66V106L71 129 31 100Z',edge,'#18242e')+
      path('M31 59 135 37 177 66 71 89Z',cover)+line('M71 89 176 66M71 89V128','#feffe9a0')+
      path('M37 68 64 88V113L37 94Z','#252f39')+detail);
}
const star='M112 46 117 57 130 58 121 68 123 79 112 74 102 79 103 66 95 59 107 57Z';
const moon='M114 45A16 16 0 1 0 130 66A18 18 0 0 1 114 45Z';
const kit={path,line,part,circle,brand,stitch,repeat,base,lid,latch,seal,carton,sleeve,brass,paper,bands};
const packages=new Map(Object.entries({
  ...craftCases(kit),...techCases(kit),...softCases(kit),...natureCases(kit),...standardCases(kit)
}));
function wrapping(occasion){
  if(occasion==='plain')return sleeve('#a1b3a3','#698378',brand(108,101));
  const goodnight=occasion==='goodnight',birthday=occasion==='birthday',congrats=occasion==='congratulations';
  const shell=base(goodnight?'#494668':'#586977')+lid(goodnight?'#625b7d':'#829591','#454962',goodnight?path(moon,paper):brand(72,67));
  if(goodnight)return shell+part('band',path('M30 74 70 95 180 78V97Q169 108 154 102Q122 100 118 113Q93 126 71 115L30 98Z','#363952')+stitch('M32 94 69 111Q84 120 111 111L176 95'));
  if(birthday)return shell+part('bow',path('M98 60Q53 21 60 52Q67 71 99 67Q152 60 142 37Q136 22 98 60Z','#dd7d86',paper)+
    line('M103 62Q92 69 71 76M99 64Q141 68 157 86','#f79598',7)+circle(100,62,6,brass))+
    part('confetti',repeat(7,i=>path(`M${52+16*i} ${64-9*(i%3)}l4 -5 5 4-5 5Z`,[paper,brass,bands][i%3])));
  if(congrats)return shell+part('rosette',repeat(12,i=>`<path transform="rotate(${i*30} 107 62)" fill="${i%2?brass:'#da7854'}" d="M107 62 100 35 115 34Z"/>`)+circle(107,62,12,paper)+circle(107,62,6,brass));
  return shell+part('band',path('M76 57 94 54 136 77V123L117 126V80Z',paper)+circle(126,91,11,brass)+line('M120 92 124 95 131 86','#674538',2));
}
// Hardware is shaded in its own plane. The same drawing is used in the
// family selector, while preparing a receipt, and when replaying it.
let caseSerial=0;
function coat(svg,drawing){
  const uid='vc-pack-'+(++caseSerial);
  const wash=(name,stops,angle='x2="0" y2="1"')=>
    `<linearGradient id="${uid}-${name}" ${angle}>${stops.map(([p,c])=>`<stop offset="${p}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const paints=wash('rim',[[0,'#ffefbd'],[.3,'#ad7234'],[.54,'#ffda83'],[.71,'#fff4da'],[1,'#ca8241']],'x2="1" y2=".24"')+
    wash('side',[[0,'#09091d04'],[.63,'#160d232e'],[1,'#090e20ac']])+
    wash('shine',[[0,'#fff8da50'],[.23,'#fffce71a'],[.56,'#0c122200'],[1,'#16132565']],'x2=".7" y2="1"')+
    wash('liner',[[0,'#20162a46'],[.6,'#ffdaa600'],[1,'#fff1b7bd']]);
  svg.innerHTML='<defs>'+paints+'</defs>'+drawing.replaceAll('url(#case-', 'url(#'+uid+'-');
  const body=svg.querySelector('.vc-case-shell,.vc-case-insert');
  if(body){
    body.id=uid;
    for(const trim of svg.querySelectorAll('.vc-case-plate,.vc-case-spine'))body.append(trim);
  }
}
const entries=new Map([
  ['soft',['buffer-cat','chudjak-plush','load-bearing-hamster']],
  ['switch',['pepe-keycap','frogboard']],
  ['hinge',['midnight-tape','pocket-terminal']],
  ['weight',['copium-reserve','plot-armour-duck']],
  ['sleeve',['classic-cartridges','copium-cartridge','egoists-volume','still-awake-pager']],
  ['glass',['touch-grass-terrarium','shared-umbrella']]
].flatMap(([kind,families])=>families.map(family=>[family,kind])));
function prepareReveal(wrap,family,model){
  const packing=wrap.querySelector('[data-cl-packing]'),art=wrap.querySelector('.cl-art');
  const svg=packing?.querySelector('svg'),drawing=svg?.querySelector('g[id]');
  if(!art||!drawing)return;
  const doc=wrap.ownerDocument;
  // These are presentation settings for the saved receipt. A family picker
  // never receives a model, and the server performs the draw before this runs.
  if(packages.has(family))wrap.dataset.vcFamily=family;
  const tierIndex=rarities.indexOf(model?.tier);
  if(tierIndex>=0)wrap.dataset.vcRarity=rarities[tierIndex].toLowerCase();
  wrap.dataset.vcEntry=entries.get(family)||'lift';
  // Paint only the static front lip over the prize. Moving fasteners must
  // have a single live instance so a released seal never appears again.
  const front=svg.cloneNode(false),use=doc.createElementNS(ns,'use');
  use.setAttribute('href','#'+drawing.id);
  front.setAttribute('class','vc-case-front-plane');
  front.setAttribute('aria-hidden','true');
  front.append(use);
  for(const node of svg.querySelectorAll('.vc-case-latch,.vc-case-restraint,.vc-case-zip,.vc-case-clip-a,.vc-case-clip-b')){
    front.append(node.parentNode===svg?node:node.parentNode);
  }
  const glow=doc.createElement('div');
  glow.className='vc-case-glow';
  art.append(packing,glow,front);
  addFinishes(art,model?.id,tierIndex);
  return tierIndex;
}
function create(doc,family,occasion){
  const stage=doc.createElement('div');
  stage.className='vc-capsule-stage';
  stage.setAttribute('aria-hidden','true');
  const svg=doc.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 208 166');
  svg.setAttribute('focusable','false');
  // Only fixed local drawing functions can contribute SVG; family names,
  // account data and personal messages are never interpolated.
  coat(svg,shadow+(occasion?wrapping(occasion):(packages.get(family)||(()=>base()+lid('#62777c','#39474c',brand(94,67))+latch()))()));
  stage.append(svg);
  return stage;
}
const reduced=()=>document.hidden||window.VoidTheme?.state?.()?.effectiveReducedMotion||
  document.documentElement.classList.contains('vh-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const owner=()=>window.VoidHome?.state?.account?.id;
let context=null,account=null,opening=null,voices=[];
function opted(){
  try{return !!owner()&&localStorage.getItem('voidline.collectible.sound.'+owner())==='1';}
  catch{return false;}
}
function ambientEnabled(){
  try{return !!owner()&&localStorage.getItem('voidline.collectible.ambient.'+owner())==='1';}
  catch{return false;}
}
function ambientSetting(){
  return '<label class="cl-sound"><input type="checkbox" data-vc-ambient '+(ambientEnabled()?'checked':'')+'> Occasional highlights on profile gifts</label>';
}
// Only mounted, visible scene slots get a compositor animation. The
// observer never walks messages or scans ordinary conversation updates.
let observer;
const slots=new Set();
function observeScene(){
  const dialog=document.getElementById('home-dialog');
  const next=new Set(dialog?.open&&ambientEnabled()&&!reduced()?dialog.querySelectorAll('.vp-plinth-object'):[]);
  for(const slot of slots)if(!next.has(slot)){
    observer?.unobserve(slot);slot.classList.remove('vc-glint');slots.delete(slot);
  }
  if(!next.size||typeof IntersectionObserver!=='function')return;
  observer??=new IntersectionObserver(entries=>{
    for(const entry of entries)if(slots.has(entry.target))
      entry.target.classList.toggle('vc-glint',entry.isIntersecting&&!reduced()&&ambientEnabled());
  });
  for(const slot of next)if(!slots.has(slot)){slots.add(slot);observer.observe(slot);}
}
document.addEventListener('change',event=>{
  if(!event.target.matches?.('[data-vc-ambient]')||!owner())return;
  try{localStorage.setItem('voidline.collectible.ambient.'+owner(),event.target.checked?'1':'0');}
  catch{event.target.checked=false;window.VoidHome?.announce?.('This browser could not save the highlight setting.');}
  observeScene();
});
const dialog=document.getElementById('home-dialog');
if(dialog&&typeof MutationObserver==='function'){
  new MutationObserver(observeScene).observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  observeScene();
}
function silence(){
  for(const source of voices)try{source.stop();}catch{}
  voices=[];
}
function mute(){
  silence();
  try{context?.close?.()?.catch?.(()=>{});}catch{}
  context=null;account=null;
}
function prime(){
  if(!opted()||reduced())return mute();
  if(account!==owner())mute();
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{
    context??=new Audio();
    account=owner();
    context.resume()?.catch?.(()=>{});
  }catch{mute();}
}
const {intro,performance}=makeAudio({
  opted,reduced,owner,silence,
  get context(){return context;},
  get account(){return account;},
  get voices(){return voices;}
});
function stop(){
  const previous=opening;
  opening=null;previous?.abort();mute();
}
const declined=reason=>({played:false,reason,stop(){}});
async function wrap(stage,id,occasion='plain'){
  opening?.abort();silence();
  const art=window.VoidCollectibleArt;
  if(!art||!stage?.isConnected)return declined('asset-unavailable');
  if(reduced())return declined('reduced-motion');
  const controller=new AbortController(),{signal}=controller;
  opening=controller;
  let packageNode,timer,show,watch,playing=false;
  const slot=stage.matches('.va-asset')?stage.parentElement:stage;
  function clearWrap(){
    clearTimeout(timer);clearTimeout(show);watch?.disconnect();packageNode?.remove();
    slot.classList.remove('vc-wrapping','vc-covered');
  }
  signal.addEventListener('abort',clearWrap,{once:true});
  try{
    const prepared=await Promise.race([
      art.prepare(stage,id,{detail:true,signal}),
      new Promise(resolve=>{
        timer=setTimeout(()=>resolve(null),1700);
        signal.addEventListener('abort',()=>resolve(null),{once:true});
      })
    ]);
    if(signal.aborted||!stage.isConnected)return declined('cancelled');
    clearTimeout(timer);
    if(!prepared?.svg)return declined(prepared?.reason||'asset-unavailable');
    if(reduced())return declined('reduced-motion');

    const style=['plain','birthday','thanks','congratulations','goodnight'].includes(occasion)?occasion:'plain';
    packageNode=create(document,null,style);
    slot.classList.add('vc-wrapping','vc-covered');slot.append(packageNode);
    packageNode.classList.add('is-open');intro(style);
    if(typeof IntersectionObserver==='function'){
      watch=new IntersectionObserver(entries=>{
        if(entries.some(e=>!e.isIntersecting)&&opening===controller)stop();
      });watch.observe(stage);
    }
    await new Promise(resolve=>{
      show=setTimeout(resolve,560);
      signal.addEventListener('abort',resolve,{once:true});
    });
    if(signal.aborted||!stage.isConnected||reduced())return declined('cancelled');
    slot.classList.remove('vc-covered');
    timer=setTimeout(clearWrap,220);
    const player=await art.preview(stage,id,{detail:true,signal});
    if(!player.played)return player;
    playing=true;
    player.finished.then(()=>{if(opening===controller){clearWrap();opening=null;}});
    return player;
  }catch{return declined('asset-unavailable');}
  finally{
    if(opening===controller&&!playing){
      controller.abort();opening=null;silence();
    }
  }
}
async function tap(stage,id){
  opening?.abort();prime();
  return window.VoidCollectibleArt?.preview(stage,id,{tap:true,detail:true})||declined('asset-unavailable');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();observeScene();});
document.addEventListener('close',event=>{if(event.target.id==='home-dialog')stop();},true);
window.addEventListener('voidline:theme',()=>{if(reduced())stop();observeScene();});
window.addEventListener('pagehide',stop);
window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',event=>{if(event.matches)stop();observeScene();});
// Optional enhancement. Loading a large 3D renderer must never hold up
// Collection, a network draw, or a previously saved receipt.
let engine;
function loadCases(){
  if(reduced()||!window.WebGL2RenderingContext)return;
  if(!window.VoidCapsule3D&&!engine){
    engine=new Promise(resolve=>{
      const script=document.createElement('script');
      script.src='/capsule-3d.js';
      script.onload=()=>resolve(window.VoidCapsule3D);
      script.onerror=()=>{engine=null;resolve(null);script.remove();};
      document.head.append(script);
    });
  }
  return window.VoidCapsule3D||engine;
}
function enhance(container,family){
  const initial=container.firstElementChild;
  Promise.resolve(loadCases()).then(renderer=>{
    if(container.isConnected&&container.firstElementChild===initial&&!reduced()){
      renderer?.still(container,family);
    }
  });
}
window.VoidlineCapsuleStage=Object.freeze({create,loadCases,enhance,prepareReveal,wrap,tap,stop,prime,intro,performance,mute,ambientSetting});
