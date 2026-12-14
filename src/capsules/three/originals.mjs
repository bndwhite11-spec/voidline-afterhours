// The original free gifts have no draw or rarity. Their saved design ID sets
// the enamel, mechanism and performance on the outside of the presentation.
const pi=Math.PI, face=[pi/2,0,0], sides=[-1,1];

// Enamel, petal count and opening width on each of the miniature clockwork roses.
const roses={
  'gift-rose':['#e93062',8,1],
  'gift-cassette':['#2aa4bc',6,.90],
  'gift-star':['#ffc64e',5,1.08],
  'gift-cup':['#bc6837',7,.87],
  'gift-ghost':['#bfccfa',6,1.03],
  'gift-parcel':['#ed4b48',7,1.03],
  'gift-seraph':['#e6dac1',8,1.08],
  'gift-key':['#8560ce',6,.97],
  'gift-halo':['#ffda99',9,.93],
  'gift-orchid':['#c75ac5',5,1.11],
  'gift-signal':['#b12e50',9,.84],
  'gift-ticket':['#f99449',7,1.09],
  'gift-orbit-mobile':['#6993f4',9,1.01],
  'gift-night-lantern':['#ff9c24',8,.9]
};

// A different phosphor and signal shape are etched into each pocket scope.
const signals={
  'gift-pocket-doomer':['#8da9f9','76322458'],
  'gift-last-broadcast':['#ff913c','24688642'],
  'gift-curtain-call':['#fe577a','85355358'],
  'gift-aura-meter':['#bcef51','12345678'],
  'gift-copium-tank':['#4ae3c6','56635534'],
  'gift-last-tab':['#fdb641','23822462'],
  'gift-chudjak-plush':['#ed9069','44466542'],
  'gift-wojak-jelly':['#d69aff','24764472'],
  'gift-doomer-bloom':['#e472c4','38457385'],
  'gift-brainrot-pop':['#53ceef','18273645'],
  'gift-copium-cartridge':['#83f773','26267821']
};

export function originals(kit){
  const {family,modelId,lid,base,mat,group,box,cyl,torus,ball,pipe,plate,spin}=kit;
  const {gold,silver,cream,ink,trim,light}=mat;

  if(family==='afterhours-objects'){
    const [color,count,span]=roses[modelId]||roses['gift-rose'];
    const enamel=mat.paint(color,.42,.22);
    const jade=mat.paint('#199880',.5,.25);
    // The bloom tips toward the viewer. The outer petals hinge at their
    // roots, counter to the inset whorl and two geared vine arms.
    const bloom=group(lid,[0,.817,.445],[-.696,0,0]);
    const petals=[],rotors=[],vines=[];
    cyl(bloom,[0,0,-.05],.2,.26,.11,gold,face);
    const bud=group(bloom,[0,0,.08]);
    ball(bud,[0,0,.073],[.084,.084,.094],light);
    torus(bud,[0,0,.055],.086,.019,gold);
    for(const inner of [false,true]){
      const n=inner?5:count;
      for(let i=0;i<n;i++){
        const ring=group(inner?bud:bloom,[0,0,0],[0,0,i*2*pi/n+(inner ? .41:0)]);
        const petal=group(ring,[0,inner ? .046:.092,0]);
        const blade=plate(petal,[0,0,0],[
          [0,0],[.105,.065],[.152,.183],[.127,.269],[.065,.316],[0,.289],
          [-.083,.324],[-.155,.248],[-.15,.158],[-.095,.052]
        ],.045,inner?(i%2?enamel:gold):(i%3?enamel:silver),.021,[0,.24,0]);
        if(inner)blade.scale.setScalar(.56);
        else blade.scale.set(7/n,span,1);
        petals.push({petal,inner,delay:i*.013});
      }
    }
    // Faceted cog teeth are a single extrusion per pivot.
    const gear=Array.from({length:40},(_,i)=>{
      const a=2*pi*i/40,r=i%4<2?.181:.148;
      return [r*Math.cos(a),r*Math.sin(a)];
    });
    for(const d of sides){
      const hinge=group(lid,[d*.758,.325,.614],[0,d*.65,0]);
      cyl(hinge,[0,0,.014],.161,.161,.075,ink,face);
      rotors.push(plate(hinge,[0,0,.072],gear,.052,gold,.006));
      torus(hinge,[0,0,.112],.092,.017,enamel);
      cyl(hinge,[0,0,.125],.047,.047,.056,silver,face,6);
      const vine=group(lid,[d*.825,.3,.452]);
      vines.push(vine);
      pipe(vine,[[0,0,0],[d*.14,.18,-.03],[d*.125,.394,-.11],[d*.027,.528,-.14]],.031,gold);
      const leaf=group(vine,[d*.08,.28,-.14],[0,d*.25,d*.16]);
      const leafOutline=[[0,0],[.06,.18],[.208,.293],[.295,.321],[.247,.15],[.143,.042]];
      plate(leaf,[0,0,0],leafOutline.map(([x,y])=>[d*x,y]),.06,jade,.016);
      pipe(leaf,[[0,0,.047],[d*.13,.114,.048],[d*.253,.266,.048]],.012,gold);
      ball(vine,[d*.022,.525,-.14],[.07,.097,.064],enamel,[0,0,d*.35]);
      pipe(lid,[[d*.762,.49,.506],[d*.62,.77,.33],[d*.36,.89,.18],[d*.1,.87,.11]],.025,silver);
      pipe(lid,[[d*.71,.326,.622],[d*.53,.543,.648],[d*.245,.684,.602],[0,.778,.464]],.019,gold);
      pipe(lid,[[d*.719,.304,.693],[d*.487,.326,.862],[d*.232,.383,.918],[0,.47,.893]],.019,trim);
      ball(lid,[d*.323,.427,.837],[.134,.055,.05],jade,[0,d*.37,-d*.506]);
      pipe(base,[[d*.83,-.25,.53],[d*.58,-.389,.74],[d*.22,-.452,.86],[0,-.52,.84]],.024,gold);
      ball(base,[d*.423,-.414,.849],[.163,.06,.05],jade,[0,d*.414,d*.34]);
    }
    ball(base,[0,-.538,.86],[.1,.114,.078],enamel);
    torus(lid,[0,.519,.847],.103,.021,gold,[-.47,0,0]);
    ball(lid,[0,.519,.847],[.083,.085,.065],enamel);
    return t=>{
      const turn=spin(.025,.536,t);
      bud.rotation.z=.96*turn;
      bud.position.z=.08+.06*turn;
      for(const {petal,inner,delay} of petals){
        const open=spin(.075+delay,.43+delay,t);
        petal.rotation.x=(inner?1:.77)-(inner ? .78:.96)*open+.125*spin(.5,.615,t);
      }
      sides.forEach((d,i)=>{
        rotors[i].rotation.z=d*(1.93*turn-.18*spin(.46,.59,t));
        vines[i].rotation.z=d*(.17-.23*spin(.1,.42,t)+.08*spin(.43,.57,t));
      });
    };
  }

  if(family==='internet-relics'){
    const [color,wave]=signals[modelId]||signals['gift-aura-meter'];
    const phosphor=mat.paint(color,.18,.17), tomato=mat.paint('#fa483c',.24,.22);
    const scope=group(lid,[0,.63,.671],[-.126,0,0]);
    // Chunky two-part CRT and a bank of individually driven meter bars.
    box(scope,[0,0,-.095],[1.47,.73,.64],mat.base,.153);
    box(scope,[0,0,.167],[1.416,.65,.258],cream,.104);
    box(scope,[-.104,.007,.288],[1.034,.515,.107],ink,.067);
    box(scope,[-.104,.007,.335],[.928,.422,.045],mat.paint('#102637'),.041);
    const bars=Array.from(wave,(level,i)=>{
      const h=Number(level)*.037;
      const bar=box(scope,[-.47+i*.104,-.14+h/2,.363],[.071,h,.018],phosphor,.006);
      return {bar,h};
    });
    const scan=box(scope,[-.1,-.182,.384],[.875,.012,.009],light,.004);
    const dial=group(scope,[.539,.125,.32]);
    cyl(dial,[0,0,.005],.101,.101,.09,ink,face);
    cyl(dial,[0,0,.052],.076,.076,.036,silver,face);
    box(dial,[0,.029,.074],[.026,.08,.027],tomato,.008);
    for(let i=0;i<3;i++)box(scope,[.539,-.037-i*.064,.302],[.176,.028,.016],ink,.009);
    const cart=group(scope,[0,.36,-.106]);
    box(cart,[0,0,0],[.73,.224,.187],ink,.038);
    box(cart,[0,.02,.1],[.535,.124,.022],phosphor,.01);
    for(const d of sides){
      box(lid,[d*.831,.239,.36],[.352,.395,.455],trim,.098);
      for(let i=0;i<3;i++)box(lid,[d*.894,.161+i*.07,.603],[.156,.033,.03],ink,.01);
    }
    const stick=group(lid,[-.918,.382,.502]);
    cyl(stick,[0,.116,0],.031,.047,.294,silver);
    ball(stick,[0,.316,0],[.137,.137,.137],tomato);
    const action=cyl(lid,[.885,.453,.437],.101,.112,.084,phosphor);
    const keys=[];
    const keyboard=group(base,[0,-.48,.83],[.25,0,0]);
    box(keyboard,[0,0,0],[1.326,.314,.284],mat.base,.086);
    for(let i=0;i<6;i++){
      const key=box(keyboard,[(i-2.5)*.195,.01,.172],[.161,.136,.105],
        i===5?tomato:i===4?phosphor:cream,.024);
      keys.push(key);
    }
    return t=>{
      const power=spin(.065,.32,t),pop=spin(.2,.393,t);
      cart.position.y=.321+.153*pop-.041*spin(.393,.52,t);
      dial.rotation.z=-.8+power*2.45;
      scan.position.y=-.176+.352*spin(.104,.437,t);
      action.position.y=.453-.062*(spin(.033,.114,t)-spin(.125,.216,t));
      stick.rotation.z=.23-.68*spin(.035,.167,t)+.71*spin(.171,.292,t)-.26*spin(.31,.407,t);
      bars.forEach(({bar,h},i)=>{
        const rise=spin(.042+i*.019,.201+i*.019,t);
        const scale=.48+.48*rise+.155*power*Math.sin(i*1.642+t*20);
        bar.scale.y=scale;
        bar.position.y=-.14+h*.5*scale;
      });
      keys.forEach((key,i)=>{
        const a=.087+.044*i;
        key.position.z=.172-.061*(spin(a,a+.053,t)-spin(a+.061,a+.135,t));
      });
    };
  }

  if(family==='ego-archive'){
    const book=modelId==='gift-ego-volume';
    const stone=mat.paint(book?'#a571ff':'#30e1cf',.43,.123);
    const foil=book?gold:silver;
    // A star atlas forms a cradle under an armillary orrery. Six-fold
    // crystal cuts mirror across the widest part of the floating stone.
    const axis=group(lid,[0,.764,.771],[-.23,0,0]);
    const armature=group(axis,[0,0,.134]);
    const sun=torus(armature,[0,0,0],.411,.023,foil,[.11,.58,0]);
    const orbit=torus(armature,[0,0,0],.379,.015,trim,[.15,-.67,0]);
    ball(sun,[.411,0,0],[.064,.064,.064],light);
    ball(orbit,[-.379,0,0],[.043,.043,.043],gold);
    const gem=group(axis,[0,.062,.232]);
    cyl(gem,[0,.165,0],.016,.171,.315,stone,[0,0,0],6);
    cyl(gem,[0,-.045,0],.171,.026,.13,stone,[0,0,0],6);
    cyl(gem,[0,.009,0],.174,.174,.029,foil,[0,0,0],6);
    ball(gem,[0,.029,0],[.088,.12,.088],light);
    const halves=[];
    for(const d of sides){
      const half=group(lid,[d*.045,.339,.831],[-.38,0,0]);
      halves.push(half);
      box(half,[d*.344,.01,0],[.712,.065,.511],mat.leather,.026);
      box(half,[d*.344,.062,0],[.676,.06,.466],gold,.012);
      box(half,[d*.344,.103,0],[.651,.055,.465],cream,.012);
      for(let j=0;j<3;j++){
        box(half,[d*.294,.136,-.131+j*.112],[.336-j*.023,.008,.015],mat.leather,.003);
      }
      const fin=group(lid,[d*.843,.305,.298],[0,d*.12,-d*.452]);
      cyl(fin,[0,.161,0],.032,.158,.597,stone,[0,0,0],5);
      cyl(fin,[0,-.021,0],.118,.133,.042,foil,[0,0,0],5);
      const string=[[d*.897,-.183,.493],[d*.704,-.47,.679],[d*.453,-.565,.805],[d*.214,-.549,.917],[d*.144,-.51,.951]];
      pipe(base,string,.018,foil);
      for(let i=1;i<4;i++)ball(base,string[i],[.049,.059,.05],i===2?stone:foil);
      pipe(lid,[[d*.82,.26,.528],[d*.684,.227,.745],[d*.462,.26,.879],[d*.311,.396,.861]],.016,foil);
      ball(lid,[d*.587,.249,.819],[.047,.048,.048],stone);
    }
    cyl(lid,[0,.389,.844],.042,.042,.524,foil,face);
    const pendant=group(base,[0,-.498,.894]);
    torus(pendant,[0,0,0],.153,.018,foil);
    plate(pendant,[0,0,0],[[0,.12],[.077,0],[0,-.12],[-.077,0]],.061,stone,.013);
    return t=>{
      const opening=spin(.061,.414,t),turn=spin(.092,.62,t);
      halves.forEach((half,i)=>{
        const angle=book ? .954:.471;
        half.rotation.z=sides[i]*(angle-(angle-.162)*opening+.059*spin(.406,.55,t));
      });
      armature.rotation.z=(book ? .367:-.37)+(book ? -1:1)*turn*1.72;
      sun.rotation.y=.32+turn*.68;
      orbit.rotation.y=-.63+turn*1.126;
      gem.position.y=-.045+(book ? .1:.129)*spin(.106,.446,t);
      gem.rotation.y=turn*2.814;
      pendant.rotation.z=.138*Math.sin(t*26)*(1-spin(.222,.61,t));
    };
  }

  if(family==='afterhours-guild'){
    const cap=modelId==='gift-larp-cap',kitBox=modelId==='gift-larp-kit';
    const enamel=mat.paint(cap?'#24ae87':kitBox?'#ef6048':'#457fe8',.48,.21);
    const metal=cap?gold:kitBox?trim:silver;
    const visor=group(lid,[0,.258,.82]);
    const feathers=[],wings=[];
    // Turn the crown into a tournament helm with overlapping plume blades,
    // outward-hinged feathered crests and a liftable openwork visor.
    for(const d of sides){
      const hinge=group(lid,[d*.786,.331,.356],[0,d*.296,0]);
      cyl(hinge,[0,0,0],.191,.19,.238,metal,face);
      torus(hinge,[0,0,.124],.147,.024,gold);
      cyl(hinge,[0,0,.141],.097,.097,.057,enamel,face,6);
      const wing=group(hinge,[0,0,.024]);
      wings.push(wing);
      for(let i=0;i<3;i++){
        const blade=group(wing,[0,.075,0],[0,0,-d*(.096+i*.412)]);
        const length=.637-i*.109;
        plate(blade,[0,0,-.041*i],[[0,-.043],[d*.122,.125],[d*.113,length*.71],
          [d*.021,length],[-d*.082,length*.49],[-d*.061,.099]],.065,i===1?gold:metal,.017);
        pipe(blade,[[0,.09,.045-.041*i],[d*.048,.238,.045-.041*i],[d*.044,length*.73,.045-.041*i]],.012,enamel);
      }
      const cheek=group(visor,[d*.079,.104,.171],[0,d*.565,0]);
      plate(cheek,[0,0,0],[[0,0],[d*.16,-.075],[d*.657,.041],[d*.697,.134],[d*.289,.257],[0,.198]],.083,metal,.018);
      plate(cheek,[0,0,.052],[[d*.055,.049],[d*.157,-.007],[d*.628,.085],[d*.642,.142],[d*.353,.113]],.017,ink,.004);
      box(cheek,[d*.319,.074,.068],[.329,.019,.019],light,.007,[0,0,d*.18]);
      pipe(cheek,[[0,.21,.052],[d*.283,.267,.052],[d*.689,.138,.055]],.025,gold);
      const vents=group(base,[d*.099,-.5,.955],[0,d*.324,0]);
      pipe(base,[[d*.424,-.294,.853],[d*.198,-.696,.801],[d*.601,-.469,.683],[d*.813,-.247,.51]],.024,metal);
      for(let i=0;i<3;i++){
        box(vents,[d*(.102+i*.107),.012+i*.035,0],[.039,.174,.036],ink,.016,[0,0,d*-.12]);
      }
    }
    plate(visor,[0,.243,.24],[[0,.126],[.163,.02],[.118,-.129],[0,-.211],[-.118,-.129],[-.163,.02]],.053,gold,.015);
    plate(visor,[0,.215,.276],[[0,.084],[.098,.022],[.064,-.077],[0,-.111],[-.064,-.077],[-.098,.022]],.023,enamel,.011);
    cyl(lid,[0,.858,.042],.144,.212,.141,gold);
    for(let i=0;i<5;i++){
      const f=group(lid,[0,.886,.099-i*.034]);
      feathers.push(f);
      ball(f,[0,.175,-.06],[.084,.212,.109],i===2?gold:enamel,[-.42,0,0]);
    }
    return t=>{
      const open=spin(.105,.443,t);
      const travel=cap ? .16:kitBox ? .245:.314;
      visor.position.y=.258+open*.177;
      visor.rotation.x=-open*.287;
      wings.forEach((wing,i)=>{wing.rotation.z=sides[i]*(.083-open*(travel+.09));});
      feathers.forEach((f,i)=>{
        f.rotation.z=(i-2)*(.223+.189*open)+.125*Math.sin(15*t-i*.53)*(1-spin(.25,.56,t));
      });
    };
  }
}
