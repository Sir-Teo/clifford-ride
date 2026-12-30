import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {luyiGate,gateVerge} from '../luyi-gate.js';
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

test('the north gate keeps both travel lanes open and an unobstructed pedestrian return',()=>{
  const {site,boxes,walls,panels}=build();
  luyiGate(site);
  const hours=panels.filter(p=>Array.isArray(p[0]));
  assert.equal(hours.length,2);
  assert.deepEqual(hours[0][0],['闸口开放时间','07:15-08:30','18:00-19:30']);
  assert.ok(panels.some(p=>p[0]==='祈福千色园'));
  const raised=boxes.filter(b=>b[5]===.36);
  assert.equal(raised.length,20);
  assert.equal(boxes.filter(b=>b[5]===.306&&b[4]===.086&&b[1]>103).length,5);
  assert.equal(boxes.filter(b=>b[7]==='#828584').length,12);
  assert.equal(boxes.filter(b=>b[7]==='#14504a').length,1);
  assert.equal(boxes.filter(b=>b[4]===.66&&b[5]===.032).length,2);
  for(const [x,z,w,d] of walls)
    if(z-d/2< -570&&z+d/2> -580)assert.ok(Math.abs(x-105)>w/2+.4);
  for(const [x,z,w,d]of walls){
    if(z< -565){
      for(const end of [z-d/2,z+d/2]){
        const cx=99.7-(end+554.6)*.2/42.9;
        assert.ok(Math.abs(x-cx)-w/2>3.5);
      }
    }
    if(x>105)assert.ok(z+d/2< -565.5||z-d/2> -563.04);
  }
  assert.equal(walls.filter(([,z,,d])=>z===-574.6&&d>8).length,2);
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
