import test from 'node:test';
import assert from 'node:assert/strict';
import {shower,showerLight} from '../showers.js';
import {queueSpeed} from '../navigation.js';

test('showers build, leave damp ground, dry out and resume without jumping',()=>{
  for(const dt of [.05,1/60,1/120]){
    const state=shower(),{rain,wet,clock}=state;
    const run=t=>{for(let n=0;n<Math.round(t/dt);n++)state.tick(dt,false)};
    run(5);
    assert.deepEqual([rain.value,wet.value,clock.value],[0,0,0]);
    state.set(true);
    run(1);
    assert(Math.abs(rain.value-.5)<1e-8);
    assert(Math.abs(wet.value-1/3)<1e-8);
    run(3);
    assert.deepEqual([rain.value,wet.value],[1,1]);
    state.set(false);
    run(3);
    assert.equal(rain.value,0);
    assert(Math.abs(wet.value-.75)<1e-8);
    const before=clock.value;
    run(2);
    assert.equal(clock.value,before);
    state.set(true);
    run(.5);
    assert(Math.abs(rain.value-.25)<1e-8);
    assert(Math.abs(wet.value-.75)<1e-8);
    state.set(false);
    run(15);
    assert.deepEqual([rain.value,wet.value],[0,0]);
  }
});

test('reduced motion retains the weather but freezes ripple animation',()=>{
  const state=shower();
  state.set(true);
  for(let i=0;i<80;i++)state.tick(.05,true);
  assert.equal(state.clock.value,0);
  assert.equal(state.wet.value,1);
  assert.equal(state.rain.value,1);
  for(let i=0;i<3;i++){
    const preset=showerLight(i);
    assert(preset.ambient>preset.direct);
    assert(preset.horizon>preset.top);
  }
});

test('rain adds spacing between vehicles without reacting to adjacent lanes',()=>{
  for(const bus of [true,false]){
    const car={x:0,z:0,h:0},leader={x:0,z:12,h:0,bus};
    const limit=wet=>queueSpeed(car,leader,0,1,wet);
    const dry=limit(0);
    assert(dry>1);
    assert.equal(dry,limit(undefined));
    assert(Math.abs(limit(.5)-dry+.48)<1e-8);
    assert(Math.abs(limit(1)-dry+.96)<1e-8);
    leader.z=bus?10:7;
    assert(limit(0)>0);
    assert.equal(limit(1),0);
    leader.x=3;
    assert.equal(limit(1),Infinity);
  }
});
