import test from 'node:test';
import assert from 'node:assert/strict';
import {blocksTravelLane,narrowLaneTarget,spatialHash,vehicleContact,crossingAhead,besideVehicle} from '../navigation.js';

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

test('a rider partly across a stopped bumper finishes crossing',()=>{
  const bike={x:-126.8,z:-246.55,h:-Math.PI/2,v:0};
  const bus={x:-127.59,z:-240.85,h:Math.PI,v:0,bus:true};
  assert(!besideVehicle(bus,bike,0,-1));
  const car={x:0,z:0,h:0,v:0,bus:false};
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
      assert(besideVehicle(car,bike,0,1));
      const clear={...bike,z:length+.5};
      assert(!besideVehicle(car,clear,0,1));
    }
  }
});

test('distant vehicles skip heading reads while rotated bumper corners still push out',()=>{
  for(const bus of [false,true]){
    const length=bus?5.7:2.6,width=bus?1.6:1.3;
    const radius=Math.hypot(length,width);
    let reads=0;
    const car={x:0,z:0,bus,get h(){reads++;return Math.atan2(length,width)}};
    assert.equal(vehicleContact(radius+.00001,0,car),null);
    assert.equal(reads,0);
    // Rotate the long diagonal onto the x axis. An axis-aligned test
    // using the half-length alone would lose this corner.
    const contact=vehicleContact(radius-.00001,0,car);
    assert.ok(contact&&Math.hypot(...contact)>radius-.00001);
  }
});
