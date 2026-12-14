// A single indexed, depth-tested draw for the moving ribbons, facets, and
// sparks. Work in world space, so the ascending lid hides the far-side trails.
// The topology is bounded and the same three buffers are reused on every seek.
export function release({T,scene,spin,tone,modelId},tierIndex) {
  const tier=Number.isInteger(tierIndex)&&tierIndex>=0&&tierIndex<=5?tierIndex:-1;
  const {cos,sin,PI:pi}=Math,tau=2*pi;
  const color=hex=>new T.Color(hex);
  const tint=color(tone),white=color('#fffcf4'),gold=color('#ffc354');
  const second=color(['#fff4c9','#77a8ee','#3dc99b','#3076f9','#8750f4','#ff762d','#8a52ff'][tier+1]);
  const opals=['#ffae71','#ff538e','#d684ff','#746fff','#49e6ff','#fff58b'].map(color);
  const geometry=new T.BufferGeometry();
  const dynamic=(count,size,array=Float32Array)=>new T.BufferAttribute(new array(count*size),size).setUsage(T.DynamicDrawUsage);
  const positions=dynamic(3072,3),colors=dynamic(3072,4),indices=dynamic(12288,1,Uint16Array);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',colors);
  geometry.setIndex(indices);
  const material=new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
  });
  material.forceSinglePass=true;
  const magic=new T.Mesh(geometry,material);
  magic.name='Capsule release';
  magic.frustumCulled=false;
  magic.renderOrder=4;
  magic.visible=false;
  scene.add(magic);
  let vertices=0,elements=0;

  function point(x,y,z,c,a){
    positions.setXYZ(vertices,x,y,z);
    colors.setXYZW(vertices,c.r,c.g,c.b,a);
    return vertices++;
  }
  function tri(a,b,c){
    indices.array[elements++]=a;
    indices.array[elements++]=b;
    indices.array[elements++]=c;
  }
  // Soft elliptical light pools, with an optional sharp four-point caustic.
  function glow(x,y,z,rx,ry,c,a,star=false){
    const n=(star||rx<.14)?8:16;
    const start=point(x,y,z,star?white:c,a);
    for(let j=0;j<n;j++){
      const angle=tau*j/n,k=star&&j%2?.185:1;
      point(x+rx*k*cos(angle),y+ry*k*sin(angle),z,c,star?a*.6:0);
      tri(start,start+j+1,start+(j+1)%n+1);
    }
  }

  const clamp=x=>Math.min(1,Math.max(0,x));
  const drag=age=>1-Math.exp(-Math.max(0,age));
  const sides=[-1,1];
  const pearl=color('#e8fbff');
  const rose=color('#ff9dc8');
  const amber=color('#ff8524');
  const mint=color('#cbff9a');

  function glint(x,y,z,r,c,a){
    glow(x,y,z,r*1.33,r*1.33,c,.35*a);
    glow(x,y,z,r*.74,r,c,a,true);
  }
  // The ridge travels across a rotating facet. Flip the material assignment
  // through edge-on turns to keep the reflection on the illuminated face.
  function gem(x,y,z,heading,len,width,roll,c,a,shade=second){
    const dx=cos(heading),dy=sin(heading),turn=cos(roll);
    const w=width*(.28+.72*Math.abs(turn)),d=width*sin(roll);
    const tip=point(x+dx*len,y+dy*len,z,white,a);
    const l=point(x-dy*w,y+dx*w,z+d,turn>0?c:shade,.93*a);
    const heel=point(x-dx*len,y-dy*len,z,shade,.95*a);
    const r=point(x+dy*w,y-dx*w,z-d,turn>0?shade:c,.93*a);
    const ridge=point(x-.45*dy*d,y+.45*dx*d,z+width*.74,white,a);
    tri(tip,l,ridge);tri(l,heel,ridge);tri(heel,r,ridge);tri(r,tip,ridge);
  }

  // Four vertices across each ribbon give a narrow lit edge in a coloured
  // falloff. A leaf, jewel or spark can be drawn between any two segments.
  // Keep the previous ribbon index independent of those other primitives.
  let previous=0;
  function band(i,x,y,z,dx,dy,c,a,highlight=white){
    const v=point(x+dx,y+dy,z,c,0);
    point(x+dx*.23,y+dy*.23,z,c,a);
    point(x-dx*.11,y-dy*.11,z,highlight,a);
    point(x-dx,y-dy,z,c,0);
    if(i)for(let j=0;j<3;j++){
      const k=previous+j,b=v+j;
      tri(k,k+1,b);tri(k+1,b+1,b);
    }
    previous=v;
  }

  // A seeded fan of particles leaves the aperture with finite velocity, then
  // air resistance and gravity take over. Evaluate a second point along the
  // same trajectory for the tail so dropped frames do not change its length.
  let seed=7;
  for(const letter of modelId||'')seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const sparks=Array.from({length:26+4*(tier+1)},(_,i)=>{
    const star=i%5===0;
    return {angle:i*2.39996+rand()*.42,drag:4.6+rand()*4.5,
      spin:(tier===3?.77:tier===5?-1.08:0)+(rand()-.5)*.44,
      birth:.535+rand()**2*.187,radius:1.09+.245*rand(),
      size:.018+.024*rand(),depth:.68*rand()-.47,gravity:.29+.24*rand(),
      twinkle:star?.96+rand()*.45:0,death:star?1.575+rand()*.052:1.09+rand()*.36,
      tint:tier===5?opals[i%6]:i%3===0?second:i%3===1?tint:white};
  });

  function scatter(t){
    for(const p of sparks){
      const age=t-p.birth;
      if(age<=0||t>=p.death)continue;
      const light=spin(0,.048,age)*(1-spin(p.death-.33,p.death,t));
      const reach=drag(p.drag*age),radius=.13+(p.radius-.13)*reach;
      const angle=p.angle+p.spin*age;
      const x=cos(angle)*radius,y=sin(angle)*radius+age*(.28-p.gravity*age);
      const z=p.depth*reach+.23*(1-reach);
      const streak=1-spin(.17,.36,age);
      if(streak>0){
        const prior=Math.max(0,age-.075*streak);
        const r=.13+(p.radius-.13)*drag(p.drag*prior),a=p.angle+p.spin*prior;
        const tail=point(r*cos(a),r*sin(a)+prior*(.28-p.gravity*prior),z,p.tint,0);
        const w=p.size*.55,dx=-sin(angle)*w,dy=cos(angle)*w;
        const left=point(x+dx,y+dy,z,p.tint,.81*light*streak);
        const right=point(x-dx,y-dy,z,white,light*streak);
        tri(tail,left,right);
      }
      const r=p.size*(1-.42*spin(.18,.54,age));
      glow(x,y,z,r,r,p.tint,light);
      if(p.twinkle){
        const flash=1-spin(.01,.14,Math.abs(t-p.twinkle));
        const launch=1-spin(.14,.36,age);
        const a=light*(.26+.74*Math.max(flash,launch));
        glint(x,y,z,r*(1.7+3.4*flash+1.42*launch),p.tint,a);
      }
    }
  }

  function ribbons(t,fade){
    // Satin streamers unroll from the center, roll over at the peak and
    // fall past the flanks. The lit edge switches sides as the fabric twists.
    for(const side of sides){
      const age=t-.526-(side+1)*.018;
      const lead=drag(4.2*age)+.14*age,tail=spin(.756,1.36,t)*.94;
      for(let i=0;i<=40;i++){
        const u=i/40,s=tail+(lead-tail)*u,turn=4*pi*s-3.42*age;
        const x=side*(.16+1.08*drag(5.7*s)+.087*sin(turn));
        const y=.025+sin(3.46*s)*(.86+side*.068)-.52*s*s;
        const w=.106*(.36+.64*sin(pi*u));
        band(i,x,y,.18*cos(turn),side*w*cos(turn),w*(1-s)*.88,tint,fade*spin(0,.24,u),pearl);
        if(i===40)glint(x,y,.18*cos(turn),.094,tint,fade);
      }
    }
  }

  function bell(t,fade){
    // The first pressure wave is almost horizontal. Two pearls pull
    // counter-rotating arcs after it as the plane rises around the gift.
    for(const side of sides){
      const age=Math.max(0,t-.525-.021*(side+1)),lift=drag(age*5.9);
      const pitch=.156+1.13*lift;
      const r=.22+(1.02+side*.07)*lift+.086*age;
      const arc=5.89*drag(7*age)*(1-.74*spin(.955,1.41,t));
      const head=side*(1.1+5.7*drag(5*age)+2.5*age);
      for(let i=0;i<=46;i++){
        const u=i/46,a=head-side*(1-u)*arc;
        const x=cos(a),y=sin(a),w=.021+u*u*.037;
        const h=y*r*sin(pitch)+side*.041,z=r*y*cos(pitch);
        band(i,x*r,h,z,x*w,y*w,tint,u*fade,pearl);
        if(i===46){
          glow(x*r,h,z,.15,.15,tint,.5*fade);
          glow(x*r,h,z,.062,.062,white,fade);
          glint(x*r,h,z,.09,tint,fade);
        }
      }
    }
  }

  function sprout(t,fade){
    // A moving tip draws each stem. Leaves sprout in pairs from fixed
    // nodes only once the tip has passed, with a slight overshoot on opening.
    for(const side of sides){
      const age=t-.53-.017*(side+1),grow=1-(1-clamp(age/.545))**1.76;
      const radius=.21+1.052*drag(9.3*age);
      for(let i=0;i<=36;i++){
        const u=Math.min(i/36,grow),a=-1.275+2.61*u+.047*sin(7*age+u);
        const x=side*cos(a),y=sin(a),r=radius+.021*sin(4*a+age*6);
        const z=-.11+.21*sin(3*a+side);
        const opacity=fade*(1-spin(1.017+u*.26,1.258+u*.26,t));
        band(i,x*r,y*r,z,x*.028,y*.028,tint,opacity,mint);
        if(i/36>=grow){
          glint(x*r,y*r,z,.106*(1-.54*grow),mint,opacity);
          break;
        }
        if(i>2&&i%4===0){
          const elapsed=age-.545*(1-(1-u)**(1/1.76));
          for(const tilt of sides){
            const bloom=spin(0,.132,elapsed);
            const spread=bloom+.13*sin(23*elapsed)*Math.exp(-6*elapsed);
            const angle=pi*.5+side*(a+tilt*(.42+.46*spread)+.096*sin(8*t+i));
            const dx=cos(angle),dy=sin(angle);
            gem(x*r+dx*.094*bloom,y*r+dy*.094*bloom,z,angle,.121*bloom,.053*bloom,
              .34*sin(7*t+i)+tilt*.37,tilt===1?tint:mint,opacity*bloom);
          }
        }
      }
    }
  }

  function shards(t,fade){
    // Each prism has its own ejection, roll and final flash. Its contrail
    // follows the same curved flight path and catches up with the prism.
    for(let i=0;i<12;i++){
      const age=t-.536-.023*(i%4);
      if(age<=0)continue;
      const offset=(i+.5)*tau/12,sweep=i%2?.25:-.19;
      const light=fade*spin(0,.064,age)*(1-spin(.63,.891,age));
      for(let j=0;j<=8;j++){
        const u=j/8,prior=Math.max(0,age-.129*(1-u));
        const a=offset+sweep*prior,r=.2+drag(prior*8.65)*(i%2?1.12:.993)+prior*.065;
        const x=cos(a),y=sin(a),z=.25*cos(3*a+prior);
        const w=.044*u;
        band(j,r*x,r*y,z,-y*w,x*w,tint,u*light*(1-spin(.27,.49,age)));
        if(j===8){
          const heading=a+.48*drag(3.9*age),roll=7.8*age+i;
          const length=(i%2?.12:.202)*drag(age*11);
          gem(x*r,y*r,z,heading,length,.084,roll,tint,light);
          const shine=(.5+.5*cos(2*roll))**5;
          glint(x*r+cos(heading)*length,y*r+sin(heading)*length,z,.082,tint,light*shine);
        }
      }
    }
  }

  function helix(t,fade){
    // Opposed comet heads chase one another. An orbiting violet wake
    // traces each head's actual path and closes up as the comet dims.
    const age=t-.535;
    for(const side of sides){
      const c=side<0?tint:rose;
      for(let i=0;i<=56;i++){
        const u=i/56,prior=Math.max(0,age-(1-u)*.395);
        const a=(side<0?pi:0)+.84+2.98*drag(5*prior)+4.54*prior;
        const x=cos(a),y=sin(a),r=.215+1.06*drag(8.94*prior);
        const z=.34*sin(2*a+prior),w=.026+.079*u;
        const opacity=fade*u*spin(0,.1,prior);
        band(i,r*x,r*y,z,w*x,w*y,side<0?second:tint,opacity,c);
        if(i%9===2){
          gem(x*r,y*r,z,a+pi*.5,.103*u,.066*u,7*t+u,c,opacity);
        }
        if(i===56){
          glow(x*r,y*r,z,.169,.169,c,opacity*.58);
          glint(x*r,y*r,z,.144,c,opacity);
        }
      }
    }
  }

  function wings(t,fade){
    // An illuminated rim breaks into two fans. A delayed upward beat
    // ripples down the feathers while the gold reflections run to the tips.
    const age=t-.53;
    const halo=.163+1.07*drag(8.4*age);
    for(let i=0;i<=56;i++){
      const a=tau*i/56,x=cos(a),y=sin(a);
      band(i,halo*x,halo*y,-.47,x*.041,y*.041,amber,fade*.81,gold);
    }
    for(const side of sides){
      for(let i=0;i<9;i++){
        const beat=age-.021*i;
        if(beat<0)continue;
        const open=drag(9.3*beat),stroke=sin(9.5*beat-1.8)*Math.exp(-beat*2.8);
        const light=fade*spin(0,.132,beat)*(1-spin(.608,.877,beat));
        const elevation=.98-.173*i+.36*stroke;
        for(let j=0;j<=12;j++){
          const u=j/12,v=u*open;
          const w=.104*(sin(pi*u)**.69)*open;
          const x=.21+.58*open+v*(.689-.016*i)-.065*stroke;
          const y=-.153-.056*i+v*(elevation+.294*v*v);
          const z=.047*i-.31+.092*v;
          const shine=1-spin(0,.185,Math.abs(beat-.129-.246*u));
          band(j,x*side,y,z,-side*elevation*w*.64,w,amber,light,
            i%2?gold:white);
          if(j===12&&i%2===0)glint(x*side,y,z,.074,gold,light*shine);
        }
      }
    }
  }

  function orbits(t,fade){
    // Six opal satellites bloom out of a tight vortex. Their contrails
    // gradually rise into the same plane before peeling away from the core.
    const age=t-.53;
    for(let j=0;j<6;j++){
      const hue=opals[j],offset=pi*j/3;
      for(let i=0;i<=32;i++){
        const u=i/32,prior=Math.max(0,age-(1-u)*.29);
        const turn=4.15*drag(4.6*prior)+2.92*prior;
        const a=offset+turn,z=.345*sin(2*a+prior*2.57);
        const x=cos(a),y=sin(a);
        const r=.15+1.086*drag(9.74*prior)+.048*sin(3*a-prior*2.27);
        const w=.026+.067*u,alpha=u*fade*spin(0,.089,prior);
        band(i,r*x,r*y,z,x*w,y*w,hue,alpha,i===32?white:hue);
        if(i===32){
          glow(x*r,y*r,z,.206,.206,hue,.51*fade);
          gem(x*r,y*r,z,a+pi*.45,.126,.086,5.42*t+j*.44,hue,fade);
          glint(x*r,y*r,z,.104,hue,fade);
        }
      }
    }
  }
  const treatment=[ribbons,bell,sprout,shards,helix,wings,orbits][tier+1];
  return t=>{
    magic.visible=t>.52&&t<1.63;
    if(!magic.visible){geometry.setDrawRange(0,0);return;}
    vertices=0;elements=0;
    // A single short source flare, then a less intense glow through the
    // opening. The shell's depth buffer masks the foreground lip.
    const pulse=spin(.52,.624,t)*(1-spin(.624,.83,t));
    const fade=spin(.538,.672,t)*(1-spin(1.046,1.423,t));
    if(pulse>0){
      glow(0,.071,.18,.27+1.118*pulse,.19+.771*pulse,tint,.68*pulse);
      glow(0,.068,.19,.19+1.19*pulse,.025+.059*pulse,white,.96*pulse);
      glow(0,.083,.195,.084+.457*pulse,.11+.536*pulse,white,.75*pulse);
    }
    if(fade>0)treatment(t,fade);
    scatter(t);
    geometry.setDrawRange(0,elements);
    for(const buffer of [positions,colors,indices])buffer.needsUpdate=true;
  };
}
