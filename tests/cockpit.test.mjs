import test from 'node:test';
import assert from 'node:assert/strict';
import {leverTravel} from '../handlebar.js';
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
    const {controls}=bike;
    const [left,right]=controls.hands;
    assert.equal(left.geometry,right.geometry);
    for(const channel of Object.values(left.geometry.morphAttributes)){
      assert.equal(channel.length,2);
      for(const attr of channel)assert.ok(attr.array.every(Number.isFinite));
    }
    const {position:p}=left.geometry.attributes;
    const [pull,thumb]=left.geometry.morphAttributes.position;
    let n=0;
    for(let i=0;i<p.count;i++){
      if(p.getZ(i)<-.048){
        n++;
        assert.ok(pull.getZ(i)>p.getZ(i)+.007);
        assert.equal(thumb.getZ(i),p.getZ(i));
      }
      if(p.getZ(i)>.087){
        assert.equal(pull.getZ(i),p.getZ(i));
        assert.equal(thumb.getZ(i),p.getZ(i));
      }
    }
    assert.ok(n>100);
    controls.update(.5,1);
    for(const lever of controls.levers)assert.equal(lever.rotation.y,-leverTravel);
    controls.ring();
    controls.update(.075,1);
    assert.deepEqual(left.morphTargetInfluences,[1,1]);
    assert.deepEqual(right.morphTargetInfluences,[1,0]);
    assert.ok(controls.paddle.rotation.y>0);
    assert.equal(bell.scale.x,1);
    controls.reset();
    assert.deepEqual(left.morphTargetInfluences,[0,0]);
    assert.equal(controls.paddle.rotation.y,0);
    bike.screen(17,'18:34');
    bike.screen(17,'18:34');
    bike.screen(18,'18:34');
    assert.deepEqual(words,['17','km/h','18:34','18','km/h','18:34']);
  }finally{
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  }
});
