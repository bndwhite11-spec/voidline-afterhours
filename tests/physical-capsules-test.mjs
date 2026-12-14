// node tests/physical-capsules-test.mjs
// Exercise the real Three.js scenes in memory. No GPU, accounts or award writes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {rarities} from '../src/capsules/finishes.mjs';
import {finishes, tones} from '../src/capsules/three/kit.mjs';
import {buildCase} from '../src/capsules/three/model.mjs';

const readJSON=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const gifts=readJSON('../dist/art/v4/manifest.json').items.filter(item=>item.type==='gift');
const families=readJSON('../src/collectibles/choice-v4-tables.json');
const pool=new Map(families.flatMap(f=>f.models.map(m=>[m.id,{family:f.id,tier:m.tier}])));
const style=item=>item.familyId||(item.series==='Copium Cartridges'?'classic-cartridges':item.series.toLowerCase().replaceAll(' ','-'));

test('all 62 frozen outcomes and 37 Standard designs resolve to the 22 case styles',()=>{
  assert.equal(pool.size,62);
  assert.equal(gifts.length,99);
  assert.equal(new Set(gifts.map(item=>item.id)).size,gifts.length);
  const outcomes=gifts.filter(item=>item.familyId);
  assert.deepEqual(new Set(outcomes.map(item=>item.id)),new Set(pool.keys()));
  for(const item of outcomes)assert.deepEqual(pool.get(item.id),{family:item.familyId,tier:item.tier},item.id);
  for(const item of gifts.filter(item=>!item.familyId))assert.equal(item.tier,undefined,item.id);
  assert.equal(finishes.size,22);
  assert.deepEqual(new Set(gifts.map(style)),new Set(finishes.keys()));
  assert.equal(tones.length,6);
  assert.deepEqual(new Set(outcomes.map(item=>item.tier)),new Set(rarities));
});

// Compare what a player sees, ignoring per-instance UUIDs and allocated but
// unused buffer capacity. The release mesh has its own bounded draw range.
function appearance(scene){
  const hash=createHash('sha256');
  scene.updateMatrixWorld(true);
  scene.traverseVisible(node=>{
    const material=node.material;
    hash.update(JSON.stringify([
      node.type,node.matrixWorld.elements,node.color,node.intensity,
      material?.color,material?.emissive,material?.emissiveIntensity,
      material?.opacity,material?.metalness,material?.roughness
    ]));
    if(node.isMesh){
      hash.update(node.geometry.attributes.position.array);
      if(node.geometry.index)hash.update(node.geometry.index.array);
      if(node.isInstancedMesh)hash.update(node.instanceMatrix.array);
    }
  });
  return hash.digest('hex');
}

function inspectBurst(mesh,id,includeColor=true){
  const {index,drawRange,attributes:{position,color}}=mesh.geometry;
  assert(mesh.visible&&drawRange.count>0,id+' missing release');
  assert.equal(drawRange.start,0);
  assert.equal(drawRange.count%3,0,id+' incomplete triangle');
  assert(drawRange.count<=index.count,id+' exceeded index capacity');
  const indices=index.array.subarray(0,drawRange.count);
  const used=Math.max(...indices)+1;
  assert(used<=position.count&&used<=color.count,id+' exceeded vertex capacity');
  const points=position.array.subarray(0,used*position.itemSize);
  const colors=color.array.subarray(0,used*color.itemSize);
  assert(points.every(Number.isFinite)&&colors.every(Number.isFinite),id+' invalid geometry');
  assert(colors.some((v,i)=>i%4===3&&v>.1),id+' invisible particles');
  const hash=createHash('sha256').update(indices).update(points);
  if(includeColor)hash.update(colors);
  return hash.digest('hex');
}

function sample(player,t,id){
  player.pose(t);
  player.scene.updateMatrixWorld(true);
  player.scene.traverse(node=>assert(node.matrixWorld.elements.every(Number.isFinite),id+' invalid pose at '+t));
}

test('sealed cases match their posters and hide the outcome until release',()=>{
  const posters=new Map(),latches=new Map();
  for(const item of gifts){
    const family=style(item),caseKey=item.familyId||item.id;
    // Standard displays a known design. A choice capsule can show only
    // family-specific hardware until its outcome has been revealed.
    if(!posters.has(caseKey)){
      const poster=buildCase(family,item.familyId?undefined:item.id,-1,true);
      try{
        assert(!poster.scene.getObjectByName('Capsule release'));
        posters.set(caseKey,appearance(poster.scene));
      }finally{poster.dispose();}
    }
    const player=buildCase(family,item.id,rarities.indexOf(item.tier));
    try{
      const burst=player.scene.getObjectByName('Capsule release');
      assert(burst&&!burst.visible,item.id);
      assert.equal(appearance(player.scene),posters.get(caseKey),item.id+' leaked its outcome');
      if(item.familyId){
        sample(player,.43,item.id);
        const latch=appearance(player.scene);
        if(!latches.has(family))latches.set(family,latch);
        assert.equal(latch,latches.get(family),item.id+' revealed its tier during unlock');
      }
    }finally{player.dispose();}
  }
  const distinct=new Set(families.map(f=>posters.get(f.id)));
  assert.equal(distinct.size,families.length);
});

test('every design moves its own hardware, seeks deterministically and clears the stage',()=>{
  const patterns=new Set();
  for(const item of gifts){
    const {id}=item;
    const player=buildCase(style(item),id,rarities.indexOf(item.tier));
    try{
      const {scene}=player,burst=scene.getObjectByName('Capsule release');
      const [base,lid,badge]=scene.children.find(node=>node.isGroup).children;
      // Sample local transforms below the two halves. A generic lift,
      // body wobble, camera move or latch turn cannot satisfy this check.
      sample(player,0,id);
      const controls=[];
      for(const half of [base,lid])half.traverse(node=>{
        if(node!==half)controls.push([node,node.matrix.clone()]);
      });
      let moved=false;
      for(const t of [.16,.32,.49]){
        sample(player,t,id);
        assert(!burst.visible,id+' early burst');
        moved ||= controls.some(([node,rest])=>!node.matrix.equals(rest));
      }
      assert(moved,id+' stationary fittings');
      sample(player,.92,id);
      assert(!badge.visible&&base.visible,id+' catch did not release');
      const burstFrame=inspectBurst(burst,id);
      patterns.add(burstFrame);
      sample(player,1.24,id);
      assert.notEqual(inspectBurst(burst,id),burstFrame,id+' static release');
      sample(player,1.65,id);
      assert(!base.visible&&!lid.visible&&!badge.visible&&!burst.visible,id+' unfinished opening');
      assert.equal(burst.geometry.drawRange.count,0);
      sample(player,.32,id);
      const rewind=appearance(scene);
      sample(player,.92,id);
      assert.equal(inspectBurst(burst,id),burstFrame,id+' release changed on rewind');
      sample(player,0,id);
      sample(player,.32,id);
      assert.equal(appearance(scene),rewind,id+' pose depends on playback history');
    }finally{player.dispose();}
    assert.equal(player.scene.children.length,0,id+' retained scene nodes');
  }
  assert.equal(patterns.size,gifts.length,'each design needs a distinct release pattern');
});

test('six rarity treatments and Standard differ even when the model seed is held constant',()=>{
  const product=gifts.find(item=>item.familyId);
  const geometry=new Set();
  for(const tier of [-1,...rarities.keys()]){
    const player=buildCase(product.familyId,product.id,tier);
    try{
      sample(player,.92,product.id);
      const burst=player.scene.getObjectByName('Capsule release');
      geometry.add(inspectBurst(burst,product.id,false));
    }finally{player.dispose();}
  }
  assert.equal(geometry.size,7,'tiers need physically distinct releases in addition to color');
});
