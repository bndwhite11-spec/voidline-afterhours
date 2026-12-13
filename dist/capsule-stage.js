/* Presentation only. No request, entitlement or transfer state lives here. */
(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const bands = '#c6e58b', brass='#e6b260', paper='#eee3cd';
  const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line=(d,color,width=1)=>path(d,'none',color,width);
  const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const part=(name,body)=>`<g class="vc-case-${name}">${body}</g>`;
  const stitch=(d,color=paper)=>`<path d="${d}" stroke="${color}" fill="none" stroke-dasharray="2 2"/>`;
  const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  const brand=(x,y,ink=paper)=>`<g transform="translate(${x} ${y}) skewY(-8)">${path('M0 0h4l4 7h-4Zm7 0h4l4 7h-4Z',ink)}</g>`;
  const shadow=part('shadow','<ellipse cx="108" cy="133" rx="81" ry="14" fill="#060b11" opacity=".53"/>');
  const profile='M28 72 140 54 182 76 69 95Z';
  const base=(body='#394955',side='#22303a',rim='#8a9ba2')=>
    part('shell',path('M28 72 69 95 182 76 181 112Q181 116 177 117L74 136Q70 137 66 135L31 115Q28 114 28 109Z',body,'#192028',1.3)+
      path('M28 72 69 95 69 136 31 115Q28 114 28 109Z',side)+
      path('M28 72 69 95 182 76 181 113 177 117 70 136 29 114Z','url(#case-side)')+
      path('M69 95 182 76 181 113 70 132Z','url(#case-shine)')+
      path(profile,rim)+path('M33 72 139 56 176 76 70 92Z','#18252c')+
      line('M31 81 68 102 179 84M69 96V133','#120f2266',2)+
      line('M71 99 180 80M70 100V132',rim)+line('M72 132 178 113','#151f29',2)+
      line('M32 111 65 129M75 134 175 116','#ffefc233',1));
  const lid=(face,edge,inset='')=>part('lid',path('M28 65 69 88 182 69 182 77 69 96 28 73Z',edge)+
    path('M28 65 140 47 182 69 69 88Z',face,'#c5d2d275')+
    path('M28 65 140 47 182 69 69 88Z','url(#case-shine)')+inset+
    line('M30 66 69 88 181 69','#fff9df8c',1.5)+line('M70 93 181 74','#ffecce40'));
  const latch=(color=brass)=>part('latch',path('M110 85 133 81 133 98Q133 101 130 102L114 105Q110 106 110 102Z','#162127')+
    path('M112 85 131 82 131 99 112 102Z',color)+path('M115 90 128 88 128 94 115 96Z','#495557')+line('M115 88 128 86',paper,1.5));
  const seal=(color)=>part('seal',path('M90 66 107 63 130 78 130 104 126 102 122 105 118 103 114 106 114 81Z',color)+
    line('M114 81 130 78','#fff9df')+stitch('M118 85v14M126 83v14','#453933'));
  function carton(color,lining,label,emboss=''){
    const gold='url(#case-rim)';
    const inside=part('suede',path('M28 65 140 47 182 69 69 88Z','#432c3c',lining)+
      path('M36 66 139 50 173 68 70 84Z','url(#case-liner)')+stitch('M41 66 138 52 167 68 71 82Z',lining)+
      path('M77 70 98 66 103 57 111 64 132 62 114 68 110 76 102 70Z',gold));
    const cap=stitch('M37 66 139 50 171 68 70 84Z',lining)+
      path('M58 65 128 54 150 66 79 78Z','#17142650')+emboss+inside;
    const corner=path('M28 103 35 107V117L30 114Q28 113 28 110ZM61 122 69 126 78 124V135L70 136 61 132ZM172 107 181 105V113Q181 116 177 117L172 118Z',gold)+
      circle(74,130,1.2,'#764b32')+circle(176,111,1.2,'#764b32');
    const badge=path('M101 101 147 93 147 113 101 121Z','#201a29',gold,1.1)+
      brand(116,107,'#ffdc90')+circle(105,111,1,'#dba35b')+circle(143,104,1,'#dba35b');
    const ribbon=path('M49 62 66 59 108 82 108 102 104 106 99 104 94 108 94 85Z',label,'#392238',.7)+
      path('M49 62 66 59 108 82 94 85Z','url(#case-shine)')+
      line('M54 62 97 85V103M62 60 105 83V100','#ffedb898',1)+
      path('M94 85 108 82V89L94 92Z','#401b322e')+circle(101,93,5,gold)+circle(101,93,3,'#57362a')+circle(101,93,1.35,paper);
    return base(color,'#35293a',lining)+
      part('lining',path('M38 74Q53 63 85 66L133 59Q145 59 168 77L107 82Q78 93 65 87Z',lining)+
        path('M38 74Q53 63 85 66L133 59Q145 59 168 77L107 82Q78 93 65 87Z','url(#case-liner)')+
        stitch('M46 73 137 61 161 75 68 87Z'))+
      part('flap-left',path('M28 72 72 65 110 87 69 95Z',color)+line('M34 72 71 92',lining))+
      part('flap-right',path('M140 54 182 76 144 83 106 61Z',color)+line('M144 59 176 76',lining))+
      part('front',path('M69 95 182 76 165 66 53 85Z',color)+line('M69 94 181 75',lining))+
      part('plate',stitch('M34 82 64 99V123L34 106ZM75 103 176 85V106L75 124Z',lining)+corner+badge)+
      lid(color,'#281f32',cap)+part('seal',ribbon);
  }
  function switchCase(long=false){
    const stem=long ? repeat(6,i=>{const x=58+(i%3)*28+Math.floor(i/3)*15,y=63-(i%3)*4+Math.floor(i/3)*11;
      return path(`M${x} ${y}l19-3 12 7v8l-19 4-12-7Z`,'#354952','#96c8b7')+line(`M${x+8} ${y+2}l8 4m-1-5-6 6`,bands,2);})
      : path('M77 60 115 54 133 64V78L96 84 77 74Z','#657782',paper)+
        path('M89 49 112 45 121 52V67L99 71 89 65Z','#afdc7b')+line('M94 51 116 48M99 46 111 53','#364d38',3.5);
    return base('#334045','#182129','#c7d7d2')+part('stem',stem)+
      part('dome',path('M28 72V44L139 25 182 46V76L69 95Z','#7392a683','#bddee7',1.3)+
        path('M28 44 139 25 182 46 69 65Z','#adcfea45','#9fbfc9')+
        path('M55 40 83 35 115 56 86 62Z M94 33 103 32 137 54 127 55Z','#ffffff56')+
        line('M69 65V95 M75 69 174 52','#c4e0e6',1.5))+
      [0,1].map(i=>`<g transform="translate(${78+i*77} ${89-i*13})">`+
        part(i?'clip-b':'clip-a',path('M0 0 14-2V16L0 18Z','#15232c')+path('M2-2 12-4V8L2 10Z',bands)+line('M3 1 11 0','#537349'))+'</g>').join('')+part('plate',brand(115,112));
  }
  function archive(){
    const pins=[83,135].map((x,i)=>`<g transform="translate(${x} ${78-9*i})">${path('M-5 0V-10H5V0Q0 4-5 0','#8dadb5')}${circle(0,-10,5,'#d1dee7')}${circle(0,-10,2,'#466371')}</g>`).join('');
    return base('#537484','#aac8d1','#d0e4eb')+pins+
      part('spine',path('M72 100 178 82 178 109 72 128Z',paper)+
        '<text transform="translate(81 119) skewY(-10)" font-size="13" font-family="sans-serif" font-weight="bold" fill="#374356">MIDNIGHT</text>'+
        line('M162 90v17m7-18v17','#ac4c44',4))+
      lid('#92bcd578','#aac7d1cc',path('M49 62 73 58 110 80 88 83Z','#ffffff46')+line('M114 60 138 51M125 60 144 53M59 68 81 78','#f4fafc99'))+
      path('M28 66 41 64 45 66 32 69ZM117 48 140 44 143 47 121 51Z','#d3e2e6')+latch('#accaeb');
  }
  function cradle(){
    return base('#495347','#29352f','#8d9f82')+
      path('M40 73 67 68 99 84 73 90ZM100 63 126 58 162 75 137 79Z','#192729')+
      part('restraint',path('M76 97 176 80V100L76 118Z','#202d2e','#a2afa8')+
        repeat(9,i=>line(`M${84+i*10} ${101-i*1.7}v9`,'#637272',3)))+
      part('band',path('M78 65 78 49Q78 33 102 35L124 48Q135 55 135 83L118 86Q118 63 112 59L93 48V63Z','#6e786e',brass)+
        stitch('M84 62V49Q84 36 99 40L122 55Q128 61 128 83'))+latch()+part('plate',brand(91,120));
  }
  function sleeve(cover,edge,detail){
    return part('insert',path('M38 103 132 81 174 109 80 131Z','#ded7c5')+path('M56 102 130 86 157 106 81 124Z','#33404d'))+
      part('sleeve',path('M31 59 135 37 177 66V106L71 129 31 100Z',edge,'#18242e')+
        path('M31 59 135 37 177 66 71 89Z',cover)+line('M71 89 176 66M71 89V128','#feffe9a0')+
        path('M37 68 64 88V113L37 94Z','#252f39')+detail);
  }
  function instrument(){
    return sleeve('#687885','#465662',path('M82 93 164 76V97L82 114Z',paper)+
      repeat(19,i=>line(`M${90+i*3.4} ${96-i*.72}v8`,'#364956',i%3===0?2:1))+brand(94,62))+
      part('seal',path('M42 57 54 54 93 83 93 93 78 96 78 86Z',brass));
  }
  function pouch(){
    const seam='M34 75Q24 60 49 56L135 43Q145 42 161 54L175 64Q188 74 156 80L72 95Q60 97 34 75Z';
    return base('#364653','#202d38','#7b8f9a')+
      part('padding',path('M38 74 136 59 167 76 71 91Z','#869aa4')+stitch('M44 74 137 61 160 76 72 88Z'))+
      part('lid',path(seam,'#364854','#1c2735',5)+stitch(seam,brass)+
        path('M54 63 133 50 157 66 77 79Z','#465a65')+brand(97,65,bands))+
      part('plate',stitch('M35 86 70 108 173 89V109L71 128 35 109Z','#9face1'))+
      part('zip',path('M35 71 46 77 39 86 28 80Z',brass)+path('M32 80 39 84 29 100 21 96Z','#dbdcd6','#4b4f50')+line('M27 95 32 88','#384047',2));
  }
  function slipcase(){
    return sleeve('#6f5267','#514054',path('M80 91 168 73V101L80 120Z','none',brass)+
      line('M44 61 135 42 164 62 74 81Z',brass)+brand(100,61,brass)+stitch('M85 107 155 92',brass))+
      part('ribbon',path('M40 90 63 100 77 119 56 115 50 120 28 99Z','#eb9b86'));
  }
  function dome(color,icon){
    return base('#427167','#2e4747','#93aa9e')+
      part('dome',path('M46 75Q44 20 101 20Q160 18 165 71Q165 88 109 89Q47 90 46 75Z','#82ced34a','#b9e5df',2)+
        line('M59 56Q62 38 83 32','#f9f4eb99',5)+icon)+latch(color);
  }
  const star='M112 46 117 57 130 58 121 68 123 79 112 74 102 79 103 66 95 59 107 57Z';
  const moon='M114 45A16 16 0 1 0 130 66A18 18 0 0 1 114 45Z';
  const packages=new Map([
    ['chudjak-plush',()=>carton('#46515b','#b38f99',bands,stitch('M127 59l9 5-10 3'))],
    ['pepe-keycap',()=>switchCase()],['midnight-tape',archive],['copium-reserve',cradle],
    ['copium-cartridge',instrument],['pocket-terminal',pouch],['egoists-volume',slipcase],
    ['frogboard',()=>switchCase(true)],
    ['buffer-cat',()=>carton('#815345','#e5a962','#ed9a46',path('M96 65 94 56 105 59 117 57 125 51 127 60Q131 68 114 70Q100 72 96 65Z','url(#case-rim)')+line('M103 64l3-1m12-2 3-1m-11 5 3 1 2-2','#4a2c36',1.6))],
    ['touch-grass-terrarium',()=>dome(bands,path('M100 74Q78 67 77 48Q102 48 100 74M102 75Q103 42 132 37Q133 67 102 75',bands))],
    ['load-bearing-hamster',()=>carton('#976448','#f5c497','#f3cb51',line('M124 67V54L119 59M124 54 129 58M139 64V51L133 56M139 51 144 55',paper,2))],
    ['plot-armour-duck',()=>base('#6a777f')+lid('#8799a1','#4e575e',path('M84 61 111 53 132 56Q135 66 116 74Q97 74 84 61Z',brass))+latch()],
    ['shared-umbrella',()=>dome('#9ac3e6',path('M78 61Q109 22 139 61Q124 55 109 61Q92 55 78 61','#aac7ec')+line('M109 58V74Q111 80 118 74',paper,3))],
    ['five-more-minutes',()=>base('#434863')+lid('#5a6080','#344256',path(moon,paper))+part('band',stitch('M55 72 140 55',paper)+brand(83,120))],
    ['pocket-applause',()=>base('#784448')+lid('#ad5c60','#632d3c',path(star,brass))+latch()],
    ['still-awake-pager',()=>sleeve('#57695b','#424e4c',path('M87 92 163 77V98L87 112Z',bands)+line('M92 104l9-6 7 2 8-11 4 6 9-3','#446354',2)+brand(94,60))],
  ]);
  function wrapping(occasion){
    if(occasion==='plain')return sleeve('#a1b3a3','#698378',brand(108,101));
    const goodnight=occasion==='goodnight',birthday=occasion==='birthday',congrats=occasion==='congratulations';
    const shell=base(goodnight?'#494668':'#586977')+lid(goodnight?'#625b7d':'#829591','#454962',goodnight?path(moon,paper):brand(72,67));
    if(goodnight)return shell+part('band',path('M30 74 70 95 180 78V97Q169 108 154 102Q122 100 118 113Q93 126 71 115L30 98Z','#363952')+stitch('M32 94 69 111Q84 120 111 111L176 95'));
    if(birthday)return shell+part('bow',path('M98 60Q53 21 60 52Q67 71 99 67Q152 60 142 37Q136 22 98 60Z','#dd7d86',paper)+
      line('M103 62Q92 69 71 76M99 64Q141 68 157 86','#f79598',7)+circle(100,62,6,brass))+
      part('confetti',repeat(7,i=>path(`M${52+16*i} ${64-9*(i%3)}l4 -5 5 4-5 5Z`,[paper,brass,bands][i%3])));
    if(congrats)return shell+part('rosette',repeat(12,i=>`<path transform="rotate(${i*30} 107 62)" fill="${i%2?brass:'#da7854'}" d="M107 62 100 35 115 34Z"/>`)+circle(107,62,12,paper)+circle(107,62,6,brass));
    return shell+part('band',path('M76 57 94 54 136 77V123L117 126V80Z',paper)+circle(126,91,11,brass)+line('M120 92 124 95 131 86','#674538',2));
  }
  // Hardware is shaded in its own plane. The same drawing is used in the
  // family selector, while preparing a receipt, and when replaying it.
  let caseSerial=0;
  function coat(svg,drawing){
    const uid='vc-pack-'+(++caseSerial);
    const wash=(name,stops,angle='x2="0" y2="1"')=>
      `<linearGradient id="${uid}-${name}" ${angle}>${stops.map(([p,c])=>`<stop offset="${p}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const paints=wash('rim',[[0,'#ffefbd'],[.3,'#ad7234'],[.54,'#ffda83'],[.71,'#fff4da'],[1,'#ca8241']],'x2="1" y2=".24"')+
      wash('side',[[0,'#09091d04'],[.63,'#160d232e'],[1,'#090e20ac']])+
      wash('shine',[[0,'#fff8da50'],[.23,'#fffce71a'],[.56,'#0c122200'],[1,'#16132565']],'x2=".7" y2="1"')+
      wash('liner',[[0,'#20162a46'],[.6,'#ffdaa600'],[1,'#fff1b7bd']]);
    svg.innerHTML='<defs>'+paints+'</defs>'+drawing.replaceAll('url(#case-', 'url(#'+uid+'-');
    const body=svg.querySelector('.vc-case-shell,.vc-case-insert');
    if(body){
      body.id=uid;
      for(const trim of svg.querySelectorAll('.vc-case-plate,.vc-case-spine'))body.append(trim);
    }
  }
  const entries=new Map([
    ['soft',['buffer-cat','chudjak-plush','load-bearing-hamster']],
    ['switch',['pepe-keycap','frogboard']],
    ['hinge',['midnight-tape','pocket-terminal']],
    ['weight',['copium-reserve','plot-armour-duck']],
    ['sleeve',['copium-cartridge','egoists-volume','still-awake-pager']],
    ['glass',['touch-grass-terrarium','shared-umbrella']]
  ].flatMap(([kind,families])=>families.map(family=>[family,kind])));
  function light(doc){
    const field=doc.createElementNS(ns,'svg');
    field.setAttribute('viewBox','0 0 256 256');
    field.setAttribute('class','vc-release-light');
    field.setAttribute('aria-hidden','true');
    const spark='M0-10Q1.5-1 7 0Q1.5 1 0 10Q-1.5 1-7 0Q-1.5-1 0-10Z';
    // Paired highlights follow different arcs on the far and near edges.
    const points=[[29,81,1],[51,41,.63],[82,24,.82],[181,27,.6],[216,58,1.08],[232,108,.62],
      [228,170,.94],[192,218,.55],[53,209,.65],[20,151,.85],[139,20,.48],[90,232,.5]];
    field.innerHTML=points.map(([x,y,k],i)=>{
      const fill=['#fff3b8','#b9fada','#fff9e6','#f6b969'][i%4];
      return `<g transform="translate(${x} ${y}) scale(${k})"><g class="vc-fleck vc-fleck-${i%4}">`+
        path(spark,fill)+circle(i%2?-9:9,-8,1.55,fill)+'</g></g>';
    }).join('');
    return field;
  }
  function prepareReveal(wrap,family){
    const packing=wrap.querySelector('[data-cl-packing]'),art=wrap.querySelector('.cl-art');
    const svg=packing?.querySelector('svg'),drawing=svg?.querySelector('g[id]');
    if(!art||!drawing)return;
    const doc=wrap.ownerDocument;
    wrap.dataset.vcEntry=entries.get(family)||'lift';
    // Paint only the static front lip over the prize. Moving fasteners must
    // have a single live instance so a released seal never appears again.
    const front=svg.cloneNode(false),use=doc.createElementNS(ns,'use');
    use.setAttribute('href','#'+drawing.id);
    front.setAttribute('class','vc-case-front-plane');
    front.setAttribute('aria-hidden','true');
    front.append(use);
    for(const node of svg.querySelectorAll('.vc-case-latch,.vc-case-restraint,.vc-case-zip,.vc-case-clip-a,.vc-case-clip-b')){
      front.append(node.parentNode===svg?node:node.parentNode);
    }
    const glow=doc.createElement('div');
    glow.className='vc-case-glow';
    art.append(packing,glow,front,light(doc));
  }
  function create(doc,family,occasion){
    const stage=doc.createElement('div');
    stage.className='vc-capsule-stage';
    stage.setAttribute('aria-hidden','true');
    const svg=doc.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 208 166');
    svg.setAttribute('focusable','false');
    // Only fixed local drawing functions can contribute SVG; family names,
    // account data and personal messages are never interpolated.
    coat(svg,shadow+(occasion?wrapping(occasion):(packages.get(family)||(()=>base()+lid('#62777c','#39474c',brand(94,67))+latch()))()));
    stage.append(svg);
    return stage;
  }
  const reduced=()=>document.hidden||window.VoidTheme?.state?.()?.effectiveReducedMotion||
    document.documentElement.classList.contains('vh-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const owner=()=>window.VoidHome?.state?.account?.id;
  let context=null,account=null,opening=null,voices=[];
  function opted(){
    try{return !!owner()&&localStorage.getItem('voidline.collectible.sound.'+owner())==='1';}
    catch{return false;}
  }
  function ambientEnabled(){
    try{return !!owner()&&localStorage.getItem('voidline.collectible.ambient.'+owner())==='1';}
    catch{return false;}
  }
  function ambientSetting(){
    return '<label class="cl-sound"><input type="checkbox" data-vc-ambient '+(ambientEnabled()?'checked':'')+'> Occasional highlights on profile gifts</label>';
  }
  // Only mounted, visible scene slots get a compositor animation. The
  // observer never walks messages or scans ordinary conversation updates.
  let observer;
  const slots=new Set();
  function observeScene(){
    const dialog=document.getElementById('home-dialog');
    const next=new Set(dialog?.open&&ambientEnabled()&&!reduced()?dialog.querySelectorAll('.vp-plinth-object'):[]);
    for(const slot of slots)if(!next.has(slot)){
      observer?.unobserve(slot);slot.classList.remove('vc-glint');slots.delete(slot);
    }
    if(!next.size||typeof IntersectionObserver!=='function')return;
    observer??=new IntersectionObserver(entries=>{
      for(const entry of entries)if(slots.has(entry.target))
        entry.target.classList.toggle('vc-glint',entry.isIntersecting&&!reduced()&&ambientEnabled());
    });
    for(const slot of next)if(!slots.has(slot)){slots.add(slot);observer.observe(slot);}
  }
  document.addEventListener('change',event=>{
    if(!event.target.matches?.('[data-vc-ambient]')||!owner())return;
    try{localStorage.setItem('voidline.collectible.ambient.'+owner(),event.target.checked?'1':'0');}
    catch{event.target.checked=false;window.VoidHome?.announce?.('This browser could not save the highlight setting.');}
    observeScene();
  });
  const dialog=document.getElementById('home-dialog');
  if(dialog&&typeof MutationObserver==='function'){
    new MutationObserver(observeScene).observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    observeScene();
  }
  function silence(){
    for(const source of voices)try{source.stop();}catch{}
    voices=[];
  }
  function mute(){
    silence();
    try{context?.close?.()?.catch?.(()=>{});}catch{}
    context=null;account=null;
  }
  function prime(){
    if(!opted()||reduced())return mute();
    if(account!==owner())mute();
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      context??=new Audio();
      account=owner();
      context.resume()?.catch?.(()=>{});
    }catch{mute();}
  }
  // Synthetic contact sounds. A short, filtered noise burst models friction.
  // Lower-frequency damped pitches supply the plastic, wood or rubber impact.
  // [frequency, length, peak gain, noise, attack, end frequency ratio]
  const instruments={
    paper:[1350,.14,.046,true],fabric:[620,.19,.062,true],zip:[2600,.19,.039,true],
    clip:[1080,.042,.021],tap:[330,.06,.026],key:[155,.085,.041],drop:[620,.082,.021,false,.005,1.5],
    spring:[1150,.093,.01],motor:[98,.25,.013],rubber:[288,.12,.023],chime:[790,.18,.009,false,.005,.98],
    clap:[1260,.075,.068,true],air:[2100,.16,.042,true],
    peel:[1550,.138,.043,true,.052,2.1],fold:[840,.124,.047,true,.026,.49],
    slide:[1140,.193,.042,true,.068,.48],catch:[735,.038,.016,false,.003,.39],
    // C5 and G5 ring together very briefly as the gift clears the rim.
    bloom:[523.25,.26,.011,false,.024,1],glint:[783.99,.184,.008,false,.013,1]
  };
  function score(events,elapsed=0){
    if(!context||account!==owner()||!opted()||reduced())return ()=>{};
    silence();
    const ctx=context,group=voices,start=ctx.currentTime-elapsed;
    for(const [delay,kind] of events){
      if(delay<elapsed)continue;
      const [hz,length,volume,noise,attack=.005,ratio]=instruments[kind];
      const t=start+delay;
      try{
        const gain=ctx.createGain();
        let src;
        if(noise){
          const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate);
          const data=buffer.getChannelData(0);
          for(let i=0;i<data.length;i++){
            // Tape stretches and releases in short, accelerating bursts.
            const u=i/data.length;
            const friction=kind==='peel' ? .63+.37*Math.sin(34*u+50*u*u) : .82+.17*Math.sin(i*.036);
            data[i]=(Math.random()*2-1)*friction;
          }
          src=ctx.createBufferSource();src.buffer=buffer;
          const filter=ctx.createBiquadFilter();filter.type='bandpass';
          filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(hz*(ratio??.65),t+length);
          src.connect(filter);filter.connect(gain);
        }else{
          src=ctx.createOscillator();src.type=kind==='motor'?'triangle':'sine';
          src.frequency.setValueAtTime(hz,t);
          src.frequency.exponentialRampToValueAtTime(hz*(ratio??.52),t+length);
          src.connect(gain);
        }
        gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(volume,t+attack);
        gain.gain.exponentialRampToValueAtTime(.00001,t+length);
        gain.connect(ctx.destination);src.start(t);src.stop(t+length);group.push(src);
      }catch{/* Sound is optional on devices without full Web Audio support. */}
    }
    return ()=>{if(group===voices)silence();};
  }
  const cues={
    'chudjak-plush':[[.32,'fabric'],[.68,'fabric']],
    'pepe-keycap':[[.25,'key'],[.53,'spring']],
    'midnight-tape':[[.12,'clip'],[.26,'motor'],[.68,'motor']],
    'copium-reserve':[[.18,'tap'],[.46,'air']],
    'copium-cartridge':[[.18,'clip'],[.52,'air']],
    'pocket-terminal':[[.16,'tap'],[.54,'chime']],
    'egoists-volume':[[.15,'clip'],[.38,'paper'],[.74,'paper']],
    frogboard:[[.24,'key'],[.35,'key'],[.76,'key']],
    'buffer-cat':[[.18,'fabric'],[.68,'rubber']],
    'touch-grass-terrarium':[[.09,'clip'],[.28,'fabric'],[.72,'drop']],
    'load-bearing-hamster':[[.14,'fabric'],[.53,'paper'],[.8,'tap']],
    'plot-armour-duck':[[.19,'tap'],[.36,'tap'],[.52,'tap'],[.77,'rubber']],
    'shared-umbrella':[[.06,'drop'],[.17,'drop'],[.39,'paper']],
    'five-more-minutes':[[.08,'chime'],[.36,'clip'],[.6,'fabric']],
    'pocket-applause':[[.09,'clip'],[.32,'clap'],[.42,'clap'],[.54,'clap']],
    'still-awake-pager':[[.03,'chime'],[.11,'chime']]
  };
  function performance(family,motion,tap,elapsed=0){
    let beats=cues[family];
    if(!beats)return ()=>{};
    if(tap)beats=family==='pocket-applause'?[[.27,'clap'],[.71,'clap']]:[[.35,beats[0][1]]];
    if(family==='pepe-keycap'){
      const frames=motion.layers.find(l=>l.name==='keycap')?.frames;
      if(frames)beats=frames.filter((f,i)=>f.y>1&&(frames[i-1]?.y||0)<f.y&&(frames[i+1]?.y||0)<=f.y).map(f=>[f.at,'key']);
    }
    return score(beats.map(([fraction,kind])=>[fraction*motion.duration/1000,kind]),elapsed);
  }
  function intro(family){
    const wrapping={
      birthday:[[.12,'chime']],thanks:[[.1,'paper']],goodnight:[[.15,'fabric']],
      congratulations:[[.09,'clap']],plain:[[.2,'paper']],
    };
    if(Object.hasOwn(wrapping,family))return score(wrapping[family]);
    const carton=[[.10,'peel'],[.224,'catch'],[.28,'fold'],[.365,'fold'],[.49,'fabric']];
    const switches=[[.10,'clip'],[.16,'clip'],[.485,'spring']];
    const dome=[[.12,'clip'],[.27,'slide']];
    const actions={
      'chudjak-plush':carton,'buffer-cat':carton,'load-bearing-hamster':carton,
      'pepe-keycap':switches,frogboard:switches,
      'touch-grass-terrarium':dome,'shared-umbrella':dome,
      'midnight-tape':[[.12,'clip'],[.32,'motor']],
      'copium-reserve':[[.11,'tap'],[.29,'slide'],[.455,'key']],
      'copium-cartridge':[[.10,'peel'],[.265,'slide'],[.485,'catch']],
      'pocket-terminal':[[.10,'zip'],[.36,'fabric']],
      'egoists-volume':[[.10,'fabric'],[.27,'slide'],[.46,'paper']],
      'plot-armour-duck':[[.12,'catch'],[.33,'rubber']],
      'five-more-minutes':[[.15,'fabric'],[.30,'fold']],
      'pocket-applause':[[.12,'clip'],[.29,'tap']],
      'still-awake-pager':[[.24,'slide'],[.465,'catch']]
    };
    const release=Object.hasOwn(actions,family)?actions[family]:[[.12,'clip'],[.34,'fabric']];
    score([...release,[.54,'bloom'],[.62,'glint']]);
  }
  function stop(){
    const previous=opening;
    opening=null;previous?.abort();mute();
  }
  const declined=reason=>({played:false,reason,stop(){}});
  async function wrap(stage,id,occasion='plain'){
    opening?.abort();silence();
    const art=window.VoidCollectibleArt;
    if(!art||!stage?.isConnected)return declined('asset-unavailable');
    if(reduced())return declined('reduced-motion');
    const controller=new AbortController(),{signal}=controller;
    opening=controller;
    let packageNode,timer,show,watch,playing=false;
    const slot=stage.matches('.va-asset')?stage.parentElement:stage;
    function clearWrap(){
      clearTimeout(timer);clearTimeout(show);watch?.disconnect();packageNode?.remove();
      slot.classList.remove('vc-wrapping','vc-covered');
    }
    signal.addEventListener('abort',clearWrap,{once:true});
    try{
      const prepared=await Promise.race([
        art.prepare(stage,id,{detail:true,signal}),
        new Promise(resolve=>{
          timer=setTimeout(()=>resolve(null),1700);
          signal.addEventListener('abort',()=>resolve(null),{once:true});
        })
      ]);
      if(signal.aborted||!stage.isConnected)return declined('cancelled');
      clearTimeout(timer);
      if(!prepared?.svg)return declined(prepared?.reason||'asset-unavailable');
      if(reduced())return declined('reduced-motion');

      const style=['plain','birthday','thanks','congratulations','goodnight'].includes(occasion)?occasion:'plain';
      packageNode=create(document,null,style);
      slot.classList.add('vc-wrapping','vc-covered');slot.append(packageNode);
      packageNode.classList.add('is-open');intro(style);
      if(typeof IntersectionObserver==='function'){
        watch=new IntersectionObserver(entries=>{
          if(entries.some(e=>!e.isIntersecting)&&opening===controller)stop();
        });watch.observe(stage);
      }
      await new Promise(resolve=>{
        show=setTimeout(resolve,560);
        signal.addEventListener('abort',resolve,{once:true});
      });
      if(signal.aborted||!stage.isConnected||reduced())return declined('cancelled');
      slot.classList.remove('vc-covered');
      timer=setTimeout(clearWrap,220);
      const player=await art.preview(stage,id,{detail:true,signal});
      if(!player.played)return player;
      playing=true;
      player.finished.then(()=>{if(opening===controller){clearWrap();opening=null;}});
      return player;
    }catch{return declined('asset-unavailable');}
    finally{
      if(opening===controller&&!playing){
        controller.abort();opening=null;silence();
      }
    }
  }
  async function tap(stage,id){
    opening?.abort();prime();
    return window.VoidCollectibleArt?.preview(stage,id,{tap:true,detail:true})||declined('asset-unavailable');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();observeScene();});
  document.addEventListener('close',event=>{if(event.target.id==='home-dialog')stop();},true);
  window.addEventListener('voidline:theme',()=>{if(reduced())stop();observeScene();});
  window.addEventListener('pagehide',stop);
  window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',event=>{if(event.matches)stop();observeScene();});
  window.VoidlineCapsuleStage=Object.freeze({create,prepareReveal,wrap,tap,stop,prime,intro,performance,mute,ambientSetting});
})();
