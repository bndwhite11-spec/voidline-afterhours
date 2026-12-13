// Presentation accents for previously published, digest-pinned illustrations.
// Authored paths appear only during playback, inside the original moving part.
// The underlying files and their signed motion tables stay byte-for-byte stable.
const tapTracks={
 'chudjak-plush':['head','left-arm'], 'midnight-tape':['supply-hub','takeup-hub'],
 'copium-reserve':['wheel','dial-needle'], 'copium-cartridge':['edition-actuator','balance-lever','dial-needle','pressure-needle','differential-needle'],
 'pocket-terminal':['jog-wheel','display-response'], 'egoists-volume':['turning-cover','reading-mark','cover-fitting'],
 frogboard:['frog-head','left-paw','first-key'], 'buffer-cat':['left-ear','eyelids'],
 'touch-grass-terrarium':['brush-blade'],'load-bearing-hamster':['salute'],
 'plot-armour-duck':['shield'],'shared-umbrella':['lean'],
 'five-more-minutes':['button','arm','forearm'],'pocket-applause':['left-hand','right-hand'],'still-awake-pager':['backlight']
};
const track=(name,origin,...poses)=>({name,origin,frames:[{at:0},...poses,{at:1}]});
const cue=(name,origin,...poses)=>({name,origin,frames:[{at:0,opacity:0},...poses,{at:1,opacity:0}]});
function press(id){
  const hard=id.includes('porcelain')||id.includes('meteor')||id.includes('opal');
  const travel=hard?6:8, bounce=hard?.55:1.4;
  return {duration:470,layers:[
    track('keycap',[128,162],{at:.16,y:-.4},{at:.42,y:travel},{at:.52,y:travel},{at:.74,y:-bounce},{at:.87,y:.4}),
    track('switch-stem',[128,196],{at:.16},{at:.42,y:travel},{at:.52,y:travel},{at:.74,y:-bounce},{at:.87,y:.4}),
    track('switch-spring',[128,196],{at:.16},{at:.42,scaleY:1-travel/36},{at:.52,scaleY:1-travel/36},{at:.74,scaleY:1+bounce/36},{at:.87,scaleY:.99}),
    track('landing-shadow',[126,166],{at:.42,opacity:.54,scaleX:.94},{at:.74,opacity:.32,scaleX:1.025}),
    track('contact-leaf',[144,188],{at:.42,rotate:-4},{at:.52,rotate:-4},{at:.74,rotate:.7})
  ]};
}
export function shortClip(a,motion){
  const family=a.familyId||a.collectionFamilyId;
  if(family==='pepe-keycap')return press(a.id);
  const preferred=tapTracks[family];
  let layers=preferred?motion.layers.filter(layer=>preferred.includes(layer.name)):[];
  if(family==='chudjak-plush')layers=[
    track('left-arm',[88,148],{at:.33,rotate:53},{at:.48,rotate:43},{at:.64,rotate:58},{at:.89,rotate:-2}),
    track('head',[130,137],{at:.19,rotate:2},{at:.53,rotate:-1})
  ];
  // A tap repeats the small payoff, without the full wind-up or entrance.
  if(family==='pocket-applause')layers=layers.map(layer=>{
    const sign=layer.name==='left-hand'?1:-1;
    return track(layer.name,layer.origin,{at:.1,rotate:-6*sign},
      {at:.27,x:6*sign,rotate:5*sign},{at:.48,rotate:-7*sign},
      {at:.71,x:6*sign,rotate:6*sign},{at:.86,rotate:-3*sign});
  });
  if(family==='load-bearing-hamster')layers=[track('salute',[67,173],
    {at:.15,y:2},{at:.4,x:-6,y:-36,rotate:34},{at:.69,x:-6,y:-36,rotate:34},{at:.93,y:2})];
  if(family==='shared-umbrella')layers=[track('lean',[100,147],
    {at:.14,rotate:-2},{at:.47,rotate:11},{at:.68,rotate:10},{at:.92,rotate:1})];
  if(family==='touch-grass-terrarium')layers=[track('brush-blade',[119,165],
    {at:.17,rotate:-6},{at:.42,rotate:14},{at:.67,rotate:-9},{at:.88,rotate:3})];
  if(!layers.length)layers=motion.layers.slice(0,2);
  return {duration:700,layers};
}
export function objectClip(a,motion,svg){
 const id=a.id,family=a.familyId;
 if(!['chudjak-plush','pepe-keycap','midnight-tape','copium-reserve','copium-cartridge','pocket-terminal','egoists-volume'].includes(family))return motion;
 const layers=[...motion.layers];
 const modify=(name,fn)=>{
   const index=layers.findIndex(item=>item.name===name);
   if(index>=0)layers[index]=fn(layers[index]);
 };
 function accent(relative,placement,shape,fill,stroke,layer){
   const anchor=svg.querySelector('[data-part="'+relative+'"]');
   if(!anchor||!svg.ownerDocument)return;
   if(!svg.querySelector('[data-part="'+layer.name+'"]')){
     const mark=svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg','path');
     for(const [key,value] of Object.entries({d:shape,fill,stroke,'stroke-width':'1.3','stroke-linecap':'round',opacity:'0','data-part':layer.name}))mark.setAttribute(key,value);
     if(placement==='inside')anchor.appendChild(mark);
     else anchor.parentNode.insertBefore(mark,placement==='behind'?anchor:anchor.nextSibling);
   }
   layers.push(layer);
 }
 if(family==='chudjak-plush'){
   modify('head',layer=>({...layer,frames:[layer.frames[0],{at:.075,rotate:-1.3,x:-.6},...layer.frames.slice(1)]}));
   if(id.endsWith('velvet-eclipse')){
     accent('hood','inside','M74 123v4 M76 126a5 1.5 0 1 0 4 2.5Q73 129 76 126Z','#ecd291','#a08054',
       cue('hood-charm',[74,123],{at:.19,opacity:0},{at:.32,opacity:1,rotate:-3},{at:.42,opacity:1,rotate:4},{at:.56,opacity:0}));
   }
 }
 if(id==='gift-pepe-black-opal-eclipse'){
   accent('keycap','behind','M88 158a40 9 0 1 0 80 0a40 9 0 1 0-80 0M97 158a31 6 0 1 1 62 0a31 6 0 1 1-62 0','#c2a9ed','#f6ddb6',
     cue('opal-ring',[128,158],{at:.28,opacity:0,scaleX:.84},{at:.46,opacity:1},{at:.56,opacity:1},{at:.68,opacity:0}));
   accent('switch-housing','after','M105 190Q129 197 153 187','none','#d7cffe',
     cue('opal-reflection',[128,190],{at:.31,opacity:0},{at:.49,opacity:.64},{at:.64,opacity:0}));
 }
 if(family==='midnight-tape'){
   const hub=layers.find(layer=>layer.name==='supply-hub');
   if(hub){
     const ribbon=hub.frames.map(({at,rotate=0})=>({at,opacity:Math.min(.7,Math.abs(rotate)/24),x:rotate*.32,y:-rotate*.045}));
     accent('supply-hub','after',id.endsWith('clear-leader')?'M114 165h6m3 0h2':'M118 119l4-.65m1-.16 1-.16','none','#f4d6a8',{name:'tape-travel',origin:[120,118],frames:ribbon});
   }
   if(id.endsWith('night-press'))accent('takeup-hub','after','M158 87q5-6 11-6M161 90l4-4M167 84l1 4m-3-2h4','none','#fff3c5',
     cue('foil-glint',[165,86],{at:.59,x:-5,opacity:0},{at:.75,opacity:.94},{at:.92,x:6,opacity:0}));
 }
 if(id==='gift-tank-field-enamel')layers.push(track('braided-line',[86,83],{at:.23},{at:.46,rotate:3.5},{at:.61,rotate:-2.2},{at:.82,rotate:.9}));
 if(id==='gift-tank-field-repair')layers.push(track('carry-bail',[120,90],{at:.3},{at:.58,rotate:1.6},{at:.84,rotate:-.4}));
 if(id.endsWith('it-was-lag')){
   modify('dial-needle',layer=>track('dial-needle',layer.origin,{at:.2,rotate:11},{at:.47,rotate:11},{at:.51,rotate:56},{at:.6,rotate:46},{at:.72,rotate:49},{at:.85,rotate:-3}));
 }
 if(id.endsWith('amber-relay'))accent('peripheral','inside','M100 29l9-2 9-2-11 7Z','#f4e0b6','#a08161',
   cue('curl',[101,29],{at:.21,opacity:0},{at:.42,scaleY:1.6,opacity:1},{at:.65,scaleY:.65,opacity:.6},{at:.81,opacity:0}));
 if(id.endsWith('greenline'))modify('display-response',layer=>({...layer,frames:[{at:0},{at:.18,opacity:.13},{at:.39,opacity:.16},{at:.44,opacity:1},{at:.58,opacity:1},{at:.62,opacity:.12},{at:.74,opacity:.12},{at:.8,opacity:1},{at:1}]}));
 if(family==='egoists-volume'){
   accent('turning-cover','behind','M94 63 177 48 191 171 112 190Q104 136 94 63Z','#f3e5c8','#b5a487',
     cue('leaf-turn',[99,64],{at:.29,opacity:0},{at:.37,opacity:.72},{at:.44,opacity:.95,scaleX:.72,rotate:-2},{at:.54,opacity:.9,scaleX:.12},{at:.61,opacity:0,scaleX:.06}));
   modify('ribbon',layer=>({...layer,frames:layer.frames.map(frame=>({...frame,at:frame.at===0||frame.at===1?frame.at:frame.at+.1}))}));
 }
 return {duration:Math.max(2400,motion.duration),layers};
}
