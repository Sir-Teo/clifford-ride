import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {junctionController,phase} from '../fuhua-junction.js';
import {roadFollower} from '../follower.js';
import {motorRoad,turnSpeed,travel} from '../traffic-turns.js';
import {queueSpeed} from '../navigation.js';
import {laneTarget} from '../junction-path.js';
import {makeLife} from '../life.js';

W.setData(data);
W.prepRoads();
const advance=roadFollower(W.roads);
const gap=(leg,f,front)=>(leg.d-f.d)*leg.dir-front;

test('the five measured stop lines and their lights stay in phase across the minute boundary',()=>{
  const ctrl=junctionController(W.roads);
  assert.deepEqual(ctrl.legs.map(l=>[l.road,l.dir]),[[333,1],[724,1],[245,1],[245,-1],[614,1]]);
  for(const l of ctrl.legs){
    assert.ok(Math.abs(W.at(l.r,l.d)[l.axis]-l.line)<.001);
    assert.ok(Math.abs(l.cross-l.line)>2.9);
  }
  for(const axis of [0,1])for(const color of ['green','amber','red'])
    ctrl.signals.push({axis,color,mat:{}});
  for(let t=0;t<=62;t++){
    ctrl.update(t===0?0:1);
    for(const {mat,axis,color} of ctrl.signals)
      assert.equal(mat.emissiveIntensity>1,color===phase(t,axis));
    assert.ok(ctrl.light(0)==='red'||ctrl.light(1)==='red');
    if(t%30>=24)assert.equal(ctrl.light(0)+ctrl.light(1),'redred');
  }
});

test('on amber, brake well before the line and let committed traffic clear on red',()=>{
  for(const leg of W.fuhuaJunction.legs){
    const ctrl=junctionController(W.roads);
    ctrl.update(leg.axis?51:21);
    const front=leg.road===614?.85:2.5;
    const driver={r:leg.r,dir:leg.dir,x:leg.x,z:leg.z,v:6};
    const place=distance=>{driver.d=leg.d-leg.dir*(distance+front)};
    place(18);
    assert.ok(Number.isFinite(ctrl.limit(driver,front)));
    place(1.5);
    assert.equal(ctrl.limit(driver,front),Infinity);
    place(-.2);
    ctrl.update(3);
    assert.equal(ctrl.light(leg.axis),'red');
    assert.equal(ctrl.limit(driver,front),Infinity);
    place(.3);
    assert.equal(ctrl.limit(driver,front),0);
    driver.dir*=-1;
    assert.equal(ctrl.limit(driver,front),Infinity);
  }
});

function driver(leg,bus,distance,random){
  const front=bus?5.3:2.5,sp=bus?7:9.8;
  const f={r:leg.r,dir:leg.dir,d:leg.d-leg.dir*(front+distance),bus,v:sp,sp,front};
  turnSpeed(f,advance,random);
  const [x,z,u,v]=laneTarget(f);
  return Object.assign(f,{x,z,h:Math.atan2(u,v)});
}

// Same acceleration, station advance and position smoothing as app.js.
// The leader plans the first legal turn and the following car goes straight.
function step(ctrl,f,dt,other){
  const random=other?()=>.99:()=>0;
  const queue=other?queueSpeed(f,other,Math.sin(f.h),Math.cos(f.h)):Infinity;
  const limit=Math.min(f.sp,queue,turnSpeed(f,advance,random),ctrl.limit(f,f.front));
  f.v+=Math.max(-7*dt,Math.min(2.4*dt,limit-f.v));
  assert.ok(travel(f,f.v*dt,advance,random));
  const [x,z,u,v]=laneTarget(f),k=1-Math.exp(-5*dt);
  f.x+=(x-f.x)*k;f.z+=(z-f.z)*k;
  const error=Math.atan2(u,v)-f.h;
  f.h+=Math.atan2(Math.sin(error),Math.cos(error))*k;
}

function scooter(leg,ctrl,distance,veh=[]){
  const life=makeLife({S:new T.Scene(),touch:true,W:{roads:[leg.r],at:W.at,fuhuaJunction:ctrl},
    advance,blocked:()=>false,surf:()=>0,veh,dodge:(x,z)=>[x,z],
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  const rider=life.people.find(p=>p.rider);
  life.people.splice(0,life.people.length,rider);
  const d=leg.d-leg.dir*distance;
  const [x,z,u,v]=W.at(leg.r,d);
  Object.assign(rider,{r:leg.r,d,dir:leg.dir,x,z,h:Math.atan2(u*leg.dir,v*leg.dir),v:6.8,sp:6.8});
  const tick=()=>{
    ctrl.update(1/60);
    life.update(1/60,leg.x+60,leg.z,true,0,null);
  };
  return {rider,tick};
}

for(const leg of W.fuhuaJunction.legs){
  const id=leg.road+' direction '+leg.dir;
  if(motorRoad(leg.r))test(id+' brakes, keeps a queue and releases the planned turn',()=>{
    for(const bus of [false,true])for(const hz of [20,60]){
      const ctrl=junctionController(W.roads);
      ctrl.update(leg.axis?14:44);
      const lead=driver(leg,bus,22,()=>0),tail=driver(leg,false,41,()=>.99);
      const plan=lead.plan;
      assert.ok(plan.side);
      for(let i=0;i<14*hz;i++){
        ctrl.update(1/hz);
        step(ctrl,lead,1/hz);step(ctrl,tail,1/hz,lead);
        assert.ok(gap(leg,lead,lead.front)>0);
        assert.ok(Math.hypot(lead.x-tail.x,lead.z-tail.z)>lead.front+tail.front);
      }
      assert.equal(lead.plan,plan);
      assert.ok(lead.v<.01&&tail.v<.01&&gap(leg,lead,lead.front)<.55);
      let turned=false;
      for(let i=0;i<12*hz;i++){
        ctrl.update(1/hz);
        step(ctrl,lead,1/hz);step(ctrl,tail,1/hz,lead);
        // A tight turn from 333 onto 245 can be followed immediately
        // by a second turn onto 724, only 10.6 metres further along.
        if(!turned&&lead.r!==leg.r){
          assert.equal(lead.r.i,plan.next.r.i);
          assert.equal(lead.dir,plan.next.dir);
          turned=true;
        }
      }
      assert.ok(turned);
      assert.ok(gap(leg,tail,tail.front)<0);
    }
  });

  test(id+' scooters braking on amber stay behind the line until green',()=>{
    const ctrl=junctionController(W.roads);
    ctrl.update(leg.axis?51:21);
    const {rider,tick}=scooter(leg,ctrl,24.5+.85);
    for(let i=0;i<8*60;i++){
      tick();
      assert.ok(gap(leg,rider,.85)>0,'a scooter ran the red light');
    }
    assert.ok(rider.v<.01&&rider.braking>0&&gap(leg,rider,.85)<.55);
    ctrl.update(31);
    for(let i=0;i<60;i++)tick();
    assert.ok(gap(leg,rider,.85)<0&&rider.v>3);
  });
}

for(const type of ['bus','car'])test('a scooter queues behind a stopped '+type+' on 福华路, then rolls on',()=>{
  const ctrl=junctionController(W.roads);
  const leg=ctrl.legs.find(l=>l.road===245&&l.dir===1);
  const lead=driver(leg,type==='bus',.52,()=>.99),veh=[lead];
  lead.v=0;
  const {rider,tick}=scooter(leg,ctrl,28,veh);
  for(let i=0;i<9*60;i++){
    tick();
    const along=(lead.x-rider.x)*Math.sin(lead.h)+(lead.z-rider.z)*Math.cos(lead.h);
    assert.ok(along>lead.front+.85,'wheel crossed the rear bumper at '+along);
  }
  assert.ok(rider.v<.01&&rider.braking>0);
  veh.length=0;
  ctrl.update(21);
  for(let i=0;i<3*60;i++)tick();
  assert.ok(gap(leg,rider,.85)<0);
});
