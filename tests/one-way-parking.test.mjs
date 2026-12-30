import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {oneWayParking} from '../one-way-parking.js';
import {gateCars} from '../shan-gates.js';
import {canReverse} from '../road-direction.js';

W.setData(data);
W.prepRoads();
const {roads}=W;

function nearest(t,group){
  let best;
  for(const id of group){
    const r=roads[id];
    for(let i=1;i<r.p.length;i++){
      const [d,,,f]=seg(t.x,t.z,r.p[i-1],r.p[i]);
      if(best&&d>=best.d)continue;
      const at=r.L[i-1]+f*(r.L[i]-r.L[i-1]);
      const [,,u,v]=W.at(r,at);
      best={r,d,at,forward:u*Math.sin(t.s)+v*Math.cos(t.s)};
    }
  }
  return best;
}

test('only the 79 reversed one-way templates turn in place, with no repeat on a second pass',()=>{
  const group=[93,113,118,191,375,440,461,536,619,649,726,743,777,847],count={};
  const twoWay=roads.map(r=>({...r,one:0}));
  for(const [X,Z,k,S] of W.D.items){
    const t={x:X/10,z:Z/10,k,s:S/100};
    oneWayParking(t,twoWay);
    assert.equal(t.s,S/100);
    oneWayParking(t,roads);
    if(t.s===S/100)continue;
    assert.equal(k,4);
    const {r,d,at,forward}=nearest(t,group);
    assert.ok(!canReverse(r,at));
    if(r.i===440){
      assert.ok(forward>.48&&forward<.51&&d>r.w/2&&d<3);
    }else if(r.i===619){
      // The pool row is oblique, including one stall south of the road.
      assert.ok(forward>.47&&d<6.8);
      assert.equal(t.x< -135,t.z<488);
    }else if(r.i===113){
      // The corner bay spans two segments of the roundabout.
      assert.ok(forward>Math.cos(9*Math.PI/180)&&d<r.w/2);
    }else assert.ok(forward>.99&&d<r.w/2);
    count[r.i]=(count[r.i]??0)+1;
    oneWayParking(t,roads);
    assert.deepEqual(t,{x:X/10,z:Z/10,k,s:S/100-Math.PI});
  }
  assert.deepEqual(count,{93:9,113:4,118:5,191:15,375:1,440:2,461:10,536:1,619:8,649:14,726:4,743:3,777:2,847:1});
});

test('the lodge cars point from the inbound gate towards the fork on 15',()=>{
  const north=gateCars().filter(t=>t.z<150);
  assert.equal(north.length,3);
  for(const t of north){
    const {r,at,forward}=nearest(t,[15]);
    assert.ok(!canReverse(r,at)&&forward>.98);
  }
});

test('the outer bend correction leaves nearby cars and changed survey headings alone',()=>{
  const bay={x:-464.6,z:-825.2,k:4,s:2.07};
  for(const patch of [{x:-464.599},{z:-825.199},{s:2.08},{k:5}]){
    const t={...bay,...patch};
    oneWayParking(t,roads);
    assert.deepEqual(t,{...bay,...patch});
  }
  oneWayParking(bay,roads);
  assert.equal(bay.s,2.07-Math.PI);
});
