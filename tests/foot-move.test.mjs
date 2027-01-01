import test from 'node:test';
import assert from 'node:assert/strict';
import {mover,push,land,met,pace,jumpHeight,bodyTop,clears} from '../foot-move.js';
const dt=1/60;
function go(m,s,input,floor=()=>0,p={x:0,y:0,z:0}){
  for(let i=0;i<s*60-1e-6;i++){const [x,z]=push(m,dt,typeof input==='function'?input(i):input);p.x+=x;p.z+=z;p.y=land(m,dt,p.y,floor(p.x,p.z));p.top=Math.max(p.top??-9,p.y)}
  return p;
}
test('the stick follows the camera and the body turns to face the way it runs',()=>{
  for(const yaw of [0,1.1,-2.4])for(const [side,forward,a] of [[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]]){
    const m=mover(),p=go(m,1.5,{side,forward,yaw}),want=yaw+a;
    assert.ok(Math.abs(Math.hypot(p.x,p.z)-pace.jog*1.5)<.6);
    assert.ok((p.x*Math.sin(want)-p.z*Math.cos(want))/Math.hypot(p.x,p.z)>.9999);
    assert.ok(Math.cos(m.h-want)>.999);
  }
  const diagonal=go(mover(),2,{side:1,forward:1});
  assert.ok(Math.hypot(diagonal.x,diagonal.z)<pace.jog*2,'no faster on the diagonal');
});
test('a sprint is quicker, runs out of breath and recovers',()=>{
  const m=mover();go(m,1,{forward:1,sprint:true});
  assert.ok(Math.abs(Math.hypot(m.vx,m.vz)-pace.sprint)<.01);
  go(m,9,{forward:1,sprint:true});
  assert.ok(Math.hypot(m.vx,m.vz)<pace.jog+.01&&m.spent);
  go(m,5,{});assert.equal(m.wind,1);
  go(m,1,{forward:1,sprint:true});assert.ok(Math.hypot(m.vx,m.vz)>7);
});
test('a jump rises about 0.9 m, lasts under a second and lands once',()=>{
  const m=mover(),p=go(m,.9,i=>({jump:i===0}));
  assert.ok(Math.abs(p.top-jumpHeight)<.03&&jumpHeight>.85&&jumpHeight<1);
  assert.equal(p.y,0);assert.equal(m.air,false);
  let hops=0,was=false;const n=mover();
  go(n,3,i=>({jump:i===0}),()=>{if(n.air&&!was)hops++;was=n.air;return 0});
  assert.equal(hops,1);
});
test('an early press before landing and a late one off an edge both jump',()=>{
  const early=mover(),p=go(early,.62,i=>({jump:i===0}));
  assert.ok(early.air&&p.y<.35);
  go(early,.2,i=>({jump:i===0}),()=>0,p);
  assert.ok(early.air&&early.vy>0);
  const late=mover(),q={x:0,y:1,z:0};
  go(late,.05,{},()=>0,q);assert.ok(late.air);
  go(late,dt,{jump:true},()=>0,q);assert.ok(late.vy>4);
  const no=mover(),r={x:0,y:3,z:0};
  go(no,.3,{},()=>0,r);go(no,dt,{jump:true},()=>0,r);assert.ok(no.vy<0,'no second jump in the air');
});
test('kerbs and stairs are walked, ledges are fallen from',()=>{
  const m=mover(),p=go(m,2,{forward:1},(x,z)=>z<-3?.16:0);
  assert.ok(!m.air&&Math.abs(p.y-.16)<.001);
  const n=mover(),q={x:0,y:1.4,z:0};go(n,.1,{forward:1},(x,z)=>z<-.1?0:1.4,q);
  go(n,.2,{forward:1},()=>0,q);assert.ok(n.air&&q.y<1.4);
  go(n,1,{forward:1},()=>0,q);assert.ok(!n.air&&q.y<1e-3);
});
test('a wall takes the speed it stopped',()=>{
  const m=mover();go(m,1,{forward:1});met(m,dt,0,0);assert.equal(Math.hypot(m.vx,m.vz),0);
  go(m,1,{forward:1});const v=m.vz;met(m,dt,m.vx*dt,m.vz*dt);assert.equal(m.vz,v);
});
test('a saloon is climbed by the bonnet, and a van is too tall to jump on',()=>{
  const bonnet=bodyTop(0,1.9),roof=bodyTop(0,0);
  assert.ok(clears(jumpHeight,bonnet)&&!clears(0,bonnet)&&!clears(jumpHeight,roof));
  assert.ok(clears(bonnet+jumpHeight*.9,roof));
  const van=bodyTop(0,0,{roof:1.95,deck:1.15});
  assert.ok(!clears(jumpHeight,van));
  assert.equal(bodyTop(1,0),null);assert.equal(bodyTop(0,2.4),null);
  let last=bodyTop(0,2.3);
  for(let v=2.3;v>-2.3;v-=.02){const y=bodyTop(0,v);assert.ok(Math.abs(y-last)<.05);last=y}
});
