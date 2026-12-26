import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {westWorksPlan,makeWestWorks,westWorksPaved,westWorksMap} from '../west-works.js';

W.setData(data);
W.prepRoads();
const works=westWorksPlan(data);
const meshes={},walls=[],tops=[],boxes=[],posts=[],mats={};
makeWestWorks({D:{west:{works}},mats,ground:W.ground,lin:W.lin,walls,tops,
  buf:k=>meshes[k]??=new W.Buf(),box:(...a)=>boxes.push(a),cyl:(...a)=>posts.push(a)});

test('a single unnamed one-storey silhouette replaces source 5768 only',()=>{
  assert.equal(works.old[0],data.buildings[5768]);
  assert.equal(works.old[0][1],2);
  assert.equal(works.plan.length,1);
  assert.deepEqual(works.plan[0].slice(0,4),[4,1,1,'']);
  assert.equal(tops.length,1);
  const [t]=tops;
  assert.ok(t.west&&t.floors===1&&t.top>t.lo+4.5);
  assert.deepEqual(t.p,W.pts(works.plan[0][4]));
  assert.ok(t.p.every(([x,z])=>westWorksPaved(x,z)&&W.ground(x,z)+.075<t.lo));
  const buildings=data.buildings.slice();
  buildings[5768]=structuredClone(works.old[0]);
  buildings[5768][4][5]++;
  assert.equal(westWorksPlan({buildings}),null);
  assert.equal(westWorksPlan({}),null);
  makeWestWorks({D:{},tops});
  assert.equal(tops.length,1);
});

test('two open circles have level upward surfaces above the local grade',()=>{
  const {circles}=westWorksMap,b=meshes.westMirror;
  assert.equal(circles.length,2);
  assert.equal(posts.length,4);
  assert.ok(mats.westMirror.isMaterial);
  let k=0;
  for(const p of circles){
    const [u,y,v]=b.P.subarray(k*3,k*3+3);
    for(const [x,z] of p){
      assert.ok(Math.abs(Math.hypot(x-u,z-v)-14.6)<.001);
      assert.ok(!W.inside(tops[0].p,x,z));
      assert.ok(!W.inside(circles.find(r=>r!==p),x,z));
      assert.ok(W.ground(x,z)+.15<y);
      assert.equal(b.P[++k*3+1],y);
    }
    k++;
  }
  assert.equal(k,b.nv);
  for(let i=0;i<b.ni;i+=3){
    const [a,c,d]=b.I.subarray(i,i+3).map(j=>3*j);
    const {P}=b;
    assert.ok((P[c+2]-P[a+2])*(P[d]-P[a])-(P[c]-P[a])*(P[d+2]-P[a+2])>0);
  }
});

test('paving uses the existing ground, keeping the road, school and its approach clear',()=>{
  assert.equal(walls.length,tops[0].p.length+westWorksMap.circles.flat().length);
  for(const [x,z,X,Z] of walls){
    assert.ok(westWorksPaved(x,z)&&westWorksPaved(X,Z));
    assert.ok(W.roadGap(x,z)>10&&W.roadGap(X,Z)>10);
  }
  for(const [x,z] of [[-912,4],[-811,-42],[-935,30],[-896,39],[-800,-55]])
    assert.equal(westWorksPaved(x,z),false);
  const b=meshes.pave;
  for(let j=0;j<b.nv;j++){
    const [x,y,z]=b.P.subarray(j*3,j*3+3);
    assert.ok(westWorksPaved(x,z));
    assert.ok(Math.abs(y-W.ground(x,z)-.075)<.0001);
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(westWorksPaved(x,z)&&w>0&&h>0&&d>0&&y+h<=tops[0].top+.001);
  }
  for(const b of Object.values(meshes)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(j=>j<b.nv));
  }
});
