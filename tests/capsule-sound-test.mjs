import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {makeAudio} from '../src/capsules/audio.mjs';
const manifest=new URL('../dist/art/v4/manifest.json',import.meta.url);
const files=JSON.parse(readFileSync(manifest)).items.filter(item=>item.type==='gift');
const tiers=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
let starts=[],gains=[],stopped=0;
class Audio{
  constructor(){this.currentTime=0;this.sampleRate=48000;}
  createBuffer(channels,frames){return {getChannelData:()=>new Float32Array(frames)};}
  createBufferSource(){return {connect(){},start(t){assert(Number.isFinite(t));starts.push([t,this.hz])},stop(t){if(!t)stopped++}};}
  createBiquadFilter(){const self={connect(){}};self.frequency={setValueAtTime(hz,t){assert(Number.isFinite(hz));self.hz=hz;},exponentialRampToValueAtTime(){}};return self;}
  createOscillator(){const self=this.createBufferSource();self.frequency={setValueAtTime(hz,t){assert(Number.isFinite(hz));self.hz=hz;},exponentialRampToValueAtTime(){}};return self;}
  createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(peak){gains.push(peak);},exponentialRampToValueAtTime(){}},connect(){}};}
}
const state={voices:[],context:new Audio(),owner:()=>1,account:1,silence(){for(const voice of this.voices)voice.stop();this.voices=[];},opted:()=>true,reduced:()=>false};
const stage=makeAudio(state);
const designs=new Set(),locks=new Map(),standard=new Set();
for(const item of files){
 starts=[];gains=[];state.context.currentTime=0;state.silence();
 const family=item.familyId||(item.series==='Copium Cartridges'?'classic-cartridges':item.series.toLowerCase().replaceAll(' ','-'));
 const stop=stage.intro(family,item.id,tiers.indexOf(item.tier),1);
 assert(gains.length>=20&&Math.max(...gains)<=.068,item.id);
 assert(starts.every(([at])=>at>=0&&at<1.2));
 assert(starts.some(([at])=>at>=.85));
 if(!item.familyId){standard.add(JSON.stringify(starts));state.context.currentTime=.78;const voices=state.voices;stage.performance(item.collectionFamilyId,item.motion,false);assert.equal(state.voices,voices,item.id);continue;}
 if(!locks.has(family))locks.set(family,starts.filter(([t])=>t<.61));
 assert.deepEqual(starts.filter(([t])=>t<.61),locks.get(family));
 designs.add(JSON.stringify(starts));
 state.context.currentTime=.78;
 const group=state.voices;
 const stopSecond=stage.performance(family,item.motion,false);
 assert.equal(state.voices,group);
 stop();
 assert.equal(state.voices,group);
 stopSecond();
 assert.notEqual(state.voices,group);
 assert.equal(state.voices.length,0);
}
assert.equal(designs.size,62);
assert.equal(locks.size,16);
assert.equal(standard.size,6);
for(const mode of ['tap','elapsed','different','expired','muted','stale']){
 state.context.currentTime=0;
 stage.intro('buffer-cat','gift-buffer-cat-midnight-velvet',2,1);
 const group=state.voices;
 state.context.currentTime=mode==='expired'?1.9:.72;
 if(mode==='muted')state.silence();
 if(mode==='stale')stage.intro('buffer-cat','gift-buffer-cat-midnight-velvet',2,1);
 stage.performance(mode==='different'?'chudjak-plush':'buffer-cat',{duration:2000,layers:[]},mode==='tap',mode==='elapsed'?.2:0);
 assert.notEqual(group,state.voices,mode);
}
for(const [key,value] of [['opted',()=>false],['reduced',()=>true],['owner',()=>2],['context',null]]){
 const prev=state[key];state[key]=value;state.silence();
 stage.intro('buffer-cat','gift-buffer-cat-midnight-velvet',2,1);
 assert.equal(state.voices.length,0,key);state[key]=prev;
}
console.log('All 62 distinct 3D scores, 16 matching locked sounds, six standard scores and cancellation checks passed.');
