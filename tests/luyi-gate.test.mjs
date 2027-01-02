import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {luyiGate,gateVerge} from '../luyi-gate.js';
import {streetMouth} from '../hongfu-mouth.js';
import {playhouses} from '../luyi-playhouses.js';

W.setData(data);
W.prepRoads();
const r=W.roads[580],{roadH}=roadIndex(W.roads);
function build(){
  const boxes=[],walls=[],cells={},panels=[];
  const site={...W,buf:k=>cells[k]??=new W.Buf(),box:(...b)=>boxes.push(b),
    cyl(){},solid:(...w)=>walls.push(w),sign:(...p)=>panels.push(p)};
  return {site,boxes,walls,cells,panels};
}

test('the north gate of 2022 keeps both travel lanes and the east pavement open',()=>{
  const {site,boxes,walls,panels}=build();
  site.walls=walls;
  site.items=[];
  streetMouth(site);
  const sides=walls.filter(w=>w[3]===3.7);
  assert.equal(sides.length,2);
  for(const [x,z,w,d] of walls){
    if(w===undefined||z-d/2> -560||z+d/2< -580.5)continue;
    for(const lane of [97.2,102.1])assert.ok(Math.abs(x-lane)>w/2+1.1,[x,z].join());
  }
  // The arms point up. Nothing crosses a lane below the height of a van.
  const y=site.ground(97,-571);
  assert.ok(boxes.filter(b=>Math.abs(b[3]+571)<.1&&b[4]===.09).length>=18);
  assert.ok(!boxes.some(b=>b[4]>1.2&&b[1]>95.3&&b[1]<104.3&&b[3]> -575&&b[3]< -565&&b[2]-y<3));
  const garden=build();
  luyiGate(garden.site);
  assert.ok(garden.panels.some(p=>p[0]==='祈福千色园'));
  luyiGate({roads:[]});
});

test('playhouse arcades have continuous intrados and three separately pitched roofs',()=>{
  const {site,cells}=build();
  luyiGate(site);
  const face=cells.white;
  const triangles=(14*3*2+2)*4;
  assert.equal(face.ni,triangles*3*3);
  const ys=[];
  for(let i=0;i<face.nv;i++){
    const [x,y,z]=face.P.subarray(3*i,3*i+3);
    assert.ok(x>110.68&&x<113.34&&z> -556.44&&z< -549.66);
    ys.push(y);
  }
  assert.ok(Math.abs(Math.max(...ys)-29.58)<.001);
  for(const b of Object.values(cells)){
    assert.ok(b.P.every(Number.isFinite)&&b.U.every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  const pair=build();
  playhouses(pair.site,0,0,0,-Math.PI/2);
  assert.equal(pair.cells.white.ni,triangles*2*3);
  assert.equal(pair.walls.length,8);
});

test('two parked cars clear the barrier and trees retain their order outside the arches',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const before=items.slice();
  gateVerge(items,r);
  assert.equal(items.length,before.length);
  const cars=[];
  items.forEach((t,i)=>{
    assert.equal(t,before[i]);
    if(t.k===4&&t.x===103.01){
      assert.ok(!blocksTravelLane(t.x,t.z,roadH,t.s));
      cars.push(t.z);
    }
    if(t.k<3&&t.x>106&&t.z> -557&&t.z< -549.5)
      assert.ok(t.x<110.1||t.x>114.0);
  });
  assert.deepEqual(cars.sort(),[-537.9,-544.1]);
});
