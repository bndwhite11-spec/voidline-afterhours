// Mechanical packages. The front hardware is independent of the moving
// lid so the collector can put it in front of an ascending prize.
export function techCases(kit) {
  const {path,line,part,circle,brand,stitch,repeat,base,lid,latch,paper,bands}=kit;
  const brass='url(#case-rim)',shine='url(#case-shine)',ink='#172431';
  const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
  const screw=(x,y)=>circle(x,y,2.2,'#182532')+circle(x,y,1.4,'#aac3c9')+line(`M${x-1} ${y+1}l2-2`,ink,.72);
  const catches=color=>repeat(2,i=>at(78+i*77,89-i*13,
    part(i?'clip-b':'clip-a',
      path('M0 0 14-2V16L0 18Z','#121a25','#829398',.7)+
      path('M2-2 12-4V9L2 11Z',color)+line('M3 1 11 0M3 4 11 3','#31483e',1.2)+
      line('M2 15 12 13','#92a9ac',2))));

  function keycap(){
    const socket=path('M64 72 112 63 144 76 93 85Z','#abc3b0',ink)+
      path('M71 72 112 65 137 75 93 82Z','#26343b')+
      part('tester-spring',repeat(4,i=>line(`M94 ${64+3*i}q-4-3 10-4t12 3l-22 4`,brass,1.9)))+
      part('stem',path('M78 51 116 45 132 54V64L96 70 78 61Z','#56827e',paper)+
        path('M78 51 116 45 132 54 96 60Z','#bce1de')+
        path('M87 47 111 43 121 48V55L99 59 87 53Z','#8db458',ink)+
        path('M87 47 111 43 121 48 99 52Z','#dfff95')+
        line('M94 48 114 45M99 44 110 49','#334735',2.6)+
        line('M101 64 121 61',bands,2));
    const dome=part('dome',
      path('M28 72V38L139 20 182 42V76L69 95Z','#539ab534','#bde4f2',1.4)+
      path('M28 38 139 20 182 42 69 60Z','#cbebff3f','#bde4ef')+
      path('M28 38 69 60V95L28 72Z','#448eac4a')+
      path('M47 35 67 32 109 54 89 57ZM76 31 84 29 127 51 118 53Z','#f6feff80')+
      path('M146 46 170 42 154 79 132 83Z','#faffff21')+
      line('M69 61V94M74 63 177 46M33 45V68M34 38 80 30','#e8ffffa0',1.4));
    return base('#334552','#1c2a35','#b6d3db')+
      part('plate',path('M98 100 149 92V114L98 123Z',ink,'#718d8e')+
        brand(116,105,bands)+screw(103,111)+screw(144,103)+
        repeat(5,i=>line(`M${37+i*5} ${90+i*3}v15`,'#101621',2.6)))+
      socket+dome+catches(bands);
  }

  function frogboard(){
    // Three banks of low switches under two independently retracting shells.
    const keys=repeat(2,row=>repeat(4,col=>{
      const index=col+row*4;
      return at(46+23*col+row*17,66-3.8*col+row*10,
        part('key-bank-'+col,path('M0 0 21-3 34 3V10L13 14 0 7Z','#42635e',ink,.9)+
          path('M0 0 21-3 34 3 13 7Z',index===4?bands:'#b3dbce')+
          line('M11 2 24 0M14-1 20 4','#34585a',1.7)));
    }));
    const left=part('deck-left',
      path('M28 72V54L84 45 125 66V86L69 95Z','#38584d','#9dbfb0')+
      path('M28 54 84 45 125 66 69 76Z','#94bb84')+
      path('M28 54 69 76V95L28 72Z','#3f7363')+
      line('M30 55 69 76 125 66M69 76V95','#e3efb7',1.3)+
      repeat(3,i=>line(`M${43+i*8} ${55-i}l26 14`,'#476854',2.7))+
      line('M79 47 117 67V85','#d0ee93',2));
    const right=part('deck-right',
      path('M84 45 140 36 182 57V76L125 86V66Z','#486b61','#acccbd')+
      path('M84 45 140 36 182 57 125 66Z','#c6e2bf')+
      line('M88 45 126 65 180 57M126 66V85','#fbffdd',1.3)+
      path('M109 46 138 41 160 53 131 57Z','#1d403b')+
      line('M119 48 127 50 135 47M132 52 146 50','#dafa9f',1.8)+
      line('M92 45 133 65V84','#6e935e',2));
    const panel=part('plate',path('M98 100 148 92V114L98 122Z','#172729','#92b698',1)+
      repeat(4,i=>path(`M${103+i*11} ${104-i*2}l8-1v8l-8 1Z`,i===3?bands:'#80cabb'))+
      line('M37 94 59 106M37 100 59 112','#8aa894',2.5));
    return base('#416256','#243b38','#9bc5a6')+panel+keys+left+right+catches('#f5d477');
  }

  function archive(){
    // The pins have opposite markings so their quarter turns stay legible
    // behind the clear lid. Their shoulders remain seated in the tray.
    const hubs=repeat(2,i=>at(82+51*i,78-9*i,
      path('M-13-4H13V0Q13 6 0 6T-13 0Z','#455976','#9bb4c3')+
      '<ellipse cy="-5" rx="13" ry="5.5" fill="#a8becb" stroke="#daeaf4"/>'+
      '<g transform="scale(1 .53)">'+part(i?'takeup-wheel':'supply-wheel',
        repeat(3,j=>`<g transform="rotate(${120*j} 0 -9)">${path('M-2-20 2-20 1-14-1-14Z',ink)}</g>`))+'</g>'+
      part('retainer',path('M-4-14H4V-5Q0-2-4-5Z','#627f9c')+circle(0,-14,4.5,'#ddedf8')+circle(0,-14,2,'#677a95'))));
    const label=part('spine',path('M73 101 178 83 178 110 73 129Z',paper)+
      '<text transform="translate(78 119) skewY(-10)" textLength="66" lengthAdjust="spacingAndGlyphs" font-size="13" font-family="sans-serif" font-weight="bold" fill="#283250">MIDNIGHT</text>'+
      line('M154 91v19','#faad43',5)+line('M162 90v19','#df5d4b',5)+line('M170 89v19','#664f87',5)+
      path('M32 81 64 99V125L32 108Z','#263555')+brand(40,100,'#ffb356'));
    const window=path('M37 66 139 50 173 68 70 84Z','#36547b47','#e7faffb0')+
      path('M49 62 73 58 110 80 88 83Z M79 57 87 56 125 77 117 79Z','#effbff70')+
      line('M115 58 138 54M135 58 144 56M58 69 80 80','#f6ffffa5')+
      part('tape-glint',line('M54 63 90 82M60 62 96 81','#ffffffc4',1.5));
    return base('#516b92','#344564','#bedcea')+hubs+label+
      lid('#85bfda66','#6485a9ca',window)+
      path('M28 66 41 64 45 66 32 69ZM117 48 140 44 143 47 121 51Z','#d3e2e6')+
      at(40,-6.7,latch('#bbdcee'));
  }

  function pouch(){
    const seam='M34 75Q24 60 49 56L135 43Q145 42 161 54L175 64Q188 74 156 80L72 95Q60 97 34 75Z';
    const handle=part('webbing',line('M55 60 51 48Q50 42 60 40L118 30Q129 28 131 36L137 49','#152026',11)+
      line('M55 60 51 48Q50 42 60 40L118 30Q129 28 131 36L137 49','#617784',6)+
      stitch('M56 59 52 48Q51 43 60 41L118 31Q128 29 130 36L136 49'));
    const padding=part('padding',path('M38 74 136 59 167 76 71 91Z','#869aa4')+
      path('M53 73 132 62 153 75 73 86Z','#42515e')+stitch('M44 74 137 61 160 76 72 88Z'));
    const cover=part('lid',path(seam,'#d47538','#1c2735',6)+path(seam,shine)+stitch(seam,paper)+
      path('M57 63 134 51 157 66 79 80Z','#203842','#ffcb89')+
      line('M80 65 92 68 89 73M103 70 126 66',bands,2.5)+
      repeat(3,i=>line(`M${116+i*7} ${57-i}l8 5`,'#677c78',2)));
    const guard=part('plate',path('M28 85 39 91V118L31 115Q28 113 28 108ZM61 102 70 107 78 106V134L70 136 61 131ZM173 89 182 87V111Q182 116 177 117L173 118Z','#131e28')+
      stitch('M40 94 60 105V124L40 112ZM79 105 171 90V112L79 128Z','#dda075')+
      path('M105 102 148 95V114L105 121Z','#ca6739','#512d27')+brand(119,106)+
      screw(67,126)+screw(177,111));
    const zip=part('zip',path('M35 71 46 77 39 86 28 80Z',brass,ink)+circle(35,79,2.6,ink)+
      part('zip-tab',path('M33 78 40 81 31 100 21 96Z',brass,ink,1.25)+line('M27 94 32 85','#834f30',2)));
    return handle+base('#3a5062','#2c3947','#adc2ca')+guard+padding+cover+zip;
  }
  return {'pepe-keycap':keycap,frogboard,'midnight-tape':archive,'pocket-terminal':pouch};
}
