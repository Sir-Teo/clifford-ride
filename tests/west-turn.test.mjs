import test from 'node:test';
import assert from 'node:assert/strict';
import {westApproach,westOpposingTurn,westYield} from '../west-turn.js';

const side={i:1049},main={i:20,L:{37:100}};
const vehicle=(r,next,left,v=6)=>({
  r,dir:1,d:100-left,v,plan:{exit:100,next:{r:next,dir:r===side?1:-1}}
});

test('west checkpoint includes both exits and excludes distant traffic',()=>{
  assert.ok(!westApproach(vehicle(main,main,41)));
  assert.ok(!westApproach(vehicle(side,main,40)));
  const away=vehicle(side,main,12);
  away.plan.next.dir=-1;
  assert.ok(westApproach(away));
  assert.equal(westYield(vehicle(main,side,22),away),0);
  assert.equal(westYield(vehicle(main,side,17),away),Infinity);
});

test('the incoming driver waits only if the departing driver cannot stop',()=>{
  const a=vehicle(side,main,24),b=vehicle(main,side,23);
  assert.ok(westApproach(a)&&westApproach(b));
  assert.ok(westYield(a,b)<6);
  assert.equal(westYield(b,a),Infinity);
  a.d=81;
  assert.equal(westYield(a,b),Infinity);
  assert.ok(westYield(b,a)<9);
  b.d=87;
  assert.equal(westYield(b,a),Infinity);
  assert.ok(westYield(a,b)<1);
});

test('the tail still occupies the turn after changing roads',()=>{
  for(const [r,target,left] of [[main,side,22],[side,main,18]]){
    const f=vehicle(r,target,left);
    const other={r,bend:{r:target}};
    assert.equal(westYield(f,other),0);
    other.bend=null;
    assert.equal(westYield(f,other),Infinity);
  }
});

test('a through driver occupies the junction until its rear clears',()=>{
  const through=vehicle(main,main,8);
  through.plan.exit=270;
  const departing=vehicle(side,main,18);
  for(const d of [92,100,109,115,121]){
    through.d=d;
    assert.ok(westApproach(through));
    assert.equal(westYield(departing,through),0);
  }
  through.d=123;
  assert.equal(westYield(departing,through),Infinity);
});

test('a following sedan keeps a bumper gap until the turning coach clears the lane',()=>{
  const follower=vehicle(main,main,14),coach=vehicle(main,side,5);
  coach.bus=true;
  assert.equal(westYield(follower,coach),0);
  coach.d=99;
  assert.ok(westYield(follower,coach)>0&&westYield(follower,coach)<2);
  coach.d=82;
  assert.equal(westYield(follower,coach),Infinity);
  coach.d=95;
  coach.plan.next.r=main;
  assert.equal(westYield(follower,coach),Infinity);
});

test('opposite through lanes stay open while crossing turns wait',()=>{
  const a=vehicle(main,main,28),b=vehicle(main,main,-27);
  b.dir=-1;
  b.plan.exit=0;
  assert.equal(westYield(a,b),Infinity);
  assert.equal(westYield(b,a),Infinity);
  b.plan.next.r=side;b.plan.exit=100;
  assert.ok(westYield(b,a)<7);
  assert.equal(westYield(a,b),Infinity);
  a.plan.next.r=side;
  assert.ok(westYield(b,a)<7);
  assert.equal(westYield(a,b),Infinity);
  b.d=118;
  assert.ok(westYield(a,b)<13);
  assert.equal(westYield(b,a),Infinity);
});

test('braking beyond the waiting line does not commit both turns',()=>{
  const a=vehicle(main,side,23),b=vehicle(main,side,-19);
  b.dir=-1;
  assert.equal(westYield(a,b),.88);
  assert.equal(westYield(b,a),Infinity);
  a.d=79;
  assert.equal(westYield(a,b),Infinity);
  assert.equal(westYield(b,a),0);
  b.d=123;
  assert.equal(westYield(a,b),Infinity);
  assert.equal(westYield(b,a),3*.88);
});

test('a through car waiting behind a left turn cannot hold up both opposing queues',()=>{
  const a=vehicle(main,side,22),b=vehicle(main,side,-20),behind=vehicle(main,main,-32);
  b.dir=behind.dir=-1;
  behind.plan.exit=0;
  const fleet=[behind,a,b];
  const first=westOpposingTurn(a,fleet);
  assert.equal(first,20);
  assert.equal(westYield(a,b,first),Infinity);
  assert.equal(westYield(a,behind,first),Infinity);
  assert.equal(westYield(b,a,westOpposingTurn(b,fleet)),0);
  // The same through car farther ahead retains normal priority.
  behind.d=119;
  assert.equal(westYield(a,behind,first),0);
  assert.equal(westOpposingTurn(behind,fleet),Infinity);
  b.r=side;
  assert.equal(westOpposingTurn(a,fleet),Infinity);
});

test('a following turn slows before the west bend hides the waiting coach',async()=>{
  const {queueSpeed}=await import('../navigation.js');
  const follower=vehicle(main,side,39),coach=vehicle(main,main,23);
  Object.assign(follower,{x:0,z:0});
  Object.assign(coach,{x:3,z:15,bus:true,h:0});
  assert.ok(queueSpeed(follower,coach,0,1)<5);
  assert.ok(queueSpeed(follower,coach,0,1,1)<queueSpeed(follower,coach,0,1));
  coach.d=51;
  assert.equal(queueSpeed(follower,coach,0,1),Infinity);
});
