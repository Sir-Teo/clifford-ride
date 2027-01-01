import test from 'node:test';
import assert from 'node:assert/strict';
import {passerBy,lookLimit} from '../passer-by.js';

const dt=1/60,yes=()=>true;
// Someone moves north along x=0 past a person who stands at (x,z).
function pass(speed,{x=.3,z=-6,h=0,car=false,open=yes,frames=150,free=true}={}){
  const n=passerBy(),o={x,z,h,i:0};
  n.car=car;
  let look=0,room=0,jump=0,last=0;
  for(let i=0,at=4;i<frames;i++,at-=speed*dt){
    n.track(0,at,dt);n.react(o,dt);
    const r=n.step(o,dt,free,open);
    jump=Math.max(jump,Math.abs(r-last));last=r;
    look=Math.abs(o.look)>Math.abs(look)?o.look:look;
    room=Math.max(room,r*Math.hypot(o.stepX||0,o.stepZ||0));
  }
  return {o,look,room,jump,n};
}

test('people look round at a runner but not at someone strolling by',()=>{
  const run=pass(5.4);
  assert.ok(Math.abs(run.look)>.25&&Math.abs(run.look)<=lookLimit);
  const stroll=pass(1.6,{x:2});
  assert.equal(stroll.look,0);
  // From behind a person there is nothing to see.
  assert.ok(Math.abs(pass(5.4,{h:Math.PI,x:0,frames:60}).look)<.05);
});

test('someone in the way of a runner or a slow car steps aside, smoothly',()=>{
  for(const [speed,car] of [[5.4,false],[3,true]]){
    const r=pass(speed,{car});
    assert.ok(r.room>.4&&r.room<=1.2,`${r.room}`);
    assert.ok(r.o.stepX>0,'keeps to their own side');
    assert.ok(r.jump<.08);
  }
  assert.equal(pass(1.6).room,0);
  assert.equal(pass(5.4,{x:4}).room,0);
  // Parked, or too fast to be polite about.
  assert.equal(pass(0,{car:true}).room,0);
});

test('nobody steps into a wall, off a crossing or in front of a car',()=>{
  assert.equal(pass(5.4,{open:()=>false}).room,0);
  assert.equal(pass(5.4,{free:false}).room,0);
  const other=pass(5.4,{open:x=>x<0});
  assert.ok(other.o.stepX<0&&other.room>.4);
  assert.equal(pass(3,{car:true,open:x=>x<0}).room,0);
});

test('they return to their path, and a jump across the map is not a sprint',()=>{
  const {o,n}=pass(5.4);
  for(let i=0;i<240;i++){n.track(500,500,dt);n.react(o,dt);n.step(o,dt,true,yes)}
  assert.equal(o.aside,0);assert.equal(o.look,0);
  n.track(900,900,dt);
  assert.ok(n.speed<1);
});
