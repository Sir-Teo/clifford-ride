import test from 'node:test';
import assert from 'node:assert/strict';
import {driver,schoolDrive} from '../player-drive.js';
import {nextStop,wiperStep} from '../sedan-cabin.js';
import {guidePoint,rearGuide} from '../reverse-guide.js';
import {Scene} from '../lib/three.module.min.js';
import {roadIndex} from '../navigation.js';

function setup(){
  const road={p:[[240,-500],[240,0]],L:[0,500],len:500,w:11,c:4};
  const {nearRoad}=roadIndex([road]);
  const model={halfWidth:.97,halfLength:2.35,root:{},lighting:{},update(){}};
  const d=driver({model,nearRoad,clearFoot:()=>true,blocked:()=>false,inWater:()=>false,
    ground:()=>2,lift:()=>0,surf:()=>2,veh:[],trafficOffset:(r,z,w)=>w});
  const p={dist:0};
  assert.ok(d.enter(p,schoolDrive,0));
  return {d,p,model};
}

test('the driver can look out both windows, recenter, change cameras and step out',()=>{
  const {d,p,model}=setup();
  d.setSeat(true);
  assert.ok(d.seat&&!model.root.visible);
  for(const s of [-1,1]){
    d.orbitBy(s*1600,2000);
    const v=d.camera(.05,1,1);
    assert.ok(v.seat&&v.turn===s*1.54&&v.down<.4);
  }
  d.move(p,.25,{gas:1,steer:-1,wet:0,brake:false},0);
  const before={...d.car};
  for(let i=0;i<60;i++)d.camera(.05,1,1);
  assert.ok(d.camera(.05,1,1).turn<.002);
  d.setSeat(false);
  assert.ok(model.root.visible&&!d.seat);
  assert.deepEqual(d.car,before);
  assert.ok(d.camera(.05,1,1).y>p.y+2);
  d.setSeat(true);
  assert.ok(d.exit(p)&&model.root.visible&&!d.seat&&!d.active);
});

test('reverse rails track the rear axle on a bend and retain the backing view when stopped',()=>{
  const {d,p}=setup();
  d.setSeat(true);
  d.move(p,.46,{gas:-1,steer:1,brake:false,wet:0},0);
  const cam=d.camera(.05,1,1);
  assert.ok(cam.rear&&cam.tz<cam.z);
  const rails=rearGuide(new Scene());
  rails.update(d.car,cam);
  assert.ok(rails.rails.geometry.attributes.position.array.every(Number.isFinite));
  const straight=guidePoint({h:0,steer:0},1,4,-1);
  assert.deepEqual(straight,{x:-1,z:5});
  const a=guidePoint({h:0,steer:.15},1,4,0),b=guidePoint({h:0,steer:-.15},1,4,0);
  assert.ok(a.x>0&&a.x===-b.x&&a.z===b.z);
  d.move(p,.5,{gas:0,steer:0,brake:true,wet:0},0);
  assert.ok(d.camera(.05,1,1).rear);
  d.move(p,.3,{gas:1,steer:0,brake:false,wet:0},0);
  assert.ok(d.camera(.05,1,1).seat);
});

test('the cab reads upcoming landmarks on either side of the school crossing',()=>{
  const read=(z,h=Math.PI)=>nextStop({z,h},192);
  assert.equal(read(-307.5).stop.id,'gatecrossing');
  assert.equal(read(-307.5).distance,9);
  assert.equal(read(-300).distance,1);
  assert.equal(read(-298).distance,0);
  assert.equal(read(-294).stop.id,'schoolwall');
  assert.equal(read(-294,0).stop.id,'gatecrossing');
  assert.equal(read(-294,Math.PI/2),undefined);
  assert.equal(nextStop(schoolDrive,193),undefined);
});

test('wipers follow rainfall and finish the last stroke after the rain stops',()=>{
  assert.equal(wiperStep(0,0,.1),0);
  const phase=wiperStep(0,1,.3);
  assert.ok(phase>wiperStep(0,.1,.3));
  let s=phase;
  for(let i=0;i<60;i++)s=wiperStep(s,0,.04);
  assert.equal(s,0);
});
