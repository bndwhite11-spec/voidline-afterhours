import {path,line,oval,rect,eye,group,tone,many,pair,ink,cream,coral,gold,edge,thin,dots} from './afterhours-drawing.mjs';

export function terrarium(i,{move,gradient,steel}){
  const soil=gradient('soil',['#98634b','#684436','#422d35']),leaf=gradient('grass',['#dbff67','#9ede45','#1e8666']);
  const glass=gradient('glass',['#d9fff4','#4eafa8','#ebffff'],true);
  const wall=['M50 189V93L123 49 201 89 207 188Q151 217 50 189Z','M80 75V58H175V75C266 120 209 222 126 211C27 216 10 111 80 75Z'][i];
  const base=i===2?
    path('M37 175 70 138 197 136 221 171 217 206 53 214 37 202Z','#78778b',edge)+
    path('M38 175 70 138 197 136 219 171 201 184 59 190Z','#c0bcb4',thin)+
    line('M54 188l28-12 22 1 16-14 16 4 10-12 30-6 10-11',ink,4)+line('M118 163l-21-9-1-8',ink,3)+
    many(10,n=>oval(59+n*16,194+(n%3)*4,2,1,'#acacb0')):
    tone(.36,path(wall,glass))+line(wall,'#bbe0d3',3)+
    path(i?'M48 159Q133 126 206 156Q185 216 121 211Q70 207 48 159Z':'M50 160Q130 132 207 158V188Q131 225 50 189Z',soil,thin)+
    many(27,n=>oval(65+(17*n)%130,163+(23*n)%30,n%3+1.3,1.5,n%2?'#bd8a5e':'#402830'))+
    move('moss',120,170,oval(120,164,58,12,'#638e42')+many(9,n=>oval(69+13*n,160+(n%3)*3,12,6,n%2?'#88c052':'#659542')),[.14,{scaleY:.47}],[.5,{scaleY:i===1?1.45:1.1}],[.9])+
    many(3,n=>oval(134+n*12,165+n*6,n*2+5,n+3,'#e3c6a2',thin));
  const blade=move('brush-blade',119,165,path('M116 164Q118 105 168 114Q135 121 130 165Z',leaf,thin)+line('M124 161Q128 127 149 119','#dff572',1.4),
    [.09,{rotate:30}],[.36,{rotate:-10}],[.62,{rotate:-5}],[.68,{rotate:14}],[.75,{rotate:-14}],[.9]);
  const grass=i===2?group('translate(-40 -73) scale(1.31 1.45)',blade):move('main-blade',116,165,path('M112 166Q80 110 111 80Q104 116 125 166Z',leaf,thin)+line('M115 151Q100 113 106 97','#e2fe86',2),
    [.08,{rotate:49}],[.15,{rotate:48}],[.34,{rotate:-10}],[.46,{rotate:5}],[.7])+
    move('left-blade',112,160,path('M107 165Q92 136 71 127Q108 126 118 165Z',leaf,thin),[.11,{rotate:-26}],[.42,{rotate:10}],[.54])+blade;
  const roof=i===2?move('pebble',119,168,path('M94 168 100 157 114 158 118 167 109 173Z',steel,thin),[.11,{x:17}],[.2,{x:20}],[.32,{x:-3,y:-5,rotate:-14}],[.45]):
    move('roof',i?125:50,i?58:92,i?
      rect(76,43,104,23,10,'#b87851',edge)+oval(128,46,50,9,'#e1b87e',thin)+line('M87 56q37 9 81 0','#ffe2a3',3,dots):
      path('M45 97V86L122 38 207 82 208 94 124 54Z','#548980',edge)+line('M52 86 122 41 199 82','#c4fbea',2)+
      many(3,j=>move('droplet-'+j,145,62,oval(155+14*j,65+7*j,3,4,'#baf2ff',thin),[.13],[.31+j*.04,{x:7,y:14}],[.45+j*.03,{x:14,y:26,opacity:0}],[.69,{opacity:0}],[.89])),
      [.15],[.35,i?{rotate:-13,y:-16}:{rotate:-12}],[.78,i?{rotate:-13,y:-16}:{rotate:-12}],[.95,{rotate:2}])+
    move('catch',i?125:55,i?71:92,rect(i?119:49,i?58:83,12,18,4,gold,thin),[.13,{rotate:50}],[.21,{rotate:70}],[.81,{rotate:60}]);
  const cursor=move('cursor',167,132,path('M164 132 198 145 185 151 195 164 184 170 175 155 165 165Z','#55838a',edge)+
    path('M162 128 196 141 182 147 192 160 182 166 173 151 163 160Z',cream,edge)+line('M167 134l11 5','#fffbff',2),
    [.33,{x:9,y:13,rotate:8}],[.55,{x:1,y:-3}],[.63,{x:-2,y:-16}],[.68,{x:5,y:-6}],[.78,{x:-10,y:-22,rotate:4}],[.91,{y:2}]);
  return {duration:3000,drawing:base+grass+roof+cursor+
    move('dew',150,116,oval(150,116,4,5,'#a9ecf3',thin)+oval(149,115,1.3,2,'#fff'),[.65],[.76,{x:4,y:-21}],[.9,{x:9,y:12,opacity:0}],[.94,{opacity:0}])+
    (i===2?'':line(i?'M66 103Q49 116 50 141M181 89L189 99':'M58 109V159M192 100V117','#ebfff9',4)),
    mini:(i===2?rect(3,16,18,5,1,'#aca2ac'):tone(.8,path(i?'M7 4H17V7Q27 18 12 21Q0 19 7 7Z':'M3 9 12 3 21 9V20H3Z','#48948d','stroke="#c7f8fa" stroke-width="1.4"'))+oval(12,18,8,2,soilMini))+
    path('M11 18 6 11 10 13 10 6 13 12 17 9 13 18Z','#bcf65b')+path('M15 13 21 15 18 16 16 19Z',cream),
    outline:wall||'M38 175 70 138 98 138 111 80 127 139 167 114 176 136 197 136 221 171 217 206 53 214 37 202Z',
    storyboard:'The blades unfurl one by one. An enamel cursor taps the tallest leaf into a high five, tossing a bead of dew.'};
}
const soilMini='#69463a';

export function umbrella(i,{move,gradient,steel}){
  const [pale,fabric,deep]=[['#dbffff','#57c5d5','#39829d'],['#f9d594','#e38c45','#a8534a'],['#ffe9b8','#f8897f','#b14b65']][i];
  const canopy=gradient('canopy',[pale,fabric,deep]),wing=gradient('wing',['#a2cfde','#618598','#414f6d']),ivory=gradient('ivory',['#ffedc9','#d19375']);
  const puddle=tone(.45,oval(125,203,97,12,'#77c6df'))+line('M40 201q17-4 48-4M146 212l45-5','#c8ffff',2.4)+
    move('!ripple',202,202,oval(202,202,24,6,'none','stroke="#eeffff" stroke-width="2"'),[.15,{scaleX:.14,opacity:0}],[.22,{scaleX:.6}],[.35,{opacity:0}]);
  const rain=pair(j=>move('!drop-'+j,189,95,oval(188+j*15,85,2,5,'#cff5fa'),[.02+j*.04,{opacity:0}],[.09+j*.04,{y:43}],[.16+j*.04,{y:113}],[.19+j*.04,{y:116,opacity:0}]));
  const pole=move('shaft',129,147,line('M127 42v131q0 18-16 17',ink,6)+line('M127 42v131q0 18-16 17',gold,3),[.02,{rotate:-7}],[.21,{rotate:-7}],[.41,{rotate:2}],[.57]);
  function bird(j){
    const fill=j?ivory:wing,shift=j?27:-16;
    const feet=move('feet-'+j,94,202,line('M81 180v18l-11 3m11-3 7 4m13-21v16l-6 5m6-5 9 3',gold,4),[.46,{y:-4}],[.53],[.6,{y:-6}],[.69]);
    const body=path('M75 144Q87 119 107 139Q141 178 105 189Q60 199 48 162L39 152Q62 155 75 144Z',fill,edge)+
      move('wing-'+j,97,158,path('M97 157Q84 186 53 166Q68 166 71 150Q90 142 97 157Z',fill,thin)+line('M65 165q12 6 19-3m-11-2q6 1 9-4',j?'#aa6a58':'#44506a',3),
        [.69],[.76,{rotate:14}],[.8,{rotate:-8}],[.89]);
    const head=move(j?'lean':'look',100,147,path('M75 144Q74 109 96 110Q120 107 119 148Q103 160 75 144Z',fill,thin)+
      path('M115 129 128 134 116 138Z',gold,thin)+eye(104,128,3.5)+line('M83 122q4-8 14-7',cream,2)+
      line('M83 144q16 9 30 3',j?coral:'#61ccb3',5),
      [.62,{rotate:-4}],[.72,{rotate:8}],[.77,{rotate:-5}],[.86,{rotate:11}],[.95,{rotate:2}]);
    return move('pigeon-'+j,j?161:94,194,group(j?'translate(256 19) scale(-1 .9)':'translate(0 0)',feet+body+head),[.01,{x:shift}],[.44,{x:shift}],[.53,{x:shift*.62,y:-3}],[.61,{x:shift*.38}],[.7,{y:-3}],[.76]);
  }
  const ribs=many(i===2?15:5,n=>{
    const x=34+n*(i===2?13.4:47);
    return move('rib-'+n,128,39,line(`M128 39Q${(x+128)/2} 47 ${x} 101`,deep,1.3),[.02,{scaleX:.1}],[.2,{scaleX:.1}],[.42]);
  });
  const cloth=path('M33 103Q53 37 128 37Q203 37 223 103Q200 88 176 102Q153 90 128 102Q106 89 81 102Q58 90 33 103Z',canopy,edge)+
    path('M81 102Q92 53 128 37Q67 50 33 103Q58 90 81 102M128 37Q155 50 176 102Q155 92 128 102Z',fabric);
  const dome=move('canopy',128,38,tone(i?.98:.7,cloth)+line('M59 69Q77 48 109 44',pale,3)+oval(128,37,6,6,gold,thin)+
    (i===0?many(4,n=>move('rain-'+n,73,74,oval(72+n*31,74+n%2*8,3,4,pale),[.4],[.61,{y:15}],[.7,{y:21,opacity:0}],[.79,{opacity:0}])):''),
    [.012,{scaleX:.09}],[.18,{scaleX:.09}],[.32,{scaleX:i===1?.55:.83}],[.36,{scaleX:i===1?.55:.98}],[.43,{scaleX:1.04,rotate:i===2?5:0}],[.56]);
  return {duration:3000,drawing:puddle+rain+pole+bird(0)+bird(1)+dome+ribs+
    move('!shake',181,126,oval(181,126,3,4,pale),[.73,{opacity:0}],[.8,{x:11,y:-10}],[.9,{x:26,y:4,opacity:0}]),
    mini:oval(12,20,10,2,'#64aeca')+line('M12 5v14',ink,1)+path('M1 11Q12-6 23 11Q19 9 16 11L12 10 7 11Z',fabric)+
      pair(j=>oval(8+j*8,17,4,3,j?cream:'#6b90a0')+oval(9+j*6,14,2.5,3,j?cream:'#82b2c4')+eye(10+j*4,14,.7)),
    outline:'M33 103Q54 36 128 36Q201 36 223 103H133V133Q171 90 187 148L217 152Q200 218 128 200Q57 213 39 153L70 149Q78 89 123 133V103Z',
    storyboard:'Two droplets land. The canopy opens over the pigeons, who shuffle close and finish with a tiny shoulder lean.'};
}
