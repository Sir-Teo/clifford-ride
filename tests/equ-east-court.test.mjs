import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {equPaths} from '../equ-paths.js';
import {equGardens} from '../equ-gardens.js';
import {equCars} from '../equ-parking.js';
import {courtBuilding,drawEastCourt,eastCourtLift} from '../equ-east-court.js';
W.setData(data);
W.prepRoads();

test('the brick return links 681 to the shared walk around a planted island',()=>{
  const sites=W.D.equ.sites,paths=equPaths(sites,W.ground,W.roads);
  const cars=equCars(sites,W.ground,W.roads,paths);
  const plants=equGardens(sites,W.ground,W.roads,cars,paths);
  const trees=plants.filter(t=>t.x>=383&&t.x<390&&t.z>153&&t.z<169&&t.k<2);
  assert.equal(trees.length,2);
  assert.ok(trees.every(t=>!eastCourtLift(t.x,t.z)));
  for(const [x,z,X,Z] of [[372.4,150.4,394.98,150.4],[380,150.4,380,171],[380,171,394.98,171]]){
    for(let i=0;i<=50;i++){
      const u=x+(X-x)*i/50,v=z+(Z-z)*i/50;
      assert.ok(paths.lift(u,v)>.07);
      for(const t of trees)assert.ok(Math.hypot(t.x-u,t.z-v)>2.3);
      for(const c of cars)assert.ok(Math.hypot(c.x-u,c.z-v)>3.4);
    }
  }
});

test('the 674 roundel follows the slope through the junction in one paving material',()=>{
  const b=new W.Buf();
  drawEastCourt({ground:W.ground,buf:name=>{assert.equal(name,'pave');return b}},W.lin);
  const [x,z]=W.roads[674].p[0];
  assert.equal(eastCourtLift(x,z),.17);
  assert.equal(eastCourtLift(x+4.6,z),0);
  assert.ok(b.ni>0&&b.ni/3<950);
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
});

test('the roof north of the court leaves room for both walks and all parking',()=>{
  const sites=W.D.equ.sites,paths=equPaths(sites,W.ground,W.roads);
  const cars=equCars(sites,W.ground,W.roads,paths),walls=[],b=new W.Buf();
  const roof=courtBuilding({walls,buf:()=>b,ground:W.ground},W.lin);
  assert.equal(walls.length,4);
  assert.ok(b.ni/3<250&&b.P.subarray(0,b.nv*3).every(Number.isFinite));
  assert.ok(W.inside(roof.p,382.7,143.35));
  for(const t of [...cars,...equGardens(sites,W.ground,W.roads,cars,paths)]){
    const pad=t.k===4?3:.55;
    assert.ok(t.x<377.6-pad||t.x>387.8+pad||t.z<138.45-pad||t.z>148.26+pad);
  }
  for(const [x,z,X,Z] of walls)for(let i=0;i<=20;i++){
    const u=x+(X-x)*i/20,v=z+(Z-z)*i/20;
    assert.ok(paths.clear(u,v,.24)&&!eastCourtLift(u,v));
  }
});

test('the two court cars share paving with the apartment walk and the island return',()=>{
  const sites=W.D.equ.sites,paths=equPaths(sites,W.ground,W.roads);
  const cars=equCars(sites,W.ground,W.roads,paths).filter(t=>eastCourtLift(t.x,t.z));
  assert.deepEqual(cars.map(t=>t.z),[156.4,163.27]);
  for(const {x,z} of cars)for(const a of [-1.2,1.2])for(const b of [-2.6,2.6])
    assert.equal(eastCourtLift(x+a,z+b),.092);
  for(let x=372.4;x<380;x+=.04)assert.ok(paths.lift(x,159.83)>.07);
  const b=new W.Buf();
  drawEastCourt({ground:W.ground,buf:()=>b},W.lin);
  assert.ok(b.ni/3<=636);
  let apron=0;
  for(let i=0;i<b.ni;i+=3){
    const t=Array.from(b.I.subarray(i,i+3),j=>b.P.subarray(3*j,3*j+3));
    if(t[0][0]<370)continue;
    const [x,y,z]=[0,1,2].map(d=>(t[0][d]+t[1][d]+t[2][d])/3);
    assert.ok(Math.abs(y-W.ground(x,z)-eastCourtLift(x,z))<.015);
    if(x>373&&x<377.25&&z>151.52&&z<168.84)apron++;
  }
  assert.ok(apron>0);
});
