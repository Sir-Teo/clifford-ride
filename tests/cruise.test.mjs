import test from 'node:test';
import assert from 'node:assert/strict';
import {blocksTravelLane,narrowLaneTarget,spatialHash,vehicleContact,crossingAhead,besideVehicle,clearMutualWait,yieldAtCrossing} from '../navigation.js';

test('a parking space clear of one arm can obstruct the next arm of the hospital bend',()=>{
  const roads=spatialHash(24);
  const a=[-198.8,-739.5],b=[-280.1,-739.1],c=[-280.3,-770.3];
  const road={c:7,w:5.5,len:143.7};
  roads.put(-300,-780,-190,-730,[a,b,road]);
  assert.equal(blocksTravelLane(-279.3,-742,roads),false);
  roads.put(-300,-780,-190,-730,[b,c,road]);
  assert.equal(blocksTravelLane(-279.3,-742,roads),true);
  assert.equal(blocksTravelLane(-277.2,-749.1,roads),false);
});

function parking(...cars) {
  const things=spatialHash(8);
  for(const [x,z,s] of cars)things.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,s,k:4});
  return things;
}

test('an angled car across an index cell boundary leaves a safe riding target',()=>{
  // Ride north along x=7.5, with a car parked 3 m to the right.
  const x=7.5,z=4,heading=Math.PI/3;
  const things=parking([x+3,z,heading]);
  assert.equal(things.get(x,z).length,0);
  const [X,Z]=narrowLaneTarget(x,z,0,-1,1.1,5.5,things);
  const carEdge=x+3-2.6*Math.sin(heading)-1.2*Math.cos(heading);
  assert.ok(carEdge-X>=.45-1e-8);
  assert.ok(X>=x-2.75+.6);
  assert.equal(Z,z);
});

test('a parked car behind the turn does not displace an open lane',()=>{
  const [X,Z]=narrowLaneTarget(0,0,1,0,.92,4.6,parking([-7,2,0]));
  assert.equal(X,0);
  assert.equal(Z,.92);
});

test('opposing rows leave the target on the road, independent of insertion order',()=>{
  const rows=[[0,2.8,0],[0,-2.8,Math.PI]];
  for(const cars of [rows,[...rows].reverse()]){
    const [X,Z]=narrowLaneTarget(0,0,1,0,1.1,5.5,parking(...cars));
    assert.equal(X,0);
    assert.ok(Math.abs(Z)<1e-8);
  }
});

test('bumper contacts move the rider out through the nearest face at any heading',()=>{
  for(const bus of [false,true])for(const h of [0,.23,Math.PI/2,Math.PI,-1.8]){
    const car={x:-175,z:-597,h,bus};
    const hl=bus?5.7:2.6, hw=bus?1.6:1.3, s=Math.sin(h), c=Math.cos(h);
    const point=(l,w)=>[car.x+s*l+c*w,car.z+c*l-s*w];
    for(const dir of [-1,1]){
      const bumper=point(dir*(hl-.05),.25);
      const side=point(.4,dir*(hw-.1));
      for(const [before,expected] of [[bumper,point(dir*hl,.25)],[side,point(.4,dir*hw)]]){
        const [x,z]=vehicleContact(...before,car);
        assert(Math.hypot(x-expected[0],z-expected[1])<1e-8);
        assert(Math.hypot(x-before[0],z-before[1])<.11);
      }
      assert.equal(vehicleContact(...point(dir*(hl+.01),0),car),null);
      assert.equal(vehicleContact(...point(0,dir*(hw+.01)),car),null);
    }
  }
});

test('an eastbound driver sees a bike turning across the south shore approach',()=>{
  const car={x:221.4,z:872.2,v:8.18};
  const bike={x:232.26,z:869.85,h:-1.92,v:2.96};
  assert(Math.abs(bike.z-car.z)>1.9);
  assert(crossingAhead(car,bike,1,0));
  assert(!crossingAhead(car,{...bike,h:-Math.PI/2},1,0),'staying in a parallel lane');
  assert(!crossingAhead(car,{...bike,h:-1.2},1,0),'turning away');
  assert(!crossingAhead(car,{...bike,x:215},1,0),'already behind the driver');
  assert(!crossingAhead({...car,v:0},{...bike,h:Math.PI/2},1,0),'separating');
  assert(!crossingAhead({...car,v:1},bike,1,0),'outside the prediction window');
  // Rotate the same encounter by 90 degrees.
  assert(crossingAhead({x:-car.z,z:car.x,v:car.v},
    {x:-bike.z,z:bike.x,h:bike.h+Math.PI/2,v:bike.v},0,1));
});

test('a guided rider brakes for crossing buses and lets the tail clear',()=>{
  // Replayed encounters on the lake and hilltop approaches and near the mall.
  const cases=[
    [{x:110.75,z:851.26,h:Math.PI/2,v:4.58},{x:115.86,z:847.04,h:3.08,v:5.26}],
    [{x:1172.97,z:136.34,h:Math.PI,v:7},{x:1175.6,z:130.02,h:-1.63,v:4.98}],
    [{x:587.22,z:-1006.15,h:1.27,v:2.47},{x:592.03,z:-1000.67,h:-.16,v:5.01}]
  ];
  for(const [car,bike] of cases){
    car.bus=true;
    assert(yieldAtCrossing(car,bike));
    assert(!yieldAtCrossing(car,{...bike,h:bike.h+Math.PI}));
    const fx=Math.sin(car.h),fz=Math.cos(car.h);
    const passed={...car,x:car.x+16*fx,z:car.z+16*fz};
    assert(!yieldAtCrossing(passed,bike));
  }
  const bus={x:0,z:0,v:0,h:Math.PI/2,bus:true};
  assert(besideVehicle(bus,{x:3,z:-1.6},1,0));
  assert(!besideVehicle(bus,{x:6,z:-1.6},1,0));
  assert(!besideVehicle(bus,{x:3,z:0},1,0));
  assert(!yieldAtCrossing(bus,{x:0,z:3,h:Math.PI/2,v:5}),'parallel');
});

test('a rider partly across a stopped bumper finishes crossing',()=>{
  const bike={x:-126.8,z:-246.55,h:-Math.PI/2,v:0};
  const bus={x:-127.59,z:-240.85,h:Math.PI,v:0,bus:true};
  assert(!yieldAtCrossing(bus,bike));
  assert(!besideVehicle(bus,bike,0,-1));
  const car={x:0,z:0,h:0,v:0,bus:false};
  assert(!yieldAtCrossing(car,{x:.4,z:2.6,h:-Math.PI/2,v:0}));
  assert(besideVehicle(car,{x:1.3,z:2},0,1));
  assert(!besideVehicle(car,{x:.2,z:2.7},0,1));
});

test('traffic checks both ends of the vehicle during a crossing',()=>{
  const bus={x:0,z:0,h:0,bus:true,v:8};
  const cyclist=(x,z)=>({x,z,h:-Math.PI/2,v:5});
  // At centre alignment the rider is already 3 m clear on the far side.
  // The front of the bus reaches the crossing 0.71 seconds earlier.
  assert(crossingAhead(bus,cyclist(3,9.6),0,1));
  // The front has passed when this rider arrives but the tail has not.
  assert(crossingAhead(bus,cyclist(6,5),0,1));
  assert(!crossingAhead({...bus,bus:false},cyclist(7,5),0,1),'shorter car clears the rider');
  assert(!crossingAhead(bus,cyclist(3,16),0,1),'rider clears before the nose');
  assert(!crossingAhead(bus,cyclist(10,11),0,1),'outside the 1.5 s horizon');
  assert(!crossingAhead(bus,cyclist(-3,9.6),0,1),'moving away');
});

test('cars wait behind a parallel rider before the lane narrows',()=>{
  const r={i:192};
  const car={x:0,z:0,v:7,r};
  const bike={x:2.4,z:8,h:Math.PI,v:4,on:{r}};
  assert(crossingAhead(car,bike,0,1));
  assert(!crossingAhead(car,{...bike,on:{r:{i:193}}},0,1),'neighbouring road');
  assert(!crossingAhead(car,{...bike,x:4},0,1),'room to pass');
  assert(!crossingAhead(car,{...bike,h:0},0,1),'opposite lane');
});

test('a rider waits outside a nearly flush bumper while the driver clears the crossing',()=>{
  for(const bus of [false,true]){
    const car={x:0,z:0,v:0,h:0,bus};
    const length=bus?5.7:2.6;
    for(const side of [-1,1]){
      const bike={x:side*2.5,z:length-.005,v:1.8,h:-side*Math.PI/2};
      assert(yieldAtCrossing(car,bike));
      assert(besideVehicle(car,bike,0,1));
      const clear={...bike,z:length+.5};
      assert(!yieldAtCrossing(car,clear));
      assert(!besideVehicle(car,clear,0,1));
    }
  }
});

test('only a sustained mutual stop clears an oblique crossing',()=>{
  for(const bus of [false,true])for(const dt of [.016,.025,.05]){
    const r={len:40,p:[[0,-20],[0,20]],L:[0,40]};
    const car={x:0,z:0,h:0,v:0,bus,wait:0,r,d:20,dir:1};
    const bike={x:1.8,z:bus?6:3.1,h:-Math.PI/4,v:0};
    assert(yieldAtCrossing(car,bike));
    assert(!besideVehicle(car,bike,0,1),'bumper has not reached the rider');
    assert(!clearMutualWait({...car,d:39,wait:2.999},bike,true,dt),'possible turn ahead');
    assert(!clearMutualWait({...car,h:.025,wait:2.999},bike,true,dt),'still turning');
    for(let i=0;i<2.9/dt;i++)assert(!clearMutualWait(car,bike,true,dt));
    for(let i=0;i<.2/dt;i++)clearMutualWait(car,bike,true,dt);
    car.v=.2;
    assert(clearMutualWait(car,bike,true,dt),'allow acceleration');
    for(const [rider,auto] of [[bike,false],[{...bike,v:1},true],[{...bike,x:.5},true]]){
      assert(!clearMutualWait({...car},rider,auto,dt));
    }
    car.z=13;
    assert(!clearMutualWait(car,bike,true,dt),'tail cleared');
    assert.equal(car.wait,0);
    car.z=0;
    for(let i=0;i<4/dt;i++)assert(!clearMutualWait(car,bike,true,dt),'driver still moving');
  }
});

test('the tail clears a stationary guide on straight approaches at three step sizes',()=>{
  let cases=0;
  const r={len:60,p:[[0,-30],[0,30]],L:[0,60]};
  for(const bus of [false,true])for(const dt of [.016,.025,.05]){
    for(const degrees of [-32,-45,-60,-90,-120,-135,-148]){
      for(const edge of [0,.025,.1,.15,.2,.25,.3,.4,.5,.55]){
        for(const gap of [.26,.3,.4,.5,.75,1,1.5,2,2.5,3,4]){
          const car={bus,x:0,z:0,h:0,v:0,wait:0,r,d:30,dir:1};
          const bike={x:(bus?1.6:1.3)+edge,z:(bus?5.7:2.6)+gap,h:degrees*Math.PI/180,v:0};
          if(bike.x>=1.9 || !yieldAtCrossing(car,bike))continue;
          cases++;
          // Hold the guide until its normal yield decision changes. Isolate
          // the straight approach with the driver's acceleration and lag.
          for(let t=0;t<10 && yieldAtCrossing(car,bike);t+=dt){
            if(clearMutualWait(car,bike,true,dt) || besideVehicle(car,bike,0,1)){
              car.v=Math.min(7,car.v+2.4*dt);
              car.d+=car.v*dt;
              car.z+=(car.d-30-car.z)*(1-Math.exp(-5*dt));
            }
            assert.equal(vehicleContact(bike.x,bike.z,car),null);
          }
          assert(!yieldAtCrossing(car,bike),'rider still waiting');
        }
      }
    }
  }
  assert.equal(cases,366);
});
