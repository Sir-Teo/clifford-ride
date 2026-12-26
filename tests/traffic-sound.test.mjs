import test from 'node:test';
import assert from 'node:assert/strict';
import {passBy} from '../traffic-sound.js';
import {spatialHash} from '../navigation.js';

const bike={x:0,z:0,h:0,v:4};
const car={x:3,z:-20,h:0,v:8,sp:8,k:3};

test('head turns pan a sound independently of its Doppler shift',()=>{
  const forward=passBy(car,bike,0);
  const right=passBy(car,bike,-Math.PI/2);
  assert(forward.pan>0 && right.pan<0);
  assert.equal(forward.doppler,right.doppler);
  assert(forward.doppler>1);
  assert(passBy({...car,z:20},bike,0).doppler<1);
  const beside=passBy({...car,z:0},bike,0);
  assert.equal(beside.doppler,1);
  assert(beside.pan>.75 && beside.pan<1);
  assert(beside.level>forward.level);
  assert.equal(passBy({...car,x:0,z:-46},bike,0).level,0);
});

test('moving together east preserves pitch and puts a southern vehicle on the right',()=>{
  const h=Math.PI/2;
  const c=passBy({...car,h,v:4,z:3},{...bike,h},0);
  assert.equal(c.doppler,1);
  assert(c.pan>0);
});

test('bus approach is brighter than its departure and stationary electric vehicles fall silent',()=>{
  const bus={...car,bus:true};
  assert(passBy(bus,bike,0).cutoff>passBy({...bus,z:20},bike,0).cutoff);
  for(const f of [bus,{...car,green:true}]){
    const idle=passBy({...f,v:0},bike,0);
    assert.equal(idle.drive+idle.hiss+idle.body,0);
    const braking=passBy({...f,v:4,braking:.25},bike,0);
    const leaving=passBy({...f,v:4},bike,0);
    assert(braking.drive<leaving.drive);
    assert.equal(braking.hiss,leaving.hiss);
    assert(leaving.hiss<passBy(f,bike,0).hiss);
  }
});

test('walls darken and attenuate the sound only along the direct path',()=>{
  const walls=spatialHash(12);
  const before=passBy(car,bike,0,walls);
  walls.put(-10,-25,10,-23,[-9,-24,9,-24]);
  walls.put(-10,-13,-2,-11,[-9,-12,-3,-12]);
  assert.deepEqual(passBy(car,bike,0,walls),before);
  walls.put(-4,-13,4,-11,[-3,-12,3,-12]);
  const after=passBy(car,bike,0,walls);
  assert(after.cutoff<before.cutoff/4 && after.level<before.level/3);
  assert.equal(after.pan,before.pan);
  assert.equal(after.doppler,before.doppler);
});
