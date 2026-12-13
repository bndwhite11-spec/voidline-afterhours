import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {editionFourFamilies} from '../src/collectibles/edition-four-families.mjs';
import {afterhoursEditions} from '../src/art/afterhours-editions.mjs';
import {artCatalog,artSVG} from '../src/art/catalog.mjs';
import {validateLayeredScene} from '../src/art/layered-format.mjs';
import {shortClip} from '../src/art/performance.mjs';

// Exercise the public scene parser without reading any generated bundle. Every
// movement must name exactly one separate part, and tap clips must be subsets
// of that same scene. No animation library is required for the poster.
const dom=new JSDOM('');
try {
  const parser=new dom.window.DOMParser();
  const models=editionFourFamilies.flatMap(family=>family.entries);
  assert.equal(editionFourFamilies.length,9);
  assert.equal(models.length,27);
  assert.deepEqual(Object.keys(afterhoursEditions).sort(),models.map(entry=>entry.id).sort());
  const thumbnails=new Set();
  for(const family of editionFourFamilies){
    const constructions=new Set();
    for(const {id} of family.entries){
      const item=artCatalog[id];
      assert.equal(item.familyId,family.id);
      const read=variant=>{
        const doc=parser.parseFromString(artSVG(id,variant),'image/svg+xml');
        assert.equal(doc.querySelector('parsererror,image,animate,script,foreignObject'),null,id);
        const svg=doc.documentElement;
        validateLayeredScene(svg,id,variant);
        return svg;
      };
      const mini=read('mini'),card=read('card'),detail=read('detail');
      read('silhouette');
      assert.equal(mini.getAttribute('viewBox'),'0 0 24 24',id);
      assert.ok(!mini.querySelector('text')&&item.mini.length<3000,id);
      thumbnails.add(item.mini);
      assert.ok(!card.hasAttribute('data-motion'));
      assert.equal(card.innerHTML.replaceAll('-card-','-detail-'),detail.innerHTML,id);
      const clip=JSON.parse(detail.getAttribute('data-motion'));
      assert.ok(clip.duration>=2400&&clip.duration<=3000,id);
      assert.ok(clip.layers.length>=4,id);
      if(family.id==='frogboard'){
        assert.match(item.alt,/Pepe/);
        for(const name of ['near-lid','far-lid','closed-eyes','near-gaze','far-gaze','left-paw','right-paw','first-key','second-key','heart']){
          assert.ok(clip.layers.some(layer=>layer.name===name),id+' '+name);
        }
        const pose=(part,at)=>clip.layers.find(l=>l.name===part).frames.find(frame=>frame.at===at);
        for(const [key,paw,time] of [['first-key','left-paw',.24],['second-key','right-paw',.35]]){
          assert.ok(pose(key,time).y>0&&pose(paw,time).y>0,id+' follows the key down');
        }
        assert.equal(card.querySelectorAll('[data-part="frog-head"] [clip-path]').length,2);
      }
      const tap=shortClip(item,clip);
      assert.ok(tap.duration<1000&&tap.layers.length&&tap.layers.length<clip.layers.length,id);
      for(const {name} of tap.layers)assert.ok(clip.layers.some(layer=>layer.name===name),id);
      // Ignore color, material gradients, names and track data. The drawings
      // should still differ in actual geometry across variants.
      constructions.add([...card.querySelectorAll('path,rect,ellipse')].map(el=>
        ['d','x','y','cx','cy','rx','ry','width','height'].map(k=>el.getAttribute(k)).join(',')).join(';'));
    }
    assert.equal(constructions.size,3,family.id);
  }
  assert.equal(thumbnails.size,27);
  console.log('PASS 27 original gifts, 108 safe SVG assets, independent tap tracks and poster-aligned final poses');
} finally {dom.window.close();}
