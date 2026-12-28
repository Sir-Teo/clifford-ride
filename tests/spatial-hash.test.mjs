import assert from 'node:assert/strict';
import test from 'node:test';
import {spatialHash,roadIndex} from '../navigation.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

// Independent expansion used to check the compact collision index.
function reference(size){
  const cells=new Map();
  function put(x,z,X,Z,value){
    for(let i=Math.floor(Math.min(x,X)/size);i<=Math.floor(Math.max(x,X)/size);i++){
      for(let j=Math.floor(Math.min(z,Z)/size);j<=Math.floor(Math.max(z,Z)/size);j++){
        const key=i+','+j;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(value);
      }
    }
  }
  return {put,cells};
}

test('negative cells, page boundaries and reversed bounds retain duplicate values in order',()=>{
  for(const size of [6,8,12,16,24,40]){
    const grid=spatialHash(size),ref=reference(size),v={x:1,z:2};
    for(const x of [-624,-512,-16,-1,0,15,16,31,512,840]){
      for(const z of [-18,-1,0,16,17]){
        for(const value of [v,17,undefined,null,['row'],v]){
          const args=[(x+1)*size,z*size,(x-.05)*size,(z-1.1)*size,value];
          grid.put(...args);
          ref.put(...args);
        }
      }
    }
    for(const [key,want] of ref.cells){
      const [x,z]=key.split(',').map(Number);
      const list=grid.get(x*size,z*size);
      assert.equal(list.length,want.length);
      for(let i=0;i<want.length;i++)assert.equal(list[i],want[i]);
      assert.equal(grid.get((x+.99)*size,(z+.99)*size),list);
    }
  }
});

test('a cached bucket keeps its identity and receives later parking candidates independently',()=>{
  const grid=spatialHash(8),a={x:-2},b={x:2};
  grid.get(-1,-1).push(a);
  assert.deepEqual(grid.get(-1,-1),[]);
  grid.put(-4,-4,4,4,a);
  const left=grid.get(-1,-1);
  grid.put(-4,-4,-2,-2,b);
  grid.put(-4,-4,4,4,b);
  assert.equal(grid.get(-1,-1),left);
  assert.deepEqual(left,[a,b,b]);
  assert.deepEqual(grid.get(1,1),[a,b]);
  assert.notEqual(grid.get(1,1),left);
});

test('every road collision cell preserves segment order and shared segment identities',()=>{
  W.setData(data);
  W.prepRoads();
  const {roads}=W,ref=reference(24);
  const {roadH}=roadIndex(roads);
  for(const r of roads)for(let k=1;k<r.p.length;k++){
    const a=r.p[k-1],b=r.p[k];
    ref.put(Math.min(a[0],b[0])-22,Math.min(a[1],b[1])-22,
      Math.max(a[0],b[0])+22,Math.max(a[1],b[1])+22,[a,b,r,k]);
  }
  const identity=new Map();
  for(const [key,want] of ref.cells){
    const [x,z]=key.split(',').map(Number);
    const got=roadH.get(x*24,z*24);
    assert.equal(got.length,want.length);
    for(let i=0;i<want.length;i++){
      const q=want[i],v=got[i];
      if(identity.has(q))assert.equal(v,identity.get(q));
      else identity.set(q,v);
      for(let j=0;j<4;j++)assert.equal(v[j],q[j]);
    }
  }
});
