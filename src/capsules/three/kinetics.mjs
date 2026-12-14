// Seconds from the first visible frame. The catch turns before the seam
// opens. Never use outcome or tier to drive the camera or the locking parts.
const pi=Math.PI, {sin,cos,exp}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const sweep=(a,b,t)=>clamp((t-a)/(b-a));
const arc=x=>4*x*(1-x);
const step=(a,b,t)=>{const u=sweep(a,b,t);return u*u*(3-2*u);};
// Spring travel to a stop, with a small damped rebound for
// a sprung hinge. The input velocity at the release point is zero.
function recoil(t,speed,loss){
  const u=Math.max(0,t);
  return 1-exp(-loss*u)*(cos(speed*u)+loss/speed*sin(speed*u));
}

// Travel direction, cover release offset, latch torque, prize arc and bank.
// The case action and exit path line up with each family's moving fitting.
const tuning={
  'pepe-keycap':          [ 1,-.015,1.15, .20,  7],
  'frogboard':            [ 1, .006, .96,-.48, -9],
  'chudjak-plush':        [-1, .014, .74, .43,-11],
  'egoists-volume':       [ 1, .004, .89,-.51, 15],
  'copium-reserve':       [-1, .014,1.25, .22, -6],
  'copium-cartridge':     [ 1,-.009,1.16,-.56, 17],
  'pocket-applause':      [-1, .007, .89, .39,-12],
  'midnight-tape':        [-1,-.008,1.03, .62, 16],
  'pocket-terminal':      [ 1, .013,1.08,-.34, -6],
  'still-awake-pager':    [-1,-.013, .96, .46,-15],
  'buffer-cat':           [ 1, .005, .76,-.35, 11],
  'load-bearing-hamster': [-1, .023,1.18, .31, -7],
  'plot-armour-duck':     [-1, .003,1.05, .51, -9],
  'five-more-minutes':    [ 1, .011,1.21,-.25, 12],
  'touch-grass-terrarium':[ 1, .023, .68, .24, -5],
  'shared-umbrella':      [-1, .005, .71,-.53, 13],
  'afterhours-objects':   [ 1, .008, .76, .47, 10],
  'internet-relics':      [-1, .004, .93, .25,-12],
  'ego-archive':          [ 1, .006, .82,-.48,  8],
  'afterhours-guild':     [-1, .014,1.11, .36,-13],
  'chain-signals':        [ 1, .013,1.24,-.35, 15],
  'classic-cartridges':   [-1, .002,1.06, .54,-18]
};

export function drive(k,camera,key,edge,flash,core,studs,move,burst){
  const {T,body,badge,mat,lid,base,mechanism,family}=k;
  const [direction,offset,torque,drift,bank]=tuning[family];
  const natural=mat.light.color.clone(),tone=new T.Color(k.tone);
  const pivot=new T.Vector3(),axis=new T.Vector3(),relative=new T.Vector3();
  const normal=new T.Vector3(0,1,0);
  const hingeAngle=direction*(mechanism==='book'?.38:mechanism==='bank'?.73:.16);
  pivot.set(.983*sin(hingeAngle),0,-.983*cos(hingeAngle));
  axis.copy(pivot).cross(normal).normalize();
  const spring=mechanism==='spring',gentle=mechanism==='soft',valve=mechanism==='valve';
  const landing=gentle?.383:spring?.344:mechanism==='bloom'?.434:.374;
  // A pair of counter-running highlights on the existing joint. They
  // travel from the pin to the back; the sealed colour is family enamel.
  const trackLight=new T.MeshBasicMaterial({color:natural.clone().lerp(new T.Color(0xfffbeb),.6),
    toneMapped:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const sweeps=[-1,1].map(side=>{
    const strip=k.torus(body,[0,0,0],1.039,.014,trackLight,[0,0,0],.54);
    strip.rotation.order='YXZ';
    return {side,strip};
  });
  const fin={};
  const catchPosition=new T.Vector3();
  function lidAction(u,open,exit){
    lid.visible=u<.82;
    lid.position.set(0,0,0);
    lid.rotation.set(0,0,0);
    const lift=Math.max(0,u);
    if(valve){
      // One short bayonet twist before the cap shoots up the spindle.
      const thread=step(-.141,.014,u);
      lid.position.y=thread*.042+33*lift*lift;
      lid.rotation.set(-.83*open,direction*(thread*.47+lift*8.7),direction*.28*open);
      lid.position.x=direction*.36*open;
      lid.position.z=-1.62*open;
    }else if(spring){
      // Launch with a moving centre of mass, no scaling or midair stop.
      const jump=lift<.052?lift*lift/.104:lift-.026;
      lid.position.set(-direction*jump*2.93,jump*12.3,-jump*6.1);
      lid.rotation.set(-3.55*jump,direction*jump*3.24,direction*jump*2.84);
    }else if(mechanism==='bloom'){
      // Mainly upwards, then the canopy banks away like a parasol.
      lid.position.set(direction*3.35*lift*lift,6.2*lift+open*.27,-4.9*lift);
      lid.rotation.set(-1.09*open,direction*lift*3.76,-direction*.77*open);
    }else{
      // The rear rim is an actual fixed point of this rotation. When the
      // gift rises, carry both halves down on the same cradle.
      const throwAngle=mechanism==='book'?2.21:gentle?2.32:2.45;
      const travel=recoil(u, gentle?14.8:17.4, gentle?11:15.5);
      lid.quaternion.setFromAxisAngle(axis,-throwAngle*travel);
      lid.position.copy(pivot).sub(relative.copy(pivot).applyQuaternion(lid.quaternion));
      lid.position.y-=.88*exit;
    }
  }
  function pose(t){
    const u=t-.497-offset;
    const open=step(0,.232,u);
    const release=step(-.115,-.012,u);
    const draw=step(.025,.385,t);
    const cock=step(.066,.235,t)-step(.262,.412,t);
    const wind=step(.215,.427,t)-step(.441,.527,t);
    const exit=sweep(.732,1.233,t);
    const kick=recoil(u,23,13);
    // Rock on the foot, track towards the catch and pull back with the
    // release. The casing itself stays rigid under load.
    const yaw=-.27-direction*.18*cock+.295*draw-direction*.115*wind+direction*.101*kick;
    const tilt=direction*torque*(.058*cock-.082*wind+.072*(kick-open));
    body.rotation.set(.046*cock-.069*wind+.034*kick,yaw,tilt);
    body.position.set(-.39*tilt,-.045+.05*cock-.035*wind-.163*kick-4.59*exit*exit,-.24*exit);
    body.rotation.z+=direction*exit*.117;
    body.rotation.x-=.13*exit;
    studs.rotation.y=direction*(.15*cock-.79*release);
    const retreat=step(-.086,.195,u);
    const charge=step(.093,.494,t);
    trackLight.opacity=arc(charge)*.98;
    for(const {strip,side} of sweeps){
      strip.visible=charge>0&&charge<1;
      strip.rotation.set(Math.PI/2,side*(2.33*charge-.11)+.27-Math.PI/2,0,'YXZ');
    }
    const lockAngle=direction*2.37*retreat;
    // A sprung carriage turns the lock and runs it along the band to the
    // rear stop. It only disappears once fully occluded by the shell.
    catchPosition.set(1.11*sin(lockAngle),-.32*step(-.103,.026,u),1.11*cos(lockAngle));
    badge.position.copy(catchPosition);
    badge.position.z-=(.03+.054*wind)*(1-retreat);
    badge.rotation.set(-.19*release,lockAngle,direction*(.26*cock-1.61*step(.206,.373,t)+.09*wind),'YXZ');
    badge.visible=retreat<1;
    lidAction(u,open,exit);
    base.visible=t<1.276;
    base.rotation.x=.077*open;
    base.position.y=-.034*(kick-open);
    const flashUp=step(.012,.113,u),power=flashUp*(1-step(.114,.482,u));
    const beam=step(.021,.144,u);
    mat.light.emissive.copy(natural).lerp(tone,beam);
    mat.light.color.copy(mat.light.emissive);
    mat.light.emissiveIntensity=.51+1.41*wind+power*3;
    core.emissive.copy(mat.light.emissive);
    core.emissiveIntensity=.58+power*3.16;
    flash.color.copy(mat.light.emissive);
    flash.intensity=power*4.9;
    flash.position.y=.092+.413*flashUp;
    // Moving reflections brush the curved shell during the turn.
    key.position.set(-3+4.5*draw-3.9*open,5,4);
    edge.position.set(2-4.25*cock,1+1.7*wind,-2.1);
    const dolly=draw*(1-step(-.022,.289,u));
    const track=.44*direction*(draw-open);
    camera.position.set(track,1.2-.519*dolly+.343*open*(1-exit),6-.78*dolly+.44*open*(1-exit));
    camera.lookAt(0,-.038*dolly,0);
    camera.updateMatrixWorld();
    move(t,open,0);
    burst?.(t);

    // The gift moves before its own part animation starts. Keep velocity
    // continuous through the top of its arc, then take up the landing.
    const lift=sweep(.606+offset,.606+offset+landing,t);
    const throwY=1-(1-lift)**3;
    const height=gentle?.124:spring?.134:valve?.116:.124;
    const settle=Math.max(0,t-(.606+offset+landing));
    const ring=sin(settle*28)*exp(-settle*15);
    const tail=1-step(1.15,1.38,t);
    fin.y=(.281*(1-throwY)-height*arc(lift)+height*.43*ring)*tail;
    fin.x=.11*drift*arc(lift)*tail;
    // Wide objects must clear the lip before they can occupy its full
    // width. The forward travel therefore trails the vertical release.
    fin.size=.406+.594*step(.664+offset,.686+landing+offset,t)+.019*ring*tail;
    fin.bank=bank*(1-lift)*(1-lift)-bank*.27*arc(lift)+bank*.12*ring*tail;
    fin.pitch=(mechanism==='bank'?49:valve?25:gentle?7:15)*(1-throwY);
    fin.shine=power;
    fin.shadow=(1-open)*(1-.24*cock);
    fin.unveil=step(.646,1.025,t);
    fin.visible=lift>0;
    return fin;
  }
  return pose;
}
