// Local mechanisms are attached to their parent halves. All poses use the
// same absolute clock as the opening, including after a seek or replay.
export function soft(kit) {
  const { T, family, lid, base, mat, group, box, cyl, torus, ball, pipe, plate, spin } = kit;
  const { PI, sin, cos } = Math;
  const face = [PI/2,0,0], flat = [PI/2,0,0];
  const sides = [-1,1];
  const pulse = (a,b,c,t) => spin(a,b,t)-spin(b,c,t);
  const {gold, silver, cream, accent, ink, shell, trim} = mat;

  if(family==='buffer-cat'){
    // The padded headband wraps behind the triangular ears. Each gold
    // earcup has its own swivel and a stack of miniature audio meters.
    const bridge=group(lid,[0,.015,-.085]);
    torus(bridge,[0,0,0],1.064,.085,ink,[0,0,0],PI);
    torus(bridge,[0,0,.043],1.103,.033,gold,[0,0,0],PI);
    torus(bridge,[0,0,.073],1.045,.02,accent,[0,0,0],PI);
    const ears=[], cups=[],bars=[];
    for(const side of sides){
      const ear=group(lid,[side*.54,.635,.42],[.05,side*.18,-side*.13]);
      ears.push(ear);
      const outline=[[.282,-.16],[.23,.46],[.175,.514],[-.29,.05],[-.278,-.115]];
      const mirrored=pts=>pts.map(([x,y])=>[side*x,y]);
      plate(ear,[0,0,0],mirrored(outline),.17,shell,.046);
      plate(ear,[0,0,.104],mirrored(outline.map(([x,y])=>[x*.91,y*.91])),.028,gold,.013);
      plate(ear,[0,0,.129],mirrored([[.204,-.1],[.16,.374],[-.209,.005],[-.204,-.125]]),.032,ink,.02);
      plate(ear,[0,0,.154],mirrored([[.159,-.06],[.137,.272],[-.157,.009],[-.101,-.08]]),.016,accent,.019);
      ball(ear,[side*.085,.077,.178],[.038,.081,.013],cream,[0,0,-side*.4]);

      const cup=group(bridge,[side*1.02,.126,0],[0,side*1.16,0]);
      cups.push(cup);
      pipe(cup,[[0,.235,-.024],[.026*side,.29,.06],[0,.29,.127],[0,.186,.158]],.039,trim);
      const earpiece=group(cup,[0,-.164,.016],[0,0,0]);
      torus(earpiece,[0,0,0],.212,.076,ink);
      cyl(earpiece,[0,0,.086],.262,.266,.105,shell,face);
      cyl(earpiece,[0,0,.15],.237,.238,.034,gold,face);
      cyl(earpiece,[0,0,.173],.177,.209,.034,mat.base,face);
      torus(earpiece,[0,0,.195],.142,.012,accent);
      for(let i=-1;i<=1;i++)bars.push(box(earpiece,[.055*i,0,.193],[.025,i===0?.15:.076,.017],mat.light,.007));
      const socket=group(base,[side*.534,-.336,.812],[-.28,side*.588,0]);
      box(socket,[0,0,0],[.255,.129,.058],ink,.022);
      for(let i=-1;i<=1;i++)bars.push(box(socket,[i*.064,0,.031],[.031,i===0?.106:.06,.012],gold,.005));
    }
    return t=>{
      const push=pulse(.02,.15,.29,t), lift=spin(.255,.509,t);
      bridge.position.y=.015-.039*push+.119*lift;
      bridge.scale.x=1-.02*push+.016*lift;
      sides.forEach((side,i)=>{
        const at=t-i*.052;
        ears[i].rotation.z=side*(-.13+.35*pulse(.025,.109,.202,at)-.58*pulse(.124,.265,.433,at)+.09*lift);
        cups[i].rotation.z=side*(.359*pulse(.147,.304,.46,at)+.191*lift);
      });
      bars.forEach((b,i)=>{b.scale.y=.76+.43*sin(46*t+i*2.2)*spin(0,.08,t);});
    };
  }

  if(family==='load-bearing-hamster'){
    // A telescoping porter handle, quick-release webbing, and two stuffed
    // panniers. The brass buckles slide before the straps can wind back.
    const web=mat.paint('#f7be4e',.09,.49),canvas=mat.paint('#9b4826',.09,.58);
    const handle=group(lid,[0,.855,0]);
    pipe(handle,[[-.416,-.157,0],[-.416,.154,0],[-.355,.265,0],[0,.269,0],[.355,.265,0],[.416,.154,0],[.416,-.157,0]],.049,gold);
    box(handle,[0,.269,0],[.626,.148,.155],mat.leather,.054);
    for(let i=-2;i<=2;i++) box(handle,[i*.095,.269,.078],[.019,.084,.018],web,.007);
    const belts=[],buckles=[],bags=[];
    for(const side of sides){
      cyl(lid,[side*.416,.756,0],.094,.112,.105,ink);
      const belt=group(lid,[side*.463,.762,.08]);
      belts.push(belt);
      // Four sections follow the profile, changing pitch as the pod rounds.
      const points=[[0,0],[.36,-.072],[.63,-.257],[.79,-.492],[.835,-.713]];
      for(let i=1;i<points.length;i++){
        const [az,ay]=points[i-1], [bz,by]=points[i];
        const pitch=Math.atan2(bz-az,by-ay);
        box(belt,[0,(ay+by)/2,(az+bz)/2],[.172,Math.hypot(bz-az,by-ay)+.045,.046],web,.017,[pitch,0,0]);
      }
      const clip=group(belt,[0,-.537,.823],[.24,side*.19,0]);
      buckles.push(clip);
      box(clip,[0,0,0],[.215,.169,.068],ink,.022);
      box(clip,[0,0,.039],[.146,.103,.018],gold,.009);
      box(clip,[0,.006,.055],[.074,.038,.018],mat.leather,.008);
      const bag=group(base,[side*.928,-.135,.028],[0,side*.55,-side*.109]);
      bags.push(bag);
      box(bag,[0,-.106,0],[.466,.626,.548],canvas,.117);
      box(bag,[0,-.119,.186],[.416,.472,.242],shell,.076);
      box(bag,[0,.043,.299],[.424,.214,.097],web,.037);
      box(bag,[0,-.017,.344],[.097,.218,.053],mat.leather,.014);
      ball(bag,[0,-.044,.378],[.024,.024,.016],gold);
      cyl(bag,[0,.204,0],.166,.19,.112,ink);
      cyl(bag,[0,.283,0],.145,.158,.052,gold);
      const corner=group(base,[side*.559,-.357,.817],[-.298,side*.605,0]);
      box(corner,[0,0,0],[.212,.316,.048],cream,.024);
      plate(corner,[0,0,.029],[[-.076,.018],[0,.122],[.076,.018],[.024,.018],[.024,-.094],[-.024,-.094],[-.024,.018]],.014,mat.leather,.004);
    }
    return t=>{
      handle.position.y=.855-.112*pulse(.026,.122,.251,t)+.049*pulse(.185,.29,.4,t);
      sides.forEach((side,i)=>{
        const at=t-i*.058, pulled=spin(.244,.472,at);
        buckles[i].rotation.x=.24-1.245*pulse(.088,.19,.367,at);
        belts[i].scale.set(1-.18*pulled,1-.89*pulled,1-.89*pulled);
        belts[i].rotation.x=-.63*pulled;
        bags[i].rotation.z=side*(-.109+.216*pulse(.156,.303,.463,at)-.117*pulse(.408,.537,.676,at));
      });
    };
  }

  if(family==='plot-armour-duck'){
    const plume=mat.paint('#dd4057',.19,.265);
    // A sprung crest and layered enamel pinions pin the visor to its hinges.
    const comb=group(lid,[0,.843,-.065],[0,-.14,0]);
    cyl(comb,[0,.022,0],.169,.211,.112,gold);
    cyl(comb,[0,.127,0],.099,.122,.147,ink);
    const blade=[[0,.096],[.105,.26],[.348,.311],[.574,.206],[.739,-.023],[.784,-.339],[.675,-.203],[.669,-.352],[.429,-.043],[.305,.028],[.126,.012]];
    plate(comb,[0,0,0],blade,.112,plume,.023);
    pipe(comb,[[.063,.14,.088],[.224,.194,.09],[.448,.149,.09],[.635,-.038,.098]],.021,accent);
    const wings=[],cheeks=[];
    for(const side of sides){
      const wing=group(lid,[side*.912,.353,.182],[.15,0,0]);
      wings.push(wing);
      const feather=[[0,0],[.036,.161],[.152,.231],[.27,.368],[.333,.499],[.37,.388],[.355,.221],[.258,.056],[.066,-.063]];
      for(let i=0;i<3;i++){
        const scale=1-i*.119;
        const pts=feather.map(([x,y])=>[side*x*scale,y*scale]);
        const vane=group(wing,[-side*.018*i,-i*.038,.043*i],[0,0,side*(.32-i*.363)]);
        plate(vane,[0,0,0],pts,.042,gold,.013);
        plate(vane,[0,.005,.03],pts.map(([x,y])=>[x*.883,y*.844]),.018,i===1?silver:cream,.009);
      }
      const joint=group(lid,[side*.878,.281,.357],[0,side*.775,0]);
      cyl(joint,[0,0,.033],.146,.17,.119,ink,face);
      cyl(joint,[0,0,.106],.113,.129,.061,gold,face);
      cyl(joint,[0,0,.148],.069,.073,.046,accent,face,8);
      const cheek=group(base,[side*.628,-.174,.691],[0,side*.713,0]);
      cheeks.push(cheek);
      const shield=[[-.194,0],[.194,0],[.172,-.284],[0,-.443],[-.166,-.312]];
      plate(cheek,[0,0,0],shield,.089,gold,.018);
      plate(cheek,[0,-.018,.068],shield.map(([x,y])=>[x*.862,y*.863]),.047,shell,.014);
      for(let i=-1;i<=1;i++)box(cheek,[.071*i,-.136,.099],[.03,.178,.018],ink,.007,[0,0,-.225]);
      ball(cheek,[0,-.287,.107],[.034,.034,.019],silver);
    }
    const guard=group(lid,[0,.447,.863],[-.313,0,0]);
    plate(guard,[0,0,0],[[-.58,.008],[0,.167],[.58,.008],[0,-.117]],.127,trim,.025);
    plate(guard,[0,0,.091],[[-.446,.013],[0,.103],[.446,.013],[0,-.078]],.031,ink,.011);
    plate(guard,[0,0,.124],[[0,.104],[.067,.011],[0,-.084],[-.067,.011]],.046,accent,.009);
    return t=>{
      comb.rotation.z=.219*pulse(.063,.207,.282,t)-.171*pulse(.218,.352,.516,t);
      guard.rotation.x=-.313-.53*spin(.214,.449,t);
      sides.forEach((side,i)=>{
        const at=t-.028*i;
        wings[i].rotation.z=side*(.284-.107*pulse(.022,.14,.214,at)+.281*pulse(.127,.24,.324,at)-.461*pulse(.24,.385,.551,at));
        cheeks[i].rotation.x=-.217-.292*pulse(.059,.246,.36,at)+.679*spin(.274,.515,at);
      });
    };
  }

  if(family==='five-more-minutes'){
    // A separate escapement for the central hand, twin metal alarm bells and
    // a weighted striker moving in the gap above the dial.
    const clock=group(lid,[0,.676,.7],[-.422,0,0]);
    cyl(clock,[0,0,0],.351,.368,.213,mat.base,face,40);
    cyl(clock,[0,0,.111],.32,.325,.024,ink,face,40);
    torus(clock,[0,0,.128],.322,.033,gold);
    torus(clock,[0,0,.14],.254,.008,trim);
    for(let n=0;n<12;n++){
      const a=n*PI/6;
      box(clock,[.276*sin(a),.276*cos(a),.149],[n%3===0?.033:.018,n%3===0?.055:.028,.018],cream,.007,[0,0,-a]);
    }
    const short=group(clock,[0,0,.157]),long=group(clock,[0,0,.182]);
    box(short,[0,.082,0],[.041,.184,.022],cream,.01);
    plate(long,[0,0,0],[[-.015,-.057],[.015,-.057],[.012,.179],[0,.232],[-.012,.179]],.022,accent,.005);
    cyl(clock,[0,0,.218],.033,.043,.046,gold,face);
    const bells=[];
    for(const s of sides){
      const bell=group(lid,[s*.577,.643,.125],[0,0,-s*.483]);
      bells.push(bell);
      cyl(bell,[0,.094,0],.045,.059,.276,trim);
      cyl(bell,[0,.172,0],.232,.274,.064,ink);
      ball(bell,[0,.207,0],[.247,.176,.247],accent);
      torus(bell,[0,.186,0],.25,.024,gold,flat);
      cyl(bell,[0,.391,0],.052,.061,.071,gold);
      const foot=group(base,[s*.544,-.709,.385],[.29,0,s*.364]);
      cyl(foot,[0,-.104,0],.11,.072,.259,trim);
      cyl(foot,[0,-.236,0],.101,.097,.061,ink);
    }
    const hammer=group(lid,[0,.829,.059]);
    cyl(hammer,[0,.124,0],.033,.044,.24,ink);
    box(hammer,[0,.252,0],[.237,.104,.134],gold,.041);
    const switchBody=group(base,[0,-.438,.918],[-.296,0,0]);
    box(switchBody,[0,0,0],[.526,.165,.08],ink,.068);
    box(switchBody,[0,0,.039],[.433,.082,.038],mat.base,.037);
    const knob=cyl(switchBody,[-.178,0,.086],.063,.078,.069,accent,face);
    return t=>{
      const wind=spin(.046,.427,t);
      short.rotation.z=PI/3-wind*PI/6;
      long.rotation.z=-PI/3-wind*PI*2-.117*pulse(.344,.41,.484,t);
      const ringing=sin(40*t)*pulse(0,.075,.432,t);
      hammer.rotation.z=ringing*.75;
      bells[0].rotation.z=.483+.118*ringing;
      bells[1].rotation.z=-.483+.122*ringing;
      knob.position.x=-.178+.356*spin(.264,.413,t)+.02*pulse(.354,.416,.514,t);
    };
  }

  if(family==='touch-grass-terrarium'){
    const jade=mat.paint('#55b648',.084,.365), spring=mat.paint('#caf472',.087,.368);
    const bed=group(lid,[0,.792,0]);
    cyl(bed,[0,0,0],.58,.521,.117,mat.base);
    torus(bed,[0,.051,0],.563,.03,trim,flat);
    ball(bed,[0,.045,0],[.552,.098,.549],mat.leather);
    const foliage=[];
    const leafShape=[[0,0],[-.112,.122],[-.146,.226],[-.126,.314],[0,.503],[.139,.315],[.153,.197],[.115,.088]];
    const tips=[[-.88,.112,.86],[-.445,-.071,1.03],[.076,.096,1],[.612,-.11,.97],[1.025,.082,.818]];
    for(let i=0;i<tips.length;i++){
      const [tilt,z,s]=tips[i];
      const leaf=group(bed,[tilt*.301,.081,z+.163],[z*1.8,.315*tilt,-tilt]);
      foliage.push(leaf);
      leaf.scale.setScalar(s*1.18);
      plate(leaf,[0,0,0],leafShape,.056,i%2?jade:accent,.017);
      plate(leaf,[0,0,.034],[[0,.032],[-.096,.131],[-.125,.235],[0,.464]],.008,i%2?accent:spring,.006);
      pipe(leaf,[[0,-.028,.048],[.006,.15,.052],[0,.362,.052]],.009,cream);
      if(i%2===0)ball(leaf,[.068,.213,.072],[.051,.068,.05],mat.glass);
    }
    // The curved side rails carry the glass panels. As the hatch opens the
    // rails hinge outward, freeing the leaves to spring up out of the soil.
    const rails=[],drops=[];
    for(const s of sides){
      const rail=group(lid,[s*.719,.482,.051]);
      rails.push(rail);
      pipe(rail,[[0,-.112,0],[.111*s,.035,.013],[.048*s,.288,.028],[-.112*s,.483,.021],[-.248*s,.536,0]],.035,gold);
      pipe(rail,[[0,-.112,0],[.048*s,.129,.154],[0,.282,.204],[-.103*s,.413,.122],[-.248*s,.536,0]],.021,silver);
      ball(rail,[-.245*s,.533,0],[.068,.067,.067],trim);
      cyl(rail,[0,-.072,.044],.088,.11,.132,mat.gold,face);
      const drip=group(lid,[s*.81,.747,.213]);
      drops.push(drip);
      ball(drip,[0,0,0],[.065,.085,.068],mat.glass);
      ball(drip,[-.021,.022,.061],[.016,.027,.016],cream);
      const pane=group(base,[.566*s,-.378,.723],[-.27,.658*s,0]);
      box(pane,[0,0,0],[.276,.376,.084],mat.base,.043);
      box(pane,[0,0,.051],[.214,.301,.046],ink,.037);
      for(let j=-1;j<=1;j++)box(pane,[0,.083*j,.078],[.141,.036,.022],j>0?spring:jade,.009);
    }
    return t=>{
      const unfurl=spin(.116,.426,t);
      foliage.forEach((leaf,i)=>{
        const at=t-.023*i;
        leaf.rotation.z=-tips[i][0]*(.87+.35*pulse(.059,.183,.329,at)-.38*pulse(.174,.356,.548,at))+.148*pulse(.32,.446,.611,at);
        leaf.scale.y=tips[i][2]*(.786+.082*unfurl+.032*pulse(.285,.396,.517,at));
      });
      sides.forEach((s,i)=>{
        const at=t-i*.052;
        rails[i].rotation.z=-s*1.245*spin(.124,.432,at);
        const airborne=spin(.228,.63,at);
        drops[i].position.set(s*(.81+.32*airborne),.747+.163*sin(airborne*PI)-.423*airborne,.219+.252*airborne);
        drops[i].scale.setScalar(1-.999*spin(.492,.627,at));
      });
    };
  }

  if(family==='shared-umbrella'){
    // Each panel is a true curved gore. The radial tension creases meet
    // raised nickel ribs. The cut edge lifts between the ferrules.
    cyl(lid,[0,.971,0],.042,.062,.356,trim);
    const canopy=group(lid,[0,.51,0]);
    const n=8,span=PI*2/n;
    const point=(u,v)=>{
      const a=(u-.5)*span;
      const r=v*(1.079-.043*sin(PI*u));
      const sag=.104*sin(PI*u)*v**5;
      return [r*sin(a),.617-.589*v**2.26+sag,r*cos(a)];
    };
    // All eight gores share one indexed surface, rotated around the peak.
    const geo=new T.BufferGeometry(),positions=[],index=[];
    const nx=10,ny=9;
    for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
      positions.push(...point(x/nx,y/ny));
      if(!x||!y)continue;
      const k=y*(nx+1)+x;
      index.push(k-1,k,k-nx-2);
      if(y>1)index.push(k,k-nx-1,k-nx-2);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    for(let i=0;i<n;i++){
      const gore=group(canopy,[0,0,0],[0,i*span,0]);
      gore.add(new T.Mesh(geo,i%2?shell:accent));
      pipe(gore,[0,.22,.47,.7,.87,1].map(v=>point(0,v)),.014,trim);
      pipe(gore,[0,.18,.5,.82,1].map(u=>point(u,1)),.019,cream);
      ball(gore,point(0,1),[.045,.048,.045],gold);
    }
    cyl(canopy,[0,.632,0],.063,.117,.109,trim);
    ball(canopy,[0,.705,0],[.064,.063,.064],gold);
    const handle=group(base,[-.574,-.649,.438],[0,-.084,0]);
    pipe(handle,[[0,.117,0],[0,-.224,0],[-.05,-.342,0],[-.166,-.385,0],[-.269,-.337,0],[-.302,-.217,0]],.062,mat.leather);
    cyl(handle,[-.301,-.232,0],.07,.072,.054,gold);
    for(const s of sides){
      const medallion=group(base,[s*.558,-.371,.779],[-.314,s*.64,0]);
      const shape=[[0,.176],[.096,.025],[.098,-.055],[.066,-.108],[0,-.136],[-.066,-.108],[-.098,-.055],[-.096,.025]];
      plate(medallion,[0,0,0],shape,.049,trim,.013);
      plate(medallion,[0,0,.037],shape.map(([x,y])=>[x*.735,y*.735]),.025,accent,.008);
    }
    const beads=[];
    for(let i=0;i<5;i++){
      const a=(i-2)*.59;
      const bead=group(lid,[sin(a)*1.044,.535,cos(a)*1.044]);
      beads.push(bead);
      ball(bead,[0,0,0],[.048,.066,.048],mat.glass);
      if(i!==2)ball(bead,[-.013,.022,.044],[.013,.02,.01],cream);
    }
    return t=>{
      const spring=pulse(.065,.199,.316,t);
      canopy.rotation.y=-.15+.31*spring+1.123*spin(.219,.612,t);
      canopy.scale.set(1-.082*spring,1+.102*spring,1-.082*spring);
      canopy.position.y=.51-.041*spring+.031*spin(.28,.447,t);
      handle.rotation.z=.312*pulse(.183,.378,.543,t)-.166*pulse(.405,.572,.824,t);
      beads.forEach((bead,i)=>{
        const v=spin(.137+i*.048,.497+i*.048,t);
        const a=(i-2)*.59+.157*v;
        const r=1.044+.21*v;
        bead.position.set(sin(a)*r,.519+.14*sin(v*PI)-.572*v*v,cos(a)*r);
        bead.scale.setScalar(1-.999*spin(.616,1,v));
      });
    };
  }
}
