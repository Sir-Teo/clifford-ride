import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {ShaderLib} from '../lib/three.module.min.js';
import {yuePools,makeYuePark} from '../yue-park.js';
import {waterTime} from '../club-water.js';
import {yueFountain} from '../yue-roads.js';

W.setData(data);
W.prepRoads();
const batches={},walls=[],boxes=[],night=[],oldWater={},mats={yueWater:oldWater};
const plants=makeYuePark({lin:W.lin,ground:W.ground,walls,mats,night,
  buf:m=>batches[m]??=new W.Buf(),box:(...args)=>boxes.push(args),
  cv:()=>[null,{fillText(){}}],tx:()=>null},W.D.yue.sites);

test('Three terraces and the fountain have upward facing water clear of the hillside',()=>{
  const pools=yuePools();
  let at=0;
  for(const [j,p] of pools.entries()){
    const b=j===3?batches.yueBasin:batches.yueShallows;
    const y=Math.max(...p.map(pt=>W.ground(...pt)))+(j===3?.18:.13);
    if(j===3)at=0;
    for(const [x,z]of p){
      assert.ok(Math.hypot(b.P[at++]-x,b.P[at++]-y,b.P[at++]-z)<.0001);
    }
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3).map(k=>k*3),P=b.P;
      assert.ok((P[c+2]-P[a+2])*(P[d]-P[a])>(P[c]-P[a])*(P[d+2]-P[a+2]));
    }
  }
});

test('The ring edging follows the grade and both gate lanes clear the fence, steps and planting',()=>{
  const {x,z}=yueFountain;
  assert.ok(walls.filter(([a,b])=>Math.abs(Math.hypot(x-a,z-b)-5.25)<.001).length===48);
  for(const [x,z,X,Z] of walls)for(let i=0;i<=16;i++)
    assert.ok(W.roadGap(x+(X-x)*i/16,z+(Z-z)*i/16)>.15);
  for(const t of plants)if(t.k<2)assert.ok(W.roadGap(t.x,t.z)>1);
  for(const [,x,y,z,w,h,d,,yaw=0]of boxes){
    assert.ok(Number.isFinite(x+y+z+w+h+d+yaw));
    if(y>W.ground(x,z)+2.1)continue;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const a=x+Math.cos(yaw)*u+Math.sin(yaw)*v,b=z-Math.sin(yaw)*u+Math.cos(yaw)*v;
      assert.ok(W.roadGap(a,b)>-.05);
    }
  }
  assert.ok(boxes.filter(([m])=>m==='yueStrip').length===2);
  assert.ok(batches.yueSign.nv===8);
});

test('Pool ripple, broken spray and wet cobbles use the ride clock without replacing other district water',()=>{
  assert.equal(mats.yueWater,oldWater);
  for(const [m,key]of [['yueShallows','pondSeconds'],['yueBasin','jetSeconds'],['yueJet','jetSeconds']]){
    const s={...ShaderLib.standard,uniforms:{}};
    mats[m].onBeforeCompile(s);
    assert.equal(s.uniforms[key],waterTime);
    assert.ok(s.fragmentShader.includes(key));
    assert.doesNotMatch(s.fragmentShader,/float fade=|undefined|NaN/);
  }
  for(const m of ['yueBasin','yueJet','yueBooth','yueStrip'])
    assert.ok(night.some(([material,intensity])=>material===mats[m]&&intensity>0));
  assert.ok(Object.values(batches).reduce((sum,b)=>sum+b.ni,0)/3<21500);
});

test('月明轩 name wall, camera and red disk stand on the shelter side, across from the lockers',()=>{
  // Face into the gate from the loop. Use the lane directions rather
  // than the sign transform to distinguish the two sides.
  const gate=W.roads[W.D.yue.start+2],out=W.roads[W.D.yue.start+7];
  const [[x,z],,[X,Z]]=gate.p,L=Math.hypot(X-x,Z-z);
  const inward=(x1,z1)=>((x1-x)*(X-x)+(z1-z)*(Z-z))/L;
  const side=(x1,z1)=>((z1-z)*(X-x)-(x1-x)*(Z-z))/L;
  const gap=(a,b,r)=>Math.min(...r.p.map(([x,z])=>Math.hypot(a-x,b-z)));
  const stone=boxes.find(([m,,,,w])=>m==='pave'&&w===1.203);
  const [,a,,b]=stone;
  const lockers=boxes.filter(([m,,,,,,d,c])=>m==='metal'&&d===.079&&c==='#a4b653');
  assert.equal(lockers.length,39);
  assert.ok(lockers.every(([,a,,b])=>side(a,b)<0&&gap(a,b,out)<gap(a,b,gate)));
  const disk=boxes.find(([m,,,,,,,c])=>m==='white'&&c==='#faf7ed');
  const camera=boxes.find(([m,,,,w,,,c])=>m==='metal'&&w===.164&&c==='#404e4d');
  assert.ok(stone&&disk&&camera);
  for(const [,x,,z] of [stone,disk,camera]){
    assert.ok(side(x,z)>0&&gap(x,z,gate)<gap(x,z,out));
    assert.ok(W.inside(W.pts(W.D.estate[0]),x,z));
  }
  assert.ok(inward(disk[1],disk[3])<inward(a,b)&&inward(a,b)<inward(camera[1],camera[3]));
  assert.ok(side(disk[1],disk[3])<side(a,b));
  // Both skins of the lettering must be on the stone face. The first
  // four vertices face approaching riders and read from their left.
  const {P,N}=batches.yueSign;
  for(let i=0;i<8;i++){
    const j=3*i;
    assert.ok(Math.hypot(P[j]-a,P[j+2]-b)<.42);
    assert.ok((i<4?-1:1)*(N[i*4]*(X-x)+N[i*4+2]*(Z-z))>.9*127*L);
  }
  assert.ok(side(P[0],P[2])<side(P[3],P[5]));
});
