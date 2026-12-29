import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3,PerspectiveCamera} from '../lib/three.module.min.js';
import {gardenFenceX,gardenFov,gardenView,gardenLook,villas} from '../garden-lane.js';
import {xueyuanGrade} from '../xueyuan-grade.js';
import {schoolDeckHeight} from '../school-garage.js';
import {display} from '../school-track-stand.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);

test('the road correction only applies to the matching school, road and raw grade',()=>{
  const H=Float32Array.from(data.terrain.h,h=>h/20),old=H.slice();
  const g={...data.terrain,H};
  assert.equal(xueyuanGrade({...W.D,academy:false},g,W.box),false);
  assert.equal(xueyuanGrade({...W.D,roads:[]},g,W.box),false);
  assert.equal(xueyuanGrade(W.D,{...g,step:6},W.box),false);
  assert.deepEqual(H,old);
  assert.ok(xueyuanGrade(W.D,g,W.box));
  assert.equal(xueyuanGrade(W.D,g,W.box),false);
  for(const [i,y] of old.entries()){
    const x=i%g.nx*12-2350,z=Math.floor(i/g.nx)*12-1900;
    if(x<182||x>398||z< -604||z> -352||x<=218&&z<=-496)
      assert.equal(H[i],y);
  }
});

test('the street is continuous at both ends and has a shallow crown by the garage',()=>{
  for(let x=235;x<=245;x++)for(let z=-606;z< -340;z++){
    const rise=W.ground(x,z+1)-W.ground(x,z);
    assert.ok(Math.abs(rise)<.1,[x,z,rise].join());
  }
  // Both Hongfu carriageways pass through the northern transition.
  for(let z=-594;z<=-587;z++)for(let x=242;x<290;x++)
    assert.ok(Math.abs(W.ground(x+1,z)-W.ground(x,z))<.08,[x,z].join());
  for(let z=-566;z<=-424;z++){
    assert.ok(Math.abs(W.ground(246,z)-W.ground(234,z))<.15);
  }
});

test('with the gate camera fixed, fence pickets rise to the reference diagonal under the level deck',()=>{
  const {x,z,p,yaw,d}=gardenView,y=W.ground(x,z);
  const cam=new PerspectiveCamera(gardenFov,4/3,.05,1000);
  cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
  cam.lookAt(x,y,z);
  cam.updateMatrixWorld();
  for(const b of [-531,-527,-523,-519,-515]){
    const a=gardenFenceX(b),q=new Vector3(a,W.ground(a,b)+2.09,b).project(cam);
    const u=(1+q.x)*640,v=(1-q.y)*480;
    assert.ok(Math.abs(v-(256+.122*u))<15,[u,v].join());
  }
  const deck=new Vector3(250.98,schoolDeckHeight(W.ground),-535).project(cam);
  assert.ok(Math.abs((1-deck.y)*480-259)<10);
});

test('the southward school view keeps the track to the left and the first six roofs to the right',()=>{
  const {x,z,p,yaw,d,focus,fov}=gardenLook('#schoolside'),y=W.ground(x,z)+focus;
  const cam=new PerspectiveCamera(fov,4/3,.05,9000);
  cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
  cam.lookAt(x,y,z);
  cam.updateMatrixWorld();
  const project=(x,y,z)=>{
    const q=new Vector3(x,y,z).project(cam);
    assert.ok(q.z>0&&q.z<1);
    return [(1+q.x)*640,(1-q.y)*480];
  };
  const deck=schoolDeckHeight(W.ground);
  const [u,v]=project(240,29,-525);
  const [a,b]=project(display.x,deck+display.bottom+display.height/2,display.z);
  assert.ok(u<320&&v>880&&v<980,'canopy at the near left');
  assert.ok(Math.hypot(a-184,b-733)<12,'scoreboard above the canopy');
  const row=villas.filter(t=>t.row===2);
  const images=row.map(t=>project(t.x,W.ground(t.x,t.z)+11,t.z));
  for(const [i,[u,v]] of images.entries()){
    assert.ok(u>555&&u<1250&&v>690&&v<870);
    if(i)assert.ok(images[i-1][0]-u>100);
  }
  assert.equal(gardenLook('#other'),undefined);
});

test('both photo angles hold the skyline and the field sightlines at 4:3',()=>{
  function camera(hash){
    const {x,z,p,yaw,d,focus,fov}=gardenLook(hash),y=W.ground(x,z)+focus;
    const cam=new PerspectiveCamera(fov,4/3,.05,9000);
    cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
    cam.lookAt(x,y,z);
    cam.updateMatrixWorld();
    return cam;
  }
  const field=camera('#schoolfield'),avenue=camera('#schoolside');
  assert.ok(field.position.distanceTo(avenue.position)<8);
  const deck=schoolDeckHeight(W.ground);
  for(const [x,y,z,u,v,tolerance] of [
    [305.5,deck,-491.5,678,707,10],
    [305.5,deck+1.22,-544,321,779,24],
    [305.5,deck+1.22,-439,880,648,15],
    // Boxes use the bottom edge as their y datum. Compare centres.
    [display.x,deck+display.bottom+display.height/2,display.z,1028,711,36]
  ]){
    const q=new Vector3(x,y,z).project(field);
    assert.ok(Math.hypot((1+q.x)*640-u,(1-q.y)*480-v)<tolerance);
  }
  for(const cam of [avenue,field]){
    const dir=cam.getWorldDirection(new Vector3());
    dir.y=0;
    const horizon=cam.position.clone().addScaledVector(dir,3000).project(cam);
    assert.ok((1-horizon.y)*480>450&&(1-horizon.y)*480<480);
  }
});
