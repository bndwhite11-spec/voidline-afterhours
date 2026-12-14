import {drive} from './kinetics.mjs';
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
  return {core,studs};
}

export function buildCase(family,modelId,tierIndex=-1,poster=false){
  const k=kitFor(family,modelId,tierIndex);
  const {T,scene,base}=k;
  const {core,studs}=housing(k);
  const move=tech(k)||craft(k)||soft(k)||originals(k)||
    (family==='classic-cartridges'&&craft({...k,family:'copium-cartridge'}));
  if(!move)throw Error('Unknown capsule mechanism');
  const burst=poster?null:release(k,tierIndex);
  const camera=new T.PerspectiveCamera(31,1,.1,24);
  camera.position.set(0,1.2,6);camera.lookAt(0,0,0);
  const key=new T.DirectionalLight(0xfff1dc,2.05);
  key.position.set(-3,5,4);
  const edge=new T.DirectionalLight(0xc8e6ff,2.58);
  edge.position.set(2,1,-2.1);
  const flash=new T.PointLight(0xffffff,0,4,1.4);
  flash.position.set(0,.255,.3);
  scene.add(key,edge,flash,new T.HemisphereLight(0xfffaf5,0xb4b7ef,.73));
  const pose=drive(k,camera,key,edge,flash,core,studs,move,burst);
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
  return {scene,camera,base,pose,dispose};
}
