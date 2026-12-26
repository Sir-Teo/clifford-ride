import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {makeHuoliLake,huoliMap,huoliLift,huoliBlocked,huoliPlants,huoliPools} from '../huoli-lake.js';

W.setData(d);
W.prepRoads();
const walls=[],mesh={},parts=[],mats={};
const plants=makeHuoliLake({mats,walls,ground:W.ground,lin:W.lin,
  buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  cyl:(m,x,y,z,r,h)=>parts.push([x,y,z,r,h,r])});
const height=(x,z)=>W.ground(x,z)+huoliLift(x,z,W.ground);
const clearance=([x,z])=>Math.min(...walls.map(([a,b,c,d])=>{
  const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
  return Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t);
}));

test('Dynamic Garden keeps both mapped shorelines, level blue tiles and dry decks',()=>{
  const {P,nv}=mesh.huoliWater;
  let start=0;
  for(const [i,p] of huoliPools.entries()){
    assert.deepEqual(p,W.pts(d.areas[178+i][1]));
    const y=P[start*3+1];
    for(const [j,[x,z]] of p.entries()){
      const [u,v]=p[(j+1)%p.length];
      assert.equal(P[(start+j)*3+1],y);
      for(let k=0;k<50;k++){
        const X=x+(u-x)*k/50,Z=z+(v-z)*k/50;
        assert.ok(y>W.ground(X,Z)+.035);
        assert.ok(height(X,Z)>y+.28);
      }
    }
    for(let x=-73;x<125;x+=.88)for(let z=-755;z< -680;z+=.88){
      if(W.inside(p,x,z))assert.ok(y>W.ground(x,z)+.035);
    }
    start+=p.length;
  }
  assert.equal(start,nv);
  assert.ok(mats.huoliWater.map.generateMipmaps);
  assert.ok(parts.every(q=>q.every(Number.isFinite)&&Math.min(...q.slice(3))>0));
  for(const b of Object.values(mesh))for(let j=0;j<b.nv;j++){
    const [x,y,z]=b.P.subarray(3*j,3*j+3);
    assert.ok([x,y,z].every(Number.isFinite));
    if(b.N[4*j+1]>110)assert.ok(y>W.ground(x,z)+.008,`Buried surface at ${x} ${y} ${z}`);
  }
});

test('The bridge follows the mapped divide with an unbroken route between the two tower rows',()=>{
  const p=huoliMap.tracks[0][0],q=huoliMap.tracks.at(-1)[1];
  assert.deepEqual(p,[37,-666]);
  assert.deepEqual(q,[34,-737]);
  for(const t of [p,q])assert.ok(Math.abs(huoliLift(...t,W.ground)-.115)<.01);
  let last=height(...p);
  for(const [[x,z],[a,b]] of huoliMap.tracks){
    for(let j=0;j<=120;j++){
      const t=[x+(a-x)*j/120,z+(b-z)*j/120];
      assert.ok(clearance(t)>1.4,`Obstacle at ${t}`);
      assert.ok(huoliBlocked({x:t[0],z:t[1],k:0}));
      const h=height(...t);
      assert.ok(Math.abs(h-last)<.04,`Discontinuous at ${t}`);
      last=h;
    }
  }
});

test('No work reaches nearby footings or streets, planted islands support their palms',()=>{
  assert.deepEqual(plants,huoliPlants());
  const towers=d.buildings.slice(875,887).map(b=>W.pts(b[4]));
  for(const ring of towers)for(const [i,[x,z]] of ring.entries()){
    const [u,v]=ring[(i+1)%ring.length];
    for(let j=0;j<=20;j++)assert.equal(huoliLift(x+(u-x)*j/20,z+(v-z)*j/20,W.ground),0);
  }
  for(const {x,z,y} of plants){
    assert.ok(!towers.some(p=>W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>4);
    if(y)assert.ok(huoliMap.islands.some(p=>W.inside(p,x,z)));
    else assert.equal(huoliLift(x,z,W.ground),0);
  }
  for(const [x,z,u,v] of walls){
    assert.ok(Math.hypot(x-u,z-v)>.01);
    assert.ok(W.roadGap(x,z)>4);
  }
});
