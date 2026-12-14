import assert from 'node:assert/strict';
import {test} from 'node:test';
import {JSDOM} from 'jsdom';
import {finishes} from '../src/capsules/three/kit.mjs';
import {buildCase} from '../src/capsules/three/model.mjs';
import {entrance,lipPath} from '../src/capsules/three/entrance.mjs';

test('all cases keep a rigid shell, a curved moving lip and continuous movement through the handoff',()=>{
  const paths=new Set();
  for(const family of finishes.keys()){
    const item=buildCase(family,'sample',2);
    try {
      const [base,lid,catchPin]=item.base.parent.children;
      const take=t=>{
        const frame={...item.pose(t)};
        item.scene.updateMatrixWorld(true);
        assert.deepEqual(base.parent.scale.toArray(),[1,1,1],family+' body squashed');
        for(const node of [base,lid,catchPin])assert.deepEqual(node.scale.toArray(),[1,1,1]);
        return frame;
      };
      assert.equal(take(.46).visible,false);
      assert.equal(take(.581).visible,false);
      let last=null;
      for(let i=0;i<=150;i++){
        const t=i/120,frame=take(t);
        if(last){
          assert(Math.abs(last.y-frame.y)<.05,family+' abrupt rise');
          assert(Math.abs(last.size-frame.size)<.027,family+' abrupt growth');
          assert(Math.abs(last.bank-frame.bank)<1.5,family+' abrupt roll');
        }
        if(i===93){
          assert(frame.visible&&frame.size>.45&&frame.size<.75,family+' gift should be emerging');
          const polygon=lipPath(item.base,item.camera);
          assert(!polygon.includes('NaN'));
          const vertices=polygon.split(',').slice(3,-1).map(v=>v.split(' ').map(parseFloat));
          const [x,y]=vertices[Math.floor(vertices.length/2)];
          assert(x>39&&x<61&&y>52&&y<76,family+' misaligned opening');
          assert(y>vertices[0][1]&&y>vertices.at(-1)[1],family+' lip reversed');
          paths.add([frame.bank,frame.x,frame.size].join(','));
        }
        last=frame;
      }
      const final=take(1.6);
      assert.equal(final.size,1);
      assert.equal(Math.abs(final.y)+Math.abs(final.x)+Math.abs(final.bank),0);
    }finally{item.dispose();}
  }
  assert.equal(paths.size,finishes.size);
});

test('GPU loss releases the mask and restores the gift intact for the illustrated player',()=>{
  const dom=new JSDOM('<main><div class="cl-object"><span>Gift</span></div><div class="vc-case-glow"></div></main>');
  const node=dom.window.document.querySelector('main'),gift=node.firstChild;
  const item=buildCase('buffer-cat','gift-buffer-cat-midnight-velvet',2);
  try{
    const mask=entrance(node,item),frame=item.pose(.8);
    item.scene.updateMatrixWorld(true);
    mask.draw(.8,frame);
    assert.match(node.querySelector('.vc-lip').style.clipPath,/^polygon/);
    mask.clear(true);
    assert.equal(node.firstChild,gift);
    assert.equal(gift.textContent,'Gift');
    assert.equal(node.querySelector('.vc-lip,.vc-reflection,.vc-lift'),null);
  }finally{item.dispose();dom.window.close();}
});
