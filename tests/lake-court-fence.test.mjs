import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin} from '../mesh-buffer.js';
import {Vector3} from '../lib/three.module.min.js';
import {courtY} from '../lake-court-plan.js';
import {courtFence} from '../lake-court-fence.js';
import {segmentDistance} from '../navigation.js';

const walls=[],boxes=[],batches={};
courtFence({walls,lin,buf:m=>batches[m]??=new Buf(),box:(...args)=>boxes.push(args)});
const shafts=boxes.filter(q=>q[5]>3);

test('the five mesh runs meet at single posts and leave the south entrance open',()=>{
  const posts=new Set(shafts.map(([,x,,z])=>[x,z].join()));
  assert.equal(shafts.length,33);
  assert.equal(posts.size,shafts.length);
  assert.equal(walls.length,5);
  const {P,ni}=batches.cultureMesh;
  assert.equal(ni,30);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    assert.ok(posts.has([x,z].join())&&posts.has([X,Z].join()));
    for(const [j,a,b] of [[0,x,z],[1,X,Z]]){
      const p=(4*i+j)*3;
      assert.ok(Math.hypot(a-P[p],b-P[p+2])<.001);
    }
    assert.ok(segmentDistance(531.04,506.5,[x,z],[X,Z])>1);
  }
  assert.ok(boxes.length*12+(ni+batches.metal.ni)/3<778);
});

test('each pair of recessed floodlight faces looks down towards the court',()=>{
  const {P,N,ni}=batches.metal;
  assert.equal(ni,8*6);
  const poles=shafts.filter(q=>q[5]>7);
  assert.equal(poles.length,4);
  for(const [,x,,z] of poles){
    const offsets=[];
    for(let i=0;i<8;i++){
      const [A,B,C,D]=[0,1,2,3].map(j=>new Vector3().fromArray(P,(4*i+j)*3));
      const centre=A.clone().lerp(C,.5);
      if(Math.abs(centre.x-x)>1||Math.abs(centre.z-z)>1)continue;
      offsets.push(Math.round((centre.z-z)*100));
      const n=new Vector3().fromArray(N,16*i).normalize();
      assert.ok(n.y<-.25&&n.x*(527.7-x)>7);
      assert.ok(B.sub(A).cross(D.sub(A)).normalize().dot(n)>.999);
      assert.ok(centre.y-courtY>6.7&&centre.y-courtY<6.8);
    }
    assert.deepEqual(offsets,[-61,61]);
  }
});
