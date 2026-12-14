// Local, bounded WebGL enhancement. A single renderer draws one open case
// or a one-frame poster. All results remain usable without a GPU.
import * as T from 'three';
import {entrance} from './entrance.mjs';
import {buildCase} from './model.mjs';
import {finishes} from './kit.mjs';

const secondsPerBeat=1;
let gpu,environment,retire,failed=false,active;

// A small HDR studio, generated once per session. Wide key softbox, a pair
// of narrow rim lights and amber bounce cards give the brass real reflections.
function studio(){
  const w=256,h=w/2,pixels=new Uint16Array(w*h*4);
  for(let j=0;j<h;j++){
    const y=Math.sin(Math.PI*(j/h-.5));
    for(let i=0;i<w;i++){
      const x=i/w;
      const panel=(cx,cy,a,b)=>Math.exp(-Math.pow((x-cx)/a,8)-Math.pow((y-cy)/b,8));
      const left=panel(.836,.52,.057,.29)*5+panel(.921,.22,.012,.44)*3;
      const right=panel(.624,.15,.023,.47)*3+panel(.38,.42,.099,.38)*5;
      const top=panel(.7,.935,.36,.052)*4+panel(.13,.2,.025,.61)*4;
      const foot=panel(.76,-.45,.18,.044)*.84;
      const gray=(y>0?.24:.095)+top;
      const idx=(j*w+i)*4;
      pixels[idx]=T.DataUtils.toHalfFloat(gray+left+right*.65+foot);
      pixels[idx+1]=T.DataUtils.toHalfFloat(gray+left*.89+right*.85+foot*.72);
      pixels[idx+2]=T.DataUtils.toHalfFloat(gray*1.22+left*.72+right+foot*.48);
      pixels[idx+3]=15360;
    }
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  return map;
}
function shutdown(){
  clearTimeout(retire);
  environment?.dispose();environment=null;
  gpu?.dispose();gpu?.forceContextLoss();gpu=null;
}
function idle(){
  clearTimeout(retire);
  retire=setTimeout(()=>{if(!active)shutdown();},30000);
}
function surface(node){
  if(failed)return null;
  clearTimeout(retire);
  if(!gpu){
    const canvas=document.createElement('canvas');
    const options={alpha:true,antialias:true,powerPreference:'low-power'};
    const context=canvas.getContext('webgl2',options);
    if(!context){failed=true;return null;}
    gpu=new T.WebGLRenderer({...options,canvas,context});
    gpu.toneMapping=T.ACESFilmicToneMapping;
    gpu.toneMappingExposure=1.06;
    gpu.domElement.className='vc-physical';
    gpu.domElement.setAttribute('aria-hidden','true');
    environment=studio();
    canvas.addEventListener('webglcontextlost',()=>{
      if(gpu?.domElement!==canvas)return;
      active?.stop(true);failed=true;shutdown();
    });
  }
  const side=Math.min(800,Math.max(256,Math.ceil((node.clientWidth||380)*Math.min(devicePixelRatio||1,2))));
  if(gpu.domElement.width!==side)gpu.setSize(side,side,false);
  return gpu;
}
function still(node,family,modelId){
  if(active||!finishes.has(family))return false;
  let item;
  try{
    const gl=surface(node);
    if(!gl)return false;
    item=buildCase(family,modelId,-1,true);
    item.scene.environment=environment;
    gl.render(item.scene,item.camera);
    const poster=document.createElement('canvas');
    poster.width=poster.height=gl.domElement.width;
    poster.getContext('2d').drawImage(gl.domElement,0,0);
    node.replaceChildren(poster);
    return true;
  }catch{return false;}
  finally{item?.dispose();idle();}
}
function mount(wrap,family,modelId,tierIndex,signal){
  const art=wrap.querySelector('.cl-art');
  if(!art||!finishes.has(family)||signal?.aborted||document.hidden||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return null;
  active?.stop();
  let item,frame,gl,layers,stopped=false;
  const cancel=()=>stop(false);
  function stop(fallback=false){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(frame);
    signal?.removeEventListener('abort',cancel);
    layers?.clear(fallback);layers=null;
    item?.dispose();item=null;
    gl?.domElement.remove();
    if(fallback)delete wrap.dataset.vcThree;
    active=null;idle();
  }
  function seek(t){
    if(stopped)return;
    const frame=item.pose(t);
    gl.render(item.scene,item.camera);
    layers.draw(t,frame);
  }
  function open(){
    const start=performance.now();
    const draw=now=>{
      if(stopped)return;
      const t=Math.max(0,(now-start)/1000/secondsPerBeat);
      if(!wrap.isConnected||document.hidden||t>=1.65){stop();return;}
      try{seek(t);frame=requestAnimationFrame(draw);}
      catch{stop(true);}
    };
    frame=requestAnimationFrame(draw);
  }
  try{
    gl=surface(art);
    if(!gl)return null;
    item=buildCase(family,modelId,tierIndex);
    item.scene.environment=environment;
    // Include the invisible burst and seam materials during setup. Their
    // first appearance must not trigger shader compilation mid-release.
    gl.compile(item.scene,item.camera);
    layers=entrance(art,item);
    seek(0);
    art.append(gl.domElement);
    wrap.dataset.vcThree='';
    signal?.addEventListener('abort',cancel,{once:true});
    return active={stop,open,seek,handoff:780,secondsPerBeat};
  }catch{stop(true);return null;}
}
window.VoidCapsule3D=Object.freeze({mount,still});
