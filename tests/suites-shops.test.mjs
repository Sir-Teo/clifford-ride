import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {suitesShops} from '../suites-shops.js';

W.setData(data);
W.prepRoads();
const p=W.pts(W.D.buildings[5770][4]);
const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
function model(p){
  const boxes=[],columns=[],walls=[],night=[],mats={},buffers={};
  const site={ground:W.ground,mats,night,cv:()=>[{},{
    createLinearGradient:()=>({addColorStop(){}}),fillRect(){},scale(){}
  }],tx:()=>null,
    box(m,x,y,z,w,h,d,c){boxes.push({m,x,y,z,w,h,d,c})},
    cyl(m,x,y,z,r,h){columns.push({m,x,y,z,r,h})},
    solid(x,z,w,d){walls.push({x,z,w,d})},
    buf:m=>buffers[m]??=new W.Buf()
  };
  const trees=suitesShops({p,lo},site);
  return {boxes,columns,trees,walls,buffers,mats,night};
}

test('shop windows, canopy and planting follow the south wall in either winding',()=>{
  const m=model(p),r=model([...p].reverse());
  for(const key of ['boxes','columns','trees','walls'])assert.deepEqual(m[key],r[key]);
  assert.equal(model(p.slice(0,3)).boxes.length,0);
  const red=m.boxes.filter(t=>t.c==='#b31d21');
  assert.equal(red.length,4);
  assert.ok(red.every(t=>t.z>-929&&t.z< -927.8));
  const lamps=m.boxes.filter(t=>t.m==='poolLamp');
  assert.equal(lamps.length,20);
  for(const b of m.boxes){
    assert.ok([b.x,b.y,b.z,b.w,b.h,b.d].every(Number.isFinite));
    assert.ok(Math.min(b.w,b.h,b.d)>0);
    assert.ok(b.z-b.d/2>-934,'leaves the hotel entrance clear');
  }
  assert.equal(m.columns.filter(t=>t.h>10).length,3);
  for(const {x,y,z} of m.columns)assert.ok(y<W.ground(x,z));
  assert.ok(lamps.every(t=>t.y-W.ground(t.x,t.z)>4.4));
});

test('planting is rooted on the cap, outside the carriageways and clear of the hotel lobby',()=>{
  const {trees,walls}=model(p);
  const palms=trees.filter(t=>t.k===1);
  assert.equal(palms.length,4);
  for(const t of palms){
    const bed=walls.find(({x,z,w,d})=>Math.abs(t.x-x)<w/2&&Math.abs(t.z-z)<d/2);
    assert.ok(bed);
    assert.ok(Math.abs(W.ground(t.x,t.z)+t.lift-W.ground(bed.x,bed.z)-.53)<.01);
  }
  for(const {x,z,w,d} of walls){
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
      assert.ok(W.roadGap(x+a,z+b)>.6);
      assert.ok(z+b< -922&&z+b> -934);
    }
  }
  assert.ok(!walls.some(b=>Math.abs(b.x-543)<b.w/2&&Math.abs(b.z+924)<b.d/2));
});

test('street glazing and flags use bounded geometry and separate night exposure',()=>{
  const {buffers,mats,night}=model(p);
  assert.ok(night.some(([m,v,d])=>m===mats.suitesWindow&&v>d));
  assert.ok(night.some(([m,v,d])=>m===mats.suitesFascia&&v>d));
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(x=>x>=0&&x<=1));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    assert.ok(b.nv<260);
  }
  const panes=buffers.suitesWindow;
  assert.ok(panes.nv>=160);
  for(let i=0;i<panes.nv;i++){
    const [x,y,z]=panes.P.subarray(3*i,3*i+3);
    assert.ok(y>W.ground(x,z)-.7);
    assert.ok(z> -928.49||x>564.5||x<503.5);
  }
});
