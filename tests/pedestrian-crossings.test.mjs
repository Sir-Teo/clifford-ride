import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import {queueSpeed} from '../navigation.js';
import {zebraLimit,pedestrianCrossings} from '../pedestrian-crossings.js';

const road={c:5,w:11,s:true,len:200};
const world={roads:[road],at:(_,d)=>[0,d-100,0,1]};
const observer={x:2,z:21,v:0,h:0};
function scene(veh=[],dir=1,side=1){
  const sites=new Map([[road,[100]]]);
  const life=makeLife({sites,S:new T.Scene(),touch:true,W:world,
    advance:(o,d)=>{o.d+=d*o.dir;return true},
    surf:x=>Math.abs(x)<5.5?0:.11,blocked:()=>false,veh,
    dodge:(x,z)=>[x,z],scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  const walker=life.people[2],scooter=life.people[26];
  life.people.splice(0,life.people.length,walker);
  Object.assign(walker,{r:road,side,dir,d:100-.2*dir,sp:1.25,s:1});
  return {walker,scooter,life,active:life.zebras.active,step:(dt,bike=observer)=>
    life.update(dt,bike.x,bike.z,true,26,bike)};
}

test('walk from either pavement, turn, wait, cross once and continue on the other side',()=>{
  for(const dir of [-1,1])for(const side of [-1,1]){
    const {walker:o,step,active}=scene([],dir,side);
    let waited=0,crossed=0,last;
    for(let i=0;i<330;i++){
      step(.05);
      if(last)assert(Math.hypot(o.x-last.x,o.z-last.z)<=.101);
      last={x:o.x,z:o.z};
      if(o.cross){
        assert.equal(o.d,100);
        assert.equal(active.length,1);
        if(o.cross.started)crossed++;
        else{
          waited++;
          assert(Math.abs(o.x)>6);
        }
      }
      if(Math.abs(o.x)<5.5)assert(Math.abs(o.z)<.03);
    }
    assert(waited*.05>=.6 && crossed*.05>10 && crossed*.05<12);
    assert.equal(o.side,-side);
    assert(o.x*side>6.5 && o.z*dir>4);
    assert.equal(active.length,0);
  }
});

test('drivers on both approaches hold back through the whole walk and then leave',()=>{
  for(const dt of [.016,.025,.05]){
    const fleet=[{bus:true,x:-2,z:-24,h:0,dir:1,v:7,r:road},{x:2,z:25,h:Math.PI,dir:-1,v:9,r:road}];
    const {walker,active,step}=scene(fleet);
    let stopped=0;
    for(const f of fleet)f.target=f.z;
    for(let t=0;t<18;t+=dt){
      for(const f of fleet){
        const front=f.bus?5.3:2.5;
        const limit=zebraLimit(active,f,0,f.dir,front,f.bus?1.25:1,7);
        const desired=Math.min(limit,f.bus?7:9);
        f.v+=Math.max(-7*dt,Math.min(2.4*dt,desired-f.v));
        f.target+=dt*f.v*f.dir;
        f.z+=(f.target-f.z)*(1-Math.exp(-5*dt));
        if(walker.cross?.started){
          assert(-f.z*f.dir-front>=1.6,'front bumper stays outside the paint');
          if(f.v<.1)stopped+=dt;
        }
      }
      step(dt);
    }
    assert(stopped>10);
    assert(fleet.every(f=>f.z*f.dir>10));
  }
});

test('a bus on the stripes clears its tail before a pedestrian can step out',()=>{
  const bus={x:-2,z:-4,h:0,v:7,r:road,bus:true};
  const {step,walker,active}=scene([bus]);
  for(let i=0;i<40;i++){
    step(.05);
    assert.equal(zebraLimit(active,bus,0,1,5.3,1.25,7),Infinity);
    if(bus.z<=6.1)assert(!walker.cross?.started);
    bus.z+=.35;
  }
  assert(walker.cross.started);
});

test('a manually ridden bike can pass, a blocked crossing is abandoned, and the map clears reservations',()=>{
  const bike={x:2,z:13,v:6,h:0};
  const {step,walker,active,life}=scene();
  for(let i=0;i<22;i++)step(.05,bike);
  assert(walker.cross && !walker.cross.started);
  Object.assign(bike,{z:0,v:0});
  for(let i=0;i<180;i++)step(.05,bike);
  assert.equal(active.length,0);
  assert(walker.x< -6 && walker.z>1);
  Object.assign(walker,{d:99.9,z:-.1});
  for(let i=0;i<30;i++)step(.05);
  assert(walker.cross?.started);
  life.update(.05,2,21,false,0);
  assert.equal(active.length,0);
  assert.equal(walker.r,null);
});

test('scooters stop before a walker and resume after the far kerb',()=>{
  const {life,step,walker,scooter}=scene();
  life.people.push(scooter);
  Object.assign(scooter,{r:road,dir:1,d:80,sp:6});
  let stopped=0;
  for(let i=0;i<360;i++){
    step(.05);
    if(walker.cross?.started){
      assert(scooter.z< -2);
      if(scooter.v<.05)stopped++;
    }
  }
  assert(stopped>40 && scooter.z>8);
});

test('a neighbouring parallel lane beyond the kerb stays clear',()=>{
  const {active,step}=scene();
  for(let i=0;i<35;i++)step(.05);
  assert.equal(active.length,1);
  assert.equal(zebraLimit(active,{x:9,z:-7,v:5},0,1,2.5,1,7),Infinity);
  assert.equal(zebraLimit(active,{x:0,z:-7,v:5},1,0,2.5,1,7),Infinity);
  assert.equal(zebraLimit(active,{x:0,z:-3.2,v:5},0,1,1,.4,5),0);
});

test('cars and buses keep bumper space behind a stopped bus or car',()=>{
  for(const dt of [.016,.025,.05])for(const bus of [false,true])for(const leader of [false,true]){
    const f={x:0,z:-32,h:0,v:bus?7:10,bus};
    const ahead={x:0,z:0,h:0,bus:leader};
    let target=f.z,closest=Infinity;
    for(let t=0;t<13;t+=dt){
      if(t>9)ahead.z+=dt*5;
      const v=Math.min(bus?7:10,queueSpeed(f,ahead,0,1));
      f.v+=Math.max(-7*dt,Math.min(2.4*dt,v-f.v));
      target+=dt*f.v;
      f.z+=(target-f.z)*(1-Math.exp(-5*dt));
      closest=Math.min(closest,ahead.z-f.z-(bus?5.3:2.5)-(leader?5.3:2.5));
      if(t>8 && t<9)assert(f.v<.1);
    }
    assert(closest>.8 && f.v>3);
    assert.equal(queueSpeed(f,{...ahead,x:3},0,1),Infinity);
    assert.equal(queueSpeed(f,{...ahead,h:Math.PI},0,1),Infinity);
  }
});

test('an isolated stripe on a divided avenue never seeds a walker into median parking',()=>{
  const r={i:18,w:10.6,len:716};
  const crossing=pedestrianCrossings(new Map([[r,[14.5,705.99]]]),world.at);
  assert.equal(crossing.place({i:2},0,-60,5,[]),false);
});

test('stationary pairs leave the far landing free on either pavement',()=>{
  // The west checkpoint zebra is 12 cm from a possible pair midpoint.
  // Offer a single place on a short pavement to exercise both decisions.
  for(const mark of [6.12,5.88,9]){
    const r={...road,len:16};
    const life=makeLife({sites:new Map([[r,[mark]]]),S:new T.Scene(),touch:true,
      W:{...world,roads:[r]},advance:()=>true,surf:()=>0,blocked:()=>false,veh:[],
      dodge:(x,z)=>[x,z],scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
    const pair=life.people.slice(0,2);
    life.people.splice(0,life.people.length,...pair);
    life.update(.05,0,-60,true,26,null);
    assert.ok(pair.every(o=>o.chat));
    if(mark===9)assert.ok(pair.every(o=>o.r===r&&o.d===6));
    else assert.ok(pair.every(o=>!o.r));
  }
});
