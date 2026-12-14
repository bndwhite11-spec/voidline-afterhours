// These four cases keep the same front rim and floor as the other capsules.
// Only stationary trim belongs to the plate. The lid, straps and catches move
// independently so they never reappear in the foreground over the collectible.
export function softCases(kit){
  const {path,line,part,circle,brand,stitch,repeat,base,carton,paper}=kit;
  const gold='url(#case-rim)',shine='url(#case-shine)',shade='url(#case-side)';
  const ink='#211c31',cream='#ffeab5';
  const star=(x,y,r)=>path(`M${x} ${y-r}q1 ${r-1} ${r} ${r}q-${r-1} 1 -${r} ${r}q-1 -${r-1} -${r} -${r}q${r-1} -1 ${r} -${r}Z`,cream);
  const mirror=body=>'<g transform="translate(210 0) scale(-1 1)">'+body+'</g>';
  const pin=(x,y)=>circle(x,y,2,ink)+circle(x,y,1.5,gold)+circle(x-.25,y-.5,.5,paper);

  function cat(){
    const arch='M23 87C23 0 187 0 187 87';
    const headphones=part('cat-headband',line(arch,ink,13)+line(arch,gold,10)+
      line(arch,'#834748',6)+line('M55 40C78 25 131 25 155 40','#34263d',9)+
      stitch('M55 38C78 23 131 23 155 38','#f1b6a1'));
    const ear=path('M37 57Q23 39 28 12Q29 6 36 10L77 30Z','#5b3441',gold,2)+
      path('M36 48L33 16 64 30Z','#ed9984')+line('M39 36l-1-12 12 5','#ffcdb4',1.6);
    const pad=path('M28 68Q33 67 36 72V105Q36 110 31 111L23 112Q15 110 15 102L14 83Q15 74 20 72Z','#271f34',ink,1.5)+
      path('M27 70Q31 67 35 71V109L28 111Z','#463149','#98695b')+
      path('M15 78Q18 72 25 72V111Q14 112 13 104Z','#df8739',gold,2)+
      line('M18 81v16','#ffdc99',2.2)+pin(20,104);
    const box=carton('#815345','#e5a962','#ed9a46',
      path('M96 65 94 56 105 59 117 57 125 51 127 60Q131 68 114 70Q100 72 96 65Z',gold)+
      line('M102 64l4-1m12-2 3-1m-11 5 3 1 2-2','#4a2c36',1.6));
    return part('cat-ear-a',ear)+mirror(part('cat-ear-b',ear))+headphones+box+
      part('cat-pad-a',pad)+mirror(part('cat-pad-b',pad));
  }

  function hamster(){
    const slats=part('plate',
      path('M72 100 178 82V113L72 132Z','#a95933')+
      line('M72 111 179 93M72 122 179 104M32 91 68 112M32 101 68 122','#613227',1.6)+
      line('M74 112 177 95M74 123 177 106M32 93 67 113','#f2ae6e',1.2)+
      path('M70 98 82 96V133L70 135ZM165 82 180 79 179 116 165 118Z','#725047',ink)+
      path('M88 112 161 99V107L88 120Z','#4e2e30')+
      path('M104 99 146 92V118L104 125Z','#ffde91','#693931',1.35)+
      line('M111 119l28-5M117 114v-12m-5 6 5-6 5 4M133 111V99m-5 6 5-6 5 4','#422231',2)+
      path('M35 91l24 14v9l-24-14Z','#372738','#da8850')+brand(41,99,'#f3ad55')+
      pin(76,104)+pin(76,128)+pin(172,88)+pin(172,111));
    const handle=part('cargo-handle',
      line('M73 60V38Q73 33 78 32L124 25Q130 24 130 30V52',ink,7)+
      line('M73 60V38Q73 33 78 32L124 25Q130 24 130 30V52',gold,4)+
      path('M82 27 120 21V31L82 37Z','#453642',ink)+
      repeat(5,i=>line(`M${86+i*7} ${29-i}v5`,'#ad8574',1.5)));
    const foam=part('lining',path('M37 72 137 57 172 75 70 90Z','#ebac56')+
      repeat(7,i=>line(`M${56+i*13} ${72-i*1.85}l7 4 4-4 7 4-3 3`,'#fff3be',1.6)));
    const boards=part('crate-west',
      path('M28 62 84 53 125 75V86L69 96 28 73Z','#905337',ink,1.5)+
      path('M28 62 84 53 125 75 69 85Z','#df9451')+
      line('M42 60 82 82M63 56 104 79M69 85 125 75','#7c4530',1.4)+
      line('M42 59 83 81M65 56 105 78','#ffcf83',1)+pin(36,64)+pin(72,81))+
      part('crate-east',path('M85 53 140 44 182 66V76L126 86V75Z','#925838',ink,1.5)+
      path('M85 53 140 44 182 66 126 75Z','#ce7a41')+
      line('M99 51 140 72M119 47 160 69M126 75 182 66','#7c4530',1.4)+
      line('M101 51 141 71M121 47 161 68','#ffcf83')+pin(138,49)+pin(173,65));
    function strap(name,x,y){
      return part(name,'<g transform="translate('+x+' '+y+')">'+
        path('M0 0 11-2 53 20V53L41 55V22Z','#f5c337','#764129')+
        line('M1 0 42 22 52 20M44 25V51M50 24V50','#fff6a1')+
        path('M39 30 55 27V42L39 45Z','#36404a',ink)+
        line('M43 34l9-2m-9 7 9-2','#d8dfdb',2)+'</g>');
    }
    return handle+base('#b87542','#985031','#f2b96c')+slats+foam+boards+
      strap('belt-west',49,59)+strap('belt-east',110,49);
  }

  function duck(){
    const shell=base('#487b93','#30445f','#b6edee')+
      part('plate',path('M73 101 178 83V111L73 130Z','#456679','#95dae1',1.4)+
        path('M75 104 175 87 75 126Z',shine)+
        line('M37 89 61 103M37 96 61 110M37 103 61 117','#131f36',3)+
        repeat(7,i=>pin(80+15*i,123-i*2.52))+
        line('M85 104 98 102M146 94 165 91','#9fd1cf',2));
    const dome='M28 72Q34 43 57 35Q83 24 121 23Q171 24 182 76L69 95Z';
    const cap=path(dome,'#608faa',ink,2)+path(dome,shine)+
      path('M28 72Q59 54 69 95Z','#36536c')+
      path('M69 95Q66 43 110 24Q90 43 86 92Z','#30516a')+
      line('M69 94Q66 43 110 24M146 81Q145 39 116 24','#bfd8da',2)+
      line('M46 52Q55 37 77 34M92 33 100 30','#d4f1ee',2.7)+
      path('M28 66 69 88 181 69 182 76 69 96 28 73Z',gold,ink)+
      repeat(5,i=>pin(81+i*22,90-i*3.7));
    const crest=path('M94 51 116 38 137 45 136 61Q135 73 116 82 95 79 94 65Z','#22324c',gold,2.8)+
      path('M105 65Q113 64 112 60Q106 52 113 49Q123 45 125 54L131 55 126 59Q125 69 116 71Q104 74 101 61Z','#ffd360')+
      circle(121,53,1.55,ink)+line('M110 67l5-1','#f6a248',2);
    const wing=path('M55 66Q29 65 14 33Q8 48 21 61L14 57Q15 70 29 76L23 75Q31 88 53 80Z','#ecf1e8','#a5733c',2)+
      path('M51 69Q25 63 19 47Q26 69 45 72L25 66Q34 77 51 75Z','#90afc1')+
      circle(53,74,9,gold)+circle(53,74,5,'#36536c')+pin(53,74);
    const catchPlate=part('latch',path('M107 88 134 83 134 105 122 115 107 108Z',gold,ink,1.7)+
      circle(121,98,6,ink)+circle(121,98,3.2,'#adddea')+star(121,98,2.8));
    return shell+part('wing-lid',cap+crest+
      part('wing-west',wing)+mirror(part('wing-east',wing)))+catchPlate;
  }

  function snooze(){
    const pillow='M28 71Q17 60 36 53L126 36Q146 32 160 45L179 62Q190 71 177 78L78 94Q68 98 57 90Z';
    const trim=part('plate',
      path('M31 74 68 96 180 76 179 108Q180 116 173 118L76 134Q68 136 61 131L31 114Z','#555680')+
      path('M31 74 68 96 180 76 179 108Q180 116 173 118L76 134Q68 136 61 131L31 114Z',shade)+
      path('M31 75 68 96V133L31 114Z','#201a4844')+
      line('M69 98V132','#bdb2ef',1.2)+line('M32 108 69 128 177 108','#a7a4dc',1.7)+
      stitch('M33 82 69 102 178 83','#d3ccfa')+
      path('M44 94Q41 103 54 107Q44 116 39 106Q36 98 44 94Z',cream)+star(55,101,2.6)+
      line('M157 94 170 92M157 98 170 96M157 102 170 100','#262541',2));
    const quilt=path(pillow,'#8881bc',ink,1.7)+path(pillow,shine)+
      line('M31 67Q57 92 69 88L178 70','#d6cef5',2.5)+
      stitch('M36 62 69 83 171 66M44 54L138 40 166 61','#efeaff')+
      repeat(5,i=>line(`M${46+i*19} ${56-i*3.23}l29 24`,'#575283',1.4))+
      path('M56 62Q50 76 67 70Q55 82 47 70Q44 61 56 62Z',cream)+star(67,61,4)+star(145,60,5);
    const bell=path('M78 30Q75 19 84 15Q95 11 99 21Z',gold,ink,1.8)+line('M90 26 95 32',gold,3);
    const clock=part('snooze-clock',line('M90 60l-5 10m39-10 4 7',gold,5)+
      part('bell-west',bell)+mirror(part('bell-east',bell))+
      circle(105,44,25,ink)+circle(105,44,23,gold)+circle(105,44,20,'#2b2b4d')+
      repeat(12,i=>`<g transform="rotate(${i*30} 105 44)">${line('M105 27v2',paper,i%3===0?2.5:1)}</g>`)+
      line('M105 44l-9-4',cream,3.2)+part('snooze-hand',line('M105 47V31','#ff9f96',2.5))+
      circle(105,44,2.5,gold)+star(116,46,2.3));
    const button=part('latch',circle(106,109,7.5,'#c28b5b')+
      circle(106,107,7.3,cream)+line('M103 105l4-1 -3 5 5-1','#463651',1.3));
    return base('#615a89','#434467','#ccc8ee')+trim+
      part('snooze-top',quilt+clock)+
      part('plate',path('M106 98 134 93A10 10 0 0 1 138 113L108 118A10 10 0 0 1 106 98Z','#211e39','#aeaadc',1.3)+
      star(135,104,3))+button;
  }

  return {
    'buffer-cat':cat,
    'load-bearing-hamster':hamster,
    'plot-armour-duck':duck,
    'five-more-minutes':snooze
  };
}
