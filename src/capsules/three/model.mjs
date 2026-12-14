import {kitFor} from './kit.mjs';
import {tech} from './tech.mjs';
import {craft} from './craft.mjs';
import {soft} from './soft.mjs';
import {originals} from './originals.mjs';
import {release} from './release.mjs';

const pi=Math.PI,flat=[pi/2,0,0];
function lathe(k,parent,profile,material){
  const {mesh,T}=k;
  return mesh(parent,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),material);
}

function housing(k){
  const {mat:m,base,lid,badge,torus,cyl,plate,box,group,T}=k;
  // Rolled lip, undercut shoulders, clearance for the moving catch and a
  // separate interior. Surfaces are wound in profile order from bottom up.
  lathe(k,base,[[0,-.827],[.645,-.827],[.702,-.811],[.769,-.771],[.839,-.683],
    [.89,-.571],[.941,-.462],[.988,-.3],[1.012,-.186],[1.017,-.079],[1,-.061],[.88,-.061]],m.base);
  lathe(k,lid,[[.86,.053],[.985,.053],[1.006,.075],[1.003,.134],[.989,.201],[.966,.28],
    [.928,.37],[.88,.458],[.827,.53],[.75,.598],[.661,.662],[.58,.701],[.464,.754],
    [.329,.795],[.215,.817],[0,.817]],m.shell);
  const rim=(p,y,r,d,metal=m.trim)=>torus(p,[0,y,0],r,d,metal,flat);
  rim(lid,.121,1.002,.012); rim(base,-.161,1.013,.014);
  rim(lid,.7,.589,.019); rim(base,-.68,.838,.025);
  rim(base,-.72,.797,.014,m.accent);
  cyl(base,[0,-.818,0],.714,.681,.091,m.ink,undefined,64);
  rim(base,-.8,.718,.022); rim(base,-.85,.684,.018);
  cyl(lid,[0,.809,0],.383,.436,.06,m.trim,undefined,64);
  cyl(lid,[0,.84,0],.35,.355,.021,m.base,undefined,64);
  rim(lid,.852,.315,.011,m.accent);
  for(const [part,side] of [[lid,1],[base,-1]]){
    const y=.056*side;
    cyl(part,[0,y,0],1.033,1.034,.086,m.ink,undefined,80);
    rim(part,y,1.026,.028);
    rim(part,.019*side,1.023,.012,m.light);
    cyl(part,[0,.009*side,0],.958,.958,.009,m.trim,undefined,80);
    cyl(part,[0,.003*side,0],.892,.892,.003,m.base,undefined,80);
    rim(part,0,.824,.011,m.trim);
  }
  const core=m.paint('#ffe7a1');
  core.emissive.copy(m.light.emissive);
  cyl(base,[0,0,0],.74,.74,.006,core,undefined,64);
  rim(base,.006,.775,.026,m.light);
  const studs=new T.InstancedMesh(new T.BoxGeometry(.074,.035,.018),m.accent,32);
  for(let i=0;i<studs.count;i++){
    const angle=i*pi/16;
    studs.setMatrixAt(i,new T.Matrix4().makeRotationY(angle).setPosition(1.025*Math.sin(angle),-.114,1.025*Math.cos(angle)));
  }
  base.add(studs);

  // Machined three-part medallion with inset double slash, quarter-turn
  // release, uneven notches and a back plate that retracts with the pin.
  const coin=(z,r,h,material)=>cyl(badge,[0,0,z],r,r,h,material,flat,64);
  coin(-.057,.296,.115,m.ink);
  coin(.007,.277,.049,m.trim); coin(.036,.222,.019,m.base);
  torus(badge,[0,0,.021],.258,.018,m.trim);
  torus(badge,[0,0,.049],.196,.008,m.light);
  const die=group(badge,[0,0,.058],[0,0,.12]);
  for(const sign of [-1,1]){
    plate(die,[.061*sign,0,0],[[-.089,.078],[-.022,.078],[.086,-.078],[.019,-.078]],.024,m.cream,.006);
    box(badge,[0,.237*sign,.032],[.036,.041,.015],m.ink,.006);
  }
  return core;
}

// Independent paths let heavier covers hinge back, while mechanical
// cartridges decompress, unlock and turn before lifting out of frame.
function hinge(k,t,u){
  const {mechanism,lid,spin}=k;
  const a=spin(.51,.92,t),b=spin(.66,1.025,t);
  const arc=Math.sin(pi*u),overshoot=Math.sin(2*pi*u)*(1-u);
  lid.rotation.set(0,0,0); lid.position.set(0,0,0);
  switch(mechanism){
    case 'book': { // off-axis hinge, pivot behind the equator
      const turn=a*1.79;
      lid.rotation.x=-turn;
      lid.position.set(-.24*b,.94*Math.sin(turn)+.63*b,.94*(Math.cos(turn)-1)-b);
      lid.rotation.z=-.12*arc;
      break;
    }
    case 'valve':
      lid.rotation.y=-.52*spin(.33,.537,t)+3.65*u;
      lid.position.set(0,2.65*u,-.63*b);
      lid.rotation.x=-.43*u;
      break;
    case 'bank':
      lid.rotation.set(-1.71*a,-.61*u,-.57*u);
      lid.position.set(-.72*b,1.15*a+1.13*b,-1.2*u);
      break;
    case 'bloom':
      lid.rotation.set(-.77*a,.86*a,.58*a);
      lid.position.set(.77*b,2.35*a,-1.17*u);
      break;
    case 'spring':
      lid.rotation.set(-.44*u,.55*arc,-.34*u);
      lid.position.set(-.21*b,2.7*u+.47*arc,-.62*u);
      break;
    case 'soft':
      lid.rotation.set(-.84*a,-.26*arc,.41*u);
      lid.position.set(.58*u,2.42*u+.21*overshoot,-.69*u);
      break;
  }
  lid.visible=t<1.04;
  lid.scale.setScalar(1-.999*spin(.754,1.043,t));
}

export function buildCase(family,modelId,tierIndex=-1,poster=false){
  const k=kitFor(family,modelId,tierIndex);
  const {T,scene,base,body,badge,mat,spin,mechanism}=k;
  const core=housing(k);
  const move=tech(k)||craft(k)||soft(k)||originals(k)||
    (family==='classic-cartridges'&&craft({...k,family:'copium-cartridge'}));
  if(!move)throw Error('Unknown capsule mechanism');
  const burst=poster?null:release(k,tierIndex);
  const natural=mat.light.color.clone(),tone=new T.Color(k.tone);
  const camera=new T.PerspectiveCamera(31,1,.1,24);
  camera.position.set(0,1.2,6);camera.lookAt(0,0,0);
  const key=new T.DirectionalLight(0xfff1dc,2.05);
  key.position.set(-3,5,4);
  const edge=new T.DirectionalLight(0xc8e6ff,2.58);
  edge.position.set(2,1,-2.1);
  const flash=new T.PointLight(0xffffff,0,4,1.4);
  flash.position.set(0,.255,.3);
  scene.add(key,edge,flash,new T.HemisphereLight(0xfffaf5,0xb4b7ef,.73));
  const compress=mechanism==='soft'?.135:mechanism==='spring'?.098:.042;
  function pose(t){
    const preload=spin(.24,.424,t)-spin(.428,.604,t);
    const twist=spin(.263,.478,t),detach=spin(.439,.663,t);
    const open=spin(.532,.985,t),fall=spin(.916,1.354,t);
    const power=spin(.546,.727,t)-spin(.73,1.04,t);
    const show=spin(.573,.712,t);
    const nod=Math.sin(pi*spin(0,.43,t));
    body.rotation.set(.068*nod-.051*preload,-.27+.29*spin(0,.526,t)+.06*nod,.046*nod);
    body.position.y=-.045+.07*nod-.065*preload-.082*open;
    body.scale.set(1+compress*.46*preload,1-compress*preload,1+compress*.46*preload);
    badge.rotation.set(-.46*detach,0,.145*nod-1.702*twist);
    badge.position.set(0,-.36*detach,1.08-.066*preload+.381*detach);
    badge.scale.setScalar(1-.995*detach);
    badge.visible=t<.663;
    hinge(k,t,open);
    base.rotation.set(.112*open-.24*fall,-.32*fall,-.081*fall);
    base.position.y=-.067*open+.074*Math.sin(fall*pi)-1.845*fall;
    base.scale.setScalar(1-.21*fall);
    base.visible=t<1.354;
    mat.light.emissive.copy(natural).lerp(tone,show);
    mat.light.color.copy(mat.light.emissive);
    mat.light.emissiveIntensity=.51+twist*1.04+power*1.82;
    core.emissive.copy(mat.light.emissive);
    core.emissiveIntensity=2.4+power*2.6;
    flash.color.copy(natural).lerp(tone,show);
    flash.intensity=power*4.5;
    move(t,open,0);
    burst?.(t);
  }
  function dispose(){
    const resources=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)resources.add(o);
      if(o.geometry)resources.add(o.geometry);
      if(o.material)resources.add(o.material);
    });
    for(const item of resources)item.dispose();
    scene.clear();
  }
  pose(0);
  return {scene,camera,pose,dispose};
}
