import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {schoolVerge,onWestCampus,westCampus} from '../yuzheng-site.js';
import {makeYuzhengVerge} from '../yuzheng-verge.js';
import {yuzhengGateLift} from '../yuzheng-gate.js';
import {shanBays,shanCars,shanParkingLift} from '../shan-parking.js';
import {seg} from '../navigation.js';

W.setData(raw);W.prepRoads();
const inside=[raw.estate[0],raw.zones[4][3]].map(p=>W.pts(p));
const rows=shanBays().slice(-18).map(([X,Z,S])=>{
  const x=X/10,z=Z/10,u=Math.sin(S/100),v=Math.cos(S/100);
  return {x,z,point:(a,b)=>[x+u*a+v*b,z+v*a-u*b]};
});
function check(x,z){
  for(const p of inside)assert.ok(W.inside(p,x,z),[x,z].join());
}

test('The new verge stays inside 山泉居, facing the parking and clear of the classroom wings',()=>{
  const edges=schoolVerge.slice(1,7).map((p,i)=>[schoolVerge[i],p]);
  for(const [[x,z],[X,Z]] of edges)for(let i=0;i<=100;i++){
    const u=x+(X-x)*i/100,v=z+(Z-z)*i/100;
    for(const dx of [-.21,.21])for(const dz of [-.21,.21])check(u+dx,v+dz);
    for(const wing of W.D.yuzheng.plan){
      const points=W.pts(wing[4]);
      assert.ok(!W.inside(points,u,v));
      for(const [j,q] of points.entries())assert.ok(seg(u,v,q,points[(j+1)%points.length])[0]>1.7);
    }
  }
  assert.equal(rows.length,18);
  const cars=shanCars().filter(t=>rows.some(r=>Math.hypot(r.x-t.x,r.z-t.z)<.001));
  assert.equal(cars.length,15);
  for(const row of rows)for(const a of [-2.9,0,2.9])for(const b of [-1.75,1.75]){
    const [x,z]=row.point(a,b);
    check(x,z);
    assert.ok(!onWestCampus({x,z}));
    for(const edge of edges)assert.ok(seg(x,z,...edge)[0]>1.21);
    assert.equal(yuzhengGateLift(x,z,W.ground,westCampus),0);
  }
});

test('The hydrant and planting stay off the paving and the split slabs meet without a step',()=>{
  const solids=[],fences=[],mesh=new W.Buf();
  const plants=makeYuzhengVerge({ground:W.ground,rng:W.rng,lin:W.lin,buf:()=>mesh,box(){},cyl(){},
    solid:(...v)=>solids.push(v),fence:p=>fences.push(p)});
  assert.ok(fences.includes(schoolVerge));
  const hydrant=solids.find(([x,z])=>x===-1302.49&&z===12.37);
  check(...hydrant);
  assert.ok(!onWestCampus({x:hydrant[0],z:hydrant[1]}));
  for(const {point} of rows){
    for(const {x,z,k,s} of [...plants,{x:hydrant[0],z:hydrant[1]}]){
      assert.ok(seg(x,z,point(2.9,-1.75),point(2.9,1.75))[0]>(k===2?s:.32),[x,z].join());
    }
    for(let i=-17;i<=17;i++){
      const y=d=>shanParkingLift(...point(d,i/10),W.ground);
      assert.ok(y(0)>.064&&Math.abs(y(.001)-y(-.001))<.001);
    }
  }
});
