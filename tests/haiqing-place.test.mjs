import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {haiqingPlace} from '../haiqing-place.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

test('both parking bays, their approach and the moving-car pickup stay on the east drive',()=>{
  const expected=haiqingPlace(nearRoad(-622.4,251.64),'en');
  assert.deepEqual(expected,['Haiqing','East drive']);
  for(const [x,z] of [[-616.91,251.64],[-615.8,253.3],[-616,242.2],[-623.8,240.65],[-625.4,232.5]]){
    const n=nearRoad(x,z);
    assert.equal(n.r.i,458);
    assert.equal(haiqingPlace(n,'en'),expected);
    assert.deepEqual(haiqingPlace(n,'zh'),['海晴居','东侧车道']);
  }
});

test('both gate lanes, fountain, western bend, southern return and east perimeter',()=>{
  for(const [x,z,text] of [[-712.5,109,'North gate'],[-703,116,'North gate'],[-707.7,162.2,'Fountain'],
    [-790,188,'West drive'],[-704,311.6,'South drive'],[-512,250,'Fuyi Road side'],[-842,104.5,'North parking']]){
    assert.deepEqual(haiqingPlace(nearRoad(x,z),'en'),['Haiqing',text]);
  }
});

test('each of the twelve garden paths gets a distinct local description in both languages',()=>{
  for(const lang of ['zh','en']){
    const names=new Set();
    for(let i=462;i<=473;i++){
      const r=W.roads[i];
      // A short path can end on another drive. Test the middle of its longest segment.
      let a,b,max=0;
      for(let k=1;k<r.p.length;k++){
        const length=r.L[k]-r.L[k-1];
        if(length>max){a=r.p[k-1];b=r.p[k];max=length}
      }
      const mid=nearRoad((a[0]+b[0])/2,(a[1]+b[1])/2);
      assert.equal(mid.r.i,i);
      const [place,text]=haiqingPlace(mid,lang);
      assert.equal(place,lang==='zh'?'海晴居':'Haiqing');
      assert.ok(text.length>1);
      names.add(text);
    }
    assert.equal(names.size,12);
  }
});

test('retain signed streets, other districts, the exit and the existing 3 m cutoff',()=>{
  assert.equal(W.roads[460].n,'海晴六街');
  for(const i of [447,453,460,474,475,476,477,479,649])
    assert.equal(haiqingPlace({r:W.roads[i],e:0},'en'),undefined);
  assert.equal(haiqingPlace(nearRoad(-494,353.5),'zh'),undefined);
  assert.equal(haiqingPlace({r:{i:458,n:'有名街道'},e:0},'zh'),undefined);
  assert.equal(haiqingPlace({r:W.roads[458],e:3},'en'),undefined);
  assert.equal(haiqingPlace(null,'en'),undefined);
});
