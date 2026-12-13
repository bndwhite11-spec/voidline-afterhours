import {keyboardPepe} from './keycap-models.mjs';
import {path,line,oval,rect,eye,group,tone,many,pair,ink,cream,coral,gold,edge,thin,dots,fastener,star} from './afterhours-drawing.mjs';

export function frogboard(i,{move,gradient}){
  const [top,rim,wall]=[['#fff2cb','#ceb68d','#947674'],['#7399ac','#556179','#373856'],['#def6cd','#7dbc9d','#476578']][i];
  const plastic=gradient('pbt',[top,rim]),rubber=gradient('rubber',['#b0db68','#83c453','#509341']);
  const shirt=gradient('shirt',['#79bffc','#4582d3','#244b94']);
  const pepe=keyboardPepe('PREFIX-pepe',move);
  const shoulders=path('M39 103Q36 83 56 75Q88 66 119 75Q138 82 134 98Q133 103 124 107Q83 115 39 103Z',shirt,edge)+
    path('M53 82Q73 70 121 83L120 94Q88 113 53 95Z','#203967')+
    line('M45 89Q53 76 72 80M76 103l10 2','#97d3ff',2.1)+
    line('M78 94Q90 104 108 96','#6097e0',2.5);
  const frog=move('frog-body',90,111,shoulders,[.25,{scaleY:1.02}],[.43,{scaleY:.96}],[.71,{scaleY:1.07}])+
    move('frog-head',91,91,pepe.drawing,[.08,{y:2}],[.2,{x:-2,y:-3,rotate:-3}],[.25,{x:-2,y:2,rotate:-3}],
      [.35,{x:2,y:2,rotate:3}],[.5,{x:3,y:-7,rotate:4}],[.69,{y:-4,rotate:2}],[.79,{y:2}],[.91,{y:-.7}]);
  const shell=path('M42 108 202 94Q209 94 212 100L227 173V190Q227 197 220 198L41 213Q29 212 29 203V181Z',wall,edge)+
    path('M42 105Q42 102 49 101L202 91Q210 91 212 99L227 172Q228 182 220 183L41 197Q28 197 29 185Z',plastic,edge)+
    line('M34 191Q35 194 42 194L218 180',top,2)+fastener(46,204)+fastener(212,191)+
    (i===1?move('circuit',132,197,line('M58 202l24-2 6-6 27-2 6 4 18-1 4-5 29-2','#88f2ee',2),[.38,{opacity:.2}],[.52,{opacity:1}],[.65,{opacity:.3}]):'');
  const travel=[9,2,4][i];
  function key(j){
    const x=44+j%3*40-(j>2?2:0),y=113-j%3*3+(j>2?38:0),heart=j===3;
    const pad=group(`translate(${x} ${y})`,rect(0,0,36,32,7,heart?'#b33956':wall,thin)+
      rect(1,-travel,34,29,i===2?15:i===1?3:5,heart?coral:plastic,thin)+(i===2?line('M4 13Q1-1 15-2',cream,2.6):i===1?line('M4 25h23','#64ecdc',1):'')+line(`M6 ${5-travel}q0-1 3-1l16-1`,heart?'#ffbba4':top,2)+
      (heart?path('M18 19Q6 10 10 6Q14 3 18 8Q23 2 27 7Q30 11 18 19Z',cream):
      line(['M13 13h12m-6-6v12','M13 10l12 7m-12 0 12-7','M12 15l6-5 6 5','','M12 11h12m-12 6h12','M11 14l5 5 10-11'][j],wall,2.4)));
    const base=rect(x-1,y+2,38,32,7,ink);
    if(heart)return move('socket-shadow',60,170,base,[.39],[.59,{opacity:.55,scaleX:.84}],[.76])+move('heart',60,166,pad,[.4],[.46,{y:3}],[.56,{x:-9,y:-44,rotate:-120}],[.66,{x:-14,y:-38,rotate:-232}],[.76,{y:2,rotate:-360}],[.761,{y:2}],[.81,{y:-1}]);
    if(j<2){const t=j?.35:.24;return base+move(j?'second-key':'first-key',x,y,pad,[t-.05],[t,{y:travel}],[t+.045,{y:-1.3}],[t+.09]);}
    return base+pad;
  }
  const display=group('rotate(-5 189 122)',rect(168,98,38,38,6,ink)+rect(171,101,32,31,4,'#213c3d')+
    move('greeting',187,118,line('M178 109v15m0-7q8-5 8 1v6m8-9v9m0-15v1','#c3fc81',3),[.03,{opacity:0}],[.4,{opacity:0}],[.48])+line('M173 103h16','#467973',2));
  // Each knitted sleeve pivots from its shoulder. The three fingertips
  // travel with their key and settle on its upper edge.
  const paws=pair(j=>{
    const x=j?104:63,y=j?100:103,t=j?.35:.24;
    const sleeve=path('M-14-20C-25-20-29-4-22 2Q-17 7-10 6L2-4Q1-12-5-16Q-10-20-14-20Z',shirt,edge)+
      line('M-21-10Q-20-15-16-16','#9ed9fe',2.2)+line('M-23-2L-18-7M-9-12l6 2','#275191',1.5)+
      path('M-19 4Q-19-6-9-9Q-4-10-2-6L-9 9Q-18 10-19 4Z','#3771c9',thin)+
      line('M-18 1l5 3m-2-8 5 3m-2-6 5 3','#8fcaf6',1.3);
    const fingers=path('M-13 3Q-9-8 1-5Q10-4 13 4C15 9 12 12 9 10C9 15 4 17 1 13C0 18-7 16-8 12Q-16 11-13 3Z',rubber,edge)+
      line('M-8 12Q-9 8-6 6M1 13Q2 9 0 5M9 10Q9 5 6 3','#356035',1.45)+
      line('M-8 2Q-5-2 0-2m-5 13v1m10-2v1','#d4ef91',2);
    const arm=group(`translate(${x} ${y}) scale(${j?-1:1} 1)`,sleeve+fingers);
    return tone(.25,oval(x,y+12,15,4,ink))+
      move(j?'right-paw':'left-paw',x+(j?15:-15),y-19,arm,[t-.1],[t-.057,{y:-3,rotate:j?9:-9}],
        [t,{y:travel*.55,rotate:j?-travel:travel}],[t+.05,{y:-1.5}],[t+.1],[.56,{y:-1}],[.78,{x:i===2?-4:0}]);
  });
  return {duration:2800,drawing:move('keyboard',129,190,shell+many(6,key)+display+frog+paws+
    oval(195,155,14,13,wall,thin)+oval(195,151,13,12,plastic,thin)+line('M195 144l5 4',wall,2)+(i===2?line('M187 157q-5-6 0-12',cream,2.5)+line('M53 203l34-3m74-6 32-3',gold,1.8):i===0?line('M161 195l7 1m-5 1 4-4m29-18 8-3',wall,1.2):''),
    [.02,{x:-15,y:2}],[.12,{x:3}],[.17]),
    mini:rect(2,9,20,12,3,wall)+rect(2,8,20,11,2,rim)+many(6,j=>rect(4+(j%3)*5,10+(j>2?4:0),4,3,1,j===3?coral:top))+
      rect(3,7,11,4,1,'#4486d0')+group('translate(1 0) scale(.72 .65)',pepe.mini)+pair(j=>oval(5+j*6,10.6,1.45,1.23,'#8cc953', 'stroke="#244338" stroke-width=".64"'))+rect(18,10,3,3,1,ink),
    outline:'M29 182 42 108Q32 93 46 83L48 80Q35 62 51 47C51 21 75 10 93 26C106 8 137 13 138 42Q155 55 143 65L132 82L137 95L209 90 227 175 227 195 29 214Z',
    storyboard:'Pepe watches his fingers type, looks toward the display and blinks. A tiny hello lights up as the heart cap jumps and seats again.'};
}

export function bufferCat(i,{move,gradient}){
  const [light,mid,dark,band]=[['#fff3df','#b7c4d3','#73819c','#b092e7'],['#ffdb8d','#ee9359','#a7594e','#428c86'],['#9686be','#615579','#3c3658','#e9ab63']][i];
  const cloth=gradient('cloth',[light,mid,dark]),ear=gradient('lining',['#f0988d','#fbccae']),felt=gradient('felt',[mid,dark],true);
  const left=move('left-ear',79,78,path(i===1?'M62 93Q13 78 35 58Q56 38 91 83Z':'M56 94Q39 34 56 38Q82 42 100 80Z',cloth,edge)+
    path(i===1?'M41 64Q26 75 64 82L68 68Z':'M58 53L66 81 85 74Z',ear),[.2,{rotate:-19}],[.3,{rotate:i===1?25:10}],[.42],[.65,{rotate:-11}],[.75]);
  const right=move('right-ear',175,87,path(i===1?'M146 76Q196 28 221 72L194 102Z':'M146 76Q200 16 198 57L194 102Z',felt,edge)+path(i===1?'M180 70 205 71 187 85Z':'M160 77 187 53 183 89Z',ear),[.23,{rotate:15}],[.31,{rotate:-8}],[.42]);
  const phones=move('headphones',124,84,line('M53 104C37 15 202 15 201 104',ink,15)+line('M53 104C37 15 202 15 201 104',band,10)+line('M63 65Q113 15 179 58',cream,1.5,dots),
    [.2,{y:5,scaleX:1.05}],[.32,{y:-2}],[.39]);
  const eyes=move('eyelids',128,110,pair(j=>eye(97+61*j,109,6)),[.35],[.4,{scaleY:1.4}],[.57,{scaleY:1.4}],[.61,{scaleY:.06}],[.65]);
  const face=path('M58 117C57 68 89 59 121 58Q196 51 200 118C205 167 50 174 58 117Z',cloth,edge)+
    path('M88 132Q100 107 122 118Q151 106 167 133Q154 156 125 154Q90 150 88 132Z',cream)+
    line('M119 61q14 29 5 46',dark,1.8,dots)+line('M122 62q23 4 31 11',light,4)+eyes+
    path('M118 119Q125 115 132 119L125 125Z',ink)+line('M111 128Q115 136 125 125Q130 136 139 128',ink,2)+
    pair(j=>oval(84+j*84,122,9,4,'#f7988b')+rect(45+j*140,92,26,48,13,ink)+rect(42+j*148,89,23,45,11,band,thin)+
      line(`M${49+j*148} 100v14`,cream,2));
  const detail=i===0?line('M73 88q7-16 19-16m-19 24q8-17 21-18m57-5q12 2 19 16',dark,2,dots)+move('pom-pom',185,107,line('M194 107q26 12 17 33',cream,3)+oval(210,142,10,11,cloth,thin),[.22,{rotate:-20}],[.33,{rotate:12}],[.44,{rotate:-5}],[.58]):
    i===1?pair(j=>line(`M${102+15*j} 63l5 16`,dark,5)):tone(.6,path('M76 93Q100 55 165 75Q142 68 76 93Z',light))+star(161,88,.52);
  const head=move('head',124,149,phones+left+right+face+detail,[.15,{y:3}],[.28,{y:-4}],[.53,{rotate:-4}],[.63,{rotate:10}],[.74,{rotate:5}],[.87,{y:i===2?7:3}]);
  const patch=oval(125,172,19,18,ink)+oval(125,172,16,15,'none',`stroke="${cream}" stroke-width="1" ${dots}`)+
    move('patch',125,172,many(8,k=>group(`rotate(${45*k} 125 172)`,tone(.24+.1*k,line('M125 161v4',cream,3)))),[.32],[.59,{rotate:360}],[.591]);
  const paw=move('wave',80,175,oval(78,165,19,22,cloth,edge)+oval(78,162,8,7,ear)+many(3,j=>oval(70+j*8,152,2,3,ear)),
    [.32],[.44,{x:-15,y:-15,rotate:-26}],[.57,{x:-15,y:-15,rotate:-26}],[.65,{x:-20,y:-26,rotate:-6}],[.75,{x:-13,y:-18,rotate:-29}],[.89]);
  const body=oval(127,161,73,50,cloth,edge)+line('M74 174q56 43 112 1',light,2,dots)+head+patch+paw+oval(170,170,16,20,cloth,edge)+
    path('M190 156Q215 155 204 187Q191 225 115 210C84 206 92 180 120 187Q188 197 190 156Z',felt,edge)+line('M117 193q73 13 80-21',mid,2.2);
  return {duration:2800,drawing:move('cat',125,211,body,[.024,{y:-24}],[.16,{scaleY:i===1?.77:.85,scaleX:1.08}],[.22,{scaleY:1.04}],[.31],[.82,{rotate:3}]),
    mini:line('M4 12C3 1 20 1 20 12',band,2)+oval(12,15,8,7,mid)+path('M5 13 4 4 10 7 14 7 20 4 19 13Q13 19 5 13',light)+pair(j=>eye(9+6*j,11,1)+rect(2+17*j,8,3,6,1,band))+
      oval(12,18,2.5,2.5,ink)+line('M12 17v1',cream,1.2),
    outline:'M43 133V91L50 85 48 36 82 44Q128 20 169 47L197 35 195 84 213 94V131L196 137Q232 228 127 213Q48 216 56 141Z',
    storyboard:'The cat lands softly. Its stitched spinner circles once while a paw hangs in midair, then a late wave arrives.'};
}

export function clock(i,{move,gradient,steel}){
  const [shell,pale,trim,dark]=[['#85cfcb','#ffc7b0','#d65e74','#853e62'],['#98b5d4','#e0e9f0','#729adc','#385573'],['#fff9e7','#feeebb','#d7b390','#9f6b62']][i];
  const metal=i===1?steel:gradient('casing',[cream,shell,dark],true),cloth=gradient('quilt',[pale,trim,dark]);
  const pillow=move('pillow',136,215,path('M37 156Q22 118 62 131Q156 135 191 101Q232 71 216 137Q228 160 218 189Q235 221 194 211Q109 224 55 211Q9 223 36 188Q31 181 37 156Z',cloth,edge)+
    line('M46 155Q20 209 70 205Q148 218 210 195L207 146',pale,2,dots)+(i===1?many(4,n=>line(`M186 ${126+17*n}l30 26`,trim,2)):''),
    [.44],[.71,{scaleY:i===1?.77:.93}],[.83,{scaleY:1.04}]);
  const bells=pair(n=>move(n?'right-bell':'left-bell',n?164:87,90,
    group(`translate(${n?169:80} 75) rotate(${n?31:-31})`,
      rect(-4,-33,8,12,4,gold,edge)+rect(-5,0,10,22,3,ink)+path(i===1?'M-26 3V-16L-21-22H20L27-15V3Z':'M-27 4C-28-35 28-35 27 4Z',metal,edge)+(i===2?line('M-22-7Q0-17 21-7',gold,3):'')+rect(-29,2,58,6,3,gold,thin)+line('M-19-6q3-10 13-12',cream,3)),
    ...[.03,.06,.09,.12].map((t,k)=>[t,{rotate:(n?1:-1)*(k%2?6:-7)}]),[.16]));
  const button=move('button',125,75,rect(113,54,24,20,4,ink)+rect(108,51,34,11,5,coral,edge)+line('M115 54h17',cream,2),[.25],[.31,{y:7}],[.35,{y:7}],[.4]);
  const arm=move('!arm',184,118,line('M184 118 207 48',ink,9)+line('M184 118 207 48',gold,5)+
    move('forearm',207,48,line('M207 48 126 32',ink,8)+line('M207 48 126 32',gold,4)+oval(127,32,10,9,metal,edge),[.1,{rotate:-70}],[.23],[.31,{rotate:-13}],[.35,{rotate:-13}],[.44],[.56,{rotate:-70}])+oval(207,48,7,7,metal,thin),
    [.01,{opacity:0,scaleY:.16}],[.16,{scaleY:.8}],[.24],[.31,{y:1}],[.43],[.59,{opacity:0,scaleY:.16}],[.998,{opacity:0}]);
  const dial=oval(131,133,69,69,dark,edge)+oval(122,129,69,69,metal,edge)+oval(122,129,57,57,'#ffecca',thin)+oval(122,131,52,52,'#fff7e2')+(i===2?oval(122,129,55,55,'none','stroke="#ab735d" stroke-width="3" stroke-dasharray="1 5"'):i===1?pair(n=>fastener(60+n*124,130,4)):'')+
    many(12,j=>group(`rotate(${j*30} 122 129)`,line('M122 79v6',dark,j%3?1.6:3)))+
    line('M122 130l-16-20m16 20 27-29',ink,4)+oval(122,130,5,5,gold,thin)+
    move('eyelids',122,141,pair(j=>line(`M${92+44*j} 137q7 10 15 0`,ink,3)),[.08,{scaleY:.35}],[.52,{scaleY:.35}],[.72,{scaleY:1.2}],[.82])+
    oval(122,151,4,3,dark);
  const texture=i===0?many(9,n=>line(`M${50+n*14} ${176+Math.min(n*4,12)}l3 7 4-5m-7 7 3 7 4-5`,pale,1.6)):
    i===1?line('M48 181l23 28 19-27 19 23 20-16 19 14 17-14',pale,1.3,dots):
      many(5,n=>oval(57+29*n,187+Math.min(n*4,10),19,14,cloth));
  const duvet=move('blanket',119,193,path('M29 200Q42 130 101 163Q157 189 182 161Q198 203 172 206Q77 223 29 200Z',cloth,edge)+
    path('M33 175Q56 125 111 159Q160 181 179 153L188 172Q157 203 94 175Q60 159 38 192Z',pale,thin)+
    line('M42 175Q66 146 104 167Q144 186 179 168',dark,1.6,dots)+
    many(6,n=>line(`M${51+20*n} ${179+Math.min(13,n*4)}q-6 5-5 14`,trim,i===0?5:2))+texture,
    [.02,{y:9,scaleY:.6}],[.36,{y:9,scaleY:.6}],[.55,{y:-61,scaleY:1.55}],[.7,{y:-3}],[.88,{scaleY:i===2?1.3:1.04}]);
  return {duration:2600,drawing:pillow+move('clock',135,165,group('rotate(-12 128 137)',bells+button+dial+arm),[.08,{rotate:11}],[.51,{rotate:11}],[.78,{rotate:-3,y:5}])+duvet,
    mini:pair(j=>oval(7+10*j,6,4,3,shell))+oval(12,12,9,9,shell,thin)+oval(12,12,7,7,cream)+line('M9 9l3 3 3-4',ink,1.5)+path('M2 15Q7 12 12 16T22 14L21 21H2Z',trim),
    outline:'M29 205 34 135 54 130Q54 90 67 79Q37 47 93 28L108 44Q149 24 175 35L209 55 198 90Q237 65 216 139L224 206Q115 227 29 205Z',
    storyboard:'Twin bells shiver, a jointed arm taps snooze, and the sleepy dial burrows into the covers.'};
}

export function pager(i,{move,gradient,steel}){
  const [rim,face,glow]=[['#80b3c5','#356280','#baff80'],['#8d95aa','#c0c8cc','#ffc567'],['#f5e5c3','#bca792','#94fadb']][i];
  const casing=i===1?steel:gradient('case',[rim,face]);
  const clip=move('clip',90,121,rect(79,49,109,101,13,ink)+rect(83,51,100,25,9,steel,thin)+line('M98 59h71',cream,2)+fastener(92,62)+fastener(174,62),
    [.11,{rotate:-8}],[.16,{rotate:6}],[.28,{rotate:-3}],[.48,{rotate:1}],[.7,{y:-4}],[.88,{y:1}]);
  const shell=rect(43,76,179,125,21,face,edge)+rect(33,69,181,125,21,casing,edge)+line('M39 99Q36 74 58 74H187',rim,3)+
    (i===0?move('traces',130,170,line('M40 154l28 30h29l6-7h49l18 12h18m-3-25h13l11-21','#ffb88b',2)+many(4,k=>rect(99+k*11,182,7,4,1,cream)),[.08,{opacity:.28}],[.21],[.36,{opacity:.25}],[.7]):
    i===2?move('bumper',121,134,rect(35,71,178,120,20,'none','stroke="#ffeacb" stroke-width="7"'),[.05,{scaleX:1.04}],[.12,{scaleY:1.07}],[.22]):'');
  const digits=['111101101101111','111001111001111','000010000010000','111001111001111','111001111001111'];
  const time=group('translate(64 96) scale(.92 1)',digits.map((d,j)=>Array.from(d,(on,k)=>on==='1'?rect(22*j+k%3*5.2,Math.floor(k/3)*5.2,4.3,4.3,.7,glow):'').join('')).join(''));
  const letters=Array.from('AWAKE?',(c,n)=>move('glyph-'+n,93+n*12,141,`<text x="${93+n*12}" y="141" font-family="monospace" font-size="15" font-weight="bold" fill="${glow}">${c}</text>`,[.01,{opacity:0}],[.29+n*.07,{opacity:0}],[.32+n*.07])).join('');
  const screen=rect(50,83,148,71,11,ink,thin)+rect(55,88,138,61,8,'#122b37')+move('backlight',127,119,
    tone(.13,rect(56,89,136,59,6,glow))+time+letters+path('M179 99a9 9 0 1 0 5 16q-13 0-5-16Z',glow),
    [.04,{opacity:.12}],[.16,{opacity:.12}],[.29])+line('M62 91h100','#60827d',1.7)+
    (i===1?move('!shutter',125,92,rect(57,89,135,59,6,steel,thin)+line('M63 142h121',ink,2),[.01,{scaleY:1}],[.12,{scaleY:1}],[.32,{scaleY:.04}],[.999,{scaleY:.04}]):'');
  const keys=move('keys',146,170,many(3,n=>rect(99+n*33,162,27,15,6,ink)+rect(99+n*33,160,26,13,5,n===2?coral:rim,thin))+
    line('M108 167l6-3v6ZM148 167l-6-3v6Z',ink,1.4)+oval(178,166,3,3,cream),[.08,{y:3}],[.16]);
  return {duration:2400,drawing:group('rotate(-8 130 129)',move('pager',128,138,clip+shell+screen+keys+many(5,k=>line(`M${53+k*7} 164v12`,ink,3)),
    [.03,{x:-3,rotate:2}],[.055,{x:3,rotate:-2}],[.085,{x:-3,rotate:1}],[.12,{x:3,rotate:-1}],[.16])),
    mini:rect(7,4,11,5,2,face)+rect(2,6,20,14,3,rim,thin)+rect(4,8,16,7,1,ink)+line('M6 12h8m2 0h1',glow,2)+rect(15,16,4,2,1,coral),
    outline:'M26 107Q28 80 69 79L70 57 178 42 178 66 203 65 231 182 55 216Z',
    storyboard:'A double buzz wakes the dot matrix. A decorative 03:33 lights up before a short question appears.'};
}
