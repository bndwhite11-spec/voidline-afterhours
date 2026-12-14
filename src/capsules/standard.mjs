// Cases for gifts outside the capsule pool. Family mechanisms are visible
// from the start, but a model's token only appears after the case opens.
export function standardCases(kit){
  const {base,part,path,line,circle,latch,repeat,brand,sleeve,paper,brass,bands,stitch}=kit;
  const ink='#1a1c31',gold='url(#case-rim)',shine='url(#case-shine)';
  const at=(x,y,shape)=>`<g transform="translate(${x} ${y})">${shape}</g>`;
  const mirror=shape=>`<g transform="translate(208 0) scale(-1 1)">${shape}</g>`;
  const pin=(x,y,c=gold,r=3)=>circle(x,y,r,ink)+circle(x,y,r*.78,c)+circle(x-.6,y-.6,r*.24,paper);
  const gear=(x,y,r)=>at(x,y,repeat(8,i=>`<g transform="rotate(${i*45})">`+
    line(`M0 ${-r*.7}V${-r}`,brass,r*.34)+'</g>')+
    circle(0,0,r*.81,gold)+circle(0,0,r*.54,ink)+pin(0,0,gold,r*.38));
  const emblem=(color)=>part('plate',path('M94 102 148 93V113L94 122Z',ink,color,1.5)+
    brand(113,105,color)+pin(99,111)+pin(143,104));

  function clockworkRose(){
    const bough=path('M99 80Q64 80 52 44Q89 42 99 80Z','#258c7c',brass)+
      line('M60 50Q84 61 99 81','#97edc8',2.5);
    const petals=repeat(6,i=>`<g transform="rotate(${i*60})">`+
      path('M0 1Q-23-11-11-21Q-4-28 9-22Q19-12 0 1Z',i%2?'#e33864':'#ff8186','#641d45')+
      line('M-12-16Q-10-23 0-22','#ffcfad',1.7)+'</g>');
    // The gears make precisely three teeth of travel. At the handoff the
    // duplicate fixed teeth on the lip take over at the same orientation.
    const left=circle(51,96,13,ink)+gear(51,96,12);
    const right=circle(164,98,12,ink)+gear(164,98,11);
    return base('#5a3549','#412437','#ffba89')+emblem('#ffd4af')+part('plate',left+right)+
      part('petal-west',bough)+mirror(part('petal-east',bough))+
      part('rose-wheel',at(104,47,petals+circle(0,0,11,'#a51856')+
        line('M-8-5Q0-13 7-5Q14 5 2 8Q-10 9-7-1Q-5-5 2-1',brass,2.3)))+
      part('garden-bell',path('M33 72Q36 10 103 11Q166 10 175 76L71 92Z','#87e1e92b','#ebdbbb',2)+
        line('M38 72Q41 22 98 13M41 74 71 89 170 74','#b87858',2.7)+
        line('M49 47Q53 34 69 28M154 40 159 49','#ffe7d6',3)+pin(103,12,gold,6))+
      part('cog-west',left)+part('cog-east',right);
  }

  function arcade(){
    const screen=path('M46 29 155 15 170 25V81L62 98 46 83Z','#5b516b',ink,2)+
      path('M46 29 155 15 170 25 62 42Z',paper)+path('M62 42 170 25V81L62 98Z','#ddd1bc',ink)+
      path('M69 46 142 35 142 78 69 90Z','#20233a',ink,2)+
      path('M73 50 138 40 138 75 73 86Z','#183e48')+
      part('arc-meter',repeat(9,i=>{
        const h=[13,18,23,16,22,11,24,15,12][i];
        return line(`M${79+i*6.7} ${80-i}v-${h}`,i===7?'#ffd460':'#77f6bf',4);
      }))+part('arc-line',line('M74 59 138 49','#e8fff4',1.8))+
      pin(155,45,'#fc6455',8)+line('M149 62 162 60M149 67 162 65M149 72 162 70','#514559',2.5);
    return base('#416181','#2a375c','#8bb8cc')+
      part('plate',path('M77 103 173 87 173 108 77 125Z',ink)+
        repeat(6,i=>path(`M${82+i*14.6} ${107-i*2.45}l11-2v10l-11 2Z`,i===5?'#ff604e':i===4?bands:paper))+
        line('M35 89 60 103M35 96 60 110',ink,3))+
      part('arc-monitor',screen)+
      part('arc-stick',line('M46 97 36 68',ink,7)+line('M46 97 36 68',paper,3)+pin(35,67,'#ff4747',11));
  }

  function atlas(){
    const leaf=path('M103 89Q95 64 53 65L43 19Q75 17 103 43Z','#56315a',gold,2)+
      path('M99 80Q86 60 56 59L49 25Q83 23 99 46Z','#f7dca7')+
      line('M60 34Q74 34 92 46M62 42Q79 44 92 53M65 51Q78 51 90 59','#915353',2);
    const stone=path('M104 22 123 41 104 75 85 41Z','#573ca5',gold,1.5)+
      path('M104 22 85 41 104 44Z','#dcb4ff')+path('M104 22 104 44 123 41Z','#ab76fa')+
      path('M104 75 85 41 104 44Z','#b584e7');
    return base('#604480','#372c59','#d5b8df')+
      part('plate',line('M34 91 66 108M34 99 66 116M74 111 178 94M74 118 178 101',gold,2))+
      part('atlas-left',leaf)+mirror(part('atlas-right',leaf))+
      part('atlas-stone',stone)+
      part('atlas-orbit','<ellipse cx="104" cy="47" rx="38" ry="12" transform="rotate(-28 104 47)" fill="none" stroke="#fce2a8" stroke-width="2"/>'+
        pin(71,63,'#c1edff',5))+latch('#eec892');
  }

  function guild(){
    const wing=path('M67 74Q26 69 21 29L48 44L68 69Z','#dee7f2',gold,2)+
      path('M67 71Q22 50 42 15Q44 42 69 48Z','#a5b3ce',gold,2)+
      line('M27 42 53 62M46 36 58 56','#4d6084',2)+pin(61,68,gold,7);
    return base('#475678','#24304e','#b7c4de')+
      part('plate',repeat(6,i=>line(`M${90+i*13} ${104-i*2.2}l-4 13`,ink,4))+
        line('M35 84 63 101V123L35 107Z',gold,2))+
      part('helm-crest',path('M62 74Q61 16 104 19Q149 17 147 74L103 85Z','#7189ad',gold,2)+
        path('M71 47Q75 19 107 23L112 47Z',shine)+
        path('M100 32Q85 6 110 8L137 17 118 20 122 26Z','#ed4d51',gold,1.6)+
        part('helm-slit',path('M57 43 104 52 150 43 147 65 104 81 60 65Z',ink,gold,2)+
          line('M69 54 94 60M116 60 139 54','#94ffff',3)+
          path('M92 51 104 43 117 51 104 74Z',gold)+pin(104,55,'#cc2338',5)))+
      part('helm-west',wing)+mirror(part('helm-east',wing));
  }

  function treasury(){
    const wheel=circle(104,50,28,ink)+circle(104,50,25,gold)+circle(104,50,21,'#b57237')+
      repeat(8,i=>at(104,50,`<g transform="rotate(${i*45})">`+line('M0-21V-13','#ffe58a',2.5)+'</g>'))+
      path('M104 35 116 47 104 65 92 47Z','#fff6ac',ink)+path('M104 35 116 47 104 51Z','#eb9a3f');
    return base('#36465c','#1c2b42','#93a7bd')+
      part('plate',path('M77 107 171 91V107L77 123Z',ink)+
        repeat(7,i=>pin(86+12*i,113-2*i,i===3?bands:brass,3.8))+
        line('M35 87V107L60 122V102Z','#a9bacd',1.6))+
      part('vault-door',path('M42 71 52 25 74 12H136L157 25 167 73 108 91Z','#48526f',ink,2)+
        path('M45 68 55 30 76 16H133L153 28 162 72 108 86Z',shine,'#92a6be',1.8)+
        part('vault-wheel',wheel))+
      part('vault-west',path('M32 44H71V61H32Z','#65778f',ink,2)+pin(42,52,gold,5))+
      part('vault-east',path('M137 44H176V61H137Z','#65778f',ink,2)+pin(166,52,gold,5));
  }

  function instrument(){
    const trim=path('M47 62 127 44 162 65 79 82Z','#203c3b',gold,2)+
      path('M83 95 164 77V99L83 116Z',ink,brass,1.5)+
      repeat(7,i=>line(`M${92+i*10} ${107-i*2.15}v-9`,i>=5?'#f6bf60':'#70e4be',5))+
      line('M40 67 66 87M37 94 62 113',brass,2)+stitch('M91 73 143 61')+
      brand(96,57,bands);
    return sleeve('#62857a','#345351',trim)+
      part('brass-catch',path('M58 57 76 53 107 72V100L91 104V82Z',gold,ink)+pin(99,88,'#a94736',5))+
      part('brass-dial',circle(69,52,19,ink)+circle(69,52,16,gold)+circle(69,52,13,paper)+
        line('M61 43 64 47M69 41V45M76 43 73 47',ink,1.8)+part('brass-pointer',line('M69 55 59 49','#ba2d42',2.8))+pin(69,55));
  }

  return {
    'afterhours-objects':clockworkRose,'internet-relics':arcade,'ego-archive':atlas,
    'afterhours-guild':guild,'chain-signals':treasury,'classic-cartridges':instrument
  };
}

// These 24-unit tokens use the same short gestures as the earned models.
export const standardTokens=new Map();
const edge='#181e35',gold='#ffd573',blue='#8adbff',pink='#ff909f',mint='#8aefb1',
  white='#fff7df',violet='#c3a7ff',orange='#fa9d54';
const p=(d,fill=white,s=edge,w=1.45)=>`<path d="${d}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`;
const l=(d,c=edge,w=1.7)=>p(d,'none',c,w);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="1.25"/>`;
const each=(n,shape)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n})">${shape}</g>`).join('');
const token=(key,motion,svg)=>standardTokens.set('gift-'+key,{motion,svg});

token('rose','spin',each(5,dot(0,-5,5,pink))+dot(0,0,4,gold));
token('cassette','pulse',p('M-11-8H11V8H-11Z',blue)+dot(-5,-1,3,white)+dot(5,-1,3,white)+l('M-5 6H5'));
token('star','spin',p('M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z',gold));
token('cup','rise',p('M-10-4H5Q6 10-2 10Q-10 10-10-4Z')+l('M6-2Q15 0 6 5M-5-6Q-9-9-4-11M1-6Q-2-8 1-11',orange,2));
token('ghost','drift',p('M-9 9V-2Q-9-11 0-11Q9-11 9-2V9L4 6 0 10-4 6Z')+l('M-3-4V0M3-4V0',edge,2.8));
token('parcel','hop',p('M-9-4H9V9H-9Z',blue)+p('M-11-7H11V-2H-11Z',pink)+l('M0 9V-6M0-7Q-9-9-5-11Q-2-11 0-7Q4-13 6-10Q7-7 0-7',pink,3));
token('seraph','sail',p('M0-1Q-2-8-11-9L-8 0-11-2Q-9 7 0 9Q9 7 11-2L8 0 11-9Q2-8 0-1Z')+dot(0,2,3,gold));
token('key','swing',p('M-5-2-8-5-4-9 1-4-1 0 9 8 5 10 0 5-4 7-6 5-3 2Z',gold)+dot(-5,-5,5,gold)+dot(-5,-5,2,edge));
token('halo','spin',p('M10-1A10 10 0 1 1 4-9L1-5A5 5 0 1 0 5 0Z',gold)+dot(8,-6,2,white));
token('orchid','drift',each(4,p('M0 0Q-9-10 0-11Q9-10 0 0Z',violet))+dot(0,0,3,white));
token('signal','sail',p('M-11-7H11V7H-11Z')+l('M-10-6 0 2 10-6')+dot(0,2,4,pink));
token('ticket','sail',p('M-11-8H11V-4Q4 0 11 4V8H-11V4Q-4 0-11-4Z',orange)+l('M0-6V-3M0-1V1M0 3V6'));
token('orbit-mobile','spin',dot(0,0,7,blue)+p('M-6 2Q-17 11 1 4Q18-6 6-4Q20-3 0 7Q-19 14-6 2Z',gold,'none'));
token('night-lantern','swing',p('M-7-6H7V8H-7Z',orange)+p('M-9-6 0-11 9-6Z',blue)+p('M0-4Q9 5 0 6Q-7 6 0-4Z',white));

token('pocket-doomer','drift',p('M-10 1Q-9-10 0-10Q10-10 10 1Z',violet)+p('M-11 0H11V6H-11Z',blue)+l('M-5 1V5M0 1V5M5 1V5'));
token('last-broadcast','pulse',dot(0,0,3,gold)+each(2,l('M6-5Q11 0 6 5M9-8Q16 0 9 8',mint,2)));
token('curtain-call','hop',p('M-11-8Q0-3 11-8L8 5Q0 16-8 5Z',white)+l('M-6-1H-3M3-1H6M-4 3Q0 7 4 3'));
token('aura-meter','swing',p('M-11 6Q-11-9 0-9Q11-9 11 6Z',mint)+l('M0 4 6-4',edge,2.4)+dot(0,4,3,white));
token('copium-tank','rise',p('M-6 9V-4L-3-7H3L6-4V9Z',mint)+l('M-4-9H4M-5 2H5',white,3));
token('last-tab','hop',p('M-8-8H8L11 7H-11Z',violet)+l('M-6-1H5L1-5M5-1 1 3M7-5V3'));
token('chudjak-plush','swing',each(2,p('M1-4H10V4H1Z',blue))+l('M-7-2-4 1M3-2 6 1',white,1.8));
token('wojak-jelly','hop',p('M-10 6-7-6Q0-12 7-6L10 6Q0 12-10 6Z',violet)+l('M-5-3-6 4M0-5V4M5-3 6 4',pink,2));
token('doomer-bloom','rise',p('M-9-1Q-9-10 0-10Q9-10 9-1L5 4V9H-5V4Z')+dot(-4,-1,2,edge)+dot(4,-1,2,edge)+l('M0 6V9'));
token('brainrot-pop','spin',p('M-4-3-11-7V7L-4 3H4L11 7V-7L4-3Z',pink)+dot(0,0,7,mint)+l('M-3-4Q7 0-3 4'));
token('copium-cartridge','pulse',p('M-10-4H7V4H-10Z',mint)+p('M-9-5H-4V5H-9Z',gold)+l('M8-1Q13-3 9-8',white,2));

token('ego-volume','sail',p('M0-5Q-5-9-11-8V6L0 9 11 6V-8Q5-9 0-5Z',gold)+l('M0-5V9M-7-4-3-2M3-2 7-4'));
token('spook-crystal','spin',p('M0-11 8-3 4 7-1 11-8 3-6-5Z',violet)+l('M0-10-2 0 0 9M-7 1 8-3',white));
token('larp-kit','swing',p('M0-11 10-7V0Q9 6 0 11Q-9 6-10 0V-7Z',blue)+l('M-5-2H5M0-6V6',gold,2.8));
token('larp-cap','sail',p('M-9 3Q-10-8-1-8Q7-8 7 2L11 6H-9Z',mint)+l('M-8 2H7M0-8Q-6-6-4 2'));
token('larp-helmet','hop',p('M-9-1Q0-16 9-1V7L0 10-9 7Z',blue)+p('M-10-2 0 0 10-2V2L0 5-10 2Z',gold));
token('cold-wallet','swing',p('M-10-6 6-9V-4H10V9H-10Z',blue)+p('M2-1H11V5H2Z',gold));
token('block-zero','spin',p('M0-11 10-5V6L0 11-10 6V-5Z',orange)+l('M-10-5 0 0 10-5M0 0V11'));

token('cartridge-rain-check','rise',p('M-10-8H10V5H0L-6 10V5H-10Z',blue)+l('M-6-2V0M0-2V0M6-2V0',edge,2.6));
token('cartridge-second-wind','spin',p('M8 7Q13-3 3-6V-11L-7-4 3 3V-2Q9 0 8 7Z',mint));
token('cartridge-hold-music','swing',l('M-6 6V-6L7-9V3M-6-2 7-5',pink,2.5)+dot(-8,6,4,gold)+dot(5,4,4,gold));
token('cartridge-panic-button','pulse',l('M-9 8V4M-3 8V0M3 8V-4M9 8V-8',mint,3)+l('M-9-9 9 10',pink,3));
token('cartridge-last-resort','hop',l('M-10 7-4-2 2 3 10-9M4-8 10-9 11-3',gold,3.3));
