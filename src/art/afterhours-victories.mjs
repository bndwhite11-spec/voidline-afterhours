import {path,line,oval,rect,eye,group,tone,many,pair,ink,cream,coral,gold,edge,thin,dots,star,fastener} from './afterhours-drawing.mjs';

export function hamster(i,{move,gradient,steel}){
  const fur=gradient('fur',['#ffdb8f','#e89956','#a45741']),vest=['#437c8c','#cb684f','#5a5993'][i];
  const ears=pair(j=>move('ear-'+j,61+57*j,123,oval(61+57*j,117,13,15,fur,edge)+oval(61+57*j,117,8,9,'#c9735d'),
    [.12,{rotate:12}],[.2,{rotate:-6}],[.56],[.69,{y:3}],[.8]));
  const face=path('M42 146Q45 107 89 105Q126 105 132 141Q149 175 90 172Q33 175 42 146Z',fur,edge)+
    path('M45 146Q60 135 79 140Q86 134 93 140Q123 132 132 151Q125 169 91 168Q40 168 45 146Z',cream)+
    line('M65 125l11 5m24 0 11-5',ink,3)+pair(j=>eye(70+j*36,136,4)+oval(58+j*60,148,6,3,'#faa48e'))+
    path('M83 142Q87 138 93 142L88 146Z',ink)+line('M78 151q3 3 10-4 3 5 10 4',ink,1.8)+
    line('M83 110l-6-7 11 3 4-7 5 6',fur,4);
  const hat=i===0?path('M56 112 86 92 122 111 89 121Z',ink,thin)+line('M90 107l26 4v18',gold,2):i===2?path('M68 109Q67 79 96 87Q116 91 113 108L131 112Q102 117 68 109Z',coral,edge)+star(91,100,.55):'';
  const uniform=oval(92,173,41,33,vest,edge)+path('M62 168 91 181 113 167 100 193 82 193Z',cream)+
    line('M56 184q35 26 67 0',gold,5)+line('M59 190q32 26 60 2',cream,1,dots);
  const limb=move('salute',67,173,oval(56,178,14,19,fur,edge)+oval(54,174,7,6,'#ffc288')+
    line('M46 169l6 2m-3-7 5 3','#945349',1.5),[.76],[.85,{x:-6,y:-36,rotate:34}],[.94,{x:-6,y:-36,rotate:34}]);
  const tail=move('tail',120,183,path('M117 190Q153 185 145 162Q127 177 114 172Z',fur,thin),
    [.5],[.58,{rotate:i===2?-53:13,y:i===2?-13:0}],[.74,{rotate:11}],[.86]);
  // A telescoping knitted leg bridges the elevated foot to the hip. Its
  // top reaches the slipping corner at the catch, before the foot retracts.
  const stretch=move('!sock',119,184,line('M119 184L119 54',ink,15)+line('M119 184L119 54',vest,12)+line('M119 110L119 57',cream,8,'stroke-dasharray="3 7"'),
    [.265,{scaleY:.01,rotate:45,opacity:0}],[.3,{scaleY:.33,rotate:33}],[.36,{scaleY:.74,rotate:27}],
    [.47,{scaleY:.82,rotate:19}],[.57,{scaleY:.84,rotate:10}],[.68,{scaleY:.42,rotate:25}],[.77,{scaleY:.02,rotate:47,opacity:0}]);
  const feet=move('foot',71,201,oval(70,203,15,9,fur,edge),[.08,{y:-9,x:5}],[.14])+
    move('catch',116,201,line('M113 199Q126 202 131 199',vest,12)+oval(126,202,15,9,fur,edge)+line('M132 199l3 7m-9-7 3 7',cream,2),
      [.16],[.26,{x:15,y:-19}],[.36,{x:37,y:-104,rotate:-16}],[.47,{x:30,y:-117}],[.57,{x:13,y:-123}],[.68,{x:17,y:-63}],[.8]);
  const pet=move('step',95,206,tail+stretch+uniform+move('head',92,165,ears+face+hat,[.1,{y:4}],[.19,{rotate:-7}],[.37,{rotate:-10}],[.56],[.67,{y:7}],[.77])+
    oval(125,175,10,17,fur,thin)+limb+feet,[.015,{x:-9}],[.14,{y:4}],[.23],[.73,{y:3}],[.82]);
  function box(n){
    const y=187-26*n,c=['#71bda6','#656296',coral][n];
    let item;
    if(i===1)item=rect(142,y,82,24,4,steel,edge)+rect(147,y+4,72,15,2,ink)+
      many(8,m=>line(`M${152+m*5} ${y+7}v8`,'#93b1bc',2))+oval(210,y+11,3,3,'#beff69')+oval(201,y+11,2,2,coral);
    if(i===0)item=rect(142,y,82,24,5,c,edge)+rect(155,y+4,67,15,3,cream,thin)+line(`M159 ${y+8}h57m-53 4h45`,'#b68d75',1)+
      line(`M147 ${y+4}v15`,gold,3);
    if(i===2)item=rect(142,y,82,24,3,'#d29057',edge)+many(7,k=>rect(146+k*11,y+7,6,7,0,n===1?cream:coral));
    if(i===2)item+=rect(166,y+4,31,13,3,cream)+path(`M177 ${y+6}l10 1-8 8Z`,coral)+line(`M176 ${y+6}h11`,gold,2);
    const lid=i===1?rect(144,y,78,3,1,'#ffeacf'):
      path(`M141 ${y+3}v-7h82l3 7Z`,i===2?cream:c,thin);
    if(n!==2)return item+lid;
    return move('sliding-load',183,146,item+
      move('cover',143,132,lid,[.19],[.34,{rotate:[-20,-2,-34][i]}],[.49,{rotate:[-10,0,-39][i]}],[.56,{rotate:3}],[.63]),
      [.16],[.36,{x:48,y:11,rotate:12}],[.46,{x:41,y:2,rotate:-4}],[.57,{x:4}],[.61]);
  }
  const cable=i===1?move('cable',218,178,line('M214 177Q254 170 225 203Q211 219 189 206',ink,5)+rect(183,203,13,7,2,'#76bcae',thin),
    [.6],[.77,{rotate:23}],[.85,{rotate:-17}],[.94,{rotate:6}]):'';
  const stack=move('stack',178,210,many(3,box)+cable,[.008,{x:-88,y:i===1?-106:-124}],[.13,{x:-84,y:i===1?-102:-120}],[.38,{x:-84,y:i===1?-109:-124}],[.57,{x:-84,y:i===1?-110:-124}],[.68,{x:-14,y:-100}],[.78,{y:2}],[.81]);
  return {duration:3000,drawing:pet+stack,
    mini:oval(8,15,6,6,vest)+pair(j=>oval(4+8*j,8,2,2,gold))+oval(8,12,6,5,'#e7995a')+
      pair(j=>eye(6+4*j,12,.9))+many(3,n=>rect(14,18-4*n,9,3,1,i===0?[coral,gold,vest][n]:i===1?'#c9d7e2':'#d5884d',thin)),
    outline:'M39 204 50 169Q31 155 49 122Q38 95 80 104Q126 96 132 124L137 143 225 129V211H42Z',
    storyboard:'The top item slips. A lifted hind foot catches the stack before the little porter sets it down and salutes.'};
}

export function duck(i,{move,gradient,steel}){
  const rubber=gradient('rubber',['#fff298','#ffdb48','#f79b29']),metal=i===1?'#c99362':i===2?'#83cad6':steel;
  const bird=move('rubber',122,208,
    path('M51 130Q78 145 94 140Q63 88 120 67C171 48 208 102 181 149Q200 211 119 211Q44 215 44 144Z',rubber,edge)+
    path('M94 171Q43 146 65 140Q80 145 119 146Q151 182 94 191Q72 190 65 164Z',rubber,thin)+
    line('M76 169q15 17 36 13','#f4b338',3)+oval(122,128,10,5,'#ffaf6f')+
    path('M166 126Q179 115 188 125Q215 124 211 133Q214 145 187 147Q164 146 166 126Z','#f47e32',edge)+line('M177 134Q197 136 211 132','#883d37',2)+
    move('blink',152,113,eye(142,114,5)+eye(174,111,4),[.58],[.62,{scaleY:.07}],[.66]),
    [.11],[.17,{scaleY:.94}],[.24],[.33,{scaleY:.96}],[.41],[.52,{scaleY:.94}],[.6]);
  const shell=i===2?tone(.5,oval(144,92,57,59,metal,edge))+line('M98 80Q102 55 127 47','#edffff',4):
    i===1?path('M82 101 87 52 147 39 195 55 192 96Z',metal,edge)+line('M89 55l44 11 57-9M133 66v22','#915845',2):
      path('M81 98 86 60Q87 37 130 40Q142 50 157 40Q198 35 198 66L197 94Z',metal,edge)+line('M104 55l14-6m-6 10 14-6','#f6fbff',2.2);
  const accent=i===2?oval(143,83,67,19,'none','stroke="#bbffff" stroke-width="4"')+oval(207,87,5,5,coral):
    i===1?path('M105 60 126 62 124 86 118 83 110 88Z','#f4d38f',thin):
      path('M88 69 37 50Q20 45 28 63L86 83Z',ink)+line('M35 56l39 15','#76677a',3);
  const helmet=move('helmet',131,98,shell+
    move('fitting',i===2?144:91,75,accent,[.13],[.19,{rotate:14}],[.25,{rotate:-7}],[.36,{rotate:11}],[.46],[.56,{rotate:-10}],[.65])+
    move('visor',102,90,path('M89 88Q128 83 199 80L212 87Q160 96 87 104Z',metal,edge)+fastener(100,96,4),[.01,{rotate:13}],[.54,{rotate:13}],[.67,{rotate:-5}],[.74]),
    [.1],[.16,{y:4,rotate:-4}],[.25],[.33,{rotate:4}],[.41],[.5,{y:3,rotate:-5}],[.56,{rotate:2}],[.65]);
  const shield=move('shield',104,180,path('M71 158 102 146 130 155Q134 194 104 211Q74 201 71 158Z',metal,edge)+
    path('M78 162 102 153 124 160Q123 190 104 205Q79 194 78 162Z','#456183',thin)+star(102,176,1),
    [.12,{x:11,y:-23,rotate:13}],[.5,{x:13,y:-20,rotate:12}],[.77]);
  const balls=many(3,n=>{
    const x=[48,207,67][n],y=n===2?206:201,t=.15+n*.16;
    const impactX=[129,192,111][n];
    return move('paper-'+n,x,y,group(`translate(${x} ${y})`,path('M-10-3-4-11 6-9 11-1 7 8-5 9-11 3Z',cream,thin)+line('M-8-4l10 4 6-6M2 0l-4 6','#ae9880',1.5)),
      [.005,{opacity:0}],[t-.12,{x:impactX-x+24,y:-181,opacity:0}],[t-.08,{x:impactX-x+13,y:-176}],[t,{x:impactX-x,y:-171,rotate:46}],
      [t+.1,{x:impactX-x+(n===1?34:-28),y:-179,rotate:110}],[t+.2,{x:n===1?18:-14,y:-83,rotate:200}],
      [t+.31,{x:n===1?7:-3,y:0,rotate:24}],[t+.37,{y:-5}],[t+.43]);
  });
  return {duration:2800,drawing:bird+helmet+shield+balls,
    mini:oval(11,16,8,5,gold)+oval(14,11,6,6,gold)+oval(20,13,3,1.5,coral)+eye(15,11,1)+
      path('M7 9Q7 1 14 3Q21 2 21 9Z',['#b4bfca','#ca9069','#74d4df'][i],thin)+path('M6 16l4-2 4 2-4 5Z','#55749c'),
    outline:'M45 170V130L84 142 88 58Q92 30 189 41L201 87 188 117 214 125 210 143 187 154Q198 216 117 211Q43 211 45 170Z',
    storyboard:'The shield rises. Three paper balls bounce away from a wobbly helmet and the visor lifts for one calm blink.'};
}

export function theatre(i,{move,gradient,steel}){
  const [wall,accent,shade]=[['#8d4c42','#da5f65','#743050'],['#7ca9ba','#ffc35c','#da7540'],['#8ab6c3','#7ed8cb','#3d6589']][i];
  const curtain=gradient('curtain',[shade,accent,shade,accent,shade],true),base=i===1?steel:gradient('case',[wall,shade]),hands=gradient('hands',[cream,'#ffaa74']);
  const handle=move('handle',213,152,line('M212 152h18v24',ink,8)+line('M212 152h18v24',gold,4)+rect(224,171,13,11,4,wall,thin),[.06,{rotate:23}],[.15,{rotate:-52}],[.21]);
  const house=rect(49,68,167,141,13,base,edge)+rect(40,65,167,141,12,base,edge)+rect(51,75,145,109,4,ink,edge)+
    rect(34,179,179,29,7,base,edge)+line('M41 184h162',gold,2)+many(12,n=>oval(51+n*13,195,2,2,cream))+
    pair(n=>rect(48+n*128,207,26,7,3,ink))+path('M40 80Q63 38 123 39Q184 39 208 80Z',base,edge)+
    line('M53 73Q117 20 194 73',gold,2)+many(7,n=>oval(72+n*17,68-Math.sin(n*Math.PI/6)*10,3,3,cream));
  const grain=i===0?many(3,j=>line(`M42 ${186+j*5}q27-4 67 0t95 0`,'#ffc674',.8)):i===2?pair(j=>oval(47+153*j,190,5,6,steel,thin)):'';
  const gears=pair(j=>{
    const x=j?164:84;
    return move('gear-'+j,x,153,oval(x,153,18,18,wall,'stroke="#ecbe7e" stroke-width="4" stroke-dasharray="5 3"')+
      many(3,n=>group(`rotate(${n*60} ${x} 153)`,line(`M${x-15} 153h30`,gold,2)))+fastener(x,153,5),
      [.18,{rotate:53}],[.31,{rotate:-46}],[.43,{rotate:38}],[.54,{rotate:-44}],[.66]);
  });
  const clappers=pair(j=>{
    const sign=j?-1:1;
    return move(j?'right-hand':'left-hand',j?164:84,159,group(j?'translate(248 0) scale(-1 1)':'translate(0 0)',
      line('M84 164l15-32',gold,7)+rect(73,142,26,14,3,accent,thin)+
      path('M83 143Q67 122 71 106Q74 100 81 109L86 116 84 95Q83 85 90 90L95 105 95 89Q98 80 102 89L106 107 108 96Q113 88 115 96L115 121Q115 139 99 146Z',i===1?steel:hands,edge)+
      move('thumb-'+j,109,134,path('M95 124Q101 115 116 112Q125 112 117 120L108 132',hands,thin),[.54],[.7,{rotate:25}],[.78])+
      line('M87 131q5-4 11 1','#b6695a',1.6)),[.27,{rotate:-7*sign}],
      ...[.32,.42,.54].flatMap(t=>[[t,{x:6*sign,rotate:sign*(t===.54?6:4)}],[t+.05,{rotate:-7*sign}]]),
      [.71,{x:4*sign,rotate:5*sign,y:6}],[.85,{y:15}],[.94]);
  });
  const curtains=pair(j=>move('curtain-'+j,j?193:54,83,
    group(j?'translate(248 0) scale(-1 1)':'translate(0 0)',path(i===1?'M52 80H71V174H52Z':'M52 80H83Q84 115 66 132L77 175H52Z',curtain,thin)+
      line('M53 128l15 3',gold,5)),[.01,{scaleX:i===1?3.8:2.35}],[.16,{scaleX:i===1?3.8:2.35}],[.27,{scaleX:.75}],[.34,{scaleX:1.1}],[.4]));
  const medal=move('star',124,162,star(124,163,1.2),[.01,{y:-109}],[.56,{y:-109}],[.68,{x:8,y:-46,rotate:22}],[.74,{x:9,y:-54,rotate:-25}],[.86,{y:1}],[.9,{y:-5}],[.95]);
  return {drawing:handle+house+grain+tone(i===2?1:.25,gears)+clappers+curtains+medal,duration:3000,
    mini:rect(3,6,18,15,2,wall)+rect(5,8,14,10,1,ink)+pair(j=>rect(5+j*11,8,3,10,1,accent)+oval(10+j*4,12,1.5,3,cream))+star(12,17,.24),
    outline:'M40 80Q112-2 208 80L216 149 236 150 236 184 216 184 216 209 34 209 34 178 40 178Z',
    storyboard:'A short wind-up opens the theatre. Three claps shake a star loose, and a thumb guides it to centre stage.'};
}
