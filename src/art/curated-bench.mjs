/** Revisions of the existing free Workshop objects. The v32 optical marks and
 * physical pivot conventions remain useful; the new moving bodies have no raster.
 */
import {studioObjects} from './studio-objects.mjs';
import {legacyPresentations} from '../collectibles/legacy-presentations.mjs';

const p=(d,fill,attrs='')=>`<path d="${d}" fill="${fill}" ${attrs}/>`;
const l=(d,c,w=1.5,attrs='')=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${attrs}`);
const e=(x,y,rx,ry,c,attrs='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${attrs}/>`;
const g=(name,shape,attrs='')=>`<g data-part="${name}" ${attrs}>${shape}</g>`;
const tx=(x,y,label,size,fill,attrs='')=>`<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" fill="${fill}" ${attrs}>${label}</text>`;
const paint=(prefix,name)=>'url(#'+prefix+'-'+name+')';
const colors={
  brass:['#f9e8b5','#d7b46c','#b59251','#8d673c','#cdad73'],smoke:['#7f9999','#546467','#38484c','#263b3f'],
  nickel:['#d4ded5','#a9bab7','#5b7179','#9caaa9','#526872'],petrol:['#577376','#38585d','#243f48','#15303a'],
  paper:['#fff2ce','#eadcba','#d7c7a8','#c3ad8e'],wax:['#d88971','#ad5d53','#853e42','#632c37'],
  cap:['#eee5cc','#d6d0b6','#b6b49f','#9c9d8e'],amber:['#e8b878','#cb965a','#a27449','#755342']
};
function defs(id,kinds,extra=''){
 return '<defs>'+kinds.split(' ').map(name=>'<linearGradient id="'+id+'-'+name+'" x1="0%" y1="0%" x2="70%" y2="100%">'+colors[name].map((c,i)=>'<stop offset="'+Math.round(i*100/(colors[name].length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('')+extra+'</defs>';
}
const shadow=(x,y,rx)=>e(x,y,rx,4,'#0c151a','opacity=".38"')+e(x,y-.6,.7*rx,2.1,'#0c151a','opacity=".30"');
const layer=(name,origin,frames)=>({name,origin,frames:[{at:0},...frames,{at:1}]});
// New highlights, contact shadows and mechanical cutaways are invisible in
// the resting pose. Keep them out of the poster entirely.
const transient=(variant,name,markup)=>variant==='card'?'':g(name,markup,'opacity="0"');
const screw=(x,y)=>e(x,y,3.05,3.05,'#273538')+e(x-.3,y-.4,2.45,2.4,'#aebdb4')+l('M'+(x-1.35)+' '+(y+.7)+'l2.45-1.8','#536064',.9);

const tapeBody='M28 50Q20 50 20 59V190Q20 201 31 202H224Q235 202 235 191V59Q235 50 225 50Z';
function cassette(id,variant) {
 const metal=paint(id,'smoke'),detail=variant!=='card';
 const wall=p(tapeBody,metal,'stroke="#536768" stroke-width="2"')+
  p('M29 53H224Q231 54 231 60V188Q231 195 223 195H31Q24 195 24 188V60Q24 54 29 53Z','#314348','stroke="#82918d" stroke-width="1.25"')+
  p('M24 178v12q0 7 8 7h190q7 0 9-4l-3 7H29q-7-1-7-8Z','#223139')+
  l('M29 57h191m-194 7v108','#8b9e98',1.25)+l('M40 196h175','#78908c',1.2);
 const label=p('M34 64H221v41H34Z','#a9cfcd','stroke="#2a424a" stroke-width="1.5"')+
  p('M35 98h185v7H35Z','#99b9b8')+l('M39 96h164','#50737a',1.2)+
  tx(42,81,'AFTERHOURS',12,'#2c4950','font-weight="700" letter-spacing="1.5"')+
  tx(43,92,'MIDNIGHT MIX',5.6,'#496367','letter-spacing="1.3"')+tx(199,91,'A',20,'#365358','font-weight="700"');
 const opening=p('M43 110H212l7 9v28l-5 6H41l-5-6v-29Z','#1a282d','stroke="#748a86" stroke-width="1.4"')+
  l('M40 119l4-5h83m80 0h4l4 5','#adbfaf',1);
 function reel(x,radius,name){
  const teeth=Array.from({length:6},(_,i)=>p('M-2-8.8H2l.4 3.9-4.8.1Z','#d5d5bb','transform="rotate('+i*60+')"')).join('');
  // A narrow registration mark reveals how far the hub has turned even
  // when six similar sprocket teeth make a whole turn hard to see.
  const winding=g(name+'-pack',e(x,131,radius,radius,'#584b3b')+
    e(x,131,radius-1.8,radius-1.8,'none','stroke="#8c7a59" stroke-width=".8"'));
  const hub=e(0,0,10.1,10.1,'#ded9bb')+e(0,0,8.7,8.7,'#324143')+teeth+e(0,0,3.3,3.3,'#223135')+
    transient(variant,name+'-index',l('M0 -6V-11M-3 -13Q0 -14 4 -13','#fff2bd',2));
  return winding+e(x,131,11,11,'#334347')+g(name,'<g transform="translate('+x+' 131)">'+hub+'</g>');
 }
 const packs=reel(79,20,'reel-left')+reel(177,16,'reel-right')+p('M102 121h52v18h-52Z','#85968a','stroke="#435653" stroke-width="1.4"')+
  p('M106 124h44v12h-44Z','#a3a699')+l('M107 133h40','#726e60',1)+
  g('tape-span',l('M95 145q35 1 64-2','#ab966e',1)+
   transient(variant,'leader-splice',l('M122 145h11','#f9dda0',2.5)+l('M129 144l-2 2','#573e2d',1.2)));
 const meter=Array.from({length:7},(_,i)=>transient(variant,'level-'+i,
   p('M'+(108+6*i)+' 134v-9h4v9Z',i>4?'#fbab68':'#345e53'))).join('');
 const rail=p('M76 159h103l13 31H63Z','#4b6264','stroke="#253a3f" stroke-width="1.4"')+
  l('M68 185l10-22h98l9 22','#859994',1.35)+[79,104,153,177].map((x,i)=>e(x,184,i===0||i===3?4.2:3.2,3.9,'#27383a')).join('')+
  p('M113 179h30v8h-30Z','#26383b')+l('M115 179h26','#99a8a0',1.1);
 // A small transport window reveals the pressure rollers. The tape
 // bows between them as the drive reverses, then pulls taut again.
 const roller=(name,x)=>g(name,e(x,171,6,6,'#aa8f68')+e(x,171,4,4,'#2e3433')+
   l('M'+(x-4)+' 171h8','#e9cf9b',1.8)+e(x,171,1.8,1.8,'#fff3cf'));
 const transport=transient(variant,'transport',
   p('M81 164H174L181 179H75Z','#192f33')+
   roller('roller-supply',88)+roller('roller-takeup',168)+
   g('ribbon',l('M88 165Q128 174 168 165','#f7c381',1.65)+
     g('ribbon-light',l('M121 169.5h14','#fffcdd',2.2))));
 const wear=detail?l('M42 164l11-1m-8 5 6-.4m145 10 10-2m-23-90h9','#aeb9a6',.8)+l('M33 146v5m161 37 5 1','#788a82',.8):'';
 return defs(id,'smoke')+shadow(130,208,79)+wall+label+opening+packs+meter+rail+transport+wear+
  [[29,59],[226,59],[29,189],[226,189]].map(a=>screw(...a)).join('');
}
const starPath='M128 25L154 99 234 99 170 148 195 226 128 179 62 226 86 148 22 99 102 99Z';
function star(id,variant){
 const points=[[128,25],[154,99],[234,99],[170,148],[195,226],[128,179],[62,226],[86,148],[22,99],[102,99]];
 const facets=['#f3d77d','#c0984e','#f5d684','#c2984c','#e5c270','#ae8641','#f7db8a','#c6a057','#e6c16a','#fae29a'];
 const planes=points.map(([x,y],i)=>p('M128 130L'+x+' '+y+' '+points[(i+1)%10].join(' ')+'Z',facets[i])).join('');
 const edge=p(starPath,paint(id,'brass'),'stroke="#886d46" stroke-width="3" stroke-linejoin="round" transform="translate(1.6 5)"');
 const score=l('M128 30v88m34 36 23 52M72 211l14-47m-47-61 49 4','#fff0b4',1.25);
 const hatch=variant==='card'?'':l('M129 39l2 9m56 162 2 7m-111-2 5-15m124-88-6 2','#fce8a5',1.1);
 const sheen=g('polish',p('M52 77l8-4 125 114-9 3Z','#fff2c2')+p('M66 72l2.5-1 124 113-3 .7Z','#fff9d6'),'opacity="0"');
 const left=transient(variant,'west-facet',p('M128 25V130L102 99ZM128 130 62 226 86 148ZM128 130 22 99 102 99Z','#fff4bb'));
 const right=transient(variant,'east-facet',p('M128 25 154 99 128 130ZM128 130 234 99 170 148ZM128 130 195 226 128 179Z','#975b2e'));
 const pinpoint=transient(variant,'corner-glint',p('M218 81 221 96 234 99 221 102 218 119 215 102 201 99 215 96Z','#fffad6'));
 return defs(id,'brass','<clipPath id="'+id+'-face">'+p(starPath,'white')+'</clipPath>')+g('star-shadow',shadow(128,235,48))+
  g('star',edge+p(starPath,paint(id,'brass'),'stroke="#ae8e50" stroke-width="1.6" stroke-linejoin="round"')+planes+left+right+score+hatch+
   '<g clip-path="url(#'+id+'-face)">'+sheen+'</g>'+pinpoint);
}

const envelopeShape='M38 98Q38 94 43 94H211Q216 94 216 100V192Q216 196 210 196H45Q38 196 38 190Z';
function letter(id,variant){
 const paper=paint(id,'paper'),back=p(envelopeShape,'#b79c7d','stroke="#917c68" stroke-width="2"');
 const inside=g('gummed-flap','<g transform="translate(0 190) scale(1 -1)">'+p('M40 97Q42 95 48 95H208Q214 96 214 98L136 153Q128 160 118 153Z','#dbc7a3')+
  p('M48 98L123 149Q129 152 133 148L207 98 130 139Z','#b8a98b')+l('M48 98l76 52q4 2 8 0l76-52','#dcd5b1',1.3)+'</g>','opacity="0"');
 const note='<g clip-path="url(#'+id+'-pocket)">'+g('insert',p('M51 109l1-8 144-2 7 8v102H53Z','#dfe3cf','stroke="#9ca89b" stroke-width="1.2"')+
  l('M61 109h56m8 0h14m-77 6h98m-98 5h53m48-13 24-.4','#8caaaa',1.2)+
  g('stamp-corner',p('M181 104l10-.5.1 11-10 .9Z','#aebcb2')+l('M183 111l2-4 3 4','#dde3ce',1)+
   transient(variant,'folded-corner',p('M172 101 197 100 201 121Z','#bfc8b6')+p('M172 101 201 121 177 117Z','#fff6dd','stroke="#abb9a7"')))+
  transient(variant,'imprint',l('M63 127H112M63 133H97M64 139H125','#749792',1.4)+
    l('M134 132h10l4-6 7 14 7-23 5 15h14','#b15454',2.5)))+'</g>';
 const under=transient(variant,'fold-shadow',p('M47 99H209L140 160Q128 169 115 159Z','#754c44'));
 const pocket=p('M39 96L123 144Q128 147 134 144L214 96 214 191Q214 195 209 195H45Q39 194 39 189Z',paper)+
  p('M40 189l69-61 18 16 22-15 64 60Z','#dec9a5')+l('M42 189l66-59m42 2 61 57','#b69e81',1.5)+
  l('M45 189l60-54m49 2 55 50','#f2dfb9',1);
 const stamp=p('M111 130Q113 120 124 119Q129 115 137 119Q146 120 146 130Q150 138 142 144Q135 151 124 147Q115 148 111 140Q106 136 111 130Z',paint(id,'wax'),'stroke="#733b3c" stroke-width="1.2"')+
  e(128.8,134,12.5,10.8,'#98504d','stroke="#d38468" stroke-width=".9"')+
  p('M120 130l8 10 8-12-6 4-3 4-4-5Z','#cf826a')+
  l('M118 137q1 3 4 4m10-19q7-1 10 5','#efb093',1.4);
 const flap=g('seal-flap',p('M40 95H214L135 151Q128 156 119 151Z','#f2ddba','stroke="#b6a084" stroke-width="1.4"')+
  p('M44 97l77 48q6 4 12 0l75-48-80 43Z','#ead2aa')+
  g('wax',stamp+transient(variant,'wax-light',l('M112 134q1-12 14-14','#fff2bf',2.1))));
 const paperTooth=variant==='detail'?l('M49 175l5-4m.8 1.5 5-4m129-15 5-4m-144 31 7-6m115 12 13 .3','#cfb48e',1):'';
 return defs(id,'paper wax','<clipPath id="'+id+'-pocket">'+p('M0 0H256V177H0Z','white')+'</clipPath>')+shadow(132,202,63)+'<g transform="rotate(-6 128 143)">'+back+inside+note+pocket+paperTooth+under+flap+'</g>';
}
function coin(id,variant){
 const metal=paint(id,'brass'),field=paint(id,'petrol');
 const reeding=Array.from({length:23},(_,i)=>{const a=(i*6+18)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return l('M'+(131+75*c).toFixed(1)+' '+(132+80*s).toFixed(1)+'l3.1 2.4','#866746',1.15);}).join('');
 const grain=Array.from({length:42},(_,i)=>{const a=i*Math.PI/21;return e((126+60.2*Math.cos(a)).toFixed(1),(127+65.1*Math.sin(a)).toFixed(1),1.05,1.05,'#c5ae79');}).join('');
 const edge=e(131,133,77,82,metal,'stroke="#8b7355" stroke-width="1.8"')+reeding+
  e(126,127,77,82,metal,'stroke="#b79c67" stroke-width="1.2"')+
  e(126,127,71,76,'#655a46')+e(126,127,68,73,field,'stroke="#c9ad74" stroke-width="1"')+
  e(126,127,56,58,'#354e50','stroke="#789594" stroke-width="1.4"')+e(126,127,52,54,'#29434a');
 const cube=p('M125 86L160 105 161 144 125 165 91 146 91 107Z','#203740','stroke="#162a32" stroke-width="1.6" transform="translate(2.2 3.4)"')+
  p('M91 106L125 85 161 105 125 126Z','#f1d8a0')+
  p('M91 106L125 126V164L91 145Z','#acb4a6')+p('M125 126L161 105v39l-36 20Z','#768e91')+
  l('M94 106l31-18 31 17m-32 24v31','#ffedbe',1.6)+l('M129 126l28-16v31','#b6c6bb',1.25);
 const serial=variant==='detail'?tx(126,184,'BLOCK ZERO',5.7,'#e1d2a6','text-anchor="middle" letter-spacing="1.2"'):'';
 const flash=g('rim-light',l('M58 108q7-30 29-45','#fff0c8',3),'opacity="0"');
 // The edge is a second relief behind the face. Expose its grooves only
 // while the medal is turning, then align them again under the original rim.
 const milled=transient(variant,'milled-edge',e(133,132,77,81,metal)+
  Array.from({length:19},(_,n)=>{
    const angle=(n-9)*.14,x=133+76*Math.cos(angle),y=132+80*Math.sin(angle);
    return l('M'+x.toFixed(1)+' '+y.toFixed(1)+'h-40','#8d6032',2);
  }).join(''));
 const flank=transient(variant,'cube-flank',p('M125 126L161 105v39l-36 20Z','#8cedde')+
    l('M127 129l30-18m-30 19v29','#e4ffe8',2));
 return defs(id,'brass petrol')+g('coin-shadow',shadow(132,218,46))+
   g('medal',milled+edge+grain+g('relief',cube+flank)+serial+flash);
}
const keyShape='M44 92Q45 85 55 84L176 65Q184 63 190 69L205 84Q208 87 209 94L218 128Q220 134 213 138L80 161Q72 162 67 158L42 142Q38 140 38 134Z';
function key(id,variant){
 const metal=paint(id,'nickel'),amber=paint(id,'amber'),cap=paint(id,'cap');
 const terminals=p('M65 177l8 2-1 24-6 5-2-3Z M182 159l6 2v30l-6 5-2-2Z',paint(id,'brass'))+l('M68 186v14m115-28v18','#f4ce94',1.3);
 const socket=p('M40 157l19-16 142-24 19 13 4 32-12 15-140 27-35-19Z',metal,'stroke="#5e7376" stroke-width="1.8"')+
  p('M38 175l35 18 141-26-3 9-139 27-35-18Z','#3d5057')+l('M42 174l32 16 138-25','#b8c1b5',2)+
  p('M59 157l6-7 125-22 11 6-4 19-124 27-15-9Z','#293a3f');
 const fixture=variant==='detail'?tx(122,184,'SWITCH',5.6,'#c7c9ad','letter-spacing="1.4" transform="rotate(-10 122 184)"')+
  l('M50 172l13 7m118-21 16-3','#a7b1a3',1.2):'';
 const switchPart=g('switch',p('M66 140l106-19 16 7-1 31-107 20-14-12Z',amber,'stroke="#866e54" stroke-width="1.3"')+
  p('M68 140l108-20 12 8-106 20Z','#deb97b')+p('M117 135l4-2v-8l8-2 5 2v8l12-2 4 5-13 4v8l-9 3-4-3v-5l-8 2-7-3Z','#f3d3a1')+
  l('M82 155l99-19m-97 25 94-18m-90 22 86-16','#f0d19e',1.35));
 const bezel=p(keyShape,cap,'stroke="#777d74" stroke-width="1.9"')+
  p('M40 131l25 17q6 4 13 2l135-23 5 5q2 4-6 6L79 162q-7 1-13-3l-25-17Z','#acac98')+
  p('M49 94q1-4 8-5l119-18q5-1 9 3l15 12q3 3 .2 8l-2 23q-1 4-7 6L76 145q-5 1-9-3l-18-13q-4-3-4-8Z','#d9d7bb','stroke="#b0b19f" stroke-width="1.3"')+
  l('M52 93l119-18m-125 46 1-16m29 42 129-23','#f5e9cb',1.8)+l('M72 155l4 3 51-9','#c6c6ae',1.2);
 const glyph='<g transform="rotate(-9 127 110)">'+tx(72,119,'Tab',23,'#515a54','font-weight="500"')+
  l('M158 98v8m-3-5h-17m3.5-4-4 4 4 4m-2 6v7m2.5-3h15m-3-3 3.5 3-3.5 3.5','#6b7163',1.55)+'</g>';
 const scuff=variant==='detail'?l('M60 125l4.6 2.4m-4 .4 2.5 1.3m118-31 5-1m-18 21 6-1m-12 13 8-1.5','#a8aa94',1.2)+
  l('M52 123l2 2m143-28-1 5','#faf0d6',1.5):'';
 const coil=transient(variant,'spring',
  l('M122 175q-8-2-2-4l20-6q5-2-1-4l-19-1q-6-1 0-4l19-6q6-2 0-4l-18-1q-5-2 1-4l15-4','#41372f',4)+
  l('M121 171l19-6m-20-9 19-6m-17-9 15-4','#ffedbd',2.3));
 const circuit=transient(variant,'contact',
  l('M67 204l1-15m116 2v-20M79 188l24-5m49-9 24-4','#ffcc66',3));
 const arrows=transient(variant,'tab-indicator',
   l('M139 110h21m-6-5 6 5-6 5m10-10v10','#fff7ba',3,'transform="rotate(-9 127 110)"'));
 return defs(id,'cap brass amber nickel')+shadow(140,209,62)+terminals+socket+fixture+switchPart+coil+circuit+
  g('keycap',bezel+glyph+scuff+arrows);
}

// These are two views of one tape path. Both reels transport the same
// length, with the smaller reel covering 20/16 as much angular distance.
const shuttle=[[.09,-15],[.17,12],[.34,201],[.48,341],[.52,347],[.59,335],[.79,53],[.89,-10],[.96,2]];
const tapeMotion={duration:2720,layers:[
 ...[['left',79,1],['right',177,1.25]].map(([side,x,ratio])=>
    layer('reel-'+side,[x,131],shuttle.map(([at,angle])=>({at,rotate:angle*ratio})))),
 ...[['left',79,-.115],['right',177,.165]].flatMap(([side,x,delta])=>[
    layer('reel-'+side+'-pack',[x,131],shuttle.map(([at,angle])=>{
      const diameter=1+delta*angle/347;
      return {at,scaleX:diameter,scaleY:diameter};
    })),
    layer('reel-'+side+'-index',[0,0],[{at:.05,opacity:0},{at:.14,opacity:1},{at:.84,opacity:1},{at:.97,opacity:0}])
 ]),
 layer('transport',[128,171],[{at:.065,opacity:0},{at:.16,opacity:1},{at:.84,opacity:1},{at:.95,opacity:0}]),
 ...[['roller-supply',88],['roller-takeup',168]].map(([name,x])=>
   layer(name,[x,171],shuttle.map(([at,angle])=>({at,rotate:angle*2.5})))),
 layer('ribbon',[128,165],[{at:.1,scaleY:1.14},{at:.2,scaleY:.5},{at:.49,scaleY:.5},
   {at:.55,scaleY:1.88},{at:.65,scaleY:.6},{at:.88,scaleY:.6},{at:.94,scaleY:1.16}]),
 layer('ribbon-light',[128,169.5],[{at:.1,x:-29,y:-2.4},{at:.29},{at:.48,x:28,y:-2.2},{at:.57,x:28,y:-2.2},{at:.72},{at:.87,x:-29,y:-2.4}]),
 layer('tape-span',[128,145],[{at:.09,y:2},{at:.18,y:-1},{at:.48},{at:.55,y:3},{at:.65,y:-1},{at:.87},{at:.92,y:1}]),
 layer('leader-splice',[127,145],[{at:.14,x:24,opacity:0},{at:.18,x:22,opacity:1},{at:.45,x:-21,opacity:1},
   {at:.54,x:-21,opacity:1},{at:.82,x:22,opacity:1},{at:.9,x:24,opacity:0}]),
 ...[.54,.95,.66,.78,.48,.84,.4].map((peak,i)=>layer('level-'+i,[110+i*6,134],[
    {at:.11+i*.018,scaleY:.1,opacity:0},{at:.27+i*.018,scaleY:peak,opacity:1},
    {at:.38+i*.018,scaleY:1.1-peak,opacity:1},{at:.49+i*.01,scaleY:.15,opacity:.6},
    {at:.65+i*.017,scaleY:1.22-peak,opacity:1},{at:.84+i*.01,scaleY:.1,opacity:0}
 ]))
]};

const starMotion={duration:2480,layers:[
 // Preserve the low point as the star rolls from one tip to the other.
 layer('star',[128,226],[{at:.1,rotate:-6,y:-7},{at:.24,rotate:0},{at:.43,rotate:17,scaleX:.79,x:10,y:-15},
   {at:.53,rotate:17.5,scaleX:.75,x:11,y:-15},{at:.69,rotate:0},{at:.79,rotate:-5,scaleX:.98,x:-3,y:-6},
   {at:.86},{at:.91,rotate:1.4,y:-1.5}]),
 layer('star-shadow',[128,235],[{at:.1,x:-31,scaleX:.69},{at:.24},{at:.42,x:42,scaleX:.54},
   {at:.54,x:44,scaleX:.56},{at:.69},{at:.79,x:-24,scaleX:.77},{at:.9}]),
 layer('west-facet',[128,130],[{at:.2,opacity:0},{at:.39,opacity:.84},{at:.62,opacity:0}]),
 layer('east-facet',[128,130],[{at:.14,opacity:0},{at:.47,opacity:.72},{at:.71,opacity:0}]),
 layer('polish',[128,130],[{at:.19,x:-116,opacity:0},{at:.37,x:-46,opacity:.74},
   {at:.51,x:18,opacity:.93},{at:.64,x:105,opacity:.6},{at:.71,x:140,opacity:0}]),
 layer('corner-glint',[218,99],[{at:.57,scaleX:.04,scaleY:.04,opacity:0},
   {at:.66,rotate:15,opacity:1},{at:.77,scaleX:.03,scaleY:.03,rotate:43,opacity:0}])
]};

const letterMotion={duration:2880,layers:[
 layer('wax',[128,134],[{at:.08,y:2,rotate:-6},{at:.15,y:-5,rotate:7},{at:.24},
   {at:.83},{at:.88,y:2,rotate:-4},{at:.95,rotate:1.5}]),
 layer('wax-light',[128,134],[{at:.05,opacity:0},{at:.16,opacity:.95,rotate:50},
    {at:.23,opacity:0,rotate:80},{at:.83,opacity:0},{at:.9,opacity:.77,rotate:44},{at:.98,opacity:0}]),
 layer('seal-flap',[128,95],[{at:.11,scaleY:1.045},{at:.25,scaleY:.035},{at:.26,scaleY:.02,opacity:0},
   {at:.76,scaleY:.02,opacity:0},{at:.77,scaleY:.035},{at:.88,scaleY:1.025},{at:.93,scaleY:.97}]),
 layer('fold-shadow',[128,95],[{at:.08,opacity:0},{at:.15,opacity:.23},{at:.27,opacity:0,scaleY:.3},
    {at:.77,opacity:0,scaleY:.3},{at:.85,opacity:.28},{at:.93,opacity:0}]),
 layer('gummed-flap',[128,95],[{at:.25,scaleY:.03,opacity:0},{at:.26,scaleY:.05,opacity:1},
   {at:.38,scaleY:1,opacity:1},{at:.49,scaleY:.88,opacity:1},{at:.65,scaleY:.94,opacity:1},{at:.77,scaleY:.03,opacity:0}]),
 layer('insert',[128,159],[{at:.27},{at:.45,y:-44,rotate:3},{at:.52,y:-42,rotate:-2},{at:.61,y:-42,rotate:-2},
   {at:.73,y:1},{at:.78}]),
 layer('stamp-corner',[177,117],[{at:.31},{at:.46,rotate:6,scaleY:.65},{at:.56,rotate:-2},{at:.65},{at:.71,rotate:6},{at:.77}]),
 layer('folded-corner',[177,117],[{at:.35,opacity:0,scaleX:.3},{at:.45,opacity:1},{at:.56,opacity:0,scaleX:.14}]),
 layer('imprint',[63,127],[{at:.38,opacity:0,scaleX:.12},{at:.49,opacity:1},{at:.62,opacity:1},{at:.71,opacity:0}])
]};

const coinMotion={duration:2610,layers:[
 // The contact point stays fixed as the coin turns towards its edge. The
 // apparent depth grows while the oblique face gets narrower.
 layer('medal',[131,215],[{at:.12,rotate:-7,scaleX:.9},{at:.22},{at:.43,rotate:8,scaleX:.31},
   {at:.5,rotate:8,scaleX:.31},{at:.7,rotate:-4,scaleX:.97},{at:.81,rotate:2.6,scaleX:.89},{at:.93,rotate:-1}]),
 layer('coin-shadow',[132,218],[{at:.12,scaleX:.81},{at:.21},{at:.44,x:8,scaleX:.53},
   {at:.52,x:7,scaleX:.54},{at:.7},{at:.82,scaleX:.9}]),
 layer('milled-edge',[131,132],[{at:.2,opacity:0},{at:.28,opacity:1,x:11},{at:.43,x:37,opacity:1},
   {at:.51,opacity:1,x:37},{at:.62,x:15,opacity:1},{at:.71,opacity:0}]),
 layer('relief',[126,127],[{at:.12,x:4},{at:.22},{at:.43,x:-15},{at:.52,x:-15},
    {at:.7,x:3},{at:.82,x:-2},{at:.94}]),
 layer('cube-flank',[126,126],[{at:.46,opacity:0},{at:.62,opacity:.87},{at:.76,opacity:0}]),
 layer('rim-light',[126,127],[{at:.1,opacity:0,rotate:-48},{at:.26,opacity:.85,rotate:-8},
   {at:.47,opacity:.22,rotate:51},{at:.65,opacity:1,rotate:125},{at:.83,opacity:0,rotate:184}])
]};

const keyMotion={duration:2390,layers:[
 // Mechanism retracts into its fixed socket. The contacts close only
 // while the key is bottomed out, and the spring leads the return.
 layer('keycap',[126,152],[{at:.11,y:-4,rotate:-1},{at:.21,y:-3},{at:.34,y:15},
   {at:.49,y:15},{at:.58,y:10},{at:.71,y:-19,rotate:1},{at:.81,y:3},{at:.89,y:-2}]),
 layer('switch',[131,176],[{at:.11,scaleY:1.12},{at:.21,scaleY:1.08},{at:.34,scaleY:.47},
   {at:.49,scaleY:.47},{at:.57,scaleY:.76},{at:.7,scaleY:1.39},{at:.81,scaleY:.88},{at:.89,scaleY:1.06}]),
 layer('spring',[126,175],[{at:.04,opacity:0},{at:.12,opacity:.93},{at:.33,scaleY:.39,opacity:1},
    {at:.49,scaleY:.39,opacity:1},{at:.7,scaleY:1.15,opacity:1},{at:.82,scaleY:.8,opacity:1},{at:.95,opacity:0}]),
 layer('contact',[126,175],[{at:.325,opacity:0},{at:.35,opacity:1},{at:.5,opacity:1},{at:.55,opacity:0}]),
 layer('tab-indicator',[150,112],[{at:.33,x:-16,opacity:0},{at:.4,x:-9,opacity:1},
    {at:.5,x:4,opacity:1},{at:.57,x:9,opacity:0}])
]};
const newSilhouettes={
 'gift-cassette':p(tapeBody,'#162128'),
 'gift-star':p(starPath,'#162128','transform="translate(1 3)"'),
 'gift-signal':p(envelopeShape,'#162128','transform="rotate(-6 128 143)"'),
 'gift-block-zero':e(129,130,80,84,'#162128'),
 'gift-last-tab':p(keyShape,'#162128')+p('M38 156l136-30 44-2 6 37-14 18-139 26-35-19Z M64 177l10 1-1 25-7 6Zm117-12 9-3-1 29-8 6Z','#162128')
};
const entries=[
 ['gift-cassette',cassette,tapeMotion,'The hubs take up slack. A splice crosses the deck as the level meter rises, then both reels shuttle back to their cue.'],
 ['gift-star',star,starMotion,'The brass star rolls from tip to tip, catching a stripe of light on the bevel and a glint on the far corner.'],
 ['gift-signal',letter,letterMotion,'The wax tips up. A folded note slips out, uncurls to reveal a signal and slides back before the seal closes.'],
 ['gift-block-zero',coin,coinMotion,'The medal turns to show a milled edge. Its raised cube catches green light as the coin steadies.'],
 ['gift-last-tab',key,keyMotion,'The Tab cap compresses an amber switch. The contacts light up and a steel spring pushes the key home.']
];
export const curatedBench=Object.freeze(Object.fromEntries(entries.map(([id,body,motion,storyboard])=>[
 id,{...legacyPresentations[id],body,mini:studioObjects[id].mini,silhouette:newSilhouettes[id],
  assetKind:'layered-svg',acquisitionPolicy:'legacy-free',storyboard,motion}
])));
