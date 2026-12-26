import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {crescentModel,crescentMap,crescentLift,crescentBlocked,makeCrescent} from '../crescent-club.js';

W.setData(data);
W.prepRoads();
const D=crescentModel(W.D),walls=[],tops=[],mesh={},boxes=[];
const plants=makeCrescent({...W,D,walls,tops,buf:k=>mesh[k]??=new W.Buf(),
  box:(...a)=>boxes.push(a),cyl(){},ball(){}});
test('three joined volumes on the existing road bend, no source replacements',()=>{
  assert.equal(D.buildings,W.D.buildings);
  assert.equal(crescentModel(data).buildings,data.buildings);
  assert.equal(crescentModel(D),D);
  assert.deepEqual(makeCrescent({D:{}}),[]);
  for(const r of [14,20]){
    const stale={roads:structuredClone(data.roads)};
    stale.roads[r][5][0]++;
    assert.equal(crescentModel(stale),stale);
  }
  assert.equal(tops.length,3);
  tops.forEach(({p,crescent,floors,lo,top},i)=>{
    const b=D.crescent.plan[i];
    assert.ok(crescent&&floors===b[1]&&top>lo+8);
    assert.deepEqual(p,W.pts(b[4]));
    assert.equal(b[3],'');
    assert.ok(p.every(([x,z])=>W.ground(x,z)<top-6&&crescentBlocked({x,z})));
  });
});
test('the two striped lobes are retained on separate terraces above the existing grade',()=>{
  const {decks,pools,courts}=crescentMap;
  assert.equal(pools.length,2);
  const lift=(x,z)=>W.ground(x,z)+crescentLift(x,z,W.ground);
  for(const [i,ring] of [...pools,...courts].entries()){
    const level=lift(...ring[0]);
    for(const p of ring){
      assert.ok(W.inside(decks[i],...p));
      assert.ok(Math.abs(lift(...p)-level)<1e-5);
      assert.ok(W.ground(...p)+.15<level);
      assert.ok(tops.every(t=>!W.inside(t.p,...p)));
    }
  }
  assert.ok(lift(...pools[1][0])>lift(...pools[0][0])+1);
  assert.equal(crescentLift(-1083,506,W.ground),.09);
  assert.equal(crescentLift(-1095,506,W.ground),0);
});
test('collision geometry and planting leave both roads clear',()=>{
  for(const [x,z,X,Z] of walls)for(let i=0;i<=10;i++){
    const u=x+(X-x)*i/10,v=z+(Z-z)*i/10;
    assert.ok(W.roadGap(u,v)>2&&crescentBlocked({x:u,z:v}));
  }
  for(const {x,z} of plants){
    assert.ok(W.roadGap(x,z)>3);
    assert.ok(tops.every(t=>!W.inside(t.p,x,z)));
  }
  const removed=data.items.filter(([x,z,k])=>k>=3&&crescentBlocked({x:x/10,z:z/10,k}));
  assert.deepEqual(removed.map(([x,z,k])=>[x,z,k]),[[-10923,5024,4],[-10937,4964,4]]);
  assert.ok(crescentLift(-1090.3,499.8,W.ground)>.12);
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(j=>j<b.nv));
  }
  assert.ok(boxes.every(([,x,y,z,w,h,d])=>Number.isFinite(x+y+z)&&w>0&&h>0&&d>0));
});
