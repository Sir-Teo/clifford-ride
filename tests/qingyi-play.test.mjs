import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {qingyiPlay,gardenPlayLift,playTrees} from '../qingyi-play.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const bs={},solids=[],spans=[],points=[];
const V=(x,y,z)=>new T.Vector3(x,y,z);
const record=(_,x,y,z)=>points.push([x,y,z]);
const model={...W,V,buf:k=>bs[k]??=new W.Buf(),solid:(...t)=>solids.push(t),
  box:record,cyl:record,ball:record,beam:(m,a,b,w,h,c)=>spans.push({a,b,w,h,c})};
qingyiPlay({...model,D:{...W.D,avenuePalms:false}});
assert.equal(points.length,0);
qingyiPlay(model);

test('the tower, fencing and all fitted trees stay in Qifu and off the buildings',()=>{
  assert.equal(playTrees().length,10);
  const roofs=[409,422,424].map(i=>W.pts(data.buildings[i][4]));
  for(const {x,z,c,azimuth,stretch} of playTrees()){
    assert.deepEqual(c.length,3);
    assert.ok(Number.isFinite(azimuth+stretch)&&gardenPlayLift(x,z)===0);
    assert.ok(W.inside(district,x,z));
    for(const [a,b,w,d,t=0] of solids){
      const u=(x-a)*Math.cos(t)-(z-b)*Math.sin(t),v=(z-b)*Math.cos(t)+(x-a)*Math.sin(t);
      assert.ok(Math.hypot(Math.max(Math.abs(u)-w/2,0),Math.max(Math.abs(v)-d/2,0))>.62);
    }
    points.push([x,W.ground(x,z),z]);
  }
  const vertices=[...points];
  for(const {a,b} of spans)vertices.push(a.toArray(),b.toArray());
  for(const b of Object.values(bs))for(let j=0;j<b.nv;j++)vertices.push(b.P.subarray(j*3,j*3+3));
  for(const [x,y,z] of vertices){
    assert.ok(Number.isFinite(x+y+z)&&W.inside(ring,x,z));
    assert.ok(roofs.every(p=>!W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>5);
  }
  assert.equal(bs.metal.nv,24*6*4);
});

test('the pale pad follows the lawn and the metal slide runs down to the north',()=>{
  const p=bs.pave;
  for(let i=0;i<4*80;i++){
    const [x,y,z]=p.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-gardenPlayLift(x,z))<.00001);
    assert.equal(gardenPlayLift(x,z),.071);
  }
  assert.equal(gardenPlayLift(-180.56,-283.42),0);
  assert.equal(gardenPlayLift(-188.59,-288.16),0);
  const bed=spans.filter(t=>t.w===.703);
  assert.equal(bed.length,8);
  for(const [i,{a,b}] of bed.entries()){
    assert.ok(a.z>b.z&&a.y>b.y);
    if(i)assert.deepEqual(a,bed[i-1].b);
    assert.ok(b.y>W.ground(b.x,b.z)+.19);
  }
  const {b}=bed.at(-1);
  assert.ok(b.y<W.ground(b.x,b.z)+.27);
});

test('the curved rail joins the end pier and the forecourt and leaves all three parked bays clear',()=>{
  const fence=spans.filter(t=>t.w===.241);
  assert.equal(fence.length,11);
  assert.deepEqual([fence[0].a.x,fence[0].a.z],[-170.62,-293.2]);
  assert.deepEqual([fence.at(-1).b.x,fence.at(-1).b.z],[-176.53,-255.62]);
  for(let j=1;j<fence.length;j++)assert.deepEqual(fence[j-1].b,fence[j].a);
  for(const {a,b} of fence)for(let i=0;i<=24;i++){
    const {x,z}=a.clone().lerp(b,i/24);
    for(const X of [-174.5,-170.9,-167.3])
      assert.ok(Math.hypot(Math.max(Math.abs(x-X)-1.15,0),Math.max(Math.abs(z+257.9)-2.57,0))>.59);
  }
});

test('the west handrail faces the garden and the red rail faces the avenue',()=>{
  const rails=spans.filter(s=>s.w===.058&&s.h===.061);
  assert.deepEqual(rails.map(t=>t.c),['#ffc13b','#b3302e']);
  for(const [i,{a,b}] of rails.entries()){
    assert.equal(a.x,b.x);
    assert.equal(a.x< -184.53,!i);
    assert.ok(a.y>b.y&&a.z<b.z);
  }
});
