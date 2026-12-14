'use strict';
// Shipped renderer in an isolated DOM with controllable Web Animations and
// audio clocks. There are no account handlers or nonlocal asset requests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const tables=require('../src/collectibles/choice-v4-tables.json');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const runtime=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'../src/art/client.mjs')],bundle:true,format:'iife',globalName:'runtime',write:false}).outputFiles[0].text;
(async()=>{
 const dom=new JSDOM('<div id="home-dialog"></div>',{url:'https://fixtures.invalid/',runScripts:'outside-only',pretendToBeVisual:true});
 try{
  const {window:w}=dom,{document:d}=w;
  let reduced=false;
  w.matchMedia=()=>({matches:reduced});
  w.VoidHome={state:{account:{id:'one'}}};
  w.eval(read('dist/capsule-stage.js'));
  const stage=w.VoidlineCapsuleStage;
  const drawings=tables.map(f=>stage.create(d,f.id));
  assert.equal(drawings.length,16);
  // Ignore auto-generated paint IDs when comparing the actual artwork.
  const drawingID=node=>node.querySelector('svg > g[id]').id;
  const drawing=node=>node.innerHTML.replaceAll(drawingID(node),'pack');
  assert.equal(new Set(drawings.map(drawingID)).size,16);
  assert.equal(new Set(drawings.map(drawing)).size,16);
  assert.ok(drawings.every(n=>n.getAttribute('aria-hidden')==='true'&&n.querySelectorAll('path').length>=6));
  assert.ok(drawings[0].querySelector('.vc-case-flap-right'));
  assert.ok(drawings[1].querySelector('.vc-case-clip-b'));
  assert.ok(drawings[2].querySelector('.vc-case-spine'));
  const styles=['plain','thanks','congratulations','birthday','goodnight'];
  assert.equal(new Set(styles.map(s=>drawing(stage.create(d,null,s)))).size,5);
  assert.ok(!stage.create(d,'<img src=x>','<script>').outerHTML.includes('<script>'));
  console.log('PASS All sixteen family packages and five fixed occasion wraps are distinct, decorative graphics.');
  const starts=[],stops=[],pitches=[];
  class Audio{
    constructor(){this.sampleRate=44100;this.currentTime=1;}
    resume(){return Promise.resolve();}
    close(){return Promise.resolve();}
    createBuffer(_channels,frames){return {getChannelData:()=>new Float32Array(frames)};}
    createBufferSource(){return {connect(){},start:t=>starts.push(t),stop:t=>stops.push(t)};}
    createBiquadFilter(){
      const frequency={setValueAtTime(hz,t){pitches.push([Math.round((t-1)*1000),hz]);},exponentialRampToValueAtTime(){}};
      return {frequency,connect(){}};
    }
    createOscillator(){return {...this.createBufferSource(),...this.createBiquadFilter()};}
    createGain(){return{gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  w.AudioContext=Audio;
  stage.prime();stage.intro('pepe-keycap');assert.equal(starts.length,0);
  w.localStorage.setItem('voidline.collectible.sound.one','1');
  stage.prime();stage.intro('pepe-keycap');
  assert.deepEqual(starts.map(t=>Math.round((t-1)*1000)),[100,160,485,540,620]);
  stage.stop();assert.equal(stops.filter(t=>!t).length,starts.length);
  w.VoidHome.state.account.id='two';stage.prime();stage.intro('pepe-keycap');assert.equal(starts.length,5);
  console.log('PASS Packaging sound requires opt-in, follows the clips, spring and reveal, and stops on cancellation and account change.');
  // Use the edition records themselves. Neither a model's array position nor
  // the number of models in its family determines the tier on its receipt.
  const tiers=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
  const motifs=new Set(),finishes=new Map(),melodies=new Set();
  // Compare drawing primitives, ignoring unique paint IDs and CSS labels.
  const shapes=svg=>Array.from(svg.querySelectorAll('path,circle,ellipse,polygon,rect,line'),n=>
    n.outerHTML.replace(/ (id|class|data-[a-z-]+)="[^"]*"/g,'').replace(/url\(#[^)]+\)/g,'paint')).join('');
  w.VoidHome.state.account.id='one';stage.prime();
  for(const family of tables){
    const cases=new Set(),earlyPitches=new Set();
    for(const model of family.models){
      const pack=stage.create(d,family.id);
      assert(!pack.querySelector('.vc-release-light,.vc-finish,[data-vc-rarity]'));
      const wrap=d.createElement('div');
      wrap.className='cl-reveal';wrap.dataset.clState='committed';
      wrap.innerHTML='<div data-cl-packing></div><div class="cl-art" aria-hidden="true"><div class="cl-object"></div></div>';
      wrap.firstChild.append(pack);
      const tier=stage.prepareReveal(wrap,family.id,model);
      assert.equal(tier,tiers.indexOf(model.tier),model.id);
      assert.equal(wrap.dataset.vcFamily,family.id);
      assert.equal(wrap.dataset.vcRarity,model.tier.toLowerCase());
      cases.add(drawing(pack));
      const motif=wrap.querySelector('.cl-art svg.vc-release-light');
      const finish=wrap.querySelector('.cl-art svg.vc-finish');
      assert(motif&&finish,model.id);
      assert(!wrap.querySelector('script,[role="status"],[aria-live]'),model.id);
      const picture=shapes(motif),decoration=shapes(finish);
      assert(picture&&decoration,model.id);
      assert(!motifs.has(picture),model.id+' repeats a reveal motif');
      motifs.add(picture);
      if(!finishes.has(model.tier))finishes.set(model.tier,decoration);
      assert.equal(decoration,finishes.get(model.tier),model.id+' uses a different tier finish');
      pitches.length=0;stage.intro(family.id,model.id,tier);
      assert(pitches.every(([at,hz])=>at>=0&&at<=820&&Number.isFinite(hz)&&hz>0),model.id);
      earlyPitches.add(JSON.stringify(pitches.filter(([at])=>at<375)));
      melodies.add(JSON.stringify(pitches));
    }
    assert.equal(cases.size,1,family.id+' case disclosed the award');
    assert.equal(earlyPitches.size,1,family.id+' early cues disclosed the award');
  }
  stage.stop();
  assert.equal(motifs.size,62);
  assert.equal(new Set(finishes.values()).size,tiers.length);
  assert.equal(melodies.size,motifs.size);
  console.log('PASS All 62 models have individual reveal motifs and audio phrases, with six distinct rarity finishes and neutral closed packages.');
  const {artCatalog,artSVG}=await import('../src/art/catalog.mjs');
  const {objectClip,shortClip}=await import('../src/art/performance.mjs');
  let checked=0;
  for(const f of tables)for(const model of f.models){
    const a=artCatalog[model.id];
    const svg=new w.DOMParser().parseFromString(artSVG(model.id),'image/svg+xml').documentElement;
    const clip=objectClip(a,a.motion,svg),tap=shortClip(a,a.motion);
    for(const performance of [clip,tap]){
      assert.ok(performance.layers.length,model.id);
      assert.ok(performance.layers.some(l=>svg.querySelector('[data-part="'+l.name+'"]')),model.id);
      for(const layer of performance.layers){
        const {frames}=layer;
        assert.equal(frames[0].at,0);assert.equal(frames.at(-1).at,1);
        assert.ok(frames.every((frame,i)=>!i||frame.at>=frames[i-1].at),model.id+' '+layer.name);
      }
    }
    assert.ok(tap.duration<=700&&clip.duration>tap.duration,model.id);
    checked++;
  }
  console.log('PASS '+checked+' current models resolve to timed, named-part performance and tap tracks.');
  const running=[];
  Object.defineProperty(d,'timeline',{value:{currentTime:74}});
  w.Element.prototype.animate=function(frames,settings){
    let finish;const finished=new Promise(resolve=>{finish=resolve;});
    const animation={finished,frames,settings,cancel:finish,finish,pause(){},play(){}};
    running.push(animation);return animation;
  };
  const entries=['a','b','c'].map(id=>{const container=d.createElement('div');d.body.append(container);return {id,container};});
  w.eval(runtime);
  const catalog=Object.fromEntries(entries.map(({id},i)=>[id,{id,type:'gift',familyId:'same',detailURL:id,
    motion:{duration:1200+i*500,layers:[{name:'arm',frames:[{at:0},{at:1}]}]}}]));
  w.fetch=async id=>({ok:true,text:async()=>'<svg xmlns="http://www.w3.org/2000/svg" data-vc-object="'+id+'"><g data-part="arm"/></svg>'});
  w.runtime.installArt(catalog);
  const controller=new w.AbortController();
  const players=await w.VoidCollectibleArt.compare(entries,{signal:controller.signal});
  assert.ok(players.length===3&&players.every(p=>p.played));
  assert.deepEqual(running.map(a=>a.startTime),[74,74,74]);
  assert.deepEqual(running.map(a=>a.settings.duration),[1200,1700,2200]);
  running[0].finish();assert.equal(await players[0].finished,'complete');
  assert.ok(entries[1].container.classList.contains('va-playing'));
  controller.abort();assert.equal(await players[2].finished,'stopped');
  console.log('PASS Compare synchronizes the start without stretching clips and stops as a group.');
  reduced=true;
  const node=entries[0].container;
  assert.equal((await stage.wrap(node,'a','thanks')).reason,'reduced-motion');
  reduced=false;
  const pending=stage.wrap(node,'a','thanks');
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(node.querySelector('.vc-case-band'));
  stage.stop();assert.equal((await pending).reason,'cancelled');
  assert.equal(node.querySelector('.vc-capsule-stage'),null);
  assert.ok(!node.classList.contains('vc-covered'));
  console.log('PASS Reduced motion bypasses wrapping, and skipping restores the object immediately.');
 }finally{dom.window.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
