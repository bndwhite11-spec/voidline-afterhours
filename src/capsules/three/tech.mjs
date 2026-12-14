// Distances are in pod radii. Each moving assembly has a local pivot and
// samples the same absolute clock, including when seeking backwards.
const front=[Math.PI/2,0,0], axisX=[0,0,Math.PI/2], sides=[-1,1];

export function tech(kit) {
  const {family,lid,base,mat,group,box,cyl,torus,ball,pipe,plate,spin}=kit;
  const {ink,gold,silver,trim,accent,light,cream}=mat;
  const disc=(parent,xyz,r,d,m)=>cyl(parent,xyz,r,r,d,m,front);
  const bar=(parent,xyz,size,m,angle=0)=>box(parent,xyz,size,m,.012,[0,0,angle]);

  if(family==='pepe-keycap'){
    // The brass helix ends at the underside of a double-shot key and
    // compresses around the sliding centre post.
    const green=mat.paint('#8ed64d'),pine=mat.paint('#265746');
    const socket=group(lid,[0,.842,0]);
    box(socket,[0,-.05,0],[.88,.13,.72],ink,.063);
    box(socket,[0,.008,0],[.76,.065,.62],silver,.028);
    cyl(socket,[0,.05,0],.229,.24,.062,pine);
    const spring=group(socket,[0,.06,0]);
    const points=Array.from({length:49},(_,i)=>{
      const a=i*Math.PI/8;
      return [.177*Math.cos(a),i*.003,.177*Math.sin(a)];
    });
    pipe(spring,points,.019,gold);
    const switchHead=group(socket,[0,.194,0]);
    box(switchHead,[0,-.068,0],[.17,.168,.17],green,.024);
    box(switchHead,[0,.002,0],[.72,.074,.6],pine,.032);
    plate(switchHead,[0,.036,0],[[-.39,0],[.39,0],[.307,.166],[.263,.18],[-.263,.18],[-.307,.166]],.62,green,.024);
    box(switchHead,[0,.214,0],[.57,.048,.565],cream,.022);
    bar(switchHead,[0,.131,.338],[.218,.034,.018],pine);
    bar(switchHead,[0,.131,.339],[.037,.118,.019],pine);
    // Hinged metal bails unhook a fraction of a beat apart.
    const clips=sides.map(s=>{
      const pivot=group(lid,[s*.865,.178,.293]);
      box(pivot,[0,0,0],[.245,.177,.32],pine,.047);
      disc(pivot,[0,0,.17],.086,.042,gold);
      disc(pivot,[0,0,.197],.042,.017,ink);
      pipe(pivot,[[0,0,.146],[s*.117,.237,.146],[s*.019,.498,.121],
        [-s*.152,.558,.105],[-s*.152,.558,-.455],[s*.019,.498,-.471],
        [s*.117,.237,-.446],[0,0,-.446]],.037,silver);
      box(pivot,[-s*.133,.555,-.172],[.155,.145,.519],green,.06,[0,0,-s*.26]);
      box(lid,[s*.61,.692,.08],[.227,.1,.482],pine,.03,[0,0,-s*.35]);
      return pivot;
    });
    const contacts=[];
    for(const s of sides){
      const port=group(base,[s*.449,-.417,.796],[0,s*.498,0]);
      box(port,[0,0,0],[.39,.17,.102],ink,.045);
      for(let i=0;i<3;i++)contacts.push(bar(port,[s*(i-1)*.106,0,.064],[.065,.078,.014],i===2?gold:light,-.24));
    }
    return t=>{
      const press=spin(.06,.227,t)-spin(.279,.40,t);
      const bounce=spin(.32,.406,t)-spin(.412,.54,t);
      const travel=-.081*press+.049*bounce;
      switchHead.position.y=.194+travel;
      spring.scale.y=1+travel/.144;
      clips.forEach((p,i)=>p.rotation.z=-sides[i]*(.8*spin(.23+i*.062,.471+i*.062,t)-.11*spin(.48,.57,t)));
      contacts.forEach((led,i)=>led.scale.y=.33+.8*spin(.15+i%3*.044,.242+i%3*.044,t));
    };
  }

  if(family==='frogboard'){
    // Each half has its own angled bed and three columns. The split travels
    // along the case tracks after the last pair of keys bottoms out.
    const mint=mat.paint('#78d8af'),pine=mat.paint('#264e48'),lime=mat.paint('#cfef7e');
    const keys=[],knobs=[];
    const banks=sides.map(s=>{
      box(lid,[s*.358,.736,.185],[.57,.159,.468],pine,.051,[.29,0,0]);
      const deck=group(lid,[s*.42,.858,.208],[.53,0,0]);
      box(deck,[0,-.01,0],[.824,.184,.616],pine,.062);
      box(deck,[0,.065,0],[.812,.061,.605],mint,.026);
      for(let row=0;row<2;row++){
        for(let col=0;col<3;col++){
          const x=s*(col-1)*.25,z=(row-.5)*.272;
          const key=box(deck,[x,.14,z],[.226,.151,.232],col===2?(s===1?lime:mint):row?cream:mat.shell,.04);
          keys.push([key,.045+.048*(s===-1?2-col:3+col)+.046*row]);
        }
      }
      bar(deck,[0,-.004,.31],[.46,.034,.02],light);
      const wheel=group(lid,[s*.913,.266,.176],[0,s*1.03,0]);
      disc(wheel,[0,0,0],.205,.18,pine);
      disc(wheel,[0,0,.111],.168,.081,gold);
      torus(wheel,[0,0,.145],.131,.021,cream);
      const indicator=bar(wheel,[0,0,.156],[.041,.202,.019],ink);
      knobs.push(indicator);
      return deck;
    });
    // The two gold buses follow the curvature of the lower shell.
    for(const s of sides){
      pipe(base,[[s*.123,-.406,.889],[s*.407,-.42,.842],[s*.637,-.486,.668],
        [s*.926,-.495,.304],[s*1.085,-.335,.209],[s*1.066,-.24,-.041],[s*.764,-.315,-.39]],.046,gold);
      for(let i=0;i<3;i++){
        const angle=s*(.278+i*.158);
        box(base,[Math.sin(angle)*.968,-.343,Math.cos(angle)*.968],[.091,.115,.025],
          i===0?lime:i===1?cream:mint,.012,[0,angle,-s*.28]);
      }
    }
    return t=>{
      const open=spin(.305,.575,t);
      for(const [key,a] of keys)key.position.y=.14-.078*(spin(a,a+.055,t)-spin(a+.067,a+.126,t));
      banks.forEach((deck,i)=>{
        const s=sides[i];
        deck.position.x=s*(.42+.248*open);
        deck.rotation.z=s*.239*open;
        deck.rotation.y=-s*.13*open;
        knobs[i].rotation.z=s*(.4+2.94*spin(.195,.55,t));
      });
    };
  }

  if(family==='midnight-tape'){
    const reel=mat.paint('#c7d7e6',.65),vinyl=mat.paint('#2c2433'),orange=mat.paint('#f99347');
    // The two spools share a tape loop. Their different pack radii give
    // them different angular velocities for the same linear advance.
    const spools=sides.map((s,i)=>{
      const carrier=group(lid,[s*.433,.786,.182]);
      box(carrier,[0,-.187,-.078],[.265,.424,.197],ink,.036);
      disc(carrier,[0,0,0],.354,.112,trim);
      disc(carrier,[0,0,.106],i?.298:.32,.15,vinyl);
      const rotor=group(carrier,[0,0,.201]);
      disc(rotor,[0,0,0],.35,.052,reel);
      torus(rotor,[0,0,.025],.333,.016,silver);
      for(let j=0;j<3;j++){
        const a=j*Math.PI*2/3;
        ball(rotor,[.208*Math.cos(a),.208*Math.sin(a),.029],[.072,.099,.012],vinyl,[0,0,a]);
      }
      disc(rotor,[0,0,.042],.106,.043,ink);
      disc(rotor,[0,0,.072],.078,.04,orange);
      bar(rotor,[0,0,.096],[.074,.02,.011],ink);
      return rotor;
    });
    for(const s of sides){
      const pin=group(lid,[s*.886,.287,.31]);
      disc(pin,[0,0,0],.116,.206,vinyl);
      disc(pin,[0,0,.127],.103,.059,silver);
      disc(pin,[0,0,.161],.056,.033,orange);
      pipe(lid,[[s*.49,1.093,.284],[s*.71,.985,.291],[s*.839,.693,.307],[s*.986,.333,.372],
        [s*.964,.224,.389],[s*.847,.207,.456],[s*.618,.283,.714],[s*.283,.438,.809]],.024,vinyl);
      const label=group(base,[s*.476,-.417,.786],[0,s*.544,0]);
      box(label,[0,0,0],[.491,.279,.068],cream,.036);
      for(let i=0;i<3;i++)bar(label,[(i-1)*.101,0,.043],[.074,.193,.015],[orange,mat.accent,vinyl][i],-.32);
    }
    const meter=group(lid,[0,.482,.832]);
    box(meter,[0,0,0],[.538,.148,.084],ink,.035);
    const peaks=Array.from({length:6},(_,i)=>bar(meter,[(i-2.5)*.074,0,.054],[.044,.091,.017],i<4?light:orange));
    return t=>{
      const advance=spin(.022,.393,t)-.13*(spin(.401,.511,t)-spin(.537,.68,t));
      spools[0].rotation.z=3.96*advance;
      spools[1].rotation.z=4.25*advance;
      peaks.forEach((p,i)=>p.scale.y=.33+.66*Math.abs(Math.sin(i*1.2+advance*7)));
    };
  }

  if(family==='pocket-terminal'){
    // Amber rubber bumpers surround the CRT. The feed slot is tangent to
    // the back of the screen so the strip winds out above the glass.
    const orange=mat.paint('#f58437'),teal=mat.paint('#133938'),green=mat.paint('#5defb3');
    const terminal=group(lid,[0,.638,.617],[-.198,0,0]);
    box(terminal,[0,0,-.068],[1.244,.588,.459],orange,.102);
    box(terminal,[0,.016,.113],[1.184,.482,.194],ink,.074);
    box(terminal,[-.063,.017,.186],[.948,.405,.117],teal,.054);
    bar(terminal,[-.369,.062,.254],[.147,.037,.018],green,-.55);
    bar(terminal,[-.369,-.013,.254],[.147,.037,.018],green,.55);
    const cursor=bar(terminal,[-.17,-.064,.254],[.144,.039,.016],light);
    const text=[.214,.145,.226].map((w,i)=>bar(terminal,[.046+w*.5,.097-.082*i,.254],[w,.026,.014],green));
    for(let i=0;i<3;i++)disc(terminal,[.498,.112-i*.099,.22],.035,.023,i===0?light:orange);
    // A rounded platen and a moving paper strip with dot-matrix lines.
    box(terminal,[0,.287,-.124],[.872,.095,.157],ink,.032);
    cyl(terminal,[0,.331,-.123],.043,.043,.789,silver,axisX);
    const paper=group(terminal,[0,.335,-.139],[-.24,0,0]);
    const edge=[[-.323,0],[.323,0],[.323,.284]];
    for(let i=1;i<=16;i++)edge.push([.323-i*.646/16,i%2?.255:.284]);
    plate(paper,[0,0,0],edge,.02,cream,.003);
    for(let i=0;i<3;i++)bar(paper,[-.113,.065+.062*i,.013],[i===1?.173:.298,.02,.009],teal);
    for(let i=0;i<5;i++)bar(paper,[.093+i*.039,.127,.013],[i%2?.025:.013,.154,.009],ink);
    const rails=sides.map(s=>{
      const rail=group(lid,[s*.766,.167,.155]);
      pipe(rail,[[0,0,.118],[s*.25,.078,.117],[s*.278,.253,.117],[s*.154,.581,.104],
        [s*.061,.615,.104],[-s*.152,.589,.101]],.036,silver);
      box(rail,[s*.204,.42,.114],[.132,.332,.168],orange,.044,[0,0,s*.35]);
      disc(rail,[s*.048,.617,.106],.104,.136,ink);
      disc(rail,[s*.048,.617,.181],.054,.031,trim);
      box(base,[s*.651,-.395,.656],[.256,.393,.119],ink,.049,[0,s*.79,s*.242]);
      for(let i=0;i<3;i++)box(base,[s*(.683+i*.018),-.304-i*.089,.72-i*.02],[.17,.043,.022],orange,.013,[0,s*.79,s*.242]);
      return rail;
    });
    return t=>{
      const feed=.43*spin(.04,.18,t)+.57*spin(.226,.396,t);
      paper.scale.y=.126+.874*feed;
      paper.rotation.x=-.24+.363*(spin(.05,.25,t)-spin(.258,.488,t));
      cursor.scale.y=.195+.805*Math.abs(Math.cos(17*t));
      text.forEach((b,i)=>b.scale.x=.028+.972*spin(.082*i,.124+.082*i,t));
      rails.forEach((r,i)=>r.rotation.z=-sides[i]*.245*spin(.241,.489,t));
      terminal.rotation.x=-.198+.198*spin(.253,.532,t);
    };
  }

  if(family==='still-awake-pager'){
    const blue=mat.paint('#6ba4ec'),navy=mat.paint('#21344d'),screen=mat.paint('#d3ff9b');
    // A leaning telescopic whip, a ratcheted thumbwheel, then a pair of
    // radio wave guides on either side of the fired crystal.
    const mast=group(lid,[-.655,.523,.017],[0,0,.57]);
    cyl(mast,[0,.079,0],.098,.14,.242,navy);
    cyl(mast,[0,.195,0],.098,.098,.061,silver);
    cyl(mast,[0,.303,0],.055,.061,.203,blue);
    const tip=group(mast,[0,.382,0]);
    cyl(tip,[0,.035,0],.031,.032,.396,silver);
    ball(tip,[0,.228,0],[.081,.081,.081],light);
    const pulses=[.149,.237].map((r,i)=>{
      const halo=group(tip,[0,.222,0]);
      for(const s of sides)torus(halo,[0,0,0],r,.021-i*.002,i===0?light:blue,[0,0,(s===1?0:Math.PI)-.59],1.18);
      return halo;
    });
    const wheel=group(lid,[.584,.694,.107],[0,0,-.638]);
    cyl(wheel,[0,0,0],.201,.245,.143,navy);
    const encoder=group(wheel,[0,.136,0]);
    cyl(encoder,[0,0,0],.185,.188,.164,blue);
    cyl(encoder,[0,.09,0],.143,.169,.032,silver);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(encoder,[.182*Math.sin(a),0,.182*Math.cos(a)],[.039,.131,.032],navy,.009,[0,a,0]);
    }
    box(encoder,[0,.111,.068],[.026,.023,.123],ink,.006);
    // LCD folds back against the rounded lid. The rising carrier is
    // built from four bars so it remains legible on narrow screens.
    const lcd=group(lid,[0,.51,.799],[-.33,0,0]);
    box(lcd,[0,0,-.039],[1.097,.43,.211],navy,.086);
    box(lcd,[0,0,.045],[1.023,.356,.098],silver,.047);
    box(lcd,[0,0,.088],[.923,.296,.086],screen,.043);
    const bars=Array.from({length:4},(_,i)=>bar(lcd,[-.362+i*.077,-.06,.138],[.053,.17,.015],navy));
    box(lcd,[.184,0,.144],[.317,.174,.021],navy,.01);
    const envelope=group(lcd,[.184,.073,.157]);
    plate(envelope,[0,0,0],[[-.143,0],[0,-.094],[.143,0]],.009,screen,.003);
    for(const s of sides){
      const cheek=group(base,[s*.764,-.317,.345],[0,s*1.234,0]);
      box(cheek,[0,0,.081],[.408,.313,.205],navy,.058);
      box(cheek,[0,.017,.216],[.301,.205,.119],blue,.058);
      bar(cheek,[0,.017,.284],[.183,.032,.023],light);
    }
    const buttons=Array.from({length:3},(_,i)=>{
      const angle=(i-1)*.272;
      const g=group(base,[.857*Math.sin(angle),-.488,.857*Math.cos(angle)],[.358,angle,0]);
      return box(g,[0,0,.045],[.167,.139,.101],i===1?screen:silver,.035);
    });
    return t=>{
      const signal=spin(.076,.215,t);
      tip.position.y=.288+.104*signal;
      mast.rotation.z=.57-.149*spin(.146,.32,t);
      encoder.rotation.y=2.72*spin(.113,.46,t);
      pulses.forEach((p,i)=>{
        const hit=spin(.088+i*.055,.235+i*.055,t);
        p.scale.setScalar(.67+.39*hit-.14*spin(.405,.52,t));
      });
      bars.forEach((b,i)=>{
        b.scale.y=.151+(.197+i*.221)*spin(.08+i*.051,.154+i*.051,t);
        b.position.y=-.096+b.scale.y*.085;
      });
      buttons.forEach((b,i)=>b.position.z=.045-.056*(spin(.12+i*.079,.192+i*.079,t)-spin(.196+i*.079,.255+i*.079,t)));
      envelope.rotation.x=-2.655*spin(.266,.451,t);
      lcd.rotation.x=-.33-.201*spin(.44,.616,t);
    };
  }

  if(family==='chain-signals'){
    const bronze=mat.paint('#9a571e',.64,.24),opal=mat.paint('#135c56',.38,.24),mint=mat.paint('#6dfcba');
    // A stepped bullion cradle feeds a faceted token through its central
    // slit. Its diamond relief and interlocking links belong to this vault.
    const ingot=[[-.211,-.077],[.211,-.077],[.161,.079],[-.161,.079]];
    const treasury=group(lid,[0,.733,.338]);
    for(let i=0;i<3;i++){
      const x=(i-1)*.43;
      plate(treasury,[x,0,0],ingot,.497,gold,.013);
      bar(treasury,[x,-.001,.268],[.204,.047,.013],bronze);
    }
    for(const s of sides){
      plate(treasury,[s*.413,.178,.093],ingot,.303,gold,.014);
      plate(treasury,[s*.413,.178,.265],[[0,-.051],[.086,0],[0,.051],[-.086,0]],.016,opal,.006);
    }
    const crown=group(lid,[0,.913,-.38],[0,.18,0]);
    disc(crown,[0,0,0],.324,.1,gold);
    disc(crown,[0,0,.057],.294,.02,bronze);
    torus(crown,[0,0,.075],.268,.017,gold);
    plate(crown,[0,0,.08],[[0,-.21],[.167,0],[0,.21],[-.167,0]],.026,gold,.011);
    plate(crown,[0,0,.111],[[0,-.155],[.113,0],[0,.155],[-.113,0]],.014,opal,.006);
    plate(crown,[0,0,.125],[[0,0],[.101,0],[0,.136]],.012,mint,.003);
    const ratchets=sides.map(s=>{
      const ratchet=group(lid,[s*.861,.338,.081],[0,s*.497,0]);
      disc(ratchet,[0,0,0],.256,.384,bronze);
      disc(ratchet,[0,0,.181],.232,.096,gold);
      torus(ratchet,[0,0,.233],.171,.031,opal);
      const dial=group(ratchet,[0,0,.241]);
      for(let j=0;j<3;j++){
        const a=j*Math.PI*2/3;
        bar(dial,[.084*Math.cos(a),.084*Math.sin(a),0],[.183,.054,.044],gold,a);
      }
      disc(dial,[0,0,.031],.076,.04,opal);
      return dial;
    });
    // Each link's long axis follows the sweeping catenary. Alternating
    // planes give the chain actual openings through the neighbouring links.
    const links=Array.from({length:13},(_,i)=>{
      const a=(i-6)*.196;
      const g=group(base,[Math.sin(a),-.5,Math.cos(a)],[0,a,.241*a]);
      const link=torus(g,[0,0,0],.084,.022,i%2?bronze:gold,[i%2?1.071:.032,0,0]);
      link.scale.x=1.615;
      return g;
    });
    for(const s of sides){
      const mount=group(base,[s*.963,-.24,.384],[0,s*1.171,0]);
      disc(mount,[0,0,0],.141,.212,bronze);
      disc(mount,[0,0,.121],.095,.078,gold);
    }
    return t=>{
      const lift=spin(.096,.412,t);
      crown.position.y=.913+.126*lift-.037*spin(.42,.526,t);
      crown.rotation.y=.18+Math.PI*2*lift;
      ratchets.forEach((axis,i)=>axis.rotation.z=sides[i]*2.339*spin(.03,.411,t));
      links.forEach((link,i)=>{
        const x=(i-6)/6,q=x*x;
        const takeup=spin(.03,.249,t)-spin(.276,.482,t);
        const wave=Math.sin(18*t+x*4)*.025;
        const depth=1.013-.062*(1-q);
        link.position.y=-.248+(1-q)*(-.336+.113*takeup+wave);
        link.position.x=depth*Math.sin(1.176*x);
        link.position.z=depth*Math.cos(1.176*x);
        link.rotation.z=.465*x;
      });
    };
  }
}
