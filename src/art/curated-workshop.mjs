import {gifts} from './gifts.mjs';
import {telegramCharacters} from './telegram-characters.mjs';
import {telegramObjects} from './telegram-objects.mjs';
import {makeLegacyRevision} from './legacy-rig.mjs';
import {originalCartridgeMotion} from './original-cartridge-motion.mjs';

const master = {...gifts,...telegramObjects,...telegramCharacters};
const stroke = (d,color,width=1) => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
const articulated = (name,origin,poses) => ({name,origin,frames:[{at:0},...poses,{at:1}]});
const glow = (name,origin,opacity,poses) => ({name,origin,frames:[{at:0,opacity},...poses,{at:1,opacity}]});
const clip = (duration,...layers) => ({duration,layers});
const stock = (id,changes) => makeLegacyRevision(id,master[id],changes);

function datedRose(prefix) {
  // Light follows the rim of each moving petal. Attaching the engraving to
  // the petal makes its curvature survive the opening gesture.
  return master['gift-rose'].body(prefix)
    .replace('</g>\n   <g data-part="rose-heart">',stroke('M85 72Q89 63 105 65','#cbd8d7',1.1)+'</g>\n   <g data-part="rose-heart">');
}
const petal = (name,origin,degrees,lag) => articulated(name,origin,[
  {at:.13+lag,rotate:-degrees*.12},{at:.50+lag,rotate:degrees},
  {at:.72+lag,rotate:degrees*.55},{at:.90+lag,rotate:-degrees*.05}
]);

const seraphTracks = ['upper','middle','lower'].flatMap((level,index) => {
  const y = [96,117,140][index],left = [111,109,111][index];
  return [petal('seraph-left-'+level,[left,y],[-16,-12,-8][index],index*.018),
    petal('seraph-right-'+level,[256-left,y],[16,12,8][index],index*.018)];
});
function tankBody(prefix) {
  const vapor='<g data-part="tank-outlet-vapor" opacity="0">'+
    stroke('M209 139q14-6 10-13t7-12','#c0e4d4',3)+stroke('M213 139q16-1 16-10t9-8','#95bcee',1.5)+'</g>';
  return vapor+master['gift-copium-tank'].body(prefix);
}
function meterBody(prefix) {
  return master['gift-aura-meter'].body(prefix)+
    '<path d="M78 88q44-9 81-3l-7 3q-41-3-74 2Z" fill="#eff8f1" opacity=".21"/>';
}
// Preserve the published card, silhouette and miniature. Supplemental light,
// shadow and hinge groups only exist in the detailed performance.
const part=(name,shape)=>'<g data-part="'+name+'">'+shape+'</g>';
const light=(name,shape)=>'<g data-part="'+name+'" opacity="0">'+shape+'</g>';
const detail=(id,decorate,draw=master[id].body)=>(prefix,variant='detail')=>{
  const body=draw(prefix,variant);
  return variant==='detail'?decorate(body):body;
};
function insert(svg,marker,shape){
  const start=svg.indexOf(marker);
  if(start<0||svg.lastIndexOf(marker)!==start)throw Error('Expected one workshop anchor '+marker);
  return svg.slice(0,start)+shape+svg.slice(start);
}
function wrap(svg,name,from,to){
  const start=svg.indexOf(from),end=to?svg.indexOf(to,start+from.length):svg.length;
  if(start<0||end<0)throw Error('Missing joint for '+name);
  return svg.slice(0,start)+part(name,svg.slice(start,end))+svg.slice(end);
}
const flash=(name,origin,start,peak,end,intensity=1)=>glow(name,origin,0,[
  {at:start,opacity:0},{at:peak,opacity:intensity},{at:end,opacity:0}
]);
const glint=(x,y,r)=>'<path d="M'+x+' '+(y-r)+'l2 '+(r-2)+' '+(r-2)+' 2-'+(r-2)+' 2-2 '+(r-2)+'-2-'+(r-2)+'-'+(r-2)+'-2 '+(r-2)+'-2Z" fill="#fffad5"/>';

const noticeFold=(side,x,y,delay)=>glow('chud-note-'+side,[x,y],0,[
  {at:.18+delay,scaleX:.02,opacity:0},{at:.21+delay,scaleX:.09,opacity:1},
  {at:.39+delay,scaleX:1.03,opacity:1},{at:.45+delay,opacity:1},
  {at:.66+delay,opacity:1},{at:.78+delay,scaleX:.1,opacity:1},
  {at:.81+delay,scaleX:.02,opacity:0}
]);
const plush={
  storyboard:'The plush squints, lifts the notice and unfolds both margins. A reflection crosses the glasses as each flap folds away and the slippers tap down.',
  body:detail('gift-chudjak-plush',svg=>insert(svg,'<g data-part="chud-eyes">',
    light('chud-reflection',stroke('M87 96l7-11m1 11 7-11m34 11 7-12m1 11 7-12','#ffffea',3)))),
  motion:clip(2740,
    articulated('chud-head',[125,143],[{at:.13,y:5,rotate:3},{at:.37,rotate:-8,x:-2,y:-6},{at:.57,rotate:-6,y:-4},{at:.72,rotate:4,y:2},{at:.86,rotate:-2}]),
    articulated('chud-brows',[123,75],[{at:.16,y:1},{at:.37,y:-5,rotate:5},{at:.57,y:-4,rotate:-3},{at:.7,y:2}]),
    articulated('chud-body',[127,222],[{at:.14,scaleY:.94,scaleX:1.04},{at:.34,scaleY:1.05},{at:.70,scaleY:1.02},{at:.83,scaleY:.97,scaleX:1.02}]),
    articulated('chud-glasses',[123,90],[{at:.18,y:2},{at:.4,y:5,rotate:-4},{at:.61,y:3},{at:.75,y:-1},{at:.82,y:1}]),
    articulated('chud-eyes',[122,90],[{at:.15,scaleY:.15},{at:.24,x:-4},{at:.44,x:-4},{at:.56,x:4},{at:.71,x:3},{at:.76,scaleY:.13},{at:.83}]),
    glow('chud-reflection',[123,90],0,[{at:.39,x:-2,opacity:0},{at:.47,x:1,opacity:.86},{at:.55,x:5,opacity:0}]),
    articulated('chud-note',[125,184],[{at:.12,y:4,rotate:2},{at:.36,y:-15,rotate:-4},{at:.55,y:-14,rotate:-1},{at:.71,y:-11,rotate:2},{at:.85,y:3},{at:.93,y:-1}]),
    noticeFold('left',81,185,0),noticeFold('right',169,179,.055),
    ...[-1,1].flatMap(side=>{
      const left=side<0,label=left?'left':'right';
      return [
        articulated('chud-hand-'+label,[left?65:179,155],[{at:.12,y:3},{at:.36,rotate:side*15,x:side*4,y:left?-8:-12},{at:.63,rotate:side*11,x:side*3,y:-9},{at:.85,y:3},{at:.93,y:-1}]),
        articulated('chud-shoe-'+label,[left?91:152,211],[{at:.21},{at:.4,rotate:-side*9},{at:.64,rotate:-side*6},{at:left?.80:.85},{at:left?.86:.91,rotate:-side*2}])
      ];
    })
  )
};

const ghost={
  storyboard:'A folded ghost lifts off its shadow. The paper fans out, the eyes blink and a loose corner flutters back into place.',
  body:detail('gift-ghost',svg=>{
    svg=wrap(svg,'ghost-flight','<g data-part="ghost-underfold">');
    svg=wrap(svg,'ghost-shadow','<ellipse cx="131"','<g data-part="ghost-flight">');
    svg=wrap(svg,'ghost-eyes','<ellipse cx="107"','<path d="m121 143');
    svg=wrap(svg,'ghost-corner','<path d="m168 54','<path d="m147 41');
    return insert(svg,'<g data-part="ghost-corner"',light('ghost-fold-light',stroke('M133 114l30 58-28 33','#fffbee',3)));
  }),
  motion:clip(2310,
    articulated('ghost-flight',[128,146],[{at:.11,y:3,scaleY:.94},{at:.37,y:-16,rotate:-4},{at:.59,y:-12,rotate:4},{at:.81,y:2,scaleY:.97},{at:.92,y:-2}]),
    articulated('ghost-eyes',[129,110],[{at:.12,scaleY:.06},{at:.23,scaleY:1.17},{at:.51},{at:.555,scaleY:.07},{at:.61},{at:.67,scaleY:.1},{at:.72}]),
    glow('ghost-shadow',[131,224],1,[{at:.1,scaleX:1.16,opacity:1},{at:.38,scaleX:.64,opacity:.45},{at:.62,scaleX:.7,opacity:.55},{at:.82,scaleX:1.12,opacity:1}]),
    articulated('ghost-underfold',[128,120],[{at:.15,scaleX:.94},{at:.46,scaleX:1.045},{at:.78,scaleX:.96}]),
    articulated('ghost-paper-left',[126,29],[{at:.13,rotate:-5},{at:.36,rotate:7},{at:.62,rotate:2},{at:.83,rotate:-2}]),
    articulated('ghost-paper-right',[126,29],[{at:.17,rotate:5},{at:.42,rotate:-8},{at:.67,rotate:-2},{at:.86,rotate:2}]),
    articulated('ghost-expression',[129,112],[{at:.19,x:-4,y:5},{at:.33,x:-7,y:-5},{at:.54,x:7,y:-3},{at:.77,x:3,y:3}]),
    articulated('ghost-corner',[168,54],[{at:.21},{at:.32,rotate:-27},{at:.42,rotate:9},{at:.55,rotate:-14},{at:.71,rotate:2}]),
    flash('ghost-fold-light',[134,114],.19,.43,.69,.84))
};

const key={
  storyboard:'Two steel jaws slide apart. The glass key sinks into the socket, turns and catches a travelling highlight before the jaws spring shut.',
  body:detail('gift-key',svg=>insert(svg,'<path data-part="key-cut-glint"',
    light('key-traveller',glint(108,111,8))+light('key-bow-light',stroke('M48 70Q59 30 96 40','#e6fffe',3.8)))
    +light('key-contact',stroke('M156 216l11 4 12-4','#ffe185',3))),
  motion:clip(2480,
    articulated('key-clasp-left',[157,216],[{at:.12,x:-8,rotate:-19},{at:.77,x:-8,rotate:-19},{at:.85,x:2,rotate:5},{at:.91,x:-1}]),
    articulated('key-clasp-right',[177,216],[{at:.12,x:8,rotate:19},{at:.77,x:8,rotate:19},{at:.85,x:-2,rotate:-5},{at:.91,x:1}]),
    articulated('key-glass',[159,201],[{at:.12,y:-6,rotate:-3},{at:.29,x:8,y:17},{at:.34,x:8,y:14},{at:.40,x:8,y:16},{at:.55,x:8,y:16,rotate:17,scaleX:.87},{at:.67,x:8,y:16,rotate:12,scaleX:.94},{at:.79,x:5,y:-3,rotate:1},{at:.9,y:2}]),
    glow('key-cut-glint',[102,106],.55,[{at:.24,opacity:.12},{at:.55,opacity:1},{at:.79,opacity:.25}]),
    flash('key-contact',[167,215],.26,.31,.46),
    flash('key-bow-light',[84,71],.21,.41,.52),
    glow('key-traveller',[108,111],0,[{at:.39,opacity:0},{at:.44,opacity:.98,rotate:30},{at:.6,opacity:1,x:49,y:59,rotate:94},{at:.67,opacity:0,x:57,y:68,rotate:117}]))
};

const halo={
  storyboard:'Three enamel fragments strain against their bridges, draw together and light the fractures in sequence. The magnets release with a smaller second pull.',
  body:detail('gift-halo',svg=>svg+
    light('halo-north',stroke('M108 40l8 9-4 6 13 10 7-22','#fff2b2',3)+glint(121,54,10))+
    light('halo-east',stroke('M188 163l-13 4 2 8-14 5','#fff2b2',3)+glint(177,169,9))+
    light('halo-west',stroke('M58 157l10 2-3 11 12 2','#fff2b2',3)+glint(68,166,9))+
    light('halo-inner', '<circle cx="121" cy="126" r="58" fill="none" stroke="#fff1be" stroke-width="3"/>')),
  motion:clip(2550,
    ...[-1,1].map(side=>articulated('halo-'+(side<0?'left':'right')+'-segment',[side<0?61:185,155],[
      {at:.15,x:side*5,rotate:side*4},{at:.32,x:-side*5,rotate:-side*3},{at:.38,x:-side*3,rotate:-side*2},
      {at:.59,x:-side*5,rotate:-side*3},{at:.73,x:side*5,rotate:side*3},{at:.85,x:-side*2,rotate:-side*1.5},{at:.94,x:side*.6}
    ])),
    articulated('halo-bottom-segment',[121,182],[{at:.18,y:6,rotate:3},{at:.38,y:-11,rotate:-2},{at:.44,y:-8},{at:.6,y:-10},{at:.76,y:5},{at:.88,y:-2}]),
    flash('halo-north',[121,54],.26,.33,.55),flash('halo-east',[177,169],.33,.42,.61),flash('halo-west',[68,166],.4,.51,.68),
    glow('halo-inner',[121,126],0,[{at:.46,opacity:0,scaleX:.99,scaleY:.99},{at:.56,opacity:.78,scaleX:.91,scaleY:.91},{at:.74,opacity:0,scaleX:.56,scaleY:.56}]))
};

const orchid={
  storyboard:'The sepals gather around the throat. Two upper petals fan open before the lower pair. The lip uncurls and three pollen grains catch the light.',
  body:detail('gift-orchid',svg=>{
    svg=wrap(svg,'orchid-spire','<path d="M122 111','<g data-part="orchid-upper-left">');
    svg=insert(svg,'<g data-part="orchid-lip">',light('orchid-throat-shadow','<ellipse cx="127" cy="137" rx="21" ry="9" fill="#2b1d39"/>'));
    svg=insert(svg,'<path d="m109 162',light('orchid-lip-light',stroke('M108 165l18 14 16-14','#fff4bd',4)));
    return svg+light('orchid-heart',glint(127,126,10))+
      [0,1,2].map(i=>light('orchid-pollen-'+i,'<circle cx="127" cy="125" r="'+(3-i*.45)+'" fill="#ffe294" stroke="#ba7933" stroke-width=".6"/>')).join('');
  }),
  motion:clip(2640,
    ...[-1,1].flatMap(side=>{
      const name=side<0?'left':'right',lag=side<0?0:.045;
      return [
        articulated('orchid-upper-'+name,[side<0?122:133,119],[
          {at:.15+lag,rotate:-side*14,scaleX:.9},{at:.37+lag,rotate:side*16},{at:.53+lag,rotate:side*10},{at:.7+lag,rotate:side*12},{at:.88+lag,rotate:-side*2}]),
        articulated('orchid-'+name,[side<0?117:138,129],[
          {at:.26+lag,rotate:side*9,scaleX:.94},{at:.49+lag,rotate:-side*17},{at:.66+lag,rotate:-side*12},{at:.91+lag,rotate:side*2}])
      ];
    }),
    articulated('orchid-spire',[128,120],[{at:.13,rotate:8,scaleY:.92},{at:.34,rotate:-7,scaleY:1.09},{at:.56,rotate:4},{at:.83,rotate:-2}]),
    articulated('orchid-lip',[126,137],[{at:.28,scaleY:.79,rotate:6},{at:.56,scaleY:1.14,rotate:-5},{at:.72,scaleY:1.04,rotate:3},{at:.87,scaleY:1.07,rotate:-2}]),
    flash('orchid-throat-shadow',[127,137],.21,.48,.88,.48),
    flash('orchid-heart',[127,126],.31,.45,.58),
    flash('orchid-lip-light',[126,166],.44,.58,.72,.88),
    ...[-1,0,1].map((side,i)=>glow('orchid-pollen-'+i,[127,125],0,[
      {at:.39+i*.045,opacity:0},{at:.51+i*.045,opacity:1,x:side*12,y:-18},
      {at:.66+i*.045,opacity:1,x:side*24+4,y:-44-i*4},{at:.81+i*.045,opacity:0,x:side*40-4,y:-53-i*5}
    ])))
};

const kit={
  storyboard:'The case rocks open. The map and foam prop spring up in order, then the taped helmet lands on the lining with one last wobble of its plume.',
  body:detail('gift-larp-kit',svg=>{
    // The plume inherits the helmet translation, then flexes at its own join.
    svg=wrap(svg,'kit-headpiece','<g data-part="kit-helmet">','<path d="m43 150');
    svg=insert(svg,'<g data-part="kit-map">',light('kit-felt-shadow','<ellipse cx="155" cy="154" rx="39" ry="13" fill="#270f21" transform="rotate(-11 155 154)"/>'));
    svg=insert(svg,'<path d="m150 140',light('kit-tape-flash',stroke('M147 142l36-8','#ffdfa2',4)));
    return insert(svg,'<path d="m78 158',light('kit-map-mark',stroke('M65 130l12 12m-3-13-7 15','#a33424',2.5)));
  }),
  motion:clip(2490,
    articulated('kit-lid',[122,124],[{at:.11,scaleY:.76,rotate:2},{at:.27,scaleY:1.17,rotate:-1},{at:.39,scaleY:1.09},{at:.72,scaleY:1.1},{at:.91,scaleY:.965}]),
    articulated('kit-map',[86,147],[{at:.13,y:2},{at:.32,x:-13,y:-31,rotate:-12},{at:.48,x:-8,y:-25,rotate:3},{at:.62,x:-6,y:-17,rotate:-4},{at:.76,y:3},{at:.85,y:-2}]),
    articulated('kit-foam-sword',[86,180],[{at:.21,y:2},{at:.43,x:6,y:-18,rotate:-13},{at:.52,x:5,y:-12,rotate:-9},{at:.67,y:2,rotate:2},{at:.76,y:-4,rotate:-3},{at:.86}]),
    articulated('kit-headpiece',[165,166],[{at:.31,y:3},{at:.51,x:10,y:-36,rotate:8},{at:.6,x:8,y:-33,rotate:-4},{at:.75,y:3,rotate:2},{at:.82,y:-6,rotate:-2},{at:.9,y:1}]),
    articulated('kit-plume',[163,111],[{at:.33},{at:.47,rotate:-16},{at:.58,rotate:24},{at:.72,rotate:-12},{at:.78,rotate:22},{at:.86,rotate:-10},{at:.93,rotate:5}]),
    glow('kit-felt-shadow',[155,154],0,[{at:.27,opacity:0},{at:.51,opacity:.4,scaleX:.76},{at:.74,opacity:.85},{at:.81,opacity:.35},{at:.89,opacity:0}]),
    flash('kit-map-mark',[71,136],.24,.36,.56),
    flash('kit-tape-flash',[165,136],.4,.56,.69))
};

const segments=['M75 147Q77 124 88 112','M92 108Q103 96 121 95','M127 95Q145 96 155 108','M159 112Q170 124 173 144'];
const meter={
  storyboard:'The needle winds back to zero. Four sections of the dial light in turn, the lamp flares and a loose screw bounces when the needle hits its stop.',
  body:detail('gift-aura-meter',svg=>{
    svg=wrap(svg,'aura-screw','<path d="m207 215','<path d="M78 88');
    svg=insert(svg,'<g data-part="aura-needle">',segments.map((path,i)=>light('aura-step-'+i,
      stroke(path,['#62ccb6','#99d649','#ffc858','#f66e49'][i],6.5)+stroke(path,'#fffacc',1.5))).join(''));
    return svg+light('aura-beacon','<circle cx="78" cy="185" r="17" fill="#a7fb7a" opacity=".2"/><circle cx="78" cy="185" r="7" fill="#c8ff89"/><circle cx="76" cy="182" r="3" fill="#fffde3"/>')+
      light('aura-screw-shadow','<ellipse cx="215" cy="222" rx="8" ry="2" fill="#11191b"/>');
  },meterBody),
  motion:clip(2470,
    articulated('aura-needle',[126,151],[
      {at:.07,rotate:5},{at:.205,rotate:-92,scaleY:.85},{at:.25,rotate:-84,scaleY:.86},
      {at:.33,rotate:-59},{at:.52,rotate:23,scaleY:.9},{at:.59,rotate:11},{at:.66,rotate:19,scaleY:.94},
      {at:.74,rotate:14},{at:.86,rotate:-7},{at:.92,rotate:3},{at:.97,rotate:-1}]),
    glow('aura-beacon',[78,185],0,[{at:.44,opacity:0},{at:.52,opacity:1},{at:.6,opacity:.2},{at:.68,opacity:1},{at:.85,opacity:0}]),
    glow('aura-lamp',[78,185],1,[{at:.2,opacity:.3},{at:.44,opacity:.4},{at:.5,opacity:1}]),
    ...segments.map((_,i)=>glow('aura-step-'+i,[126,151],0,[
      {at:.245+i*.072,opacity:0},{at:.30+i*.072,opacity:1},{at:.7-i*.025,opacity:1},{at:.91-i*.04,opacity:0}
    ])),
    articulated('aura-screw',[214,213],[{at:.51},{at:.6,x:7,y:-16,rotate:109},{at:.69,x:10,rotate:176},{at:.75,x:7,y:-5,rotate:116},{at:.82,x:3,rotate:60},{at:.94,rotate:-7}]),
    flash('aura-screw-shadow',[215,222],.5,.69,.84,.6))
};

const reserve={
  storyboard:'The wheel spins, the hand advances and a bubble rises in the jade glass. Two puffs curl out of the flexing hose as the pressure drops.',
  body:detail('gift-copium-tank',svg=>{
    svg=wrap(svg,'tank-hose','<path d="M154 64','<path d="M99 77');
    // Spin in the wheel plane before foreshortening it back to the drawn ellipse.
    const spokes='<path d="m100 36 46 2m-23-8v14" stroke="#b8b68b" stroke-width="3"/>';
    svg=svg.replace(spokes,'<g transform="translate(123 37) scale(1 .32)">'+
      part('tank-spokes','<g transform="scale(1 3.125) translate(-123 -37)">'+spokes+'</g>')+'</g>');
    return svg+light('tank-foam','<circle cx="117" cy="98" r="4" fill="#e1ffd6" opacity=".75"/><circle cx="129" cy="105" r="2.8" fill="#f0ffbb"/>')+
      light('tank-cloud',stroke('M205 149q-6 11 5 14t12 13q9-8 3-16t-14-11','#adf2e2',5)+stroke('M209 153q9 8 18 9t8 8','#e7ffd0',2));
  },tankBody),
  motion:clip(2630,
    articulated('tank-spokes',[0,0],[{at:.1,rotate:-12},{at:.31,rotate:140},{at:.42,rotate:176},{at:.62,rotate:176},{at:.85,rotate:-9},{at:.93,rotate:4}]),
    articulated('tank-gauge',[174,96],[{at:.12,rotate:-11},{at:.35,rotate:55},{at:.43,rotate:40},{at:.49,rotate:49},{at:.67,rotate:-83},{at:.75,rotate:-58},{at:.89,rotate:9},{at:.95,rotate:-3}]),
    articulated('tank-valve',[123,37],[{at:.09,y:1},{at:.31,y:-4},{at:.59,y:-4},{at:.77,y:-1},{at:.88,y:1}]),
    articulated('tank-hose',[154,64],[{at:.28},{at:.43,rotate:4},{at:.5,rotate:-6},{at:.57,rotate:3},{at:.66,rotate:-4},{at:.8,rotate:1}]),
    glow('tank-bubble',[114,120],1,[{at:.17,opacity:1,scaleX:1.15,scaleY:.91},{at:.34,x:10,y:-12,opacity:1},{at:.48,x:4,y:-25,opacity:1,scaleX:1.4,scaleY:1.35},{at:.52,x:4,y:-29,opacity:0},{at:.63,y:5,opacity:0,scaleX:.1,scaleY:.1},{at:.85,opacity:1,scaleX:1.1,scaleY:1.1}]),
    glow('tank-foam',[117,98],0,[{at:.45,opacity:0},{at:.51,opacity:1},{at:.68,opacity:0,y:-9,scaleX:1.8}]),
    glow('tank-outlet-vapor',[210,139],0,[{at:.42,opacity:0,scaleX:.5,scaleY:.4,y:9},{at:.55,opacity:.94,y:8},{at:.72,opacity:.4,x:5,y:-2},{at:.81,opacity:0,x:11,y:-14}]),
    glow('tank-cloud',[210,149],0,[{at:.54,opacity:0,scaleX:.35,scaleY:.35},{at:.65,opacity:.78,x:2},{at:.79,opacity:.22,x:8,y:-4},{at:.86,opacity:0,x:13,y:-12}]))
};

const wallet={
  storyboard:'The clasp opens and the ceramic device rises out of its felt seat. Its lock reflects in the lid before the device seats and the clasp snaps back.',
  body:detail('gift-cold-wallet',svg=>{
    svg=wrap(svg,'wallet-device','<path d="m92 150','<path d="m68 132');
    svg=insert(svg,'<g data-part="wallet-device">',light('wallet-seat','<path d="m89 155 73-17 17 22-72 19-18-15Z" fill="#07151b"/>'));
    svg=insert(svg,'<path d="m57 66',light('wallet-echo',
      '<g transform="rotate(-11 123 77)"><rect x="110" y="70" width="26" height="18" rx="3" fill="#9ae8df"/>'+
      stroke('M115 70v-5a8 8 0 0 1 16 0v5','#9ae8df',4)+stroke('M123 77v5','#24484a',3)+
      stroke('M91 78h12m38 0h12','#69a9ae',2)+'</g>'));
    return insert(svg,'<g data-part="wallet-display">',light('wallet-screen','<path d="m107 146 35-9 9 15-36 10Z" fill="#53e4e6"/>'));
  }),
  motion:clip(2560,
    articulated('wallet-clasp',[149,191],[{at:.09,rotate:5},{at:.2,rotate:-47,y:3},{at:.76,rotate:-47,y:3},{at:.86,rotate:7},{at:.93,rotate:-3}]),
    articulated('wallet-lid',[123,119],[{at:.13,scaleY:.84},{at:.32,scaleY:1.15},{at:.4,scaleY:1.09},{at:.71,scaleY:1.1},{at:.86,scaleY:.96}]),
    articulated('wallet-device',[130,148],[{at:.2},{at:.43,y:-25,rotate:9},{at:.56,y:-22,rotate:7},{at:.66,y:-18,rotate:5},{at:.77,y:2},{at:.83,y:-3},{at:.9}]),
    glow('wallet-display',[130,148],1,[{at:.22,opacity:.4},{at:.36,opacity:1,scaleX:1.1,scaleY:1.1},{at:.57,opacity:1},{at:.7,opacity:.35}]),
    glow('wallet-echo',[123,77],0,[{at:.35,opacity:0,y:10,scaleX:.5,scaleY:.45},{at:.48,opacity:.94},{at:.61,opacity:.8},{at:.73,opacity:0,y:7,scaleY:.56}]),
    flash('wallet-screen',[130,148],.28,.42,.72,.65),flash('wallet-seat',[132,157],.22,.5,.79,.85))
};

export const curatedWorkshop = {
  'gift-chudjak-plush':stock('gift-chudjak-plush',plush),
  'gift-rose':stock('gift-rose',{body:datedRose,motion:clip(1840,
    petal('rose-petal-crown',[129,101],-7,0),petal('rose-petal-back',[126,100],-9,.03),
    petal('rose-petal-right',[130,102],12,.015),petal('rose-petal-left',[129,108],-11,.02),
    petal('rose-petal-front-right',[128,111],9,.045),petal('rose-petal-front-left',[129,111],-10,.05),
    articulated('rose-leaf',[136,167],[{at:.33,rotate:-3},{at:.60,rotate:4}]),
    glow('rose-reflection',[128,92],.45,[{at:.28,opacity:.16},{at:.57,opacity:.87},{at:.82,opacity:.25}]))}),
  'gift-ghost':stock('gift-ghost',ghost),
  'gift-seraph':stock('gift-seraph',{motion:clip(1740,...seraphTracks,
    glow('seraph-core-glint',[128,121],.55,[{at:.3,opacity:.27},{at:.59,opacity:.98},{at:.8,opacity:.64}]))}),
  'gift-key':stock('gift-key',key),
  'gift-halo':stock('gift-halo',halo),
  'gift-orchid':stock('gift-orchid',orchid),
  'gift-larp-kit':stock('gift-larp-kit',kit),
  'gift-aura-meter':stock('gift-aura-meter',meter),
  'gift-copium-tank':stock('gift-copium-tank',reserve),
  'gift-cold-wallet':stock('gift-cold-wallet',wallet),
  'gift-copium-cartridge':stock('gift-copium-cartridge',originalCartridgeMotion)
};
