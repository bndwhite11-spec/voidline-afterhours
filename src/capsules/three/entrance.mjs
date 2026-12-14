import {Vector3} from 'three';

// Project the actual front edge of the cup into the same square as the
// artwork. Clip in screen coordinates; rotating the prize must never move
// the edge it passes behind. No readback, second context or frame layout.
export function lipPath(base,camera){
  const p=new Vector3();
  const points=[];
  let left=Infinity,right=-Infinity,first,last;
  for(let i=0;i<56;i++){
    const angle=i*Math.PI/28;
    p.set(1.016*Math.sin(angle),.019,1.016*Math.cos(angle));
    p.applyMatrix4(base.matrixWorld).project(camera);
    const x=50+50*p.x,y=50-50*p.y;
    if(x<left){left=x;first=i;}
    if(x>right){right=x;last=i;}
    points.push(x.toFixed(2)+'% '+y.toFixed(2)+'%');
  }
  const front=[];
  for(let i=first;i!==last;i=(i+1)%points.length)front.push(points[i]);
  front.push(points[last]);
  return 'polygon(0 0,100% 0,100% 110%,'+front.reverse().join(',')+',0 110%)';
}
export function entrance(art,item){
  const doc=art.ownerDocument,mask=doc.createElement('div');
  const object=art.querySelector('.cl-object');
  const box=doc.createElement('div');
  box.className='vc-lift';
  mask.className='vc-lip';
  object.before(mask);
  mask.append(box);
  box.append(object);
  const depth=doc.createElement('div');
  depth.className='vc-reflection';
  art.append(depth);
  const glow=art.querySelector('.vc-case-glow');
  function draw(time,frame){
    const {x,y,size,bank,pitch,shine,visible,unveil,shadow}=frame;
    mask.style.visibility=visible?'visible':'hidden';
    if(visible){
      mask.style.clipPath=time<1.12?lipPath(item.base,item.camera):'none';
      box.style.transform=time>=1.38?'none':
        'translate3d('+x*100+'%,'+y*100+'%,0) perspective(700px) rotateZ('+bank+'deg) rotateX('+pitch+'deg) scale('+size+')';
    }
    depth.style.opacity=shadow.toFixed(3);
    glow.style.opacity=(shine*.78).toFixed(3);
    glow.style.transform='scale('+(shine*.94+.28)+')';
    art.style.setProperty('--vc-curtain',String(1-unveil));
  }
  function clear(fallback){
    depth.remove();
    glow.style.removeProperty('opacity');
    glow.style.removeProperty('transform');
    art.style.setProperty('--vc-curtain',fallback?'1':'0');
    // Keep an actively playing gift mounted. Moving its node can restart
    // child animations and drop image decoders in WebKit.
    if(fallback){mask.before(object);mask.remove();}
    else {mask.style.visibility='visible';mask.style.clipPath='none';box.style.transform='none';}
  }
  return {draw,clear};
}
