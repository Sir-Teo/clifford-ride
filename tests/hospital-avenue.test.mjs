import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hospitalAvenue,eastDrives,avenuePlants,atEastDrive} from '../hospital-avenue.js';
import {hospitalBlocked,courtLift} from '../hospital-courts.js';

W.setData(data);
W.prepRoads();
const tower=W.D.buildings[919],p=W.pts(tower[4]),lo=13.08;
const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const filtered=items.filter(t=>!hospitalBlocked(t));
const plants=structuredClone(filtered);
avenuePlants(plants);

test('the four median beds retain a low palm row, both pavements and the hospital turn',()=>{
  const moved=plants.filter((t,i)=>t.x!==filtered[i].x);
  const palms=moved.filter(t=>t.k===1&&t.horizonEntry);
  assert.equal(palms.length,19);
  const buildings=W.D.buildings.map(b=>W.pts(b[4]));
  for(const {x,z} of moved){
    assert.ok(W.roadGap(x,z)>2.2);
    assert.ok(!buildings.some(b=>W.inside(b,x,z)));
  }
  for(const {x,z} of palms){
    assert.ok(z< -645&&z> -763&&Math.abs(x+144.7)<.66);
    assert.ok(z< -676||z> -666);
  }
  assert.ok(!plants.some(({x,z,k})=>k<3&&Math.abs(x+144.7)<2.8&&Math.abs(z+770.9)<5.1));
});

test('garage aprons reach lane 610 without hidden parking slots or trees',()=>{
  for(const z of eastDrives){
    for(let x=-190;x< -184;x+=.16){
      assert.equal(courtLift(x,z),.092);
      assert.ok(atEastDrive(x,z));
      assert.equal(courtLift(x,z+4),0);
    }
    assert.ok(items.some(t=>t.k===4&&Math.abs(t.z-z)<4&&t.x< -183&&t.x> -190));
    assert.ok(!plants.some(t=>atEastDrive(t.x,t.z,t.k===4?5.8:3.5)));
  }
  assert.equal(W.D.bays.filter(([x,z])=>atEastDrive(x/10,z/10,5.91)).length,4);
});

for(const compact of [false,true])test('paired No. 2 wards, two granite portals and east glass in '+(compact?'compact':'full'),()=>{
  const buffers={},solids=[],boxes=[];
  hospitalAvenue({...W,compact,buf:m=>buffers[m]??=new W.Buf(),
    box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args)},
    {p,top:lo+tower[6].height,lo,floors:tower[1],podium:tower[6].podium});
  let triangles=12*boxes.length;
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(y+h<=lo+99.901);
  }
  for(const b of Object.values(buffers)){
    triangles+=b.ni/3;
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
  }
  assert.ok(triangles<9000);
  // Every original 1.68 m sample must remain on its face, even when
  // redundant stations within one terrain plane share the same strip.
  const hedge=buffers.hedge;
  assert.ok(hedge.ni/3<=600);
  for(let i=0;i<hedge.nv;i+=4){
    const [x,y,z]=hedge.P.subarray(3*i,3*i+3);
    const [X,Y,Z]=hedge.P.subarray(3*i+3,3*i+6);
    if(Z-z<1.7)continue;
    const steps=Math.ceil((Z-z)/1.68);
    const rise=y-W.ground(x,z);
    for(let k=1;k<steps;k++){
      const t=k/steps,g=W.ground(x+(X-x)*t,z+(Z-z)*t);
      assert.ok(Math.abs(y+(Y-y)*t-g-rise)<.0001);
    }
  }
  // The yellow/black edge is entirely east of the lane. The western
  // openings must stay usable by cars at the garage and angled bays.
  const edge=buffers.kerb,marks=[];
  for(let i=0;i<edge.nv;i+=4){
    const [x,y,z]=edge.P.subarray(i*3,i*3+3);
    if(x> -179&&z> -723&&z< -638&&y-W.ground(x,z)>.25)marks.push(edge.C[4*i]);
  }
  assert.equal(marks.length,76);
  assert.ok(marks.every((red,i)=>i===0||red!==marks[i-1]));
  const iron=buffers.iron;
  assert.equal(iron.nv,6*4);
  for(let i=0;i<iron.nv;i++){
    const [x,y,z]=iron.P.subarray(i*3,i*3+3);
    assert.ok(W.roadGap(x,z)< -1.4);
    assert.ok(Math.abs(y-W.ground(x,z)-.144)<.035);
  }
  const wards=buffers.hosp;
  let count=0;
  for(let i=0;i<wards.nv;i+=4){
    const [x,y,z]=wards.P.subarray(3*i,3*i+3);
    if(x< -191.13)continue;
    count++;
    assert.ok(z> -700&&z< -648);
    assert.ok(y>lo+23.7&&y<lo+99);
  }
  assert.equal(count,6*2*(25-6));
  assert.equal(solids.length,2);
  for(const [i,[x,z,w,d]] of solids.entries()){
    assert.ok(Math.abs(z-eastDrives[i])<.02&&w>6.7&&x+d*.5< -189);
  }
  const road=buffers.road;
  for(const a of eastDrives){
    const points=[];
    for(let i=0;i<road.nv;i++){
      const [x,y,z]=road.P.subarray(i*3,i*3+3);
      if(Math.abs(z-a)>4)continue;
      assert.ok(Math.abs(y-W.ground(x,z)-courtLift(x,z))<.017||x> -184.4);
      points.push(x);
    }
    assert.ok(Math.min(...points)< -191&&Math.max(...points)> -183.7);
  }
});
