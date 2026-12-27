import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {gardenCar} from '../garden-cars.js';
import {streetCars} from '../garden-lane.js';

const body=gardenCar('green4x4');
const {axles}=streetCars.find(c=>c.vehicle==='green4x4');
const ray=(origin,direction,far=4)=>new Raycaster(new Vector3(...origin),
  new Vector3(...direction),0,far).intersectObject(body)[0];

test('the G9 has six open spoke groups per wheel with the polished faces pointing out',()=>{
  assert.equal(axles.front-axles.rear,3.16);
  const radius=.2794+.285*.45;
  for(const z of [axles.front,axles.rear])for(const s of [-1,1]){
    // Scan just inside the 22-inch rim, stopping before the brake
    // disc. Reversed faces on either half of a spoke darken in shadow.
    const scan=Array.from({length:72},(_,i)=>{
      const a=i*Math.PI/36;
      const p=[1.3*s,radius+.251*Math.cos(a),z+.251*Math.sin(a)];
      const face=ray(p,[-s,0,0],.304);
      if(!face)return false;
      assert.equal(face.object.material.name,'alloy');
      assert.ok(s*face.face.normal.x>.9);
      return true;
    });
    assert.equal(scan.filter((v,i)=>v&&!scan.at(i-1)).length,6);
  }
});

test('the G9 case and stacked lamp rings sit clear of the tailgate',()=>{
  const rear=(x,y)=>ray([x,y,-4],[0,0,1]);
  const front=(x,y)=>ray([x,y,4],[0,0,-1]);
  assert.equal(front(0,.542).object.material.name,'greenPlate');
  assert.equal(rear(0,.463).object.material.name,'greenPlate');
  const lid=rear(0,1.233);
  assert.equal(lid.object.material.name,'paint');
  assert.ok(lid.distance+.15<rear(0,.463).distance);
  assert.equal(rear(0,1.522).object.material.name,'glass');
  assert.equal(rear(0,1.067).object.material.name,'alloy');
  for(const s of [-1,1]){
    for(const y of [.843,1.055]){
      assert.equal(rear(s*.836,y).object.material.name,'lamp');
      assert.equal(rear(s*.836,y+.055).object.material.name,'red');
      assert.equal(rear(s*.836,y+.065).object.material.name,'chrome');
    }
    for(const y of [.827,1.057])
      assert.equal(front(s*.731,y).object.material.name,'lamp');
  }
});
