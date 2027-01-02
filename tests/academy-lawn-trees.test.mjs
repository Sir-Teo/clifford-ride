import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rearLawnTrees,rearLawnBlocked} from '../academy-lawn-trees.js';

W.setData(data);
W.prepRoads();

test('the rear lawn keeps both gallery walks and the hydrant clear',()=>{
  const walls=[],cells={plain:new W.Buf(),hedge:new W.Buf()};
  const trees=rearLawnTrees({...W,buf:m=>cells[m],solid:(...args)=>walls.push(args)});
  assert.deepEqual(trees.map(t=>[t.x,t.z]),[[346,-115],[346,-87]]);
  assert.ok(trees.every(t=>t.k===0&&t.s>2));
  assert.ok(walls.length>0);
  for(const [x,z,w,d,r=0] of walls){
    const c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
    assert.ok(x-(w*c+d*s)/2>343.2&&z+(w*s+d*c)/2< -83);
  }
  assert.ok((cells.plain.ni+cells.hedge.ni)/3<620);
  for(const b of Object.values(cells)){
    assert.ok(b.nv>0);
    for(let i=0;i<b.nv*3;i+=3){
      const [x,y,z]=b.P.subarray(i,i+3);
      assert.ok(x>343.2&&z< -83&&Number.isFinite(y));
      assert.ok(Math.hypot(x-344,z+111.5)>1.2);
    }
  }
});

test('the lawn clears stray imported planting without changing the east grove',()=>{
  for(const [a,b,k] of W.D.items){
    const x=a/10,z=b/10;
    if(k>2||x<338||x>386||z< -125.5||z> -78.7)continue;
    if(x<343.2||z> -83)assert.ok(rearLawnBlocked({x,z,k}));
    if(x>371&&z< -86)assert.ok(!rearLawnBlocked({x,z,k}));
  }
  assert.ok(!rearLawnBlocked({x:340,z:-102,k:3}));
});
