import test from 'node:test';
import assert from 'node:assert/strict';
import {drivingStreet,driver,driveStep,overlaps,schoolDrive} from '../player-drive.js';
import {motorRoad} from '../traffic-turns.js';
import {driveMix} from '../traffic-sound.js';
import {roadIndex} from '../navigation.js';

const car=()=>({x:0,z:0,v:0,h:0,steer:0});
const open=()=>true;
const gas={gas:1,steer:0,wet:0,brake:false};

test('substeps keep the same turning circle at 20, 60 and 120 fps',()=>{
  function course(fps){
    const c=car();
    for(let i=0;i<fps*3;i++)driveStep(c,1/fps,{...gas,steer:.41},open);
    return c;
  }
  const b=course(120);
  assert.ok(b.x>4&&b.h>.6&&b.v>11);
  assert.deepEqual(course(60),b);
  assert.deepEqual(course(20),b);
});

test('opposite pedal brakes before reversing and flips the turn around the rear axle',()=>{
  const c={...car(),v:10};
  const reverse={...gas,gas:-1,steer:1};
  driveStep(c,1,reverse,open);
  assert.ok(c.v>0&&c.v<2&&c.brake&&c.h>0);
  const heading=c.h;
  driveStep(c,2,reverse,open);
  assert.ok(!c.brake&&c.h<heading&&c.v===-6.4);
});

test('wet asphalt extends the braking distance and lowers the speed limit',()=>{
  const distance=[];
  for(const wet of [0,1]){
    const c={...car(),v:14};
    driveStep(c,3,{...gas,wet,brake:true},open);
    assert.equal(c.v,0);
    distance.push(-c.z);
    driveStep(c,8,{...gas,wet},open);
    assert.equal(c.v,19*(1-wet*.17));
  }
  assert.ok(distance[1]>distance[0]*1.25);
});

test('a kerb cannot be skipped at speed and reversing frees the car',()=>{
  const c={...car(),v:19};
  const pass=(x,z)=>z> -3;
  const d=driveStep(c,.4,gas,pass);
  assert.ok(c.brake&&c.v===0&&d>2.8&&d<3);
  driveStep(c,.5,{...gas,gas:-1},pass);
  assert.ok(c.z> -2.5&&c.v<0);
});

test('the full bus body and perpendicular vehicles obstruct the lane',()=>{
  const hit=o=>overlaps(0,0,0,1,.97,2.39,o);
  assert.ok(hit({x:0,z:6,h:0,bus:true}));
  assert.ok(!hit({x:0,z:6,h:0}));
  assert.ok(hit({x:3.1,z:0,h:Math.PI/2}));
  assert.ok(!hit({x:3.1,z:0,h:0}));
  assert.ok(!hit({x:3.5,z:2.7,h:Math.PI/4}));
});

test('parked position survives walking, checks both doors and respects unsafe exits',()=>{
  const road={p:[[240,-500],[240,0]],L:[0,500],len:500,w:11,c:4};
  const {nearRoad}=roadIndex([road]);
  let unsafe=false;
  const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},update(c){Object.assign(this.lighting,c)}};
  const o=driver({model,nearRoad,clearFoot:open,blocked:(x,z)=>unsafe||x<236.9,
    inWater:()=>false,ground:()=>2,lift:()=>0,surf:()=>2,veh:[],trafficOffset:(r,z,w)=>w});
  const player={...car(),dist:0};
  assert.ok(o.enter(player,schoolDrive,0));
  assert.equal(o.active,true);
  o.move(player,.9,gas,1);
  const saved={...o.car};
  assert.ok(player.dist>1&&player.z>schoolDrive.z);
  unsafe=true;
  assert.ok(!o.exit(player)&&o.active);
  unsafe=false;
  assert.ok(o.exit(player));
  assert.ok(player.x>saved.x+1.5&&!o.active&&model.root.visible);
  assert.equal(o.car.v,0);
  assert.ok(o.actor.parked);
  assert.equal(o.speedLimit({x:saved.x,z:saved.z-5},0,1,0),0);
  assert.equal(o.speedLimit({x:saved.x-4,z:saved.z},1,0,0),0);
  assert.ok(o.speedLimit({x:saved.x+4,z:saved.z-5},0,1,0)===Infinity);
  assert.ok(o.enter(player,player,0));
  assert.equal(player.z,saved.z);
  assert.equal(player.x,saved.x);
  o.park();
  assert.ok(o.enter(player,{x:251,z:-148},0));
  assert.ok(Math.abs(player.x-240)<4&&Math.abs(player.z+148)<1);
  assert.ok(!o.clear(256,-148,0));
});

test('upshifting drops engine pitch and rain increases rolling noise',()=>{
  const low=driveMix({v:5.95,throttle:1},0),high=driveMix({v:6.05,throttle:1},0);
  assert.ok(low.motor>high.motor&&high.tread>low.tread);
  assert.ok(driveMix({v:6.05,throttle:0},1).hiss>high.hiss);
  assert.ok(driveMix({v:6.05,brake:true,throttle:1},0).drive<high.drive);
});

test('residential service streets and their short links admit drivers without changing traffic routing',()=>{
  const service={w:4.6,c:7,len:90};
  assert(!motorRoad(service));
  assert(drivingStreet(service));
  assert(drivingStreet({...service,len:2}));
  for(const edge of [{len:0},{ramp:true},{w:3.44},{c:8},{c:9}]){
    assert(!drivingStreet({...service,...edge}));
  }
});

function streetDriver(trunk){
  const road={p:[[0,50],[0,-200]],L:[0,250],len:250,w:10,c:4};
  const {nearRoad}=roadIndex([road]);
  const player={...car(),dist:0,y:0};
  const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},update(){},select(){}};
  const access={nearby(){},reachable:open,starter:()=>({quick:true,k:0}),take:t=>({k:t.k}),leave(){}};
  const checks={blocks:0,ground:0};
  const d=driver({model,access,trunk,nearRoad,clearFoot:open,veh:[],blocked(){checks.blocks++;return false},
    inWater:()=>false,ground(){checks.ground++;return 0},lift:()=>0,surf:()=>0,trafficOffset:()=>0});
  return {d,player,access,checks};
}

test('a missed tap never starts a car, including a nearby car just left by the player',()=>{
  const {d,player,access}=streetDriver();
  const ray={};
  let hit;
  access.nearby=(p,own,r)=>{
    assert.equal(p,player);
    assert.equal(r,ray);
    return hit;
  };
  assert.equal(d.enter(player,player,0,ray),false);
  assert.equal(d.car,undefined);
  hit={x:1.8,z:0,h:0,k:4};
  assert.ok(d.enter(player,player,0,ray));
  assert.equal(d.car.k,4);
  assert.ok(d.exit(player));
  const parked=d.car;
  hit=undefined;
  assert.equal(d.nearby(player,ray),undefined);
  assert.equal(d.enter(player,player,0,ray),false);
  assert.equal(d.car,parked);
  assert.equal(d.active,false);
});

test('an empty patch beyond a railing cannot serve as a door or a shortcut back to the seat',()=>{
  const {d,player,access}=streetDriver();
  assert.ok(d.enter(player,player,0));
  const parked=d.car;
  access.reachable=(p,x,z,source)=>source===parked&&p.x<x;
  assert.ok(d.exit(player));
  assert.ok(player.x<parked.x);
  assert.equal(d.nearby(player),parked);
  player.x=parked.x+2;
  assert.equal(d.nearby(player),undefined);
  assert.equal(d.enter(player,player,0),false);
  assert.equal(d.car,parked);
  // With an unbroken line, ordinary Drive still resumes the same car.
  player.x=parked.x-5;
  assert.equal(d.nearby(player),parked);
  assert.ok(d.enter(player,player,0));
  assert.equal(player.x,parked.x);
  access.reachable=()=>false;
  assert.equal(d.exit(player),false);
  assert.equal(d.active,true);
});

test('a stationary follow arm keeps easing without tracing the same obstruction ray',()=>{
  const {d,player,checks}=streetDriver();
  assert.ok(d.enter(player,player,0));
  const camera=(aspect=.5,zoom=1)=>d.camera(.05,aspect,zoom);
  const first=camera(),before={...checks};
  for(let i=0;i<30;i++)camera();
  assert.equal(checks.blocks,before.blocks);
  assert.equal(checks.ground-before.ground,30); // still check height at the moving eye
  assert.ok(camera().z>first.z);
  const changed=f=>{
    const n=checks.blocks;f();assert.ok(checks.blocks>n+5);
  };
  changed(()=>camera(1.5));
  changed(()=>camera(1.5,1.1));
  d.orbitBy(40,0);
  changed(()=>camera(1.5,1.1));
  d.move(player,.05,gas,0);
  changed(()=>camera(1.5,1.1));
});

test('the market aisle joins both ways and still respects walls, water and its outer edge',()=>{
  const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},update(){}};
  const d=driver({model,veh:[],nearRoad:()=>null,clearFoot:open,
    blocked:(x,z)=>z< -19,inWater:(x,z)=>z>19,apronSurface:(x,z)=>x<4&&x> -4});
  for(const h of [0,Math.PI]){
    assert.ok(d.clear(0,0,h));
    assert.ok(!d.clear(4,0,h));
    assert.ok(!d.clear(0,-18,h));
    assert.ok(!d.clear(0,18,h));
  }
});

test('a traffic sweep matches checking every body on every substep including an approaching bus',()=>{
  const road={p:[[0,120],[0,-140]],L:[0,260],len:260,w:120,c:4};
  const {nearRoad}=roadIndex([road]);
  for(const v of [18,-6])for(const steer of [0,.4,-.65]){
    const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},axles:{rear:1.41},update(){},select(){}};
    const access={nearby:()=>({x:0,z:0,h:0,v,k:1}),take:t=>t};
    let reads=0;
    const veh=Array.from({length:29},()=>({get x(){reads++;return 85},z:0,h:1}));
    const bus={bus:true,x:null,z:-Math.sign(v)*11,h:0};
    veh.push(bus);
    const d=driver({model,veh,access,nearRoad,clearFoot:open,blocked:()=>false,
      inWater:()=>false,ground:()=>0,lift:()=>0,surf:()=>0});
    const player={...car(),dist:0};
    assert.ok(d.enter(player,player,0));
    const ref={...d.car},axes={...gas,gas:Math.sign(v),steer};
    let checked=0;
    for(let i=0;i<36;i++){
      if(i===1)bus.x=0;
      driveStep(ref,.05,axes,(x,z,h)=>{checked++;return d.clear(x,z,h)},1.41);
      reads=0;
      d.move(player,.05,axes,0);
      assert.equal(reads,29);
      for(const key of ['x','z','h','v','steer','brake'])assert.equal(d.car[key],ref[key]);
      if(!ref.v)break;
    }
    assert.ok(checked>6);
    if(!steer)assert.equal(ref.v,0);
  }
});

test('the measured support plane follows a parked car through a short reversal and a return to its seat',()=>{
  const {d,player,access}=streetDriver();
  access.nearby=()=>({x:0,z:0,h:0,k:1,support:{y:.2,pitch:.02,bank:-.01}});
  assert.ok(d.enter(player,player,0));
  assert.equal(d.car.y,.2);
  assert.equal(d.car.bank,-.01);
  assert.equal(d.car.pitch,.02);
  d.move(player,.3,{...gas,gas:-1},0);
  const first=d.car.y;
  assert.ok(first>.17&&first<.2);
  assert.ok(d.exit(player));
  access.nearby=()=>undefined;
  assert.ok(d.enter(player,player,0));
  assert.equal(d.car.y,first);
  d.move(player,1.3,gas,0);
  assert.equal(d.car.y,0);
  assert.equal(d.car.pitch,0);
  assert.equal(d.car.bank,0);
});

test('the initial chase view avoids low branches but keeps a clear centre if all sides are leafy',()=>{
  for(const enclosed of [false,true]){
    const {d,player,access}=streetDriver((x,z,branches)=>
      branches&&(enclosed||Math.hypot(x-1.2,z-6)<1));
    access.nearby=()=>({x:0,z:0,h:0,k:1});
    assert(d.enter(player,player,0));
    const eye=d.camera(.05,1.6,1);
    assert.ok(enclosed?Math.abs(eye.x)<.01:eye.x< -3);
    assert.ok(enclosed?eye.z>5&&eye.z<5.5:eye.z>6);
    if(enclosed){
      for(let i=0;i<30;i++)d.camera(.05,.46,1);
      assert.ok(d.camera(.05,.46,1).z>9);
      assert.equal(d.camera(.05,1.6,1).z,eye.z);
    }
    d.car.v=1;
    if(enclosed)assert.ok(d.camera(.05,1.6,1).z>eye.z);
  }
});

test('the portrait chase camera clears a trunk behind the bay, then eases out again',()=>{
  let probes=0;
  const {d,player}=streetDriver((x,z)=>{probes++;return Math.abs(z-7)<.9});
  assert(d.enter(player,player,0));
  const pose=()=>d.camera(.05,.46,1);
  const first=pose(),n=probes;
  assert(first.z>4.5&&first.z<6.1);
  assert(n>0&&n<=3);
  for(let i=0;i<30;i++)pose();
  assert.equal(probes,n);
  d.car.z=-10;
  const next=pose().z+10;
  assert(next>first.z&&next<8);
  for(let i=0;i<30;i++)pose();
  assert(pose().z+10>9);
});

test('steering at rest follows the rack without probing a stationary body',()=>{
  const c=car();
  const blocked=()=>assert.fail('stationary probe');
  for(const wet of [0,1]){
    c.steer=0;
    for(let i=0;i<7;i++){
      assert.equal(driveStep(c,.05,{...gas,wet,brake:true,steer:1},blocked),0);
      assert.equal(c.brake,true);
      assert.ok(Math.abs(c.steer-Math.min(.225,.0395*(i+1)))<1e-12);
    }
    driveStep(c,.05,{...gas,gas:0,wet},blocked);
    assert.equal(c.brake,false);
    assert.ok(Math.abs(c.steer-.1645)<1e-12);
    assert.equal(c.v,0);
  }
});

test('a pickup bookmark transfers only the original bay within URL rounding tolerance',()=>{
  for(const [x,kind,expected] of [[.0006,'parked',5],[.003,'parked',0],[0,'traffic',0],[2.91,'parked',0]]){
    const {d,player,access}=streetDriver();
    access.nearby=()=>({x,z:0,h:0,k:5,[kind]:{}});
    assert.ok(d.enter(player,{x:0,z:0,h:0,drive:true},0));
    assert.equal(d.car.k,expected);
    assert.equal(d.car.v,0);
  }
});

test('an aisle turn preserves starting clearance until the last bumper joins the road',()=>{
  const model={halfWidth:.97,halfLength:2.39,root:{},lighting:{},update(){},select(){}};
  const access={nearby:()=>({...car(),k:1}),take:t=>t};
  const {nearRoad}=roadIndex([{p:[[-20,-10],[20,-10]],L:[0,40],len:40,w:6,c:4}]);
  const d=driver({model,access,veh:[],nearRoad,clearFoot:open,blocked:()=>false,
    inWater:()=>false,ground:()=>0,lift:()=>0,surf:()=>0,apronSurface:(x,z)=>Math.abs(x)<3&&z<=0&&z>=-8});
  const player={...car(),dist:0};
  assert.ok(d.enter(player,player,0));
  assert.ok(d.clear(0,-4,0,true));
  assert.ok(d.clear(4,-4,0));
  assert.ok(d.clear(0,-8,0,true));
  assert.ok(d.clear(4,-4,0));
  assert.ok(d.clear(0,-10,0,true));
  assert.ok(!d.clear(4,-4,0));
  assert.ok(d.clear(0,-4,0));
});
