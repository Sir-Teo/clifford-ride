import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {qianseMart,martSite,martVerge} from '../qianse-mart.js';
import {parkRoute} from '../park-walk.js';
import {roadIndex} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data); W.prepRoads();
const buffers={},boxes=[],globes=[],cylinders=[],tops=[],solids=[],night=[],mats={},labels=[];
const noop=()=>{};
const g=new Proxy({
  createLinearGradient:()=>({addColorStop:noop}),
  fillText:s=>labels.push(s)
},{get:(t,k)=>t[k]??noop});
qianseMart({...W,cv:()=>[{},g],tx:()=>null,buf:k=>buffers[k]??=new W.Buf(),
  put:noop,V:(...p)=>p,at:noop,beam:noop,
  box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
  ball:(...p)=>globes.push(p),cyl:(...p)=>cylinders.push(p),tops,mats,night});

test('the 2017 shop faces 绿怡东路 and the park route runs behind it',()=>{
  const {x,z,length,depth}=martSite;
  assert.equal(tops.length,1);
  assert.equal(tops[0].floors,1);
  assert.deepEqual(tops[0].p,[[x,z],[x+depth,z],[x+depth,z+length],[x,z+length]]);
  assert.equal(solids.length,5);
  for(const [a,b,w,d] of solids){
    assert.ok(a-w/2>103.55);
    for(const [X,Z] of parkRoute)assert.ok(Math.abs(X-a)>w/2+1.2||Math.abs(Z-b)>d/2+1.2);
  }
  assert.ok(buffers.white.nv>4500&&buffers.white.nv<10000);
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
test('two window bays, a recessed door, five frosted globes and a parcel terminal',()=>{
  assert.equal(globes.length,5);
  assert.ok(globes[4][2]>globes[0][2]+.4);
  assert.equal(night.length,2);
  assert.ok(night.some(([m])=>m===mats.martGlass));
  assert.ok(labels.includes('便利店')&&labels.includes('PRIME MART'));
  assert.equal(buffers.martGlass.nv,11*4);
  const access=boxes.filter(([m,x,y,z,w,h,d,c])=>c==='#1d282d');
  assert.equal(access.length,1);
  assert.ok(access[0][3]>martSite.z+martSite.length);
  const doors=boxes.filter(([m,x,y,z,w,h,d])=>Math.abs(d-.395)<.001&&w===.06);
  assert.equal(doors.length,90);
});
test('parked scooter row leaves the travel lane open and the tile roof clear of trunks',()=>{
  const {nearRoad}=roadIndex(W.roads);
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const n=items.length;
  martVerge(items);
  assert.equal(items.length,n+5);
  for(const t of items.slice(n)){
    const {r,d}=nearRoad(t.x,t.z);
    assert.equal(t.k,5);assert.equal(r.i,580);
    assert.ok(d>3.2&&d+.97<r.w/2);
  }
  for(const t of items)if(t.k<3)assert.ok(!W.inside(tops[0].p,t.x,t.z));
});
