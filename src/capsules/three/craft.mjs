// The split follows the pod equator. Every hinge stays on its own half as
// the crown lifts, even when previewing an arbitrary moment of the reveal.
export function craft(kit) {
  const {family,lid,base,mat,group,box,cyl,torus,ball,pipe,plate,spin}=kit;
  const {gold,ink,silver,cream,light,leather}=mat;
  const sides=[-1,1],pi=Math.PI,front=[pi/2,0,0],across=[0,0,pi/2];
  const ring=(node,y,r,thickness,paint)=>torus(node,[0,y,0],r,thickness,paint,front);
  const tab=(node,position,w,h,paint)=>plate(node,position,[
    [-w/2,0],[w/2,0],[w/2,-h],[0,-h*.79],[-w/2,-h]
  ],.032,paint,.009);
  const spring=(t,start,end)=>Math.sin(pi*spin(start,end,t));

  if(family==='chudjak-plush'){
    const satin=mat.paint('#bd385e',.15,.39),edging=mat.paint('#fe8a98',.12,.38);
    const knot=group(lid,[0,.902,.14]);
    // Two buckled silk loops with a folded, swallow-tail end on each side.
    const bows=sides.map(s=>{
      const bow=group(knot);
      const loop=group(bow,[s*.395,.022,0],[.15,-s*.19,s*.224]);
      torus(loop,[0,0,0],.24,.09,satin).scale.set(1.54,.77,1.15);
      torus(loop,[0,0,.104],.246,.012,edging).scale.set(1.54,.77,1);
      pipe(loop,[[-.28,-.043,.087],[-.065,-.146,.094],[.18,-.115,.094],[.31,-.076,.083]],.013,gold);
      const fold=group(knot,[s*.092,-.03,.05],[-.95,0,s*.72]);
      tab(fold,[0,0,0],.225,.55,satin);
      for(const edge of sides)box(fold,[edge*.09,-.25,.023],[.012,.459,.012],edging,.005);
      const ribbon=group(lid,[0,0,0],[0,s*.76,0]);
      box(ribbon,[0,.394,.886],[.178,.517,.118],satin,.044,[-.512,0,0]);
      box(ribbon,[0,.405,.94],[.023,.46,.017],gold,.006,[-.512,0,0]);
      // A gold safety stitch runs around the lower seam of the fabric.
      for(let i=0;i<8;i++){
        const angle=s*(.106+i*.206);
        box(base,[.956*Math.sin(angle),-.454,.956*Math.cos(angle)],[.108,.026,.043],cream,.012,[0,angle,s*.065]);
      }
      return {bow,fold,s};
    });
    ball(knot,[0,0,0],[.18,.148,.17],satin);
    const button=group(knot,[0,.023,.156]);
    cyl(button,[0,0,0],.135,.133,.072,gold,front);
    cyl(button,[0,0,.039],.109,.11,.017,satin,front);
    for(const x of sides)for(const y of sides)ball(button,[x*.041,y*.041,.05],[.022,.022,.009],ink);
    for(const s of sides)pipe(button,[[-.041,s*.041,.056],[0,0,.078],[.041,-s*.041,.056]],.012,cream);
    ring(base,-.415,.965,.017,satin);
    ring(base,-.502,.931,.017,satin);
    return t=>{
      button.rotation.z=.21*spring(t,.06,.22)-1.58*spin(.19,.46,t);
      knot.position.y=.902-.041*spring(t,.075,.265)+.015*spring(t,.24,.52);
      for(const {bow,fold,s} of bows){
        const delay=s===1?.034:0;
        const loosen=spin(.25+delay,.57+delay,t);
        bow.rotation.z=s*(-.206*spring(t,.106,.31)+.083*spring(t,.246+delay,.55+delay)+.033*loosen);
        bow.rotation.x=.43*spring(t,.15+delay,.58+delay);
        bow.scale.y=1-.29*spring(t,.09,.28)+.03*spring(t,.305,.51);
        fold.rotation.z=s*(.72+.33*loosen+.14*spring(t,.27+delay,.52+delay));
        fold.rotation.x=-.95-.34*spring(t,.27+delay,.598+delay);
      }
    };
  }

  if(family==='egoists-volume'){
    const oxblood=mat.paint('#822249',.15,.44),linen=mat.paint('#e2c28f',.09,.6);
    // Both covers and every leaf turn on the same bookbinding, seen in
    // profile from the front and from above as the pod opens.
    const book=group(lid,[0,.836,.014],[.115,0,0]);
    cyl(book,[0,0,0],.066,.066,.865,oxblood,front);
    const covers=sides.map(s=>{
      const leaf=group(book);
      box(leaf,[s*.42,0,0],[.855,.067,.81],oxblood,.029);
      box(leaf,[s*.41,.044,0],[.801,.027,.759],gold,.008);
      box(leaf,[s*.414,.113,0],[.776,.118,.744],linen,.014);
      for(const y of [.104,.133])box(leaf,[s*.419,y,.375],[.72,.009,.009],cream,.004);
      // The fore-edge curls upward near the outside corners.
      pipe(leaf,[[s*.06,.179,.348],[s*.318,.214,.348],[s*.61,.216,.348],[s*.797,.177,.348]],.024,cream);
      const top=group(leaf,[0,.17,0]);
      box(top,[s*.404,.024,0],[.782,.032,.735],cream,.012);
      for(const z of [-.117,.023,.154])box(top,[s*.431,.042,z],[.476,.008,.018],mat.trim,.004);
      return {leaf,top,s};
    });
    // A narrow illuminated index leaf flips across after the covers part.
    const turn=group(book,[0,.192,0]);
    box(turn,[.118,.015,0],[.234,.023,.675],oxblood,.01);
    box(turn,[.192,.032,0],[.018,.01,.636],gold,.004);
    box(turn,[.06,.032,0],[.018,.01,.636],gold,.004);
    const ribbon=group(lid,[.135,.932,.394],[-.99,0,-.1]);
    tab(ribbon,[0,0,0],.137,.498,oxblood);
    box(ribbon,[0,-.203,.023],[.029,.36,.011],gold,.004);
    for(const s of sides){
      const hinge=group(base,[0,0,0],[0,.847*s,0]);
      box(hinge,[0,-.342,.956],[.213,.545,.083],leather,.04,[.292,0,0]);
      box(hinge,[0,-.295,1.017],[.231,.182,.032],gold,.012,[.27,0,0]);
      box(hinge,[0,-.294,1.036],[.161,.12,.033],oxblood,.01,[.27,0,0]);
      ball(hinge,[0,-.288,1.06],[.04,.04,.02],gold);
    }
    ring(base,-.558,.902,.031,gold);
    ring(base,-.628,.866,.019,gold);
    return t=>{
      const open=spin(.1,.37,t);
      for(const {leaf,top,s} of covers){
        leaf.rotation.z=s*(.153-.13*open+.04*spring(t,.39,.54));
        top.rotation.z=s*(.038+.127*spring(t,s<0?.31:.145,s<0?.598:.412));
      }
      turn.rotation.z=.222+(pi-.31)*spin(.18,.56,t);
      ribbon.rotation.x=-.99-.35*spring(t,.212,.59);
      ribbon.rotation.z=-.1+.245*spring(t,.146,.44)-.193*spring(t,.396,.681);
    };
  }

  if(family==='copium-reserve'){
    const iron=mat.paint('#344d48',.65,.36),red=mat.paint('#d34334',.28,.37);
    // A pressure gauge and an independent hand wheel share a brass manifold.
    pipe(lid,[[-.465,.56,.052],[-.433,.809,.052],[-.267,.883,.052],[.389,.883,.052],[.506,.79,.052],[.501,.535,.052]],.064,gold);
    const dial=group(lid,[-.465,.906,.097],[0,-.165,.075]);
    cyl(dial,[0,0,0],.307,.318,.172,iron,front);
    torus(dial,[0,0,.104],.277,.044,gold);
    cyl(dial,[0,0,.094],.254,.254,.035,cream,front);
    torus(dial,[0,0,.118],.213,.018,red,[0,0,.193],.739);
    const needle=group(dial,[0,0,.135]);
    for(let i=0;i<8;i++){
      const a=-1.9+i*.54;
      box(dial,[.191*Math.sin(a),.191*Math.cos(a),.124],[.018,.046,.014],ink,.005,[0,0,-a]);
    }
    plate(needle,[0,0,0],[[-.022,-.049],[0,.184],[.022,-.049]],.014,red,.006);
    cyl(dial,[0,0,.156],.039,.038,.028,ink,front,14);
    box(dial,[0,-.112,.124],[.092,.027,.01],iron,.005);
    cyl(lid,[.468,.848,.055],.115,.141,.362,gold);
    const wheel=group(lid,[.468,1.015,.055],[.415,0,-.098]);
    torus(wheel,[0,0,0],.309,.057,red,front);
    for(let j=0;j<3;j++)box(wheel,[0,0,0],[.605,.047,.048],red,.021,[0,j*pi/3,0]);
    cyl(wheel,[0,.007,0],.087,.091,.118,gold,[0,0,0],6);
    cyl(wheel,[0,.076,0],.046,.048,.026,iron,[0,0,0],6);
    const braces=sides.map(s=>{
      const pivot=group(lid,[.857*s,.145,0]);
      pipe(pivot,[[0,0,0],[.165*s,.033,0],[.216*s,.26,0],[.157*s,.412,0],[-.145*s,.415,0]],.061,iron);
      cyl(pivot,[s*.08,.007,0],.085,.085,.21,gold,across,8);
      cyl(pivot,[s*-.053,.413,0],.089,.089,.121,gold,across,8);
      const strap=group(base,[0,0,0],[0,s*.919,0]);
      box(strap,[0,-.327,.942],[.223,.562,.127],iron,.035,[.258,0,0]);
      for(let j=0;j<3;j++)box(strap,[0,-.205-.1*j,1.051-.03*j],[.169,.042,.041],j===1?mat.accent:gold,.012,[0,0,-s*.28]);
      return {pivot,s};
    });
    ring(base,-.534,.916,.035,iron);
    return t=>{
      const release=spin(.201,.451,t);
      wheel.rotation.y=.174*spring(t,.066,.182)-2.25*spin(.144,.413,t)+.145*spring(t,.42,.55);
      needle.rotation.z=-.934-.22*spring(t,.093,.24)+2.31*release+.126*spring(t,.435,.535);
      for(const {pivot,s} of braces)pivot.rotation.z=-s*(.326*spin(.326,.49,t)+.085*spring(t,.427,.58));
    };
  }

  if(family==='copium-cartridge'){
    const jade=mat.paint('#42c9ac',.31,.26),oxide=mat.paint('#1d4c54',.53,.39);
    // A glass inspection tube encloses a rotating helix. Moving insulators
    // slide clear of the tube on the same axis before the carrier lifts.
    const rack=group(lid,[0,.959,.035]);
    const core=group(rack);
    cyl(core,[0,0,0],.061,.061,1.03,light,across);
    const coil=Array.from({length:54},(_,i)=>{
      const a=i/53*pi*10;
      return [i/53-.5,.133*Math.cos(a),.133*Math.sin(a)];
    });
    pipe(core,coil,.025,jade);
    cyl(rack,[0,0,0],.191,.191,1.04,mat.glass,across);
    pipe(rack,[[-.47,.089,.171],[0,.089,.171],[.47,.089,.171]],.011,cream);
    const locks=sides.map(s=>{
      const socket=group(rack,[s*.53,0,0]);
      cyl(socket,[0,0,0],.224,.224,.089,gold,across);
      cyl(socket,[s*.119,0,0],.211,.211,.168,oxide,across,12);
      cyl(socket,[s*.215,0,0],.158,.157,.079,silver,across);
      cyl(socket,[s*.282,0,0],.103,.103,.081,light,across);
      for(const offset of [.09,.151])cyl(socket,[s*offset,0,0],.216,.216,.021,silver,across,12);
      pipe(lid,[[s*.553,.665,.038],[s*.736,.67,.038],[s*.76,.872,.038],[s*.714,.938,.038]],.071,oxide);
      const trace=group(lid,[0,0,0],[0,s*.887,0]);
      box(trace,[0,.397,.886],[.226,.486,.116],ink,.048,[-.39,0,0]);
      const leds=[];
      for(let j=0;j<4;j++)leds.push(box(trace,[0,.245+.091*j,1.012-.037*j],[.139,.045,.026],light,.012,[-.39,0,0]));
      const condenser=group(base,[s*.976,-.288,-.031],[0,0,-s*.196]);
      cyl(condenser,[0,0,0],.133,.129,.33,oxide);
      for(const y of [-.15,0,.15])cyl(condenser,[0,y,0],.144,.144,.05,y?gold:jade);
      return {s,socket,leds};
    });
    ring(base,-.548,.91,.032,silver);
    return t=>{
      core.rotation.x=5.58*spin(0,.68,t);
      rack.position.y=.959+.047*spin(.339,.562,t);
      for(const {s,socket,leds} of locks){
        socket.position.x=s*(.53+.117*spin(.248,.395,t)+.03*spring(t,.34,.468));
        socket.rotation.x=s*1.78*spin(.124,.358,t);
        leds.forEach((led,i)=>{led.scale.x=.16+.84*spin(.034+i*.069,.092+i*.069,t);});
      }
    };
  }

  if(family==='pocket-applause'){
    const velvet=mat.paint('#ba263e',.12,.47),shadow=mat.paint('#74213a',.13,.48);
    // Paired pleats are tied at the sides of the pod. A proscenium arch
    // raises a separate, double-bevel brass star above the velvet valance.
    const stage=group(lid,[0,.021,-.09]);
    pipe(stage,[[-1,.13,0],[-1.035,.699,0],[-.734,.922,0],[0,1.036,0],[.734,.922,0],[1.035,.699,0],[1,.13,0]],.066,gold);
    const crown=group(stage,[0,.976,.187]);
    const star=Array.from({length:10},(_,i)=>{
      const angle=i*pi/5,r=i%2?.108:.234;
      return [Math.sin(angle)*r,Math.cos(angle)*r];
    });
    plate(crown,[0,0,0],star,.094,gold,.024);
    plate(crown,[0,0,.072],star.map(([x,y])=>[x*.648,y*.648]),.025,mat.accent,.01);
    ball(crown,[0,0,.098],[.047,.047,.032],light);
    const curtains=sides.map(s=>{
      const valance=group(stage,[s*.059,.964,.043]);
      ball(valance,[s*.42,-.109,0],[.487,.174,.103],velvet,[0,0,-s*.144]);
      pipe(valance,[[0,-.078,.065],[s*.287,-.245,.088],[s*.546,-.274,.091],[s*.869,-.157,.055]],.019,gold);
      const drape=group(stage,[s*.946,.817,.028]);
      for(let j=-1;j<=1;j++){
        ball(drape,[s*j*.099,-.348,.034-j*.043],[.109,.4,.11],j===0?velvet:shadow,[0,0,-s*j*.213]);
        ball(drape,[s*j*.076,-.633,.067],[.093,.148,.11],velvet,[0,0,s*j*.351]);
      }
      torus(drape,[0,-.504,.009],.174,.043,gold,front).scale.z=.872;
      const tassel=group(drape,[s*.129,-.509,.143]);
      cyl(tassel,[0,-.101,0],.02,.064,.145,gold);
      ball(tassel,[0,-.025,0],[.044,.044,.044],light);
      const bulbs=[];
      for(let j=0;j<4;j++){
        const x=s*(.251+j*.209),y=1.034-.216*x*x;
        bulbs.push(ball(stage,[x,y,.078],[.037,.037,.034],light));
      }
      const rail=group(base,[0,0,0],[0,s*.806,0]);
      for(const y of [-.236,-.352,-.468])ball(rail,[0,y,1.076+y*.31],[.045,.043,.044],gold);
      return {drape,s,tassel,valance,bulbs};
    });
    ring(base,-.552,.91,.027,gold);
    return t=>{
      const open=spin(.141,.448,t);
      crown.rotation.y=2*pi*spin(.061,.479,t);
      crown.scale.setScalar(1+.094*spring(t,.335,.52));
      for(const {drape,s,tassel,valance,bulbs} of curtains){
        drape.rotation.z=s*(.166*open+.047*spring(t,.261,.494));
        valance.rotation.z=s*(.205*open+.036*spring(t,.346,.522));
        tassel.rotation.z=-s*(.61*spring(t,.206,.441)-.285*spring(t,.401,.641));
        bulbs.forEach((bulb,i)=>bulb.scale.set(.037,.037,.034).multiplyScalar(1+.676*spring(t,.062*i,.062*i+.153)));
      }
    };
  }
}
