// Edition four. Named parts always finish in the untransformed poster pose.
// Build this drawing once per model, then namespace its paint for each export.
import {shape,stroke,rect,oval,track,hiddenTrack,finish,edge,fastener} from './edition-drawing.mjs';
export {shape as path,stroke as line,rect,oval,edge,fastener};
export const ink='#282637',cream='#fff0cf',gold='#ffbf59',coral='#fa7265';
export const thin='stroke="#332f40" stroke-width="1.45" stroke-linejoin="round"';
export const dots='stroke-dasharray="1 4"';
export const group=(transform,content)=>`<g transform="${transform}">${content}</g>`;
export const tone=(opacity,content)=>`<g opacity="${opacity}">${content}</g>`;
export const pair=f=>f(0)+f(1);
export const many=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('');
export function eye(x,y,r=4) {
  return oval(x,y,r,r*1.28,ink)+oval(x-r*.28,y-r*.53,r*.34,r*.35,'#fff');
}
export function star(x,y,s,fill=gold) {
  return group(`translate(${x} ${y}) scale(${s})`,shape('M0-15 5-6 15-4 8 4 10 14 0 9-10 14-8 4-15-4-5-6Z',fill,thin)+stroke('M-10-2l7-1 3-7',cream,1.7));
}
export function studio(index,draw) {
  const layers=[],paints=[];
  function gradient(name,colors,horizontal=false){
    paints.push(finish('PREFIX-'+name,colors,!horizontal));
    return 'url(#PREFIX-'+name+')';
  }
  function move(name,x,y,content,...frames) {
    const hidden=name.startsWith('!');
    if(hidden)name=name.slice(1);
    const clip=hidden?hiddenTrack:track;
    layers.push(clip(name,[x,y],...frames.map(([at,pose])=>({at,...(hidden?{opacity:1}:{}),...pose}))));
    return `<g data-part="${name}"${hidden?' opacity="0"':''}>${content}</g>`;
  }
  const steel=gradient('steel',['#717187','#dce2e8','#f5eddf','#99a5b6','#5c607c'],true);
  const shadow=oval(128,214,88,8,'#14162a','opacity=".22"')+oval(128,212,67,5,'#17112d','opacity=".19"');
  const {drawing,duration,mini,outline,storyboard}=draw(index,{move,gradient,steel});
  const content='<defs>'+paints.join('')+'</defs>'+shadow+drawing;
  return {
    body:prefix=>content.replaceAll('PREFIX',prefix),mini,storyboard,
    silhouette:shape(outline,'#10161d'),motion:{duration,layers}
  };
}
