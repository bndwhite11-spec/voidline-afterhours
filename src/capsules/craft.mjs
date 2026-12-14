// The fittings stay on the moving layer to which they are attached. The
// static shell (or drawer) also supplies the occluding lip above a rising gift.
export function craftCases(kit) {
  const {path,line,part,circle,brand,stitch,repeat,base,lid,latch,brass,paper,bands}=kit;
  const gold='url(#case-rim)',shine='url(#case-shine)';
  const pin=(x,y)=>circle(x,y,2.2,'#172931')+circle(x,y,1.5,gold);
  const oval=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;

  function sewingBox(){
    const thread='#edc5ab',denim='#48586e',wine='#a24b60';
    const mattress=part('lining',path('M36 73Q40 64 57 64L126 56Q148 56 171 75L69 91Z','#b17680')+
      repeat(5,i=>line(`M${49+20*i} ${71-3*i}q17-4 32 14`,'#edb2a7',4))+
      stitch('M48 73 137 60 163 75 71 88Z',thread));
    const folds=part('flap-left',path('M28 72 72 65 110 87 69 95Z',denim)+stitch('M37 73 68 89',thread))+
      part('flap-right',path('M140 54 182 76 144 83 106 61Z',denim)+stitch('M143 60 169 74',thread))+
      part('front',path('M69 95 182 76 165 66 53 85Z','#6f8499')+stitch('M70 91 171 74',thread));
    const patch=path('M82 105 144 95 144 114 82 125Z','#232d43')+
      stitch('M85 107 141 98 141 111 85 121Z',thread)+brand(105,107,thread)+
      path('M152 95 171 92 171 108 152 111Z',wine)+line('M158 99l6 5m-6 1 6-7',paper,1.8);
    const lidDetail=stitch('M37 66 138 50 173 69 70 85Z',thread)+
      path('M50 64 135 51 163 67 79 81Z','#293644')+
      repeat(5,i=>line(`M${59+16*i} ${64-i*2.45}l24 13`,'#67768a',1.2))+
      part('suede',path('M29 65 140 47 181 69 69 88Z','#864358')+
        stitch('M37 66 138 50 173 69 70 85Z',thread)+
        repeat(4,i=>line(`M${60+i*21} ${63-i*3.3}l22 13m-18 1 16-15`,'#dda090',1.3)));
    // Thread pulls through the button before the two loops spring free.
    const lacing=part('stitch-pull',
      path('M65 59 83 56 129 79V99L122 97 111 103V82Z',wine,'#482337')+
      stitch('M71 59 115 81V99M81 58 125 79V96',thread)+
      part('bow-left',path('M112 67C81 34 68 49 76 63Q83 72 112 67Z',wine,'#54283b',1.3)+
        line('M109 66C79 41 73 58 87 63Q94 66 109 66',thread,2))+
      part('bow-right',path('M113 67Q142 25 151 49C155 62 133 65 113 67Z',wine,'#54283b',1.3)+
        line('M114 65Q142 36 146 49Q147 59 114 65',thread,2))+
      part('spool',oval(112,65,14,10,'#302539')+oval(112,63,14,10,gold)+oval(112,63,10.5,7,'#9a4251')+
        line('M108 60l8 6m-8 0 8-6',paper,2.3)));
    return base(denim,'#283348','#92a1b1')+
      part('plate',stitch('M34 82 63 99V126L34 109Z M74 102 176 85V112L74 129Z',thread)+patch)+
      mattress+folds+lid(denim,'#27303e',lidDetail)+lacing;
  }

  function cradle(){
    const ribs=repeat(4,i=>{
      const x=40+23*i,y=71-3.6*i;
      return path(`M${x} ${y}l14-2 32 17-14 2Z`,'#273233','#74917e')+
        line(`M${x+5} ${y}l26 14`,'#101e21',2);
    });
    const handle=part('band',path('M75 66V43Q75 15 98 20L122 33Q136 41 136 61V85L119 88V63Q119 48 111 43L92 34V64Z','#495749','#1d2927',2)+
      path('M75 46Q75 13 98 20L122 33Q136 41 136 61L119 64Q119 48 111 43L92 34Q84 34 86 47Z','#81967d')+
      repeat(5,i=>line(`M${95+i*5} ${19+i*2.65}l-5 14`,'#26332e',3))+
      path('M81 42L89 40V64L81 65ZM119 60L136 57V75L119 78Z',gold)+
      line('M123 66l9-2M123 71l9-2','#3f553b',2)+pin(84,57));
    const dial=part('gauge',path('M147 62H157L156 75H146Z',gold,'#253835')+
      circle(154,55,16,'#1a272c')+circle(154,55,14,gold)+circle(154,55,11,'#f4eed5')+
      path('M147 51Q151 45 158 48L152 61L146 60Z','#fff9e5')+
      line('M146 55a8 8 0 0 1 13-6','#335c4e',2)+line('M160 50l2 4','#d95846',2.5)+
      part('regulator',line('M154 56l6-4','#bc4939',2.1))+circle(154,56,2.3,'#1e2e32'));
    const gate=part('restraint',path('M77 97 174 81V104L77 121Z','#293d3a','#bac7a9',1.5)+
      repeat(10,i=>line(`M${85+i*9} ${100-i*1.53}v12`,'#101c22',4))+
      path('M111 93L139 88V107L111 112Z','#53675e')+pin(82,115)+pin(168,100));
    const trim=part('plate',path('M36 84 61 98V121L36 107Z','#1c2927')+
      repeat(3,i=>line(`M${40+i*7} ${93+i*4}l5 11`,brass,3))+
      path('M110 92 133 88V101L110 105Z','#233936','#93a997')+
      line('M73 128 177 110','#afbea3',2)+pin(81,124)+pin(172,109));
    return base('#536855','#394c3b','#8ea58e')+trim+ribs+
      part('brace',path('M46 72V53L57 44 72 55V84L60 79V62L55 60V77Z','#657868','#192929')+
        line('M46 54 60 62 71 55',brass,2)+pin(52,65))+
      handle+dial+gate+latch(gold);
  }

  function instrument(){
    const tray=part('insert',
      path('M31 88 144 66 178 91V108L65 130 31 105Z','#36505e','#192b32',1.5)+
      path('M31 88 144 66 178 91 65 113Z','#a0cbc4')+
      path('M45 88 141 70 166 90 69 107Z','#1e3843')+
      line('M66 114 175 93','#f3efdb',1.4)+brand(92,114,bands));
    const sleeve=part('sleeve',
      path('M26 62 142 39 183 69V105L65 128 26 97Z','#325060','#142332',2)+
      path('M26 62 142 39 183 69 65 92Z','#8fb4c2')+
      path('M26 62 142 39 183 69 65 92Z',shine)+
      path('M26 62 65 92V128L26 97Z','#7695a1')+
      path('M30 70 60 93V118L30 95Z','#1c3440')+
      path('M34 79 55 95V108L34 92Z','#97c9b9')+
      line('M66 93 182 70M66 94V125','#d9fff8',1.5)+
      path('M55 63 135 47 157 63 77 79Z','#172f44','#d8ecf2',1.5)+
      repeat(8,i=>line(`M${70+10*i} ${65-2*i}l9 7`,i<5?'#a8f6cd':'#4b7181',4))+
      part('scanner',line('M65 63l14 11','#faffee',2.5))+
      path('M86 95 156 81V102L86 116Z','#ecebd3')+
      repeat(14,i=>line(`M${92+i*4.4} ${99-i*.87}v10`,'#243640',i%3===0?3:1.4))+
      pin(74,103)+pin(174,91)+line('M163 84v16',bands,3));
    const tab=part('seal',path('M34 60 48 57 84 85V110L77 107 69 113V88Z',brass,'#493b36')+
      path('M34 60 48 57 84 85 69 88Z',gold)+
      circle(77,97,4.5,'#523836')+circle(77,97,2.1,'#fff2be'));
    return tray+sleeve+tab;
  }

  function slipcase(){
    const spine=part('insert',
      path('M28 68 135 46 172 69V104L67 126 28 103Z','#602c45','#272037',1.6)+
      path('M28 68 135 46 172 69 67 91Z','#b15e61')+
      path('M32 73 66 94V120L32 99Z','#e2c299')+
      path('M67 94 168 73V100L67 120Z','#fff0cf')+
      repeat(5,i=>line(`M34 ${78+i*4}l32 20 99-21`,'#bc936d',.85))+
      line('M65 92l103-22M67 122l102-21',gold,2));
    const crest=path('M60 62 134 46 155 61 81 77Z','#311f39',gold,1.5)+
      line('M74 63 121 52M97 69 142 59','#b6946f',1)+
      path('M87 65 102 60 103 53 113 58 132 57 116 63 114 69 104 64Z',gold);
    const box=part('sleeve',
      path('M36 57 139 35 179 62V106L74 130 36 103Z','#4e2a49','#251a32',1.8)+
      path('M36 57 139 35 179 62 74 86Z','#93546e')+
      path('M36 57 139 35 179 62 74 86Z',shine)+
      line('M42 57 138 38 172 61 75 82Z',brass,1.3)+crest+
      path('M36 57 74 86V130L36 103Z','#45203a')+
      path('M40 65 70 88V120L40 99Z','#2a1728')+
      line('M41 98 69 118V89',brass,1.3)+
      line('M75 87 177 63M75 129V87',gold,1.6)+
      line('M81 92 172 71V102L81 123ZM88 90V121M165 73V103',brass,1.2)+
      path('M101 100 124 96 135 87 143 91 155 89 141 98 136 108 126 102Z',gold)+
      repeat(4,i=>circle(97+19*i,113-i*4,1.1,brass)));
    const bookmark=part('ribbon',path('M55 87Q55 101 43 106L29 109 24 118 21 102Q37 97 44 80Z','#d4555e','#59263e')+
      path('M44 80Q54 105 70 111L61 116 66 126Q41 116 42 81Z','#ff9379')+
      line('M44 86Q38 98 25 103M45 90Q47 108 61 117',paper,1.25)+circle(48,85,5,gold)+circle(48,85,2,'#934454'));
    return spine+box+bookmark;
  }

  return {'chudjak-plush':sewingBox,'copium-reserve':cradle,'copium-cartridge':instrument,'egoists-volume':slipcase};
}
