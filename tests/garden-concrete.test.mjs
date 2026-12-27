import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {gardenScooters,streetCars,gardenLook,gardenDriveway,gardenCuts} from '../garden-lane.js';
import {streetPan,panOffset} from '../garden-pan.js';
import {parkingShade,cornerCode,scooterPad,pourScooterPad,sawCrossing} from '../garden-concrete.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();

test('the broken joint between the covers meets the long saw cut in the 720 × 1280 pan',()=>{
  const eye=gardenLook('#pan18');
  const cam=new PerspectiveCamera(eye.fov,9/16,.05,100);
  const [X,Z]=sawCrossing;
  for(const [time,u,v] of [[4.35,640,1003],[5.32,394,988]]){
    const {dx,dy,dz}=panOffset(time),{yaw,p,roll}=streetPan(time);
    const x=eye.x+dx,z=eye.z+dz;
    cam.position.set(x,W.ground(x,z)+eye.focus+dy,z);
    cam.rotation.set(-p,yaw,-roll,'YXZ');
    cam.updateMatrixWorld();
    const q=new Vector3(X,W.ground(X,Z)+W.roadY(7),Z).project(cam);
    const a=360*(1+q.x),b=640*(1-q.y);
    assert.ok(Math.hypot(a-u,b-v)<27,`${time} s at ${a},${b}`);
  }
});

test('shadows follow the stationary cars and each individual tyre as the parked angles change',()=>{
  for(const car of streetCars.filter(c=>c.axles)){
    const {x,z,s,axles}=car,light=parkingShade([car]);
    assert.ok(light(x,z)<.1);
    const sample=(u,v)=>light(x+u*Math.cos(s)+v*Math.sin(s),z-u*Math.sin(s)+v*Math.cos(s));
    for(const u of [-axles.half,axles.half]){
      for(const v of [axles.front,axles.rear]){
        assert.ok(sample(u,v)<.17);
        assert.ok(sample(u*1.95,v)>.95);
      }
    }
  }
});

test('scooter by the hedge has a shaded concrete pad and a continuous opening in the kerb',()=>{
  const batch=new W.Buf(),scooter=gardenScooters[1];
  pourScooterPad(batch,W.ground,scooter);
  const [a,b,c,d]=scooterPad,shut=W.kerbCuts(gardenCuts);
  for(let x=a;x<=b;x+=.05){
    assert.ok(shut(x,-523.52,W.roads[628],-.05));
    assert.ok(gardenDriveway(x,(c+d)/2));
  }
  for(const v of [-.63,.63]){
    const x=scooter.x+v*Math.sin(scooter.s),z=scooter.z+v*Math.cos(scooter.s);
    assert.ok(x>a&&x<b&&z>c&&z<d);
  }
  let dark=false;
  for(let i=0;i<batch.nv;i++){
    const [x,y,z]=batch.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.124)<.0001);
    assert.equal(batch.C[4*i+3],cornerCode);
    if(Math.hypot(x-scooter.x,z-scooter.z)<.13&&batch.C[4*i]<.15*32768)dark=true;
  }
  assert.ok(dark);
});
