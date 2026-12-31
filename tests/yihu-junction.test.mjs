import test from 'node:test';
import assert from 'node:assert/strict';
import {RedFormat} from '../lib/three.module.min.js';
import * as W from '../world.js';
import source from '../data/world.json' with {type:'json'};
import {yihuCorner,yihuJunction,yihuBrickLift,yihuVerge} from '../yihu-junction.js';
import {roadIndex} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';

W.setData(source);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),crossings=zebraCrossings(W.roads);
const mats={},buffers={},solids=[],items=[],signs=[];
yihuJunction({...W,mats,items,buf:key=>buffers[key]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>assert.ok(Number.isFinite(x+y+z)&&w>0&&h>0&&d>0),
  cyl:(m,x,y,z,r,h)=>assert.ok(Number.isFinite(x+y+z)&&r>0&&h>0),
  solid:(...p)=>solids.push(p),
  sign:(t,x,y,z,ry)=>signs.push({x,y,z,ry})});

test('the two versions of the map require the same three streets at this entrance',()=>{
  assert.ok(yihuCorner(W.roads));
  for(const id of [5,621,330])assert.ok(!yihuCorner(W.roads.with(id,undefined)));
  assert.ok(!yihuCorner(W.roads.with(330,{...W.roads[330],w:6})));
  assert.equal(yihuBrickLift(238,850),0);
  assert.equal(yihuBrickLift(228,887),0);
  assert.equal(yihuBrickLift(229,870),.18);
  assert.equal(yihuBrickLift(238,862),.18);
});

test('three brick runs meet without overlapping, sit on the grade and avoid crossing paint',()=>{
  const {P,I,ni}=buffers.yihuBond;
  let total=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.slice(i,i+3).map(v=>3*v);
    const area=((P[b+2]-P[a+2])*(P[c]-P[a])-(P[c+2]-P[a+2])*(P[b]-P[a]))*.5;
    assert.ok(area>0);
    total+=area;
    const x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3;
    const n=nearRoad(x,z);
    assert.ok([5,621,330].includes(n.r.i)&&n.e<0);
    assert.ok((crossings.get(n.r)||[]).every(s=>Math.abs(s-n.at)>2.15));
    assert.ok(Math.abs((P[a+1]+P[b+1]+P[c+1])/3-W.ground(x,z)-yihuBrickLift(x,z))<.007);
  }
  assert.ok(Math.abs(total-(30.8*9+10.9*9+4.8*5.5))<.01);
  assert.equal(mats.yihuBond.map.image.width,512);
  const {map,bumpMap}=mats.yihuBond;
  assert.notEqual(map,bumpMap);
  assert.equal(bumpMap.format,RedFormat);
  assert.equal(bumpMap.image.data.byteLength,512*512);
  assert.equal(map.image.data.byteLength,4*512*512);
  // Both halves of the first paver share the same height across x=16.
  const row=bumpMap.image.data.subarray(8*512,9*512);
  assert.ok(row[0]<60&&row[15]>160&&row[16]>160&&row[31]<60);
});

test('the old angled bays no longer occupy the noticeboard and the entry remains open',()=>{
  const blocked=W.D.bays.filter(([x,z])=>yihuVerge({x:x/10,z:z/10,k:4}));
  assert.deepEqual(blocked.map(b=>b[1]),[8853,8798]);
  assert.equal(signs.length,2);
  assert.ok(signs.every(s=>s.ry===Math.PI&&s.x>231));
  for(const [x,z,w,d] of solids){
    const p=nearRoad(x,z,r=>r.c<=7);
    assert.ok(p.e>Math.hypot(w,d)/2);
  }
  for(const {x,z} of items)assert.ok(nearRoad(x,z,r=>r.c<=7).e>.55);
});

test('the access covers follow the brick surface without a raised walking edge',()=>{
  const {P,nv}=buffers.plain;
  let rails=0,plates=0;
  for(let i=0;i<nv;i+=4){
    const corners=Array.from({length:4},(_,j)=>P.slice(3*(i+j),3*(i+j+1)));
    if(!corners.every(([x,,z])=>x>225.13&&x<230.67&&z>875.19&&z<876.01))continue;
    const widths=[0,2].map(axis=>{
      const values=corners.map(p=>p[axis]);
      return Math.max(...values)-Math.min(...values);
    });
    if(Math.min(...widths)<.02)rails++;
    else plates++;
    for(const [x,y,z] of corners){
      const gap=y-W.ground(x,z)-yihuBrickLift(x,z);
      assert.ok(gap>.008&&gap<.01);
    }
  }
  assert.equal(rails,31);
  assert.equal(plates,40);
});
