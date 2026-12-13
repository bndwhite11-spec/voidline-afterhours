// Free gifts. All moving hardware is drawn around its own hinge or attachment.
// Poster and animated frame zero use the same scene, including the occluders.
import {studio,path,line,rect,oval,group,tone,pair,many,star,ink,cream,edge,thin,fastener} from './afterhours-drawing.mjs';
import {legacyPresentations} from '../collectibles/legacy-presentations.mjs';

function surprise(_, {gradient,move,steel}){
  const cloth=gradient('cloth',['#527ba0','#284777','#203454','#162340']);
  const side=gradient('side',['#43699a','#213862','#121e36']);
  const ribbon=gradient('foil',['#ff9977','#f65451','#c82941','#801d3f'],true);
  const gold=gradient('gilt',['#fff2a2','#ffc050','#ed8034']);
  const interior=path('M48 119 151 97 207 115 105 147Z','#10172c',edge)+
    path('M55 119 151 100 199 115 108 140Z','#67394d')+
    line('M54 119L151 99 201 115','#e6bb9a',2);
  const box=path('M48 119 105 139 207 115 205 191Q205 195 200 196L106 216Q103 217 99 215L50 195Q47 193 47 189Z',side,edge)+
    path('M105 139 207 115 205 191Q205 195 200 196L106 216Z',cloth,thin)+
    line('M53 188L100 207M111 208L200 189','#6782ae',1.35)+
    line('M51 128 103 145 201 123','#11182d',4)+
    path('M69 126 84 131 83 208 68 202Z','#af2946',thin)+
    path('M144 130 164 125 163 204 143 208Z',ribbon,thin)+
    line('M148 136L147 204M73 134V199','#ff9c81',1.6)+
    line('M49 119 105 139 206 115','#aac7db',1.8);
  const light=move('!light',128,129,
    path('M61 120 47 53 103 117 112 65 136 119 207 47 195 119 107 141Z',gradient('glow',['#ffda85','#ffca55','#fff5c9']),'opacity=".32"')+
    path('M55 118 145 104 201 115 105 141Z','#ffedac'),
    [.19,{opacity:0,scaleY:.2}],[.31,{opacity:.92}],[.5,{opacity:.72}],[.68,{opacity:0}]);
  // Two-sided silk loops flex relative to the knot, even while the entire lid turns.
  function loop(j){
    const fold=path('M0 0C-19-39-44-42-47-24C-51-8-32-2 0 0Z',ribbon,thin)+
      path('M-7-3Q-42-6-42-19C-40-29-21-23-7-3','#80213d',thin)+
      line('M-41-27Q-30-37-11-15M-29-8L-15-5','#ffb38c',2);
    return move(j?'bow-right':'bow-left',126,91,
      group(j?'translate(126 91) scale(-1 1) rotate(15)':'translate(126 91)',fold),
      [.09,{scaleY:.91}],[.22,{scaleY:.59,rotate:j?12:-13}],[.32,{scaleY:1.12}],
      [.4,{scaleY:.97}],[.61],[.705,{rotate:j?11:-10,scaleY:.67}],[.77,{scaleY:1.1}],[.86]);
  }
  const top=path('M40 95 147 72 215 92 215 116 105 141 40 119Z',side,edge)+
    path('M105 117 215 92 215 116 105 141Z',cloth,edge)+
    path('M40 95 147 72 215 92 105 117Z','#7294b3',edge)+
    path('M69 104 174 80 190 85 86 109 86 135 69 129Z',steel,thin)+
    path('M81 86 104 81 167 103 167 127 144 132 144 108Z',ribbon,thin)+
    line('M44 96 105 117 211 93','#e0edf2',1.8)+
    line('M109 136 210 114','#90adc6',1.3)+
    move('tail',126,89,path('M125 89Q101 88 83 97L72 114 85 112 87 121Q89 101 125 97Z',ribbon,thin)+
      line('M115 94Q98 95 89 102','#ff976d',2),[.2],[.32,{rotate:22}],[.48,{rotate:-6}],[.68,{rotate:12}],[.78,{rotate:-5}])+
    pair(loop)+rect(114,82,24,18,7,ribbon,edge)+line('M120 86h12','#ffc296',2);
  const lid=move('lid',70,108,top,[.08,{y:3,rotate:1.2}],[.17,{y:3,rotate:-2}],
    [.31,{x:-17,y:-30,rotate:-3.5}],[.41,{x:-15,y:-28,rotate:-3}],
    [.54,{x:-15,y:-30,rotate:-3}],[.68,{y:1}],[.73,{y:-5,rotate:-1.5}],[.8,{y:1}],[.84]);
  const tag=move('tag',159,123,
    path('M154 145 164 135 174 140 185 169 164 176Z','#f8e7bb',thin)+
    line('M159 123Q153 137 164 143','#f4c46c',1.7)+oval(164,143,2,2,'#9a583d')+
    group('translate(169 158) rotate(-17) scale(.59)',star(0,0,1,'#df7853')),
    [.12],[.25,{rotate:-21}],[.39,{rotate:15}],[.54,{rotate:-6}],[.68,{rotate:3}],[.76,{rotate:-22}],[.85,{rotate:9}],[.93,{rotate:-3}]);
  const wish=move('!wish',154,109,star(154,109,1.35,gold)+
    line('M146 108v3m15-3v3m-10 2q3 4 6 0',ink,2.4)+oval(148,103,2.1,1.6,cream),
    [.22,{opacity:0,scaleX:.24,scaleY:.18,y:14}],[.3,{x:11,y:-18,rotate:21}],
    [.44,{x:49,y:-68,rotate:-12}],[.51,{x:52,y:-62,rotate:6}],[.59,{x:50,y:-49,rotate:18}],
    [.69,{x:25,y:9,opacity:0,scaleX:.4,scaleY:.3}]);
  const confetti=many(10,j=>{
    const dx=[-91,-57,-38,-16,2,28,51,71,94,86][j],lift=[57,73,94,77,57,89,80,67,50,27][j];
    const start=.22+(j%3)*.031;
    const c=['#ff856b','#ffd775','#77d6ca','#a0c2ff'][j%4];
    return move('!paper-'+j,128,115,j%3?rect(125,110,6,10,1,c):line('M124 108Q134 108 127 115T132 123',c,3),
      [start,{opacity:0,scaleX:.3}],[start+.09,{x:dx*.4,y:-lift*.75,rotate:62}],
      [start+.23,{x:dx*.86,y:-lift,rotate:155,scaleX:.36}],
      [start+.365,{x:dx,y:-lift*.64,rotate:280}],
      [start+.54,{x:dx*1.09,y:28,rotate:401,opacity:0,scaleX:.2}]);
  });
  return {duration:2600,drawing:move('parcel',128,213,interior+light+box+tag+lid+wish+confetti,
    [.12,{scaleX:1.045,scaleY:.94}],[.22,{scaleY:1.02}],[.3],[.64],[.695,{scaleX:1.035,scaleY:.95}],[.75,{scaleY:1.015}],[.83]),
    mini:path('M4 11 21 9 21 19 9 22 4 20Z', '#426b9b',thin)+path('M2 8 15 5 22 7V11L9 14 2 12Z','#90abc9',thin)+
      path('M12 8C1 7 5-2 12 6C17-3 24 6 12 8L16 10V20L13 21V11L7 8Z','#ff5955')+star(17,15,.23),
    outline:'M40 95 87 84Q65 55 96 56Q113 58 126 80Q161 32 174 68L174 80 215 92V116L206 120 205 194 105 216 47 193V122L40 119Z',
    storyboard:'The bow compresses, the lid pops up and a smiling star tumbles through paper streamers. The tag swings after the lid lands.'};
}

function curtain(_, {gradient,move}){
  const wood=gradient('wood',['#775155','#492d45','#241d33']);
  const brass=gradient('brass',['#ffe2a1','#bf7e48','#ffce7d']);
  const velvet=gradient('velvet',['#711936','#d44a50','#8b243c','#e66a60','#6b1830'],true);
  const stage=rect(38,54,180,142,4,gradient('night',['#171e36','#452f52','#a35a61']),edge)+
    many(12,j=>oval(71+(j*29)%118,70+(j*43)%87,j%3?.8:1.45,j%3?.8:1.45,'#ffe7ac'))+
    path('M49 171H206L217 199H43Z','#855052',edge)+
    line('M87 171l-12 27m39-26-3 26m42 0-6-26m28 0 19 24','#4f3043',1.35)+
    oval(128,183,44,6,'#442039','opacity=".7"');
  const beams=pair(j=>move('!spot-'+j,j?168:88,60,
    group(j?'translate(256 0) scale(-1 1)':'translate(0 0)',
    path('M80 60H95L175 181Q131 193 86 181Z','#ffdb99','opacity=".28"')),
    [.2,{opacity:0,rotate:j?-12:12}],[.34,{rotate:j?7:-7}],[.46],[.75],[.88,{opacity:0}]));
  const face=path('M104 103Q107 83 129 85Q151 85 151 110L148 126Q141 141 126 139Q109 137 105 123Z',cream,edge)+
    path('M104 114Q91 97 108 87L103 79Q118 84 125 80C155 74 159 92 152 108L145 101 139 93Q123 103 110 101L108 115Z',ink)+
    line('M109 91Q116 94 129 87M135 86Q144 85 148 92','#605364',2)+
    pair(j=>rect(108+23*j,107,18,14,5,'#e7ded6',edge))+
    line('M126 112h5M103 110l5 3m41-1 5-3M128 117l-2 7 4 .4m-6 6 9-1',ink,1.8)+
    move('eyes',128,115,oval(118,115,2.3,3.4,ink)+oval(140,115,2.3,3.4,ink),
      [.32],[.375,{x:-5}],[.43,{x:3}],[.47],[.55,{scaleY:.12}],[.64,{scaleY:.12}],[.69])+
    move('!glasses-flash',129,114,line('M112 117l6-7m17 7 6-7',cream,3),
      [.33,{opacity:0,x:-2}],[.38],[.45,{x:4,opacity:0}]);
  const actor=oval(119,182,8,4,ink)+oval(139,182,8,4,ink)+
    move('performer',128,177,
      path('M112 177L111 147Q126 125 145 147L146 177 133 179 128 165 124 179Z','#273b52',edge)+
      path('M114 140L128 162 141 139Z','#f1f0de',thin)+
      line('M113 145l-9 15m40-15 10 12',ink,10)+
      pair(j=>oval(104+50*j,160,5,5,cream,thin))+
      move('head',128,137,face,[.21],[.4,{rotate:5}],[.47,{rotate:-3}],[.56,{y:6,rotate:-8}],[.62,{y:6,rotate:-8}],[.7,{rotate:3}],[.78])+
      path('M118 139L128 143 138 139V149L128 145 118 149Z','#fa6254',thin),
      [.16,{scaleY:.86}],[.34,{scaleY:1.04}],[.4],[.47],[.56,{scaleY:.67,rotate:-7}],[.62,{scaleY:.67,rotate:-7}],
      [.725,{scaleY:1.035}],[.8]);
  function drape(j){
    // Each half expands from the end of its own rail to meet the other at centre.
    const fold=path('M47 56H87C88 87 80 113 65 130Q77 155 78 192Q61 187 43 194Z',velvet,edge)+
      line('M58 61Q59 97 53 121M74 61Q74 108 59 127M53 143Q59 167 56 186M61 142L69 180','#ff9980',1.4)+
      line('M44 187Q56 181 78 187','#ffc574',2.5)+
      path('M44 124L66 130 65 137 43 132Z',brass,thin)+
      move('tassel-'+j,64,134,line('M64 134q10 4 8 16',cream,1.8)+path('M73 145L77 156 68 157Z',brass,thin)+oval(73,146,3,3,brass,thin),
        [.1,{rotate:21}],[.2,{rotate:-15}],[.27,{rotate:18}],[.39,{rotate:-31}],[.51,{rotate:14}],[.62,{rotate:-5}],[.75]);
    // Draw the gathered inner pleats behind each panel. They overlap the
    // opposite side along the whole seam while the stage lights are out.
    const inner=path('M49 57H130V192Q93 187 49 192Z',velvet,edge)+
      many(3,k=>line('M'+(85+18*k)+' 69q-9 54-2 112','#ec7769',2,'opacity=".8"'))+
      line('M52 185Q100 182 129 186','#ffc574',2.4);
    return group(j?'translate(256 0) scale(-1 1)':'translate(0 0)',
      move('!inner-pleats-'+j,49,65,inner,[.01,{scaleX:.08,opacity:0}],[.03,{scaleX:.15}],[.15],[.21],[.345,{scaleX:.08}],[.35,{scaleX:.08,opacity:0}])+
      move(j?'curtain-right':'curtain-left',43,56,fold,[.15,{scaleX:2.01}],[.21,{scaleX:2.01}],
        [.38,{scaleX:.8}],[.44,{scaleX:1.1}],[.51,{scaleX:.96}],[.58]));
  }
  const frame=pair(j=>rect(32+j*178,52,14,151,3,wood,edge)+line('M'+(37+j*178)+' 69v120','#cc935f',2))+
    rect(29,192,198,14,3,wood,edge)+rect(25,201,206,12,3,brass,edge)+
    path('M26 61V45L80 37Q128-2 176 37L230 45V61Z',wood,edge)+
    path('M39 55Q62 95 94 67Q128 93 162 67Q196 95 217 55Z',velvet,edge)+
    line('M44 60Q67 88 94 63Q128 87 162 63Q190 86 212 60M28 51H228','#e6b465',2)+
    oval(128,43,23,22,brass,edge)+oval(128,43,18,17,'#65233a',thin)+star(128,43,.93,brass)+
    many(8,j=>{const x=39+(j%4)*18+(j>3?124:0),t=.225+Math.abs(j-3.5)*.025;
      return oval(x,45,3.3,3.3,brass,thin)+move('!lamp-'+j,x,45,oval(x,45,7,7,'#ffdc6d','opacity=".32"')+oval(x,45,3.1,3.1,'#ffffcc'),
        [t,{opacity:0}],[t+.04],[.72],[.85,{opacity:0}]);});
  return {duration:2900,drawing:stage+beams+actor+pair(drape)+frame,
    mini:rect(3,4,18,17,2,ink)+path('M3 5H21V20H16L18 13 16 8H8L6 13 8 20H3Z','#ce4750')+
      rect(2,20,20,2,1,'#efbd73')+star(12,5,.26)+oval(12,13,2.5,3,cream)+line('M10 13h4',ink,1),
    outline:'M25 213V201H32V61H26V45L80 37Q128-2 176 37L230 45V61H224V201H231V213Z',
    storyboard:'Velvet sweeps shut, brass bulbs chase outwards and two spotlights find the actor as the curtains part. He glances around and takes one deep bow.'};
}

function bloom(_, {gradient,move}){
  const jade=gradient('jade',['#b4e29b','#61b093','#326f6b']);
  const lilac=gradient('silk',['#ffe9ec','#eab4fc','#a078d4','#64459b']);
  const dark=gradient('fold',['#b490f5','#8153aa','#533572']);
  const pot=gradient('glaze',['#355e74','#85cabc','#548e88','#295269'],true);
  const wool=gradient('knit',['#55657b','#303649','#1d2236']);
  const stalk=line('M128 171 Q132 137 126 91','#1b3b43',12)+line('M128 171 Q132 137 126 91',jade,8);
  const leaves=pair(j=>group(j?'translate(256 4) scale(-1 1)':'translate(0 0)',
    move('leaf-'+j,128,162,path('M128 162Q101 174 83 158Q71 149 51 146C74 131 114 126 128 162Z',jade,edge)+
      line('M64 145Q96 142 128 162M98 147l-12 6m25 0-5-12','#35625d',1.6)+line('M70 140l10-3','#d3f7bb',2),
      [.16,{rotate:-4}],[.3,{rotate:j?-35:-24}],[.44,{rotate:11}],[.55,{rotate:-5}],[.69],
      [.79,{rotate:j?-11:5}],[.9])));
  const petals=many(10,j=>{
    const t=.28+Math.abs(5-j)*.022;
    const inner=j%2;
    const fabric=path('M128 88Q85 56 123 13Q129 7 135 16Q161 56 128 88Z',inner?dark:lilac,edge)+
      path('M128 83Q109 47 126 19Q122 55 131 72Z',inner?'#8860bb':'#f0c1ff')+
      line('M130 19Q142 43 133 61',inner?'#cea1ea':'#ffddfb',1.45)+line('M119 23l-4 8','#ffeded',2);
    const pose=group('rotate('+(j*36)+' 128 85)'+(inner?' translate(0 10) scale(1 .88)':''),fabric);
    return move('petal-'+j,128,85,pose,[.07,{rotate:3}],[.24,{rotate:inner?-28:25,scaleX:.51,scaleY:.49}],
      [t,{rotate:inner?-20:19,scaleX:.54,scaleY:.5}],[t+.12,{rotate:inner?7:-6,scaleX:1.04,scaleY:1.055}],
      [t+.2,{rotate:-2,scaleX:.98,scaleY:.97}],[t+.32]);
  });
  const ivory=gradient('ivory',['#fff5d8','#e8d8b7','#bbb399']);
  const face=path('M95 82Q93 52 128 50Q163 53 161 85Q160 103 146 106L142 116Q128 124 114 116L109 107Q95 102 95 82Z',ivory,edge)+
    line('M121 115v4m7-5v6m7-6v5',ink,1.5)+
    path('M124 103L128 97 132 103 128 102Z',ink,thin)+
    move('sockets',128,89,pair(j=>oval(113+30*j,89,10,10,ink)+
      line('M'+(104+30*j)+' 86l18 1','#38384b',3)),
      [.49],[.56,{scaleY:.13}],[.59,{scaleY:.12}],[.65],[.77,{x:-2}],[.89])+
    move('!catchlights',128,89,pair(j=>star(113+j*30,89,.43,'#fff5b0')),
      [.6,{opacity:0,scaleY:.2}],[.655],[.73,{x:-1}],[.8,{opacity:0}]);
  const hat=move('beanie',128,75,
    path('M91 73C90 21 157 12 163 63L164 73Z',wool,edge)+
    many(6,j=>line('M'+(114+6*j)+' 36Q'+(95+11*j)+' 45 '+(96+j*12)+' 65','#778297',1.5))+
    line('M100 52Q108 38 123 37','#8e99a5',2.5)+
    move('cuff',126,72,path('M89 66Q124 52 165 61L166 77Q127 70 91 83Z',wool,edge)+
      many(11,j=>{const x=94+j*6.55,y=63+Math.pow(j-6.6,2)*.106;return line('M'+x+' '+y+'l1 10','#6a7385',2);})+
      rect(140,61,17,12,2,cream,thin)+line('M144 66l4 4 5-6','#424458',1.9),
      [.41],[.53,{y:5,rotate:3}],[.61,{y:-2}],[.69]),
    [.24,{scaleX:1.1,scaleY:.87}],[.35],[.46,{y:-13,rotate:8}],[.525,{y:3,rotate:-3}],[.585,{y:-3,rotate:1}],[.66]);
  const centre=move('face',128,95,face+hat,[.09],[.26,{y:3,scaleX:.86,scaleY:.87}],[.41,{y:-3,scaleY:1.03}],
    [.51],[.72,{rotate:-7}],[.82,{rotate:3}],[.94]);
  // Two petals curl up from the base and pass in front of the face.
  // The rear fan spreads first so the bud always has a solid silhouette.
  const bud=pair(j=>group(j?'translate(256 0) scale(-1 1)':'translate(0 0)',
    move('!bud-'+j,128,120,
      path('M128 121C80 116 81 79 102 53Q129 68 136 102Q135 113 128 121Z',j?dark:lilac,edge)+
      line('M101 64Q95 94 125 114M99 79Q98 94 108 101','#ffdbfc',1.65),
      [.091,{opacity:0,scaleY:.1,scaleX:.26,rotate:-72}],[.19,{rotate:-19,scaleY:.7}],
      [.249,{rotate:2}],[.32],[.406,{rotate:-57,scaleY:.7}],[.46,{opacity:0,rotate:-93,scaleY:.16,scaleX:.15}])));
  const plant=move('stem',128,171,stalk+leaves+petals+centre+bud,
    [.12,{rotate:-4}],[.26,{rotate:5,scaleY:.81}],[.42,{rotate:-3,scaleY:1.01}],[.5,{rotate:3,scaleY:.98}],
    [.65],[.78,{rotate:-3}],[.91]);
  const vessel=path('M84 163H172L164 206Q162 220 128 217Q94 219 92 206Z',pot,edge)+
    oval(128,164,48,10,'#253444',edge)+oval(128,166,41,6,'#493842')+
    oval(106,165,4,2,'#93685c')+oval(147,165,6,2,'#815849');
  const lip=path('M80 164Q128 180 176 164L175 176Q134 193 81 177Z',pot,edge)+
    line('M84 168Q104 175 127 175M97 185L101 207','#cbead3',2.7)+
    line('M110 212Q130 216 153 211','#96c6b7',1.5)+
    path('M117 186H139L137 204 128 209 119 204Z','#293d51',thin)+star(128,196,.52);
  return {duration:2880,drawing:vessel+plant+lip,
    mini:path('M10 18Q4 18 2 13Q10 12 12 16Q18 12 21 13Q18 18 14 18Z','#99da96')+rect(7,17,10,6,2,'#52a393')+
      many(7,j=>group('rotate('+j*51+' 12 9)',oval(12,4,3,4,'#c59df5')))+oval(12,9,5,5,cream)+path('M6 8C5 1 18 0 18 7Z',ink)+pair(j=>oval(10+j*4,10,1.4,1.5,ink)),
    outline:'M128 10 145 27 173 24 176 49 203 63 188 87 203 111 177 122 173 136 205 145 173 165 164 213 94 213 81 165 52 145 85 134 79 122 51 111 67 86 52 63 80 49 83 24 111 27Z',
    storyboard:'The stem dips, ten silk petals fold and unfurl in sequence. The knit hat lifts, the cuff slips down and the sleepy eyes blink into starlight.'};
}

export const theatreGifts=Object.freeze(Object.fromEntries([
  ['gift-parcel',surprise],['gift-curtain-call',curtain],['gift-doomer-bloom',bloom]
].map(([id,draw])=>[id,{...legacyPresentations[id],...studio(0,draw)}])));
