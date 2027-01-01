import test from 'node:test';
import assert from 'node:assert/strict';
import {padState,readGamepad,reach} from '../touch-pad.js';
import {controls as shared} from '../controls.js';

const fresh=()=>({...shared,move:{x:0,y:0}});
test('the stick walks on foot and steers in a car',()=>{
  const c=fresh(),p=padState(c);
  assert.ok(p.begin(1,100,500));
  assert.equal(p.begin(2,90,400),false,'one stick at a time');
  p.move(1,100,500-reach);
  assert.deepEqual([c.move.x,c.move.y,c.steer,c.touch],[0,1,0,true]);
  assert.equal(p.move(2,0,0),false);
  p.lift(1);
  assert.deepEqual([c.move.y,c.touch],[0,false]);
  p.drive(true);p.begin(1,100,500);p.move(1,100+reach,500);
  assert.deepEqual([c.steer,c.move.x],[1,0]);
});
test('a thumb that drifts away drags the stick after it',()=>{
  const c=fresh(),p=padState(c);
  p.begin(1,100,500);p.move(1,400,500);
  assert.ok(p.stick.x>300);
  p.move(1,p.stick.x-reach,500);
  assert.equal(c.move.x,-1);
});
test('fingers steer, brake and sound the horn together',()=>{
  const c=fresh(),p=padState(c);p.drive(true);
  p.begin(1,80,500);p.move(1,80-reach,500);
  p.press(2,'gas');p.press(3,'horn');
  assert.deepEqual([c.steer,c.gas,c.brake,c.horn],[-1,1,0,true]);
  // Braking wins while both pedals are down.
  p.press(4,'brake');assert.deepEqual([c.gas,c.brake],[0,1]);
  p.lift(4);assert.equal(c.gas,1);
  p.press(2,'brake');assert.deepEqual([c.gas,c.brake],[0,1]);
  p.lift(2);p.press(5,'hand');
  assert.deepEqual([c.gas,c.brake,c.handbrake],[0,0,true]);
  p.drive(false);
  assert.deepEqual([c.steer,c.handbrake,c.horn,c.touch],[0,false,false,false]);
});
test('run holds while pressed, or stays on after a tap until the stick is let go',()=>{
  const c=fresh(),p=padState(c);
  p.begin(1,80,500);
  p.press(2,'sprint',0);assert.ok(c.sprint);p.lift(2,900);assert.equal(c.sprint,false);
  p.press(2,'sprint',1000);p.lift(2,1100);assert.ok(c.sprint);
  p.lift(1);assert.equal(c.sprint,false);
});
test('jump is asked for once per press and a cancelled touch leaves nothing held',()=>{
  const c=fresh(),p=padState(c);
  p.press(3,'jump');assert.equal(c.takeJump(),true);assert.equal(c.takeJump(),false);
  p.press(4,'sprint',0);p.begin(1,20,20);p.reset();
  assert.deepEqual([c.sprint,c.touch,p.stick],[false,false,null]);
});
test('a gamepad drives, releases cleanly and leaves the keyboard alone at rest',()=>{
  const c=fresh(),look={x:0,y:0},buttons=Array.from({length:17},()=>({pressed:false,value:0})),axes=[0,0,0,0];
  const before=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>[null,{axes,buttons}]}});
  try{
    c.gas=.5;readGamepad(look,true,c);assert.equal(c.gas,.5);
    axes[0]=-1;axes[2]=.5;buttons[7]={pressed:true,value:.7};
    readGamepad(look,true,c);assert.deepEqual([c.steer,c.gas,look.x],[-1,.7,.5]);
    axes[0]=.05;buttons[7]={pressed:false,value:0};buttons[3]={pressed:true,value:1};
    assert.equal(readGamepad(look,true,c).enter,true);assert.deepEqual([c.steer,c.gas],[0,0]);
    assert.equal(readGamepad(look,true,c).enter,false,'once per press');
  }finally{Object.defineProperty(globalThis,'navigator',before)}
});
