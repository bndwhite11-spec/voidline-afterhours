// Each case has a moving canopy or enclosure above the common foreground
// rim. All coordinates here are in the capsule's 208 × 166 drawing plane.
export function natureCases(kit) {
  const {path,line,part,circle,brand,repeat,base,latch,sleeve,brass,paper,bands}=kit;
  const gold='url(#case-rim)', sheen='url(#case-shine)', ink='#172032';
  const lens=(x,y,r,color)=>circle(x,y,r,ink)+circle(x,y,r*.82,color)+circle(x-r*.21,y-r*.26,r*.3,'#fffbd8');
  const star=(x,y,r,fill)=>`<g transform="translate(${x} ${y}) scale(${r})">`+
    path('M0-1 .27-.32 .95-.3 .41.16 .59.82 0 .44-.59.82-.41.16-.95-.3-.27-.32Z',fill)+'</g>';

  function conservatory(){
    const frame='#99dccc';
    // Both doors meet along the angled roof ridge. Each is pinned to the
    // outside edge of the glazed growing bed.
    const west=part('garden-west',
      path('M29 72 31 47 70 18 104 35 104 86 69 94Z','#42888099',frame,1.7)+
      path('M31 47 70 18 104 35 67 63Z','#84d7c575',frame)+
      path('M30 48 67 64 69 93 30 72Z','#2f716478')+
      line('M67 63 69 94M104 36V86M50 56 87 27','#355551',3)+
      line('M68 63 70 94M103 35V88M51 55 88 26',frame,1.5)+
      path('M37 46 54 33 57 34 40 47ZM49 68 52 59 60 63 54 81Z','#c6ffed62')+
      line('M39 55V65M81 58 94 48','#d0fff3',2.4)+
      lens(103,37,3.4,gold));
    const east=part('garden-east',
      path('M104 35 139 30 178 51 181 76 104 89Z','#2169666b',frame,1.7)+
      path('M104 35 139 30 178 51 147 59Z','#b7eee665',frame)+
      path('M149 59 178 51 181 76 149 81Z','#30737178')+
      line('M148 58 149 81M122 33 164 55 165 79M105 36V88','#284d50',2.7)+
      line('M148 58 149 81M123 33 165 55 166 79M106 36V88',frame,1.2)+
      path('M110 41 144 59 140 60 110 45ZM124 82 135 57 145 61 136 80Z','#ccffef69')+
      line('M138 34 151 41M172 59V68','#e6fffc',2));
    const sprouts=part('garden-sprouts',
      path('M104 83Q85 72 70 80Q53 68 77 64Q102 58 119 64Q145 56 150 72L136 80Z','#285542')+
      path('M102 77Q71 73 63 42Q100 39 102 77Z','#89cd64',ink)+
      path('M102 77Q130 74 139 44Q104 42 102 77Z','#bce96b',ink)+
      line('M101 82Q96 63 75 51M102 82Q111 61 128 52','#32614d',2)+
      lens(131,47,3.1,'#8ce5ce'));
    return base('#27665b','#204640','#a4d583')+
      part('plate',line('M76 128 175 111M35 105 61 120',gold,2)+
        repeat(2,i=>path(`M${81+66*i} ${110-i*11}q8-9 21-6q-5 12-21 6`,'#81bc75','#abdb91'))+
        repeat(2,i=>lens(39+16*i,94+9*i,3,gold)))+
      sprouts+west+east+latch(bands);
  }

  function rainBell(){
    const glass=part('rain-bell',
      path('M39 72Q38 17 101 17Q163 13 171 76Q138 91 69 92Z','#608ad486','#afd8fa',2)+
      path('M39 72Q38 21 95 17Q60 27 67 91Z','#14336670')+
      path('M106 17Q141 24 142 84L170 75Q165 24 106 17Z','#c0e7ff42')+
      line('M67 90Q58 25 99 17M143 82Q145 24 105 17M40 69Q77 87 167 68','#c8effa96',1.4)+
      path('M44 72 67 86Q117 84 170 70L171 76Q140 87 69 93L39 72Z',gold,ink)+
      line('M51 57Q55 32 78 29','#effcffc9',4)+line('M58 60 61 50M151 42 155 51','#ecf9fdcc',2)+
      path('M97 18 99 13 107 13 111 18Z',gold,ink)+lens(103,12,6.6,gold));
    const drop=(name,x,y)=>part('rain-'+name,
      path(`M${x} ${y}q-10 13 0 13q10 0 0-13Z`,'#5ecafb','#d7f4ff',.9)+
      circle(x-1.5,y+7,1.4,'white'));
    return base('#325186','#1d325a','#8fcce3')+
      part('plate',repeat(2,i=>line(`M76 ${112+i*7}l6 2q6-1 9-5q7 6 14-2q8 6 14-2q8 6 14-2q9 4 14-3q7 5 14-3l10 1`,
        i?'#5d9edc':'#b7ebff',2))+brand(41,94,'#a9c8ff'))+
      part('rain-hook',line('M103 36V68Q105 81 115 74Q119 72 118 67',gold,4)+
        path('M71 60Q79 36 102 36Q126 33 137 56Q126 51 119 58Q109 53 101 60Q93 54 86 61Q80 56 71 60Z','#ffbe6f',ink,1.5)+
        line('M86 59Q87 41 102 36M118 56Q116 43 102 36','#af6047',2))+
      glass+drop('left',57,38)+drop('right',150,51)+drop('top',125,24)+latch('#cdefff');
  }

  function theatre(){
    const bulb=(i,color)=>circle(51+i*13,29-Math.sin(i*Math.PI/8)*9,2.2,color);
    const valance=path('M36 39Q102-10 170 39L168 47Q104 18 38 47Z','#a93844',gold,2)+
      path('M41 37Q101-5 166 37Q102 15 41 37Z','#612841')+
      repeat(9,i=>bulb(i,'#dc9142'))+
      part('stage-lights',repeat(9,i=>bulb(i,'#fffee1')))+
      circle(103,22,12.5,gold)+circle(103,22,10,ink)+star(103,22,8.4,gold);
    const curtain=side=>part('stage-'+side,
      path('M40 39 104 24V90Q71 80 47 88Z','#b82a51','#6a1d3f',1.4)+
      path('M45 39 61 36Q54 63 64 85L51 87ZM72 36 89 31Q72 54 83 85L69 84Z','#6a1d3f')+
      path('M86 85Q82 56 99 29Q88 66 99 87Z','#f07876')+
      line('M49 82Q68 74 101 84',gold,2.6));
    return base('#942c47','#442039','#efb661')+
      part('plate',path('M79 106 171 90 171 109 79 125Z','#531e39',gold,1.5)+
        star(98,112,5,brass)+star(125,107,8,gold)+star(152,102,5,brass)+
        line('M37 89 37 111M44 93 44 114M51 97 51 119M58 102 58 122',gold,2))+
      path('M41 39Q103 10 167 39L163 79 68 91 43 80Z','#371d34',gold,3)+
      part('stage-beams',path('M52 36 129 87 80 86ZM152 36 128 83 75 88Z','#ffe2a875'))+
      curtain('left')+`<g transform="translate(206 0) scale(-1 1)">${curtain('right')}</g>`+
      part('stage-arch',valance);
  }

  function pagerDock(){
    const face=path('M33 60 132 40 173 66 72 88Z','#618589',ink)+
      path('M33 60 132 40 173 66 72 88Z',sheen)+
      path('M52 61 125 46 154 65 79 81Z',ink,'#94b6aa',1.2)+
      path('M62 62 122 50 145 64 80 76Z','#568466')+
      part('dock-screen',path('M62 62 122 50 145 64 80 76Z','#ccff8a'))+
      line('M84 63 94 61 101 56 114 63 120 58 132 57','#193632',2.8)+
      path('M78 93 167 74V104L78 123Z','#24353c')+
      repeat(8,i=>line(`M${85+i*5} ${99-i}v14`,'#435a5d',2))+
      path('M133 89 157 84V99L133 104Z',ink,'#85adb0')+brand(137,92,bands)+
      line('M37 77 59 90M37 84 59 97M37 91 59 104','#d4e7dc',1.2);
    const clip=part('dock-clip',path('M41 54 58 51 77 65 76 85 58 89 46 79Z','#7d9594',ink,1.5)+
      path('M41 54 58 51 77 65 60 69Z',paper)+
      path('M60 69 77 65 76 83 59 87Z','#afcdd0')+lens(68,76,4,'#ff845b'));
    const contacts=part('plate',path('M39 103 132 83 173 109 80 131Z','#739393',ink)+
      path('M51 104 128 89 159 108 81 124Z','#273941')+
      repeat(4,i=>path(`M${78+i*9} ${106-i*1.8}l6-1 9 6-6 1Z`,gold))+
      line('M85 127 113 121M122 119 147 114','#b5dad3',1.6));
    return sleeve('#364858','#36545a',face)+contacts+clip+
      part('dock-pulse',line('M136 30Q150 28 157 41M131 21Q159 14 168 42M128 11Q167 0 180 39',bands,3));
  }

  return {
    'touch-grass-terrarium':conservatory,
    'shared-umbrella':rainBell,
    'pocket-applause':theatre,
    'still-awake-pager':pagerDock
  };
}
