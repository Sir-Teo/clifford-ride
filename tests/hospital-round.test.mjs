import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hospitalRound,roundBlocked,roundDriveKerb} from '../hospital-round.js';
import {hospitalBlocked,courtLift} from '../hospital-courts.js';
W.setData(data);W.prepRoads();
const tops=[920,921].map(i=>{
  const [st,floors,,name,ring,,part]=W.D.buildings[i],p=W.pts(ring);
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  return {p,st,name,lo,top:lo+part.height,floors};
});
const pen=new Proxy({},{get:()=>()=>{}});
const axis=-375.9,z0=-685.16;
for(const compact of [false,true])test('No. 1 drop-off geometry and parking in '+(compact?'compact':'full'),()=>{
  let triangles=0,glass=0,wards=0;
  const walls=[],solids=[],signs=[],levels=[];
  const plants=hospitalRound({...W,walls,tops,mats:{clinicNorth:true,clinicLink:true},compact,
    box(m,x,y,z,w,h,d,c,a=0,b=0){
      assert.ok([x,y,z,w,h,d,a,b].every(Number.isFinite)&&w>0&&h>0&&d>0);
      triangles+=12;
    },
    cyl(m,x,y,z,r,h,c,n){
      if(m==='clinicWater')levels.push(y+h);
      assert.ok(r>0&&h>0);
      triangles+=n*4;
    },
    solid(...s){solids.push(s)},
    sign(t,x,y,z,yaw,w,h,o){signs.push([t,x,z]);o.draw?.(pen,100,100)},
    buf(m){return {quad(a,b,c,d,n,uv,col,id){
      assert.ok([...a,...b,...c,...d,...uv.flat(),...col].every(Number.isFinite));
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
      if(m==='clinicLink')glass++;
      if(m==='hosp'){assert.ok(Number.isInteger(id));wards++}
      triangles+=2;
    }}}
  });
  assert.ok(triangles<15000,String(triangles));
  assert.ok(glass>200&&wards>=224);
  assert.equal(signs.filter(([t])=>t==='HOSPITAL').length,2);
  assert.ok(levels.length===3&&levels[2]>levels[1]&&levels[1]>levels[0]);
  assert.ok(walls.length>=16);
  for(const [x,z,X,Z] of walls){
    assert.ok(Math.abs(Math.hypot(x-axis,z-z0)-3.81)<.001);
    assert.ok(Math.hypot(x-X,z-Z)<1.5&&W.roadGap(x,z)>.65);
  }
  for(const [x,z,w,d] of solids)for(const X of [-w/2,w/2])for(const Z of [-d/2,d/2])
    assert.ok(W.roadGap(x+X,z+Z)>.29,JSON.stringify([x,z,w,d]));
  // Check even the longest parked van footprint at the approach.
  const cars=plants.filter(t=>t.k===4);
  assert.equal(cars.length,5);
  for(const {x,z,s} of cars)for(const a of [-1.08,1.08])for(const b of [-2.56,2.56]){
    const X=x+a*Math.cos(s)+b*Math.sin(s),Z=z-a*Math.sin(s)+b*Math.cos(s);
    assert.ok(W.roadGap(X,Z)>.2,JSON.stringify([X,Z]));
    assert.equal(courtLift(X,Z),.113);
  }
  assert.equal(plants.filter(p=>p.k===1).length,6);
});

test('original through roads stay continuous and pads no longer extend into the lane',()=>{
  const bays=W.D.bays.filter(([x,z])=>roundBlocked(x/10,z/10));
  assert.equal(bays.filter(([x])=>Math.abs(x+3780)<3).length,5);
  for(const [x,z] of bays)assert.ok(hospitalBlocked({x:x/10,z:z/10,k:4}));
  const cut=W.kerbCuts([]);
  assert.ok(cut(-378,-645,W.roads[608],0));
  assert.ok(cut(-376,-680.6,W.roads[609],0));
  assert.ok(!roundDriveKerb(609,-376,-675)&&!roundDriveKerb(608,-372,-645));
  for(const [X,Z] of [[-375,-664],[-375.1,-677.7],[-369,-677.91]])assert.equal(courtLift(X,Z),0);
  for(const [X,Z] of [[-375.9,-691.2],[-369.6,-685.3],[-382.1,-685.1]])assert.equal(courtLift(X,Z),.119);
});
