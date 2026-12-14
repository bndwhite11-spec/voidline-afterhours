// A WAAPI keyframe has one easing for all the properties on an SVG part.
// Treat each coordinate separately first, so a rising object can pass the
// top of its arc without also braking to a stop in the horizontal direction.
const axes=['x','y','rotate','scaleX','scaleY','opacity'];
const weight=[1,1,2,128,128,128]; // approximate displacement in a 256-unit viewBox
const mix=(a,b,t)=>a+t*(b-a);
const middle=(a,b)=>a.map((n,i)=>(n+b[i])*.5);

// Monotone piecewise cubic Hermite interpolation, using the weighted harmonic
// mean of adjacent velocities for unevenly timed keys. Holds, direction
// changes and endpoints stay at rest. A tangent cannot overshoot either key.
function velocity(values,times,i,k){
  if(!i||i===times.length-1)return 0;
  const l=times[i]-times[i-1],r=times[i+1]-times[i];
  const incoming=(values[i][k]-values[i-1][k])/l;
  const outgoing=(values[i+1][k]-values[i][k])/r;
  if(incoming*outgoing<=0)return 0;
  return 3*(l+r)/((l+2*r)/incoming+(2*l+r)/outgoing);
}

// The time component of this Bézier is linear. Its two height controls
// encode the exact endpoint speeds of the part's dominant moving axis.
function curve(out,start,end,a,b,c,d,depth){
  let primary=0;
  for(let k=1;k<axes.length;k++){
    if(Math.abs(d[k]-a[k])*weight[k]>Math.abs(d[primary]-a[primary])*weight[primary])primary=k;
  }
  const span=d[primary]-a[primary];
  const u=span?(b[primary]-a[primary])/span:0;
  const v=span?(c[primary]-a[primary])/span:1;
  // A shared curve is exact for proportional movement, such as linked gears.
  // Split diverging channels until they agree to 1/8 art unit or the
  // segment has reached the 16-subdivision budget.
  if(depth<4&&a.some((x,k)=>weight[k]*Math.max(
    Math.abs(mix(x,d[k],u)-b[k]),Math.abs(mix(x,d[k],v)-c[k])
  )>.125)){
    const ab=middle(a,b),bc=middle(b,c),cd=middle(c,d);
    const left=middle(ab,bc),right=middle(bc,cd),centre=middle(left,right);
    const t=(start+end)*.5;
    curve(out,start,t,a,ab,left,centre,depth+1);
    curve(out,t,end,centre,right,cd,d,depth+1);
    return;
  }
  const easing=span?'cubic-bezier(.33333333,'+u.toFixed(7)+',.66666667,'+v.toFixed(7)+')':'linear';
  out.push({at:start,easing,x:a[0],y:a[1],rotate:a[2],scaleX:a[3],scaleY:a[4],opacity:a[5]});
}

export function smoothFrames(frames,duration,restOpacity){
  const defaults=[0,0,0,1,1,restOpacity];
  const times=frames.map(f=>f.at);
  const values=frames.map(f=>axes.map((key,k)=>Number.isFinite(f[key])?f[key]:defaults[k]));
  const speeds=values.map((row,i)=>row.map((_,k)=>velocity(values,times,i,k)));
  const out=[];
  for(let i=0;i<frames.length-1;i++){
    const a=values[i],d=values[i+1],width=times[i+1]-times[i];
    // Some authors reset a completed revolution to zero on the next key.
    // Interpolating backwards in that 3 ms interval creates a random flash.
    if(width*duration<8&&Math.abs(d[2]-a[2])===360&&a.every((x,k)=>k===2||d[k]===x)){
      out.push({...frames[i],easing:'steps(1, end)'});
      continue;
    }
    const b=a.map((x,k)=>x+speeds[i][k]*width/3);
    const c=d.map((x,k)=>x-speeds[i+1][k]*width/3);
    curve(out,times[i],times[i+1],a,b,c,d,0);
  }
  out.push(frames.at(-1));
  return out;
}
