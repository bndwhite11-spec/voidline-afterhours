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
  const positions=dynamic(2048,3),colors=dynamic(2048,4),indices=dynamic(8192,1,Uint16Array);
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
  function gem(x,y,z,heading,len,width,roll,c,a){
    const dx=cos(heading),dy=sin(heading);
    const w=width*cos(roll),d=width*sin(roll);
    const tip=point(x+dx*len,y+dy*len,z,white,a);
    const l=point(x-dy*w,y+dx*w,z+d,c,a*.86);
    const heel=point(x-dx*len,y-dy*len,z,second,a*.71);
    const r=point(x+dy*w,y-dx*w,z-d,c,a*.82);
    const ridge=point(x,y,z+width*.74,white,a);
    tri(tip,l,ridge);tri(l,heel,ridge);tri(heel,r,ridge);tri(r,tip,ridge);
  }
  // Each sweep is a pair of connected strips sharing one bright centre line.
  function strip(i,x,y,z,dx,dy,c,a){
    const v=point(x+dx,y+dy,z,c,0);
    point(x,y,z+.007,c,a);
    point(x-dx,y-dy,z,c,0);
    if(i){
      tri(v-3,v-2,v);tri(v-2,v+1,v);
      tri(v-2,v-1,v+1);tri(v-1,v+2,v+1);
    }
  }

  // The design ID affects the scatter pattern, never the awarded tier.
  let seed=7;
  for(const letter of modelId||'')seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
  const phase=(seed%1021)/1021;
  const sparks=Array.from({length:32+4*(tier+1)},(_,i)=>{
    const fraction=(i*.61803399+phase)%1;
    return {angle:i*2.39996+phase,speed:.325+fraction*.266,
      birth:.556+.147*((i*.329+phase)%1),radius:1.065+fraction*.332,
      size:.013+.026*((i*.377+phase)%1),depth:.55*sin(i*2.71+phase),
      tint:tier===5?opals[i%6]:i%3===0?second:i%3===1?tint:white};
  });

  function scatter(t){
    for(let i=0;i<sparks.length;i++){
      const spark=sparks[i],age=t-spark.birth;
      if(age<=0)continue;
      const travel=spin(0,spark.speed,age);
      const radius=.34+(spark.radius-.34)*(1-(1-travel)**3);
      const angle=spark.angle+travel*(tier===3?.69:tier===5?-.52:.116);
      const x=cos(angle)*radius,y=.075+sin(angle)*radius-.16*age*age;
      const z=spark.depth*travel+.34*(1-travel);
      const alpha=spin(0,.11,age)*(1-spin(.41,.92,age));
      const r=spark.size*(1+.28*sin(21*age+i));
      if(i%4===0){
        glow(x,y,z,3.7*r,3.7*r,spark.tint,alpha*.36);
        glow(x,y,z,1.85*r,2.56*r,spark.tint,alpha,true);
      }else glow(x,y,z,r,r,spark.tint,alpha);
    }
  }

  function ribbons(t,spread,fade){
    // Two loose strips peel in opposite directions and curl over at the tips.
    for(const side of [-1,1]){
      const lift=spin(.564,.997,t);
      for(let i=0;i<=36;i++){
        const u=i/36,s=u*lift,turn=4*pi*s-.81*t;
        const x=side*(.16+s*1.19+.099*sin(turn));
        const y=.04+sin(2.55*s)*(.73+.093*side)-s*s*.84;
        const r=.064*sin(pi*u);
        strip(i,x,y,.094+.36*cos(turn),r*cos(turn),r,tint,fade*(.75+.21*sin(turn)));
      }
    }
  }

  function bell(t,spread,fade){
    // A pair of ripples from the equator, swept out by two pearls.
    const pitch=.211+.948*spin(.694,1.007,t);
    for(const side of [-1,1]){
      const sweep=spin(.54,.933,t);
      const r=(side===1?1.28:1.17)*(.43+.57*spread);
      for(let i=0;i<=36;i++){
        const u=i/36,a=side*(.35+u*tau*sweep+.77*t);
        const x=cos(a),y=sin(a),w=.022+u*.018;
        const h=y*r*sin(pitch)+side*.094,z=r*y*cos(pitch);
        strip(i,r*x,h,z,x*w,y*w,tint,u*fade);
        if(i===36)glow(r*x,h,z,.072,.074,white,fade);
      }
    }
  }

  function sprout(t,spread,fade){
    // Boughs grow upwards, with curled pairs of leaves unfurling at each node.
    const grow=spin(.554,1.075,t);
    for(const side of [-1,1]){
      for(let i=0;i<=30;i++){
        const u=i/30,a=-1.093+u*grow*2.335;
        const x=cos(a),y=sin(a),r=.44+.77*spread;
        const z=.19+.36*sin(3*a+side);
        strip(i,side*x*r,y*r,z,x*.031*side,y*.031,tint,fade*.79);
        if(i>3&&i%4===0){
          const s=spin(.02,.235,grow-(1-u)*.75),sway=.09*sin(7*t+i);
          for(const tilt of [-1,1]){
            const angle=pi*.5+side*(a+tilt*.634+sway);
            const dx=cos(angle),dy=sin(angle);
            gem(side*x*r+dx*.094*s,y*r+dy*.094*s,z,angle,.133*s,.048*s,sway+tilt*.55,tilt===1?tint:second,fade);
          }
        }
      }
    }
  }

  function shards(t,spread,fade){
    // Ice fractures into tilted prisms that continue rolling after launch.
    for(let i=0;i<12;i++){
      const a=(i+.5)*tau/12+.22*t;
      const r=.32+spread*(.89+.1*(i%2));
      const x=cos(a),y=sin(a),z=.37*cos(3*a+t);
      const size=(i%2?.124:.211)*(.68+.32*spread);
      for(let j=0;j<=6;j++){
        const u=j/6,w=.027*u,b=r-size-.73*(1-u);
        strip(j,b*x,b*y,z*u,-y*w,x*w,tint,u*.69*fade);
      }
      gem(x*r,y*r,z,a+.36*(1-spread),size,.084,6.78*t+i,tint,fade);
    }
  }

  function helix(t,spread,fade){
    // A pair of violet comets on opposing, tilted corkscrews.
    for(const side of [-1,1]){
      for(let j=0;j<=46;j++){
        const u=j/46,a=side*(2.459*t+4.65*u);
        const x=cos(a),y=sin(a),r=.23+spread*(.507+.57*u);
        const z=side*.46*sin(2*a),w=.061*u;
        strip(j,r*x,r*y,z,x*w,y*w,side===1?tint:second,u*fade);
        if(j%9===1)gem(x*r,y*r,z,a+pi*.25,.122*u,.08*u,4*t+u,tint,u*fade);
        if(j===46)glow(r*x,r*y,z,.116,.134,white,fade,true);
      }
    }
  }

  function wings(t,spread,fade){
    // Nested pinions fan out from the lower rim, then beat once upwards.
    for(const side of [-1,1]){
      for(let i=0;i<10;i++){
        const lift=spin(.56+.014*i,.91+.014*i,t);
        const elevation=.26+lift*.45-.144*i+.083*sin(11*t-i*.315);
        const root=.35+.51*spread;
        for(let j=0;j<=11;j++){
          const u=j/11,w=.083*sin(pi*u),step=u*lift;
          const x=root+step*(.68-.025*i),y=-.15-.039*i+step*elevation+.416*step**3;
          const z=.068*i-.36+.124*step;
          strip(j,x*side,y,z,-side*elevation*w,w,i%2===0?gold:white,fade*lift);
        }
      }
    }
    const halo=.4+.76*spread;
    for(let i=0;i<=60;i++){
      const a=tau*i/60,x=cos(a),y=sin(a);
      strip(i,halo*x,halo*y,-.47,x*.038,y*.038,tint,fade*.83);
    }
  }

  function orbits(t,spread,fade){
    // Curved opal ribbons leave a shrinking centre and cross in depth. Their
    // orbital planes precess as each comet approaches the outer corona.
    for(let j=0;j<6;j++){
      const hue=opals[j],tilt=pi*j/3+1.43*t;
      const dx=cos(tilt),dy=sin(tilt),r=.36+.99*spread;
      for(let i=0;i<=32;i++){
        const u=i/32,a=(1-u)*2.34+(1-spread)*.88;
        const x=cos(a),y=sin(a)*.575,z=.788*sin(a)*r;
        const xx=r*(dx*x-dy*y),yy=r*(dy*x+dx*y),w=.074*u;
        strip(i,xx,yy,z,(dx*x-dy*y)*w,(dy*x+dx*y)*w,hue,fade*u);
        if(i===32){
          glow(xx,yy,z,.188,.188,hue,.51*fade);
          gem(xx,yy,z,tilt,.148,.088,5.42*t+j*.44,hue,fade);
        }
      }
    }
  }
  const treatment=[ribbons,bell,sprout,shards,helix,wings,orbits][tier+1];
  return t=>{
    magic.visible=t>.52&&t<1.63;
    if(!magic.visible){geometry.setDrawRange(0,0);return;}
    vertices=0;elements=0;
    const pulse=spin(.52,.718,t)*(1-spin(.718,.928,t));
    const spread=spin(.537,.938,t),fade=spin(.59,.821,t)*(1-spin(1.018,1.539,t));
    glow(0,.082,.18,.38+1.1*pulse,.17+.693*pulse,tint,.78*pulse);
    glow(0,.081,.19,.21+1.05*pulse,.034+.105*pulse,white,.87*pulse);
    glow(0,.087,.195,.084+.458*pulse,.121+.489*pulse,white,.79*pulse);
    if(fade>0)treatment(t,spread,fade);
    scatter(t);
    geometry.setDrawRange(0,elements);
    for(const buffer of [positions,colors,indices])buffer.needsUpdate=true;
  };
}
