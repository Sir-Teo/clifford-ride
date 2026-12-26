import test from 'node:test';
import assert from 'node:assert/strict';
import {blocksNarrowLane,narrowLaneTarget,spatialHash,vehicleContact,crossingAhead} from '../navigation.js';

test('a parking space clear of one arm can obstruct the next arm of the hospital bend',()=>{
  const roads=spatialHash(24);
  const a=[-198.8,-739.5],b=[-280.1,-739.1],c=[-280.3,-770.3];
  const road={c:7,w:5.5,len:143.7};
  roads.put(-300,-780,-190,-730,[a,b,road]);
  assert.equal(blocksNarrowLane(-279.3,-742,roads),false);
  roads.put(-300,-780,-190,-730,[b,c,road]);
  assert.equal(blocksNarrowLane(-279.3,-742,roads),true);
  assert.equal(blocksNarrowLane(-277.2,-749.1,roads),false);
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
