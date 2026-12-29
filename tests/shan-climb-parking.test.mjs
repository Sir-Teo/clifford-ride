import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {ends,climbCars,climbVerge,climbShade} from '../shan-climb-parking.js';
import {spineLids,spineGrates} from '../shan-spine.js';
import {onWestCampus} from '../yuzheng-site.js';
import {seg} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const r=W.roads[13],limits=[raw.estate[0],raw.zones[4][3]].map(W.pts);
const cars=climbCars(r),trees=climbShade(r);
function check(x,z){
  for(const p of limits)assert.ok(W.inside(p,x,z),[x,z].join());
  assert.ok(!onWestCampus({x,z}));
}
function gap(x,z){
  return Math.min(...r.p.slice(1).map((p,i)=>seg(x,z,r.p[i],p)[0]));
}

test('The four parked cars leave a continuous path uphill beside 三街',()=>{
  assert.equal(cars.length,4);
  for(const {x,z,s} of cars){
    const a=Math.cos(s),b=Math.sin(s);
    for(const u of [-.86,.86])for(const v of [-2.32,2.32]){
      const X=x+a*u+b*v,Z=z-b*u+a*v;
      check(X,Z);
      assert.ok(gap(X,Z)<2.75);
    }
    for(let d=300;d<364;d+=.1){
      const [X,Z]=W.at(r,d),dx=X-x,dz=Z-z;
      assert.ok(Math.abs(dx*b+dz*a)>2.6||Math.abs(dx*a-dz*b)>1.8);
    }
  }
  for(const {x,z,k,s} of trees){
    const m=k===2?s*.84:.43;
    assert.ok(gap(x,z)>2.75+m);
    for(const u of [-m,m])for(const v of [-m,m])check(x+u,z+v);
  }
  assert.equal(trees.filter(t=>!t.k).length,11);
  assert.equal(trees.filter(t=>t.k===2).length,58);
});

test('The bin pair, transverse marks, covers and gully pairs stay inside the residential drive',()=>{
  const walls=[],parts=[],lid=new W.Buf();
  climbVerge({walls,box:(...p)=>parts.push(p),ground:W.ground,buf:()=>lid,lin:W.lin},r);
  assert.equal(parts.length,20);
  assert.equal(walls.length,2);
  for(const [,x,y,z] of parts){
    check(x,z);
    assert.ok(Number.isFinite(y)&&gap(x,z)>2.68);
  }
  assert.equal(lid.nv,4);
  for(let i=0;i<4;i++){
    const [x,y,z]=lid.P.subarray(3*i,3*i+3);
    check(x,z);
    assert.ok(gap(x,z)>3.5&&y>W.ground(x,z));
  }
  assert.equal(ends.length,16);
  const covers=spineLids.filter(([d])=>d>300),inlets=spineGrates.filter(([d])=>d>300);
  assert.equal(covers.length,3);
  assert.equal(inlets.length,6);
  for(const [d,t] of [...covers,...inlets]){
    const [x,z,a,b]=W.at(r,d);
    check(x-b*t,z+a*t);
    for(const [D,side] of ends)assert.ok(Math.sign(t)!==side||Math.abs(d-D)>.51||Math.abs(t)<.55);
  }
});

test('road 13 allows a sedan to change sides between the opposing parking rows',()=>{
  // Probe both bumpers as well as the centre. Point clearance alone
  // used to pass even with no room to steer away from the black car.
  for(let d=314;d<351;d+=.1){
    const [x,z,a,b]=W.at(r,d);
    function clear(t){
      for(const offset of [-1.54,0,1.54]){
        const X=x-b*t+a*offset,Z=z+a*t+b*offset;
        for(const car of cars){
          const dx=X-car.x,dz=Z-car.z,c=Math.cos(car.s),s=Math.sin(car.s);
          if(Math.abs(dx*s+dz*c)<3.47&&Math.abs(dx*c-dz*s)<2.01)return false;
        }
      }
      return true;
    }
    assert.ok([0,.25,-.25,.5,-.5,.75,-.75].some(clear),d);
  }
});
