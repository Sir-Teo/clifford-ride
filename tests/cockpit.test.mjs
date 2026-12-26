import test from 'node:test';
import assert from 'node:assert/strict';
import {bikeModel} from '../models.js';

test('cockpit batches preserve independent moving parts and the live display',()=>{
  // Only the hand weave and computer display need a 2D canvas.
  const previous=globalThis.document;
  const words=[];
  const context={fillRect(){},beginPath(){},ellipse(){},stroke(){},fillText(t){words.push(String(t))}};
  globalThis.document={createElement(tag){
    assert.equal(tag,'canvas');
    return {getContext:()=>context};
  }};
  try{
    const bike=bikeModel();
    const {root,bar,wh,bw,bell,legs}=bike;
    assert.equal(bar.parent,root);
    assert.equal(wh.parent,bar);
    assert.equal(bell.parent,bar);
    assert(!bar.getObjectById(bw.id));
    assert.equal(legs.length,2);
    let meshes=0,triangles=0;
    root.traverse(o=>{
      if(!o.isMesh)return;
      meshes++;
      const g=o.geometry;
      triangles+=(g.index?.count??g.attributes.position.count)/3;
      assert(g.attributes.position.array.every(Number.isFinite));
    });
    assert(meshes<=40,'unbatched cockpit parts');
    assert(triangles>65000&&triangles<82000,'unexpected bike detail change');
    bike.screen(17,'18:34');
    bike.screen(17,'18:34');
    bike.screen(18,'18:34');
    assert.deepEqual(words,['17','km/h','18:34','18','km/h','18:34']);
  }finally{
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  }
});
