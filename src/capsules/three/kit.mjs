import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Lid enamel, lower enamel, secondary enamel, metal, indicator lens, release mechanism.
// Every sealed capsule is independent of the result, including the indicator colour.
export const finishes = new Map(Object.entries({
  'pepe-keycap':       ['50843c','183f31','c5ee63','d8f7ad','baff67','spring'],
  'frogboard':         ['2c837b','143547','85ffc2','b8bfc9','beff68','bank'],
  'chudjak-plush':     ['b26953','653c52','ffb089','f0b267','ffb98d','soft'],
  'egoists-volume':    ['b83250','491931','ffe3a9','faca71','ffc663','book'],
  'copium-reserve':    ['1d7979','12354d','87edbd','f0c17b','6affeb','valve'],
  'copium-cartridge':  ['3e598e','202342','af8bff','9bcce3','84fff4','valve'],
  'pocket-applause':   ['b32953','4a1334','fd8471','ffbb5c','ffd35f','book'],
  'midnight-tape':     ['674697','232340','ff7863','c2caec','ff997c','bank'],
  'pocket-terminal':   ['427277','182e38','f98947','bbd4cf','79ffac','bank'],
  'still-awake-pager': ['4671b6','232c57','c6f363','b4d1ec','dffa82','spring'],
  'buffer-cat':        ['7850aa','3e295f','ff98ac','f0b789','ffc4de','soft'],
  'load-bearing-hamster':['d67730','844234','ffbc4f','f1c078','ffdf8c','soft'],
  'plot-armour-duck':  ['436ea5','263c68','d64e53','ffca6d','ffe77e','bank'],
  'five-more-minutes': ['565288','262052','fd9e89','ffd4a3','ffe8a2','spring'],
  'touch-grass-terrarium':['218c78','1a4142','a5d142','ecd27c','d2ff7c','bloom'],
  'shared-umbrella':   ['597cca','2e3966','ff866c','cce7fc','8edbff','bloom'],
  'afterhours-objects':['9c4057','412539','fc9295','ffbe7b','ffdbc5','bloom'],
  'internet-relics':   ['527b95','182443','fd7772','adc4e2','7affee','spring'],
  'ego-archive':       ['6543b3','281949','ba9cff','dfc7ff','efacff','valve'],
  'afterhours-guild':  ['435a82','1f2038','f24d61','f9bd5a','ffdf92','book'],
  'chain-signals':     ['178271','15333b','60ffc4','ffcb65','96ffdf','valve'],
  'classic-cartridges':['a1494b','321f43','ffc857','ffd78e','ffc796','spring']
}));
export const tones=['#c3e9ff','#9eff8b','#49caff','#ce87ff','#ffbe4b','#ff5989'];
const spin=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
export function kitFor(family,modelId,tierIndex){
  const [enamel,lower,second,metal,lens,mechanism]=finishes.get(family);
  const scene=new T.Scene();
  const paint=(color,metalness=.22,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const mat={
    paint,shell:paint('#'+enamel,.36,.225),base:paint('#'+lower,.42,.26),
    ink:paint('#171722',.43,.31),gold:paint('#ffc469',.82,.23),silver:paint('#dce8f5',.88,.19),
    trim:paint('#'+metal,.77,.21),accent:paint('#'+second,.2,.23),
    cream:paint('#fff0d2',.18,.34),glass:paint('#b5f5ff',.24,.12),leather:paint('#612f24',.08,.59),
    light:paint('#'+lens,.05,.18)
  };
  mat.light.emissive.set('#'+lens); mat.light.emissiveIntensity=.76;
  mat.glass.transparent=true; mat.glass.opacity=.38; mat.glass.depthWrite=false;
  function place(parent,obj,position=[0,0,0],rotation=[0,0,0]){
    obj.position.set(...position);
    obj.rotation.set(...rotation);
    parent.add(obj);
    return obj;
  }
  const group=(parent,p,r)=>place(parent,new T.Group(),p,r);
  const mesh=(parent,geo,m,p,r)=>place(parent,new T.Mesh(geo,m),p,r);
  const box=(parent,p,size,m,r=.025,rotation)=>mesh(parent,r?
    new RoundedBoxGeometry(...size,2,r):new T.BoxGeometry(...size),m,p,rotation);
  const cyl=(parent,p,a,b,h,m,r,n=32)=>mesh(parent,new T.CylinderGeometry(a,b,h,n),m,p,r);
  const torus=(parent,p,r,t,m,rotation,arc=Math.PI*2)=>mesh(parent,
    new T.TorusGeometry(r,t,10,Math.max(12,Math.ceil(arc*(r>.5?14:7))),arc),m,p,rotation);
  const sphere=new T.SphereGeometry(1,24,16);
  function ball(parent,p,size,m,r){
    const o=mesh(parent,sphere,m,p,r); o.scale.set(...size); return o;
  }
  function pipe(parent,path,r,m){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    return mesh(parent,new T.TubeGeometry(curve,Math.max(12,path.length*3),r,9),m);
  }
  function plate(parent,p,points,depth,m,b=.014,r){
    const shape=new T.Shape(points.map(pt=>new T.Vector2(...pt)));
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2});
    return mesh(parent,geo.translate(0,0,-depth/2),m,p,r);
  }
  const body=group(scene),base=group(body),lid=group(body),badge=group(body,[0,0,1.08]);
  return {T,family,modelId,mechanism,scene,body,lid,base,badge,mat,group,mesh,box,cyl,torus,ball,pipe,plate,spin,tone:tones[tierIndex]||'#'+lens};
}
