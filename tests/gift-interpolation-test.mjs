import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {objectClip,shortClip} from '../src/art/performance.mjs';
import {smoothFrames} from '../src/art/interpolate.mjs';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const controls=f=>f.easing.slice(13,-1).split(',').map(Number);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b);

test('unevenly timed motion carries velocity through a waypoint and stops at a hold',()=>{
  const keys=[{at:0},{at:.2,x:20},{at:.6,x:40},{at:.8,x:40},{at:1}];
  const [a,b,c,d]=smoothFrames(keys,2000,1);
  const [,,x2,y2]=controls(a),[x1,y1,,end]=controls(b);
  const incoming=(b.x-a.x)/(b.at-a.at)*(1-y2)/(1-x2);
  const outgoing=(c.x-b.x)/(c.at-b.at)*y1/x1;
  assert.ok(incoming>50&&incoming<100);
  near(incoming,outgoing);
  assert.equal(end,1);
  assert.equal(c.easing,'linear');
  assert.equal(controls(d)[1],0);
});

test('a falling part moves horizontally across the apex of its arc',()=>{
  const frames=smoothFrames([{at:0},{at:.5,x:30,y:-20},{at:1,x:60}],2000,1);
  const i=frames.findIndex(f=>f.at===.5);
  const a=frames[i-1],b=frames[i],c=frames[i+1];
  // The incoming path must flatten out at the apex while x keeps moving.
  assert.ok(a.x<30&&c.x>30);
  assert.ok((a.y-b.y)/(b.x-a.x)<.15);
  near(a.y,c.y);
  near(b.x-a.x,c.x-b.x);
});

test('authored spins remain smooth and skip only the instantaneous angle reset',()=>{
  const clip=smoothFrames([{at:0},{at:.7,rotate:360},{at:.701},{at:1}],2800,1);
  assert.ok(clip[0].easing.startsWith('cubic-bezier('));
  assert.equal(clip[1].easing,'steps(1, end)');
  assert.equal(clip[2].easing,'linear');
});

test('all gift and tap layers preserve authored times, bounds, opacity and rest poses',()=>{
  const {window}=new JSDOM();
  try{
    const parser=new window.DOMParser();
    const gifts=JSON.parse(read('art/v4/manifest.json')).items.filter(a=>a.type==='gift');
    assert.equal(gifts.length,99);
    for(const gift of gifts){
      const svg=parser.parseFromString(read(gift.variants.detail.url.slice(1)),'image/svg+xml').documentElement;
      for(const clip of [objectClip(gift,gift.motion,svg),shortClip(gift,gift.motion)]){
        for(const {name,frames} of clip.layers){
          const opacity=Number(svg.querySelector('[data-part="'+name+'"]')?.getAttribute('opacity')??1);
          const defaults={x:0,y:0,scaleX:1,scaleY:1,rotate:0,opacity};
          const keys=smoothFrames(frames,clip.duration,opacity);
          const label=gift.id+' '+name;
          assert.ok(keys.length<=(frames.length-1)*16+1,label);
          let index=0;
          for(const key of keys){
            if(key.at===frames[index]?.at)index++;
            const start=frames[index-1],end=frames[index]||start;
            assert.ok(start&&start.at<=key.at&&key.at<=end.at,label);
            for(const [prop,rest] of Object.entries(defaults)){
              const v=key[prop]??rest,a=start[prop]??rest,b=end[prop]??rest;
              assert.ok(v>=Math.min(a,b)&&v<=Math.max(a,b),label+' '+prop);
              if(key.at===start.at)assert.equal(v,a,label);
            }
            if(key.easing?.startsWith('cubic-bezier(')){
              assert.ok(controls(key).every(n=>0<=n&&n<=1),label);
            }
          }
          assert.equal(index,frames.length,label);
        }
      }
    }
  }finally{window.close();}
});
