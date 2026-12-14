// Exercise the shipping Worker scripts and the SVG fallback with real embeds.
const {JSDOM}=require('jsdom');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {webcrypto}=require('node:crypto');
const {resolve}=require('node:path');
const {setTimeout:delay}=require('node:timers/promises');
const read=file=>readFileSync(resolve(__dirname,'../dist',file),'utf8');
const catalog=JSON.parse(read('art/v4/manifest.json')).items.filter(m=>m.type==='gift');

async function run(){
  const dom=new JSDOM(read('capsules.html'),{url:'https://fixture.invalid/capsules.html',pretendToBeVisual:true,runScripts:'outside-only'});
  const w=dom.window,d=w.document;
  try{
    let reduced=false;
    w.matchMedia=q=>({get matches(){return reduced&&q.includes('prefers-reduced-motion');}});
    w.HTMLCanvasElement.prototype.getContext=()=>null;
    w.URL.createObjectURL=()=> 'blob:fixture';
    Object.defineProperty(w,'crypto',{value:webcrypto});
    Object.assign(w,{Response,TextEncoder,TextDecoder});
    w.fetch=()=>{throw Error('Gallery must not fetch account or draw data');};
    for(const script of d.scripts)w.eval(read(script.getAttribute('src').slice(1)));
    const id=n=>d.getElementById(n);
    assert.equal(d.querySelectorAll('#families button.family').length,22);
    const visit=model=>{
      w.history.replaceState({},'','#'+model.id);
      w.dispatchEvent(new w.Event('hashchange'));
      assert.equal(d.querySelector('#variants button[aria-pressed=true]').dataset.model,model.id);
    };
    // A real award surfaces its receipt at 950 ms. A gallery preview has
    // no receipt, so that threshold must not stop a slow artwork load.
    const timeout=w.setTimeout.bind(w);
    let slow;
    w.setTimeout=(fn,ms,...args)=>{
      if(ms===950)slow=fn;
      return timeout(fn,ms,...args);
    };
    visit(catalog[0]);
    id('play').click();
    assert.equal(typeof slow,'function');
    slow();
    assert.equal(id('frame').dataset.view,'playing');
    assert.match(id('note').textContent,/loading/i);
    for(let i=0;i<100&&d.querySelector('[data-cl-state=committed]');i++)await delay(4);
    assert(d.querySelector('[data-cl-state=revealing]'));
    assert.equal(id('note').textContent,'');
    id('play').click();
    assert.equal(id('frame').dataset.view,'gift');
    w.setTimeout=timeout;
    for(const item of catalog){
      visit(item);
      assert.ok(d.querySelector('#frame .case-preview svg'),item.id+' has no fallback');
      id('play').click();
      for(let i=0;i<100&&d.querySelector('[data-cl-state=committed]');i++)await delay(4);
      const stage=d.querySelector('[data-cl-state=revealing]');
      assert.ok(stage,item.id+' failed to open');
      assert.equal(stage.dataset.vcRarity,item.tier?.toLowerCase()||undefined);
      assert.equal(stage.querySelector('.va-scene')?.dataset.artObject,item.id);
      assert.equal(stage.querySelectorAll('.vc-memento').length,2);
      id('play').click();
      assert.equal(id('frame').dataset.view,'gift');
      id('play').click();
      assert.equal(id('frame').dataset.view,'playing');
      // Next navigation must cancel a replay that is still loading.
    }
    id('sealed').click();
    reduced=true;
    visit(catalog[0]);
    id('play').click();
    assert.equal(id('frame').dataset.view,'gift');
    assert.equal(id('play').disabled,true);
    id('search').value='Mythic';
    id('search').dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelectorAll('#families .match').length,catalog.filter(item=>item.tier==='Mythic').length);
    console.log('PASS All '+catalog.length+' gallery links, SVG handoffs, skip and interrupted replays, reduced motion, rarity search.');
  }finally{w.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
