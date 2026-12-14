import {standardTokens} from './standard.mjs';
import {insignia} from './insignia.mjs';

// Order also selects the closing chord. Always take the tier from the
// receipt, never from an odds calculation, price or index in a current pool.
export const rarities=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const group=(cls,art)=>'<g class="vc-'+cls+'">'+art+'</g>';
const place=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>';
const radial=(count,art,angle=0)=>repeat(count,i=>place('rotate('+(angle+i*360/count)+')',art));
const star='<path d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10" fill="currentColor"/>';
const ring=(radius,width=1)=>`<circle r="${radius}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;
const facet='<path d="M0-11 6 0 0 10-6 0Z" fill="currentColor"/><path d="M0-11V10L-6 0Z" fill="#fff" opacity=".68"/>';

// All the large pieces pass behind the actual object. Only the smaller
// high-contrast accents leave the perimeter of the case in the foreground.
function satin(){
  return group('satin',place('translate(0 48) scale(1 .23)',ring(91,2.2)+ring(81))+
    place('translate(-87 44)',star)+place('translate(87 45) scale(.65)',star));
}
function leaves(){
  const bough='<path d="M-24 82Q-108 69-96-45" fill="none" stroke="currentColor" stroke-width="2"/>'+
    repeat(6,i=>place('rotate('+(i*13-39)+') translate(-93 0)',
      '<path d="M0 4Q-21-3-16-23Q-1-17 0 4" fill="currentColor"/><path d="M0 4Q0-9 12-16Q12-3 0 4" fill="#f8ffd3"/>'));
  return group('sprig',bough)+place('scale(-1 1)',group('sprig',bough));
}
function crystals(){
  return group('prism',ring(99)+radial(8,
    place('translate(0 -103) scale(1.04 1.6)',facet)+
    '<path d="M-30-97-21-108-7-99-22-87Z" fill="currentColor" opacity=".32"/>',22.5));
}
function kaleidoscope(){
  const frame='<rect x="-79" y="-79" width="158" height="158" rx="12" stroke="currentColor" stroke-width="2" fill="none"/>';
  return group('prism',ring(95)+radial(8,place('translate(0 -108)',facet)))+
    group('turn-a',frame)+group('turn-b',frame);
}
function sun(){
  const fan=repeat(7,i=>place('rotate('+(i*10-31)+')',
    '<path d="M-39 18Q-79 10-119-18L-110 3Q-86 18-39 18Z" fill="currentColor" stroke="#ac672e" stroke-width=".9"/>'+
    '<path d="M-103-6-119-18-110 3Z" fill="#fff7bd"/>'));
  return group('wing',fan)+place('scale(-1 1)',group('wing',fan))+
    group('sun',ring(98,2.5)+radial(32,'<path d="M0-122 3-101H-3Z" fill="currentColor"/>'));
}
function eclipse(){
  const opals=['#ffdfa1','#a3f3ff','#ffafd9','#dbc1ff','#ffca90','#ffc6ff'];
  const orbit=repeat(6,i=>place('rotate('+60*i+') translate(0 -104)',
    '<g color="'+opals[i]+'">'+facet+'</g>'));
  const arc=(color)=>'<ellipse rx="125" ry="80" stroke="'+color+'" fill="none" stroke-width="2.4"/>';
  const corona=repeat(24,i=>place('rotate('+15*i+')',
    '<path d="M0-123 6-99 0-77-6-99Z" fill="'+opals[i%6]+'" opacity=".68"/>'+
    '<path d="M0-123 0-77-6-99Z" fill="#fff" opacity=".36"/>'));
  return group('corona',corona)+
    group('eclipse',ring(104)+ring(98,3)+orbit+radial(12,place('translate(0 -93) scale(.6)',star),15))+
    group('turn-a',arc('#abfbff'))+group('turn-b',arc('#ffcd80'));
}
const treatments=[satin,leaves,crystals,kaleidoscope,sun,eclipse];
const layout=[
  [31,62,1.02],[220,188,.84],[210,37,.72],[32,182,.64],[79,23,.76],[175,228,.63]
];
function field(doc,cls,art){
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 256 256');
  svg.setAttribute('class',cls);
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  svg.innerHTML=art;
  return svg;
}
export function addFinishes(art,id,tier){
  const doc=art.ownerDocument,design=insignia.get(id)||standardTokens.get(id);
  const draw=treatments[tier]||satin;
  const finish=field(doc,'vc-finish',place('translate(128 128)',draw()));
  const accents=layout.map(([x,y,k],i)=>{
    const hero=design&&i<2;
    const body=hero?group('memento vc-'+design.motion,design.svg):star;
    return place('translate('+x+' '+y+') scale('+k+')',group('trail vc-trail-'+i,body));
  }).join('');
  art.append(finish,field(doc,'vc-release-light',accents));
}
