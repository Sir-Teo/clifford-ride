import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {staticRange} from '../static-range.js';

function city({transparent=false,wide=false,small=false}={}) {
  const geo=new T.BufferGeometry(), positions=[], original=[];
  // Deliberately interleave distant corners of the cell in the source order.
  for(let j=0;j<(small?2:20);j++)for(let k=0;k<900;k++){
    const i=k*239%900;
    const x=i%30*10-150, z=Math.floor(i/30)*10-150;
    const a=positions.length/3;
    positions.push(x,j,z,x+1,j,z,x,j+1,z+1);
    original.push(a,a+1,a+2);
  }
  // The first vertex is outside the view. The opposite edge crosses it.
  const a=positions.length/3;
  positions.push(-180,3,-10,180,3,-10,0,10,-10);
  original.push(a,a+1,a+2);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(new T.BufferAttribute(wide?new Uint32Array(original):new Uint16Array(original),1));
  geo.computeBoundingBox();
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent}));
  staticRange(mesh);
  return {mesh,geo,original,positions};
}

test('range clustering preserves each original triangle and its winding exactly once',()=>{
  for(const wide of [false,true]){
    const {geo,original}=city({wide}), indices=geo.index.array;
    const seen=new Set();
    for(let i=0;i<indices.length;i+=3){
      const j=indices[i];
      assert.equal(j%3,0);
      assert.equal(indices[i+1],original[j+1]);
      assert.equal(indices[i+2],original[j+2]);
      seen.add(j);
    }
    assert.equal(seen.size*3,original.length);
  }
});

test('a rotated view and an independent shadow camera retain every intersecting triangle',()=>{
  const {geo,mesh,positions}=city();
  mesh.position.set(2,0,-3);
  mesh.rotation.y=.15;
  mesh.updateMatrixWorld();
  const camera=new T.PerspectiveCamera(48,.5,.2,160);
  const sun=new T.OrthographicCamera(-18,18,18,-18,1,260);
  sun.position.set(-35,110,50);
  sun.lookAt(-35,0,50);
  sun.updateMatrixWorld();
  // Simulate Buf freeing its CPU arrays after upload. Keep a test-only copy.
  const indices=geo.index.array;
  geo.index.array=null;
  geo.attributes.position.array=null;
  function check(c){
    const matrix=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(mesh.matrixWorld);
    const frustum=new T.Frustum().setFromProjectionMatrix(matrix);
    const {start,count}=geo.drawRange;
    assert.equal(start%3,0);
    assert.equal(count%3,0);
    assert(start>=0 && start+count<=indices.length);
    const bounds=new T.Box3(),point=new T.Vector3();
    for(let i=0;i<indices.length;i+=3){
      if(i>=start && i<start+count)continue;
      bounds.makeEmpty();
      for(let j=i;j<i+3;j++)bounds.expandByPoint(point.fromArray(positions,indices[j]*3));
      assert(!frustum.intersectsBox(bounds),'dropped triangle '+i/3);
    }
  }
  for(const yaw of [0,1,2,Math.PI,4.5]){
    camera.rotation.y=yaw;
    camera.updateMatrixWorld();
    mesh.onBeforeShadow(null,mesh,camera,sun);
    check(sun);
    assert(geo.drawRange.count<indices.length);
    mesh.onBeforeRender(null,null,camera);
    check(camera);
  }
});

test('tight cell bounds reject a whole mesh then restore it, retaining transparent order',()=>{
  for(const opts of [{small:true},{transparent:true}]){
    const {geo,mesh,original}=city(opts);
    assert.deepEqual([...geo.index.array],original);
    const camera=new T.PerspectiveCamera(40,1,.1,500);
    camera.position.set(0,100,0);
    camera.lookAt(0,200,0);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.equal(geo.drawRange.count,0);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.equal(geo.drawRange.count,original.length);
  }
});
