import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {huoliGate} from '../huoli-gate.js';
import {huoliMap,makeHuoliLake} from '../huoli-lake.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const cells={},walls=[],signs=[],boxes=[],night=[];
const material=()=>new T.MeshStandardMaterial({vertexColors:true});
const mats={white:material(),pave:material()};
const env={ground:W.ground,lin:W.lin,night,mats,walls,
  buf:m=>cells[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d,c,ry=0)=>boxes.push({m,x,y,z,w,h,d,ry}),
  cyl:(m,x,y,z,r,h)=>boxes.push({m,x,y,z,w:r*2,h,d:r*2,ry:0}),
  sign:(...args)=>signs.push(args),solid(){}};
huoliGate(env);
makeHuoliLake(env);
test('new planted edges and path lights leave the gate-to-bridge line free',()=>{
  const path=[[42,-603],[42,-613],[45,-622],[45,-629],[42,-633],[37,-637],
    ...huoliMap.tracks.map(([p])=>p),[34,-737]];
  for(let j=1;j<path.length;j++)for(const b of boxes){
    if(b.y>26)continue;
    if(b.m!=='hedge'&&b.m!=='huoliLamp')continue;
    // Interpolate the line in the local coordinate system of each box.
    const c=Math.cos(b.ry),s=Math.sin(b.ry);
    const local=([x,z])=>[(x-b.x)*c-(z-b.z)*s,(z-b.z)*c+(x-b.x)*s];
    const p=local(path[j-1]),q=local(path[j]);
    if(seg(0,0,p,q)[0]>6)continue;
    for(let k=0;k<=150;k++){
      const gap=(a,d,L)=>Math.max(0,Math.abs(a+(d-a)*k/150)-L/2);
      assert.ok(Math.hypot(gap(p[0],q[0],b.w),gap(p[1],q[1],b.d))>.91,
        JSON.stringify({j,b}));
    }
  }
});

test('threshold and canopy use different sign layouts and booth posts meet both ends',()=>{
  assert.equal(signs.length,2);
  const [,lower]=signs;
  assert.ok(signs[0][5]/signs[0][6]>3);
  assert.ok(lower[5]/lower[6]<1.4);
  // Three black window frames stand clear of the white block.
  const block=boxes.find(b=>b.w===1.96&&b.d===3);
  const frames=boxes.filter(b=>b.m==='metal'&&b.h===1.75&&b.w+b.d>1.1);
  assert.equal(frames.length,3);
  for(const b of frames)assert.ok(Math.max(Math.abs(b.x-block.x)+b.w/2-.98,Math.abs(b.z-block.z)+b.d/2-1.5)>.01);
});

test('chains have cutouts and all three independent lighting batches vary across their surfaces',()=>{
  const chain=mats.huoliChain.map.image;
  assert.ok(chain.data.byteLength<=8192);
  assert.ok(chain.data.some((v,i)=>i%4===3&&!v));
  assert.ok(chain.data.some((v,i)=>i%4===3&&v===255));
  assert.equal(night.filter(([m])=>m===mats.huoliLamp).length,1);
  for(const name of ['huoliCarving','huoliDrive','huoliBridge']){
    const {C,nv}=cells[name];
    let low=65535,high=0;
    for(let i=0;i<nv;i++){low=Math.min(low,C[4*i+3]);high=Math.max(high,C[4*i+3])}
    assert.ok(high-low>5000,name);
    assert.ok(night.some(([m,k])=>m===mats[name]&&k>0));
  }
  for(const m of [mats.pave,mats.white])assert.ok(!night.some(([other])=>other===m));
});
