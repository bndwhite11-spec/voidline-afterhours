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
// Profile plinths play a short gesture. Keep connected mechanisms together
// even when the master draws them on different sides of the object.
const showcaseTracks={
 'gift-rose':['rose-petal-left','rose-petal-right','rose-petal-crown','rose-reflection'],
 'gift-cassette':['reel-left','reel-right','reel-left-index','reel-right-index','roller-supply','roller-takeup','tape-span'],
 'gift-star':['star','star-shadow','polish','corner-glint'],
 'gift-cup':['cup-coffee','cup-foam','cup-ripple','cup-steam-left','cup-steam-right'],
 'gift-ghost':['ghost-eyes','ghost-expression','ghost-corner','ghost-fold-light'],
 'gift-parcel':['bow-left','bow-right','tail','lid','tag','light','wish'],
 'gift-seraph':['seraph-left-upper','seraph-right-upper','seraph-left-middle','seraph-right-middle','seraph-left-lower','seraph-right-lower'],
 'gift-key':['key-clasp-left','key-clasp-right','key-glass','key-contact'],
 'gift-halo':['halo-left-segment','halo-right-segment','halo-bottom-segment','halo-inner'],
 'gift-orchid':['orchid-upper-left','orchid-upper-right','orchid-left','orchid-right','orchid-lip','orchid-heart'],
 'gift-signal':['wax','wax-light','seal-flap','fold-shadow','gummed-flap','insert'],
 'gift-ticket':['ticket-stub','ticket-reverse','ticket-seal','ticket-shade'],
 'gift-pocket-doomer':['doomer-eye','doomer-nod','doomer-cords','doomer-beanie'],
 'gift-orbit-mobile':['mobile-crossbeam','mobile-moon','moon-pendant','mobile-satellite','satellite-pendant'],
 'gift-last-broadcast':['radio-knob','radio-needle','dial-light','radio-tuned','radio-sound'],
 'gift-night-lantern':['lantern-fire','lantern-core','window-light','pane-flare','lantern-pool'],
 'gift-ego-volume':['volume-cover','volume-inside','inside-cover','page-shadow','bound-page','page-tip'],
 'gift-curtain-call':['eyes','glasses-flash','head','performer','spot-0','spot-1'],
 'gift-larp-kit':['kit-lid','kit-map','kit-map-mark','kit-plume','kit-headpiece'],
 'gift-aura-meter':['aura-needle','aura-beacon','aura-lamp','aura-step-0','aura-step-1','aura-step-2','aura-step-3'],
 'gift-copium-tank':['tank-spokes','tank-gauge','tank-valve','tank-hose','tank-bubble'],
 'gift-cold-wallet':['wallet-clasp','wallet-lid','wallet-device','wallet-display','wallet-screen'],
 'gift-block-zero':['medal','coin-shadow','milled-edge','relief','rim-light'],
 'gift-last-tab':['keycap','switch','spring','contact','tab-indicator'],
 'gift-wojak-jelly':['wojak-body','wojak-eyes','wojak-brow','wojak-mouth','wojak-puddle'],
 'gift-doomer-bloom':['sockets','catchlights','beanie','cuff','face'],
 'gift-brainrot-pop':['brain-wrapper-left','brain-wrapper-right','brain-wrapper-knot','brain-lobe-left','brain-lobe-right'],
 'gift-larp-cap':['cap-brim','cap-crown','cap-top-button','cap-back-panel','cap-pin'],
 'gift-spook-crystal':['crystal-paper-specter','crystal-specter-tail','crystal-inner-reflection','shard-crown','shard-core'],
 'gift-larp-helmet':['visor','visor-hinge','helmet-peek','helmet-glance','visor-click'],
 'gift-copium-cartridge':['cartridge-valve','cartridge-plunger','cartridge-liquid','cartridge-bubbles','cartridge-needle'],
 'gift-cartridge-rain-check':['valve-wheel','pressure-needle','ember-pulse','umbrella-canopy','rain-drops'],
 'gift-cartridge-second-wind':['valve-wheel','pressure-needle','piston-sleeve','retry-smoke','return-curl'],
 'gift-cartridge-hold-music':['reed-low','reed-middle','reed-high','queue-smoke','dial-needle'],
 'gift-cartridge-panic-button':['safety-cover','release-button','lag-smoke','dial-needle'],
 'gift-cartridge-last-resort':['rose-wheel','dial-needle','shell-shutter','rose-opal','rose-flash']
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
  // Legacy copies share discovery families but use their own part names.
  const has=name=>motion.layers.some(layer=>layer.name===name);
  if(family==='pepe-keycap'&&has('switch-stem'))return press(a.id);
  const preferred=showcaseTracks[a.id]||tapTracks[family];
  let layers=preferred?motion.layers.filter(layer=>preferred.includes(layer.name)):[];
  if(has('chud-head'))layers=[
    track('chud-head',[125,143],{at:.17,rotate:2},{at:.5,rotate:-6,y:2},{at:.83,rotate:1}),
    track('chud-note',[125,184],{at:.31},{at:.59,rotate:4,y:2},{at:.9,rotate:-1}),
    ...motion.layers.filter(l=>l.name==='chud-eyes'||l.name==='chud-brows')
  ];
  else if(family==='chudjak-plush'&&has('left-arm'))layers=[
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
  if(family==='touch-grass-terrarium'&&has('pebble'))layers.push(
    track('dew',[150,116],{at:.17,x:-4,y:-4},{at:.42,x:9,y:10},{at:.67,x:-7,y:-5},{at:.88,x:2,y:2}),
    track('pebble',[119,168],{at:.34},{at:.51,x:-4,y:-5,rotate:-12},{at:.68},{at:.78,x:-1,y:-1}));
  if(!layers.length)layers=motion.layers.slice(0,2);
  return {duration:700,layers};
}
export function objectClip(a,motion,svg){
 const id=a.id,family=a.familyId;
 const concrete=id==='gift-touch-grass-terrarium-concrete-survivor';
 if(!concrete&&!['chudjak-plush','pepe-keycap','midnight-tape','copium-reserve','copium-cartridge','pocket-terminal','egoists-volume'].includes(family))return motion;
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
 if(concrete){
   // The stone dislodges grit. The bead rides the flexing leaf until
   // the cursor lets go, then falls into the crack in the concrete.
   for(const side of [-1,1]){
     const x=112+side*10;
     accent('pebble','behind',`M${x} 166l4-5 4 6-6 2Z`,'#aaa2a0','#50485b',
       cue(side<0?'grit-left':'grit-right',[x+4,165],
         {at:.22,opacity:0},{at:.25,opacity:1,x:4*side,y:-3},
         {at:.31,x:13*side,y:side<0?-16:-10,rotate:74*side,opacity:1},
         {at:.41,x:23*side,y:4,rotate:148*side,opacity:1},
         {at:.44,x:25*side,y:1,rotate:160*side,opacity:.8},{at:.5,x:28*side,y:5,rotate:175*side,opacity:0}));
   }
   modify('dew',()=>track('dew',[150,116],
     {at:.09,x:17,y:25},{at:.36,x:-8,y:-6},{at:.62,x:-4,y:-3},{at:.68,x:9,y:10,scaleY:.78},
     {at:.735,x:3,y:-35,scaleY:1.16},{at:.77,x:0,y:-41},{at:.81,x:-3,y:-34},
     {at:.887,x:-6,y:39,scaleY:1.3},{at:.895,x:-6,y:42,scaleX:1.55,scaleY:.3,opacity:0},
     {at:.935,opacity:0,scaleX:.2,scaleY:.2}));
   accent('pebble','after','M130 158q14 7 28 0M136 155l-4-5m19 5 4-7','none','#dcffff',
     cue('dew-impact',[144,158],{at:.88,opacity:0,scaleX:.25,scaleY:.1},
       {at:.91,opacity:1,scaleX:.73,scaleY:.8},{at:.96,opacity:0,scaleX:1.26,scaleY:1.1}));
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
   const clear=id.endsWith('clear-leader'),splice=id.endsWith('splice-repair');
   // The transport is one separate assembly over a stationary contact shadow.
   const shell=svg.querySelector('[data-part="supply-hub"]')?.parentNode;
   if(shell?.getAttribute?.('data-part')==='tape-shell'||shell?.getAttribute?.('transform')==='rotate(-5 128 128)'){
     shell.setAttribute('data-part','tape-shell');
     layers.push(track('tape-shell',[120,195],{at:.08,y:-2,rotate:-1},{at:.16,y:1},{at:.23},{at:.87},{at:.93,y:-.8,rotate:.3}));
   }
   // The same transport clock drives the marks and both reels. A smaller
   // take-up pack turns faster. The repaired splice briefly catches at centre.
   const travel=splice?[[.1,0],[.35,.46],[.45,.48],[.61,1],[.76,.76],[.95,0]]:
     [[.09,0],[.17,-.035],[.6,1],[.69,.96],[.94,0]];
   for(const [name,angle] of [['supply-hub',clear?97:83],['takeup-hub',clear?125:135]]){
     modify(name,layer=>track(name,layer.origin,...travel.map(([at,t])=>({at,rotate:angle*t}))));
     if(clear){
       const supply=name==='supply-hub';
       const arc=supply?'M54 111q2-12 16-17m-9 17q2-8 10-10':'M154 115q2-11 12-14m-13 21q1 6 9 11';
       accent(name,'behind',arc,'none','#e2ba82',
         cue(name+'-winding',supply?[79,117]:[171,117],...travel.map(([at,t])=>({at,rotate:angle*t,opacity:t>0?.82:0}))));
     }
   }
   for(const [name,length] of [['witness',35],['splice',30],['leader-window',37]]){
     modify(name,layer=>track(name,layer.origin,...travel.map(([at,t])=>({at,x:length*t,y:clear?0:-length*t*.135}))));
   }
   accent('supply-hub','after',clear?'M102 89l6-1 6-.4':'M108 121l5-.7m3-.4 2-.3','none','#f6db9e',
     cue('tape-travel',[111,120],...travel.map(([at,t])=>({at,x:t*29,y:clear?t*2:-4*t,opacity:t>0?.9:0}))));
   modify('transport-pad',layer=>track(layer.name,layer.origin,{at:.06},{at:.16,y:1.4,scaleY:.64},{at:.86,y:1.4,scaleY:.64},{at:.95,y:-.6}));
   modify('reflection',layer=>cue(layer.name,layer.origin,{at:.16,x:-85,opacity:0},{at:.4,x:0,opacity:.75},{at:.68,x:94,opacity:0}));
   if(id.endsWith('night-press')){
     accent('takeup-hub','after','M156 87q5-10 15-8M158 92l8-6M167 84l1 5m-3-2h6','none','#fff3c5',
       cue('foil-glint',[165,86],{at:.58,x:-5,opacity:0},{at:.75,opacity:.98},{at:.92,x:6,opacity:0}));
     accent('takeup-hub','after','M161 139h25m-12 3h19','none','#f8d99f',
       cue('print-sheen',[170,140],{at:.64,x:-65,opacity:0},{at:.8,x:-17,opacity:.93},{at:.92,x:9,opacity:0}));
   }
 }
 if(id==='gift-tank-field-enamel')layers.push(track('braided-line',[86,83],{at:.23},{at:.46,rotate:3.5},{at:.61,rotate:-2.2},{at:.82,rotate:.9}));
 if(id==='gift-tank-field-repair')layers.push(track('carry-bail',[120,90],{at:.3},{at:.58,rotate:1.6},{at:.84,rotate:-.4}));
 if(id==='gift-tank-sight-glass'){
   // The float displaces the surface before returning along the centre guide.
   accent('sight-float','behind','M91 159q15-4 32 0t37-1','none','#ddf4c9',
     cue('surface-wave',[125,159],{at:.23,opacity:0},{at:.45,opacity:.91,rotate:-3,y:2},{at:.61,opacity:.78,rotate:3,y:-1},{at:.77,opacity:.52,rotate:-1},{at:.89,opacity:0}));
 }
 if(id.endsWith('last-excuse')){
   // Air shifts along the two sight glasses in opposite directions before venting.
   for(const [y,sign,color] of [[124,1,'#ffe1a4'],[161,-1,'#c7f0e5']]){
     accent('balance-lever','behind','M101 '+y+'a3 3 0 1 0 6 0a3 3 0 1 0-6 0M112 '+(y+5)+'a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0','none',color,
       cue(sign>0?'amber-pressure':'aqua-pressure',[104,y],{at:.14,x:-19*sign,opacity:0},{at:.23,x:-12*sign,opacity:.7},{at:.37,x:22*sign,opacity:.95},{at:.5,x:-9*sign,opacity:.84},{at:.64,x:5*sign,opacity:.35},{at:.72,opacity:0}));
   }
 }
 if(id.endsWith('it-was-lag')){
   modify('dial-needle',layer=>track('dial-needle',layer.origin,{at:.2,rotate:11},{at:.47,rotate:11},{at:.51,rotate:56},{at:.6,rotate:46},{at:.72,rotate:49},{at:.85,rotate:-3}));
 }
 if(family==='pocket-terminal'){
   const move=(name,origin,...frames)=>modify(name,()=>track(name,origin,...frames));
   const screen=(shape,color,layer)=>accent('display-response','after',shape,color,color,layer);
   if(id.endsWith('greenline')){
     move('peripheral',[108,52],{at:.11,y:-4,rotate:-2},{at:.3,y:15},{at:.36,y:13},{at:.74,y:13},{at:.94,y:-1});
     move('display-response',[122,106],{at:.19,opacity:0},{at:.32,opacity:0},{at:.37},{at:.47,x:8},{at:.6,x:16},{at:.67,x:16,opacity:0},{at:.73,x:16,opacity:1},{at:.82,x:16,opacity:0},{at:.83,opacity:0});
     screen('M122 105h5v3h-5Z M130 105h5v3h-5Z','#b8e7a8',
       cue('disk-read',[122,105],{at:.37,opacity:0,scaleX:.1},{at:.6,opacity:1},{at:.75,opacity:1},{at:.83,opacity:0}));
   }
   if(id.endsWith('amber-relay')){
     // Leave a few pixels inside the slot, even on the second pull.
     move('peripheral',[118,55],{at:.12,y:5},{at:.26,y:-5},{at:.35,y:-5},{at:.5,y:-11},{at:.73,y:-11},{at:.9,y:2});
     move('case-mechanism',[149,44],{at:.12},{at:.26,rotate:76},{at:.35,rotate:76},{at:.5,rotate:123},{at:.73,rotate:123},{at:.9,rotate:-9});
     accent('peripheral','inside','M99 28q9-7 21-4l13-2q-13 3-21 12l-12-1Z','#f4e0b6','#a08161',
       cue('curl',[101,29],{at:.2,opacity:0,scaleY:.12},{at:.34,opacity:1},{at:.53,scaleY:1.45,opacity:1},{at:.7,opacity:1},{at:.83,scaleY:.2,opacity:0}));
     move('display-response',[125,103],{at:.12,opacity:0},{at:.46,scaleX:.4,scaleY:.4,opacity:0},{at:.58,scaleX:1.45,scaleY:1.45},{at:.7,scaleX:1.25,scaleY:1.25});
     screen('M81 115h49v1H81Z','#f6c07e',cue('receipt-progress',[81,115],{at:.12,opacity:0,scaleX:.02},{at:.26,scaleX:.55,opacity:.88},{at:.35,scaleX:.55,opacity:.88},{at:.5,opacity:1},{at:.71,opacity:.9},{at:.85,opacity:0}));
   }
   if(id.endsWith('field-service')){
     // Grow from the antenna socket so it stays seated while extending.
     move('peripheral',[161,56],{at:.1,scaleY:.9},{at:.35,scaleX:1.55,scaleY:1.55},{at:.42,scaleX:1.48,scaleY:1.48},{at:.76,scaleX:1.48,scaleY:1.48},{at:.94,scaleY:.98});
     move('display-response',[140,106],{at:.13,opacity:0},{at:.24,x:-58,opacity:0},{at:.35,x:-58},{at:.71,x:9},{at:.82,x:6});
     accent('display-response','behind','M78 107h13l4-5 5 11 6-20 7 18 4-4h20','none','#b9f0f2',
       cue('scope-trace',[107,107],{at:.32,opacity:0,scaleY:.25},{at:.49,opacity:.94,scaleY:1.24},{at:.64,opacity:1},{at:.8,opacity:0}));
   }
   if(id.endsWith('glass-console')){
     move('case-mechanism',[202,98],{at:.12},{at:.6,rotate:231},{at:.69,rotate:221},{at:.94,rotate:-8});
     move('peripheral',[147,141],{at:.12},{at:.6,rotate:276},{at:.69,rotate:264},{at:.94,rotate:-10});
     move('display-response',[105,111],{at:.15,scaleY:.15},{at:.36,scaleY:1.4},{at:.54,scaleY:.42},{at:.69,scaleY:1.22},{at:.78,scaleY:.85});
     for(const [i,x] of [135,143].entries()){
       const lag=i*.11;
       screen('M'+x+' 117v-15h4v15Z','#dcd0ff',cue('level-'+i,[x,117],
         {at:.14+lag,opacity:0,scaleY:.05},{at:.32+lag,opacity:.94,scaleY:1.32},
         {at:.48+lag,opacity:.9,scaleY:.44},{at:.62+lag,opacity:.82},{at:.84+lag,opacity:0,scaleY:.08}));
     }
   }
 }
 if(family==='egoists-volume'){
   const night=id.endsWith('night-binding'),opal=id.endsWith('opal-frontispiece');
   // Compensate for the slope of the spine as the cover foreshortens.
   const open={scaleX:opal?.12:night?.17:.21,rotate:-5};
   modify('turning-cover',layer=>track(layer.name,[72,52],{at:.14},{at:.37,...open},{at:.7,...open},{at:.89,scaleX:.985},{at:.93,scaleX:.966}));
   modify('cover-fitting',layer=>opal
     ?track(layer.name,[135,83],{at:.12,scaleY:.19},{at:.85,scaleY:.19},{at:.96})
     :track(layer.name,[172,110],{at:.04},{at:.13,rotate:-62},{at:.87,rotate:-62},{at:.96,rotate:3}));
   // The printed leaf is already in the master. A curled flyleaf and turned
   // edge hide it until the page clears the binding, then tuck under the lid.
   const page=(name)=>cue(name,[76,68],{at:.1,opacity:0},{at:.18,opacity:1},{at:.31,opacity:1},
     {at:.44,scaleX:.58,rotate:-3,opacity:1},{at:.56,scaleX:.09,rotate:-6,opacity:1},{at:.6,scaleX:.08,rotate:-6,opacity:0});
   accent('turning-cover','behind','M76 68Q120 49 174 52Q183 118 192 184L91 204Z',night?'#bdcbd1':'#f3e5c8','#a09179',page('leaf-turn'));
   accent('turning-cover','behind','M153 54Q180 99 168 189L192 184Q184 103 174 52Z',night?'#dee5e4':'#fff2d8','#bfad91',page('leaf-curl'));
   modify('ribbon',layer=>track(layer.name,[144,190],{at:.41},{at:.61,rotate:30},{at:.76,rotate:-18},{at:.87,rotate:8},{at:.95,rotate:-3}));
   modify('reading-mark',layer=>track(layer.name,layer.origin,{at:.38,opacity:0},{at:.52,opacity:0,x:-23,y:5},{at:.65},{at:.73,x:1}));
   if(opal)accent('turning-cover','behind','M141 105q-19 10-3 26-23-6-10-22Z','#faf2cb','#e2d6bc',
     cue('mirror-moon',[135,119],{at:.44,x:-4,opacity:0},{at:.58,opacity:1},{at:.69,x:3,opacity:.9},{at:.79,x:5,opacity:0}));
   if(id.endsWith('marginalia'))accent('reading-mark','behind','M102 158l58-9-26 6Z','#a65d4c','#a65d4c',
     cue('pencil-mark',[102,158],{at:.47,opacity:0,scaleX:.04},{at:.64,opacity:.9},{at:.75,opacity:.85},{at:.86,opacity:0}));
 }
 return {duration:Math.max(family==='egoists-volume'?2860:2400,motion.duration),layers};
}
