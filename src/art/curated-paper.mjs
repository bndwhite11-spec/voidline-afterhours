import {gifts} from './gifts.mjs';
import {makeLegacyRevision} from './legacy-rig.mjs';

const join = (name, body, attributes='') => `<g data-part="${name}"${attributes?' '+attributes:''}>${body}</g>`;
const path=(d,fill,stroke='',width=1) => `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const line=(d,stroke,width=1)=>path(d,'none',stroke,width);
const dot=(cx,cy,r,col)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`;
const track=(name,origin,poses,restOpacity)=>({name,origin,frames:[{at:0,...(restOpacity===undefined?{}:{opacity:restOpacity})},...poses,{at:1,...(restOpacity===undefined?{}:{opacity:restOpacity})}]});
const word=(x,y,value,size,color,weight=500)=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${value}</text>`;
const material=(p,name)=>`url(#${p}-${name})`;

// Project a slanted hinge onto its local vertical axis before animating it.
// Only the moving joint scales. Every point on the hinge stays attached.
function hinge(name,body,x,y,degrees){
  return `<g transform="rotate(${degrees} ${x} ${y})">${join(name,`<g transform="rotate(${-degrees} ${x} ${y})">${body}</g>`)}</g>`;
}
const hidden=(name,body)=>join(name,body,'opacity="0"');
function wrapFrom(svg,marker,name){
  const at=svg.indexOf(marker),end=svg.indexOf('</g>',at);
  if(at<0||end<0)throw Error('No attachment for '+name);
  return svg.slice(0,at)+join(name,svg.slice(at,end))+svg.slice(end);
}

// These masters have labelled joints. Join new parts at their original
// stacking boundaries so a reflection stays behind glass and a leaf under its cover.
function beforePart(body,name,insert){
  const tag='<g data-part="'+name+'">';
  if(!body.includes(tag))throw Error('Drawing has no joint '+name);
  return body.replace(tag,insert+tag);
}
function coffee(p) {
  const body=gifts['gift-cup'].body(p);
  const foam=join('cup-foam',path('M94 84Q103 80 112 81Q120 81 126 83Q133 85 140 83Q137 87 130 87Q124 87 118 84Q108 81 99 85Q113 84 116 87Q106 88 94 84Z','#d7bc94')
    +line('M126 88Q134 89 142 85','#b9976b',1.05)+dot(145,83,1.6,'#d8bd96')+dot(148,81.8,.85,'#cdac7d'));
  const mount=body.indexOf('<path d="M169 96h17');
  if(mount<0)throw Error('Cup handle registration changed');
  const heel=path('M85 184Q113 194 146 182L143 191Q116 202 91 194Z','#283e44','#142a30',1)
    +line('M91 192Q113 199 140 192','#949a89',1.35);
  const ripple=hidden('cup-ripple',line('M84 83C88 76 136 74 148 83M96 88Q124 94 148 85','#edd8b7',1.4));
  const shine=hidden('cup-glaze',line('M89 109Q86 136 97 153M100 157l4 4','#f6eed7',2.7));
  const vessel=body.slice(mount).replace('<path d="M66 85',ripple+foam+'<path d="M66 85')
    +line('M93 162Q100 170 108 171M153 148Q153 156 148 162','#8ca7a7',1.1);
  return body.slice(0,mount)+join('cup-contact','<ellipse cx="117" cy="200" rx="33" ry="5" fill="#182c32"/>')
    +'<g transform="translate(0 5)">'+join('cup-lift',heel+vessel+shine)+'</g>';
}
function ticket(p){
  // The coupon is a separate cut panel with its own printed back. A fixed
  // perforated hinge between the two panels is visible from both directions.
  const stock=material(p,'paper'), burgundy='#873e4b', edge='#9a846d';
  const upper='M75 29Q81 29 82 23H173Q174 30 180 30V84Q170 84 170 93Q170 102 180 103V150H75V117Q83 116 83 110Q83 102 75 102Z';
  const stub='M75 151H180V206Q173 205 172 215H83Q82 209 75 208Z';
  const seam=Array.from({length:17},(_,i)=>line('M'+(78+i*6)+' 150.8h2.45','#866d55',1.05)).join('');
  const print=word(86,52,'NIGHT',13,burgundy,750)+word(86,67,'SERVICE',13,burgundy,750)+word(87,81,'AFTERHOURS  /  01',5.8,'#765849',650)
     +line('M87 88h73m-72 2h64','#a56b62',1)
     +word(87,110,'23:56',14,'#4e4942',650)+word(87,121,'LATE DEPARTURE',5.5,burgundy,600)
     +line('M87 133h55m-54 3h42','#92755f',1);
  const upperFace=path(upper,'#b4a487',edge,1.6)+`<g transform="translate(0 -1.8)">${path(upper,stock,edge,1.2)}</g>`
    +line('M79 146V120m.5-21V35q4-.6 6-6h82q3 6 8 8v43m0 28v37','#ad7062',1)
    +print+path('M155 126a5.3 5.3 0 1 0 .01 0Z','#605c52','#a38f70',1.65)
    +line('M149 141h19m-14 2h13','#947652',.8);
  const coupon=path(stub,'#ab987c',edge,1.7)+path('M75 151H180V204Q173 204 171 212H83Q82 206 75 205Z',stock,edge,1.05)
    +line('M79 155v46q6 0 8 7h79q1-4 8-7v-46',burgundy,.9)
    +word(85,170,'ADMIT ONE',9.7,burgundy,700)+word(85,181,'RETURN COUPON',5.7,'#74604f',600)
    +[0,3,5,8,12,15,19,21,25,29,32,36,39,42,47,50,54,58].map((x,i)=>line('M'+(86+x)+' 188v10','#6d5b48',i%3===0?1.8:.9)).join('')
    +word(151,197,'A1',8.3,burgundy,650);
  const clip=path('M155 18Q156 12 163 12H178Q184 12 183 19L180 67Q178 75 171 74Q164 74 164 67L167 31Q168 26 173 26Q177 26 177 31L174 62','#788786','#3f4948',2.4)
    +line('M157 19q0-5 5-5h15q5 0 4 5l-3 47q-.1 6-6 6q-6 0-5-6l3-34q0-4 3-4q3 0 2 4l-2 30','#d8e0d1',2.1);
  // The folded coupon presents a second, upright print to the viewer.
  const reverse=hidden('ticket-reverse',path('M75 151H180V96Q173 97 172 87H83Q82 93 75 94Z',stock,edge,1.6)
    +line('M79 147v-46q6 0 8-9h79q1 5 8 9v46M84 141h85',burgundy,1)
    +word(85,111,'RETURN',9,burgundy,750)+word(85,123,'NIGHT SERVICE',5.5,'#655445',650)
    +line('M86 131h38m-38 3h21','#987455',1)
    +hidden('ticket-seal',line('M149 101a16 16 0 1 1-.1 0M149 104a13 13 0 1 1-.1 0M142 117l5 5 10-11',burgundy,1.8)));
  const shade=hidden('ticket-shade',path('M76 151H179L171 90L88 87Z','#754833'));
  return `<ellipse data-part="ticket-shadow" cx="128" cy="225" rx="62" ry="3.5" fill="#10191d" opacity=".18"/><g transform="rotate(7 128 128)">${upperFace}${shade}${join('ticket-stub',coupon)}${reverse}${seam}${join('ticket-clip',clip)}</g>`;
}
function broadcast(p){
  let body=gifts['gift-last-broadcast'].body(p);
  const glow=join('dial-light',path('M85 96h77v12H85Z','#ffdc94'),'opacity="0"');
  body=body.replace('<path d="m92 97',glow+'<path d="m92 97');
  const index=Array.from({length:12},(_,i)=>
    `<g transform="rotate(${i*30} 160 177)">${line('M160 166.5v1.9',i%3===0?'#e0ddbd':'#80999e',1.15)}</g>`).join('');
  const cone=hidden('radio-cone',dot(110,167,27,'#0c2431')+dot(110,167,19,'#516773')+dot(110,167,9,'#142d37'));
  body=body.replace('<g stroke="#839da2"',cone+'<g stroke="#839da2"');
  // Telescope down the mast axis, keeping the base seated in its collar.
  const mast=body.match(/<g data-part="radio-antenna">([\s\S]*?)<\/g>/);
  if(!mast)throw Error('Radio antenna registration changed');
  body=body.replace(mast[0],hinge('radio-antenna',mast[1],178,83,26.565));
  const tuned=hidden('radio-tuned',dot(160,137,7,'#fbd07633')+dot(160,137,3.5,'#ffe291')+dot(159,136,1.4,'#fff9d7'));
  const sound=hidden('radio-sound',line('M209 148q12 15 0 31m8-37q19 21 0 43','#b4c8bf',3));
  return body.replace('<path data-part="radio-knob"',index+'<path data-part="radio-knob"')+word(85,218,'NIGHT BAND',5.1,'#2e4857',700)+tuned+sound;
}
function lantern(p){
  const original=gifts['gift-night-lantern'].body(p);
  const handle=original.indexOf('<path d="M93 62V32'),panes=original.indexOf('<path d="m75 78 52-17 54 17');
  if(handle<0||panes<handle)throw Error('Lantern loop registration changed');
  const light=join('window-light',path('M79 92l42 12v104l-48-14Z','#f8d388')+path('M137 107l36-12 10 96-46 15Z','#e8b376'),'opacity="0"');
  const rivets=dot(94,57,3.7,'#4e5041')+dot(94,57,2.3,'#bfab78')+dot(161,56,3.2,'#535848')+dot(160.8,55.8,1.8,'#cab587');
  const body=original.slice(0,handle)+join('lantern-loop','<g transform="translate(0 56) scale(1 .87) translate(0 -56)">'+original.slice(handle,panes)+'</g>')+original.slice(panes);
  const pane=hidden('pane-flare',line('M86 119l-4 62M147 113l16-5m-18 76 26-8','#ffe7a3',2.35));
  const floor=hidden('lantern-pool','<ellipse cx="128" cy="234" rx="77" ry="12" fill="#f8c060"/>');
  const wick=wrapFrom(wrapFrom(body,'<path d="M118 178','lantern-fire'),'<path d="M123 177','lantern-core');
  const at=wick.indexOf('<g data-part="lantern-loop">');
  return wick.slice(0,at)+floor+join('lantern-carry',beforePart(wick.slice(at),'lantern-lamp',light+pane)+rivets);
}
function volume(p){
  const paper=material(p,'paper');
  const leaf=hinge('bound-page',
    path('M70 55L160 41L188 186L87 213L69 206Z',paper,'#947f69',1.25)
    +path('M70 55L76 53L95 207L87 212L69 206Z','#a79376')
    +line('M80 59L94 196','#eaddb8',1.15)
    +line('M87 71l51-9m-50 13 36-6m-34 16 54-10m-53 15 46-9m-45 15 51-10m-50 15 37-7m-35 15 49-9m-49 15 41-8m-39 20 48-10m-47 15 36-7m-34 16 42-8','#9a876c',1.25)
    +join('page-tip',path('M174 162L186 185L162 192Q172 175 174 162Z','#efe3c5','#b39c7c',.78)),70,55,-6.2);
  const still=path('M74 58L160 44L187 187L90 213L74 206Z','#c8b695','#97826e',1)
    +line('M87 69l55-10m-54 16 59-11m-58 17 41-8m-37 18 56-10m-55 16 49-9','#ab977c',1.15);
  const spine=path('M56 63L65 58L83 214L77 214Z','#47514c','#283437',.75)+line('M61 87l7-2M64 114l6-2M70 164l6-2','#b9a883',1);
  const source=gifts['gift-ego-volume'].body(p);
  const board=source.indexOf('<g data-part="volume-cover">');
  const close=source.lastIndexOf('</g>');
  if(board<0||close<board)throw Error('Cover registration changed');
  const outside=hinge('volume-cover',source.slice(board+'<g data-part="volume-cover">'.length,close).trimEnd()+source.slice(close+4),52,129,-7.4);
  const shade=hidden('page-shadow',path('M70 55L160 41L188 186L87 213L69 206Z','#543b22'));
  const lining=hidden('inside-cover',path('M43 60L160 31L193 191L63 214Z','#213139','#10161c',2.6)
    +path('M50 65L154 40L183 184L70 205Z',paper,'#8f7452',2)
    +line('M60 72L149 49L174 179L75 196Z','#986554',2));
  return source.slice(0,board)+still+shade+leaf+hinge('volume-inside',lining,52,129,-7.4)+outside+spine;
}
function orbit(p){
  const source=gifts['gift-orbit-mobile'].body(p);
  // The wire cage is a second round stage on the fixed post. The near half of
  // one orbit is painted last; the two planes genuinely occlude one another.
  const hoop=join('inner-orbit',`<ellipse cx="127" cy="138" rx="28" ry="12" transform="rotate(-62 127 138)" fill="none" stroke="#cba977" stroke-width="2"/>`
      +dot(139,115,3.6,'#d6b179')+dot(116,161,2.7,'#a88a61'));
  const ring=path('M90 139C94 123 117 123 139 129Q160 134 168 145Q155 136 137 132Q105 123 90 139Z','#788e91','#5d777d',1)
    +hoop+line('M90 139C88 153 112 161 144 159Q168 157 168 145','#b9c9c5',2.2)
    +dot(128,139,7,'#8b6e4f')+dot(126,137,5.2,'#d6b886')+dot(124,135,1.7,'#f4dfac');
  // Hangers swing at the beam. Their end pieces turn at a second pin.
  const balance=source.lastIndexOf('</g>');
  let rig=source.slice(0,balance).trimEnd()+source.slice(balance+4)+'</g>';
  rig=wrapFrom(rig,'<path d="M66 117','moon-pendant');
  rig=wrapFrom(rig,'<path d="m180 132','satellite-pendant');
  const reflection=hidden('solar-glint',line('M210 133l10-5m-7 10 10-5M166 145l10-5','#eef7d5',2));
  rig=rig.replace('<path d="m192 126',reflection+'<path d="m192 126');
  return beforePart(rig,'mobile-crossbeam',ring);
}
const extras={
 'gift-cup':{body:coffee,storyboard:'The cup lifts clear of its saucer. Coffee tilts against the lift, the crema rolls back and a last ring spreads as ceramic meets ceramic.',motion:{duration:2460,layers:[
   track('cup-lift',[117,194],[{at:.10,rotate:1},{at:.33,x:7,y:-12,rotate:4},{at:.49,x:3,y:-10,rotate:-1.8},{at:.67,x:-1,y:-2,rotate:-2.4},{at:.72},{at:.77,y:-.8,rotate:.7},{at:.82}]),
   track('cup-contact',[117,200],[{at:.1},{at:.33,x:4,opacity:.32,scaleX:1.23},{at:.52,x:2,opacity:.42,scaleX:1.18},{at:.72}]),
   track('cup-coffee',[116,84],[{at:.13,rotate:-1},{at:.34,rotate:-3,scaleY:.87},{at:.53,rotate:2.4},{at:.70,rotate:1.5},{at:.76,scaleY:.88},{at:.85,scaleY:1.04}]),
   track('cup-foam',[116,84],[{at:.14,x:1},{at:.36,x:-9,rotate:-7,scaleX:.83},{at:.58,x:7,rotate:6,scaleX:.94},{at:.75,x:-3,rotate:-3},{at:.88,x:2}]),
   track('cup-ripple',[116,84],[{at:.71,opacity:0,scaleX:.23,scaleY:.3},{at:.8,opacity:.8,scaleX:.68,scaleY:.76},{at:.94,opacity:0,scaleX:1.16,scaleY:1.12}],0),
   track('cup-glaze',[89,134],[{at:.14,opacity:0},{at:.32,x:12,opacity:.76},{at:.54,x:21,opacity:0}],0),
   track('cup-steam-left',[106,61],[{at:.12,rotate:-5,opacity:.6},{at:.34,x:-4,y:-2,scaleY:.87,rotate:-17,opacity:.12},{at:.48,y:-4,scaleY:.73,opacity:0},{at:.52,y:6,scaleY:.35,opacity:0},{at:.76,y:2,scaleY:.84,rotate:11,opacity:.67},{at:.9,rotate:-3}],.46),
   track('cup-steam-right',[132,61],[{at:.21,scaleY:.88,rotate:-3,opacity:.52},{at:.43,y:-4,scaleY:.91,rotate:12,opacity:.25},{at:.62,y:-8,opacity:0},{at:.65,y:6,scaleY:.38,opacity:0},{at:.86,scaleY:.92,rotate:-8,opacity:.62}],.4)]}},
 'gift-ticket':{body:ticket,storyboard:'The perforated coupon folds over to show its printed back. A burgundy validation mark lands, the clip trembles and the stub springs open.',motion:{duration:2420,layers:[
   track('ticket-stub',[128,151],[{at:.10,scaleY:1.04},{at:.27,scaleY:.018},{at:.28,scaleY:.01,opacity:0},{at:.68,scaleY:.01,opacity:0},{at:.69,scaleY:.018},{at:.82,scaleY:1.025},{at:.90,scaleY:.91}]),
   track('ticket-reverse',[128,151],[{at:.27,opacity:0,scaleY:.01},{at:.28,opacity:1,scaleY:.018},{at:.42,opacity:1,scaleY:.97},{at:.52,opacity:1,scaleY:.99},{at:.57,opacity:1,scaleY:.96},{at:.68,opacity:1,scaleY:.018},{at:.69,opacity:0,scaleY:.01}],0),
   track('ticket-seal',[149,117],[{at:.43,opacity:0,scaleX:1.3,scaleY:1.3},{at:.49,opacity:.95,scaleX:.96,scaleY:.96},{at:.53,opacity:.88},{at:.69,opacity:.88}],0),
   track('ticket-shade',[128,151],[{at:.18,opacity:0,scaleY:.02},{at:.32,opacity:.27,scaleY:.55},{at:.43,opacity:.2,scaleY:1.1},{at:.56,opacity:.18},{at:.69,opacity:0,scaleY:.15}],0),
   track('ticket-shadow',[128,225],[{at:.1,opacity:.18},{at:.30,opacity:.045,scaleX:.62},{at:.69,opacity:.055,scaleX:.66},{at:.82,opacity:.2}],.18),
   track('ticket-clip',[168,22],[{at:.11,rotate:-2},{at:.33,rotate:4},{at:.48},{at:.53,rotate:-8},{at:.61,rotate:3},{at:.71},{at:.84,rotate:-3.2},{at:.92,rotate:1}])]}},
 'gift-last-broadcast':{body:broadcast,storyboard:'The mast telescopes out. The tuning wheel searches the amber dial, locks onto a station and the speaker gives two short beats.',motion:{duration:2570,layers:[
   track('radio-antenna',[178,83],[{at:.12,scaleY:.56},{at:.27,scaleY:1.21},{at:.31,scaleY:1.16},{at:.73,scaleY:1.16},{at:.88,scaleY:.96}]),
   track('radio-knob',[160,177],[{at:.13,rotate:-32},{at:.34,rotate:97},{at:.49,rotate:-57},{at:.56,rotate:-39},{at:.75,rotate:-39},{at:.91,rotate:5}]),
   track('radio-needle',[129,103],[{at:.13,x:-9},{at:.34,x:28},{at:.49,x:-16},{at:.56,x:-11},{at:.75,x:-11},{at:.91,x:1}]),
   track('dial-light',[125,104],[{at:.11,opacity:0},{at:.24,opacity:.58},{at:.36,opacity:.24},{at:.55,opacity:.79},{at:.78,opacity:.61}],0),
   track('radio-tuned',[160,137],[{at:.27,opacity:0},{at:.31,opacity:.64},{at:.36,opacity:0},{at:.48,opacity:0},{at:.55,opacity:1},{at:.75,opacity:.94},{at:.84,opacity:0}],0),
   track('radio-cone',[110,167],[{at:.46,scaleX:.7,scaleY:.7,opacity:0},{at:.58,opacity:1},{at:.66,scaleX:.73,scaleY:.73,opacity:.56},{at:.73,opacity:1},{at:.85,scaleX:.76,scaleY:.76,opacity:0}],0),
   track('radio-sound',[206,164],[{at:.54,scaleY:.5,opacity:0},{at:.59,x:3,opacity:.9},{at:.67,x:14,scaleY:1.15,opacity:0},{at:.68,scaleY:.5,opacity:0},{at:.73,x:3,opacity:.8},{at:.84,x:16,scaleY:1.3,opacity:0}],0)]}},
 'gift-night-lantern':{body:lantern,storyboard:'The carrying loop takes the weight of the lantern. A draught leans the flame and washes the smoked panes with honey light before the feet settle.',motion:{duration:2670,layers:[
   track('lantern-carry',[128,56],[{at:.11},{at:.31,y:-6,rotate:6},{at:.55,y:-6,rotate:-5},{at:.74,y:-3,rotate:2.1},{at:.85},{at:.92,rotate:-.3}]),
   track('lantern-loop',[128,56],[{at:.11,scaleY:.6},{at:.27,scaleY:1.03},{at:.64},{at:.87,scaleY:.78},{at:.94,scaleY:1.02}]),
   track('lantern-fire',[126,178],[{at:.12,scaleY:.68},{at:.32,scaleY:1.13,rotate:24},{at:.42,scaleY:.92,rotate:7},{at:.57,scaleX:1.22,scaleY:1.5,rotate:-18},{at:.69,scaleY:1.18,rotate:7},{at:.8,scaleY:.88,rotate:-7},{at:.91,scaleY:1.09}]),
   track('lantern-core',[126,177],[{at:.17,scaleY:.84},{at:.35,scaleY:1.2,rotate:-12},{at:.51,scaleY:.78},{at:.6,scaleY:1.32,rotate:8},{at:.83,scaleY:.82}]),
   track('window-light',[127,174],[{at:.13,opacity:0},{at:.33,opacity:.33},{at:.42,opacity:.15},{at:.57,opacity:.56},{at:.72,opacity:.32},{at:.82,opacity:.13},{at:.9,opacity:.22}],0),
   track('pane-flare',[127,154],[{at:.16,opacity:0},{at:.32,x:6,opacity:.5},{at:.46,x:2,opacity:.16},{at:.57,x:-2,opacity:.94},{at:.72,x:5,opacity:.32},{at:.88,opacity:0}],0),
   track('lantern-pool',[128,234],[{at:.14,opacity:0},{at:.33,x:-18,opacity:.19},{at:.56,x:16,opacity:.39,scaleX:1.12},{at:.78,x:-6,opacity:.12}],0)]}},
 'gift-ego-volume':{body:volume,storyboard:'The cloth board tips past vertical, exposing its lined endpaper. A page curls up at the fore edge, falls back and leaves the bookmark swaying as the cover shuts.',motion:{duration:2880,layers:[
   track('volume-cover',[52,129],[{at:.09,scaleX:.94},{at:.26,scaleX:.015},{at:.27,scaleX:.01,opacity:0},{at:.73,scaleX:.01,opacity:0},{at:.74,scaleX:.015},{at:.89},{at:.93,scaleX:.966}]),
   track('volume-inside',[52,129],[{at:.26,scaleX:.01},{at:.27,scaleX:-.015},{at:.34,scaleX:-.28},{at:.62,scaleX:-.24},{at:.73,scaleX:-.015},{at:.74,scaleX:.01}]),
   track('inside-cover',[52,129],[{at:.26,opacity:0},{at:.27,opacity:1},{at:.73,opacity:1},{at:.74,opacity:0}],0),
   track('page-shadow',[77,122],[{at:.25,opacity:0},{at:.41,opacity:.36,scaleX:.75},{at:.5,opacity:.23,scaleX:.3},{at:.66,opacity:.18,scaleX:.94},{at:.72,opacity:0}],0),
   track('bound-page',[70,55],[{at:.25},{at:.39,scaleX:.72},{at:.51,scaleX:.13},{at:.66},{at:.71,scaleX:.94},{at:.77}]),
   track('page-tip',[172,172],[{at:.18},{at:.32,rotate:-31,scaleX:1.47},{at:.48,rotate:9},{at:.68,rotate:-14},{at:.79}]),
   track('volume-annotation',[176,111],[{at:.12,rotate:-3},{at:.33,rotate:18,x:6},{at:.61,rotate:9,x:4},{at:.87,rotate:-6},{at:.93,rotate:3}]),
   track('volume-bookmark',[154,57],[{at:.25,rotate:2},{at:.51,rotate:-11},{at:.71,rotate:4},{at:.88,rotate:-5},{at:.95,rotate:2}])]}},
 'gift-orbit-mobile':{body:orbit,storyboard:'The brass counterweight rocks at its bearing. The crescent swings ahead of the satellite, sunlight catches its panels and the wire orbit turns over the mast.',motion:{duration:2900,layers:[
   track('mobile-crossbeam',[128,52],[{at:.12,rotate:-7},{at:.36,rotate:13},{at:.61,rotate:-8},{at:.8,rotate:3},{at:.92,rotate:-1}]),
   track('mobile-moon',[59,68],[{at:.15,rotate:10},{at:.4,rotate:-21},{at:.63,rotate:14},{at:.83,rotate:-5},{at:.94,rotate:2}]),
   track('moon-pendant',[59,117],[{at:.21,rotate:14},{at:.44,rotate:-12},{at:.65,rotate:9},{at:.84,rotate:-7},{at:.95,rotate:2}]),
   track('mobile-satellite',[191,44],[{at:.16,rotate:3},{at:.39,rotate:-16},{at:.54,rotate:-4},{at:.68,rotate:11},{at:.86,rotate:-5},{at:.95,rotate:2}]),
   track('satellite-pendant',[191,125],[{at:.26,rotate:-9},{at:.42,rotate:11},{at:.56,rotate:-17},{at:.72,rotate:6},{at:.88,rotate:-4}]),
   track('solar-glint',[193,137],[{at:.36,opacity:0},{at:.45,opacity:1},{at:.53,opacity:0},{at:.68,opacity:0},{at:.74,opacity:.62},{at:.86,opacity:0}],0),
   track('inner-orbit',[127,138],[{at:.12,scaleX:.92,rotate:-8},{at:.3,scaleX:.09,rotate:10},{at:.48,scaleX:-1,rotate:21},{at:.66,scaleX:.09,rotate:8},{at:.81,rotate:-11},{at:.94,rotate:4}])]}}
};
export const curatedPaper=Object.fromEntries(Object.entries(extras).map(([id,revisions])=>[id,makeLegacyRevision(id,gifts[id],revisions)]));
