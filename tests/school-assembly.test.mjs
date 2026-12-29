import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {walkingStart} from '../school-walk.js';
import {schoolLink} from '../school-tour.js';
import {makeArena,apronOffset} from '../school-arena.js';
import {makeAlumni,stageViews} from '../school-stage.js';

function build(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  // Keep the drawn labels with their canvases to identify the two displays
  // in ray tests without depending on material or draw order.
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  try{
    return makeSchoolRoom(W=>{
      makeArena(W);
      // Each turn reverses both axes. The pair translates the entire
      // court into the assembly photos' frame without mirroring seats.
      W.turn(0,0);W.turn(0,apronOffset);
      makeAlumni(W);
    },compact,[0]);
  }
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('assembly sightlines and audience floor, compact='+compact,()=>{
  const room=build(compact);
  try{
    const [id]=schoolLink('#school/stage');
    assert.deepEqual(schoolLink('#school/stage/7'),[id,6]);
    assert.deepEqual(schoolLink('#school/stage/8'),[id,7]);
    const view=stageViews[6],[x,y,z,yaw,pitch,lens]=view;
    const meshes=room.scene.children.filter(o=>o.isMesh);
    const labels=o=>o.material.map?.image.labels||[];
    const find=text=>meshes.find(o=>labels(o).some(s=>s.includes(text)));
    const screen=find('The Founding Assembly of Alumni Association');
    const led=find('祈福英语实验学校校友会成立大会'),cards=find('校友代表');
    assert.ok(screen&&led&&screen!==led&&cards);
    assert.deepEqual(labels(cards),['校友代表','Alumni']);
    const camera=new PerspectiveCamera(lens,4/3,.035,91);
    camera.position.set(x,y,z);
    camera.rotation.set(pitch*Math.PI/180,-yaw*Math.PI/180,0,'YXZ');
    camera.updateMatrixWorld();
    function visibleAt(expected,u,v){
      const ray=new Raycaster();
      ray.setFromCamera({x:u*2-1,y:1-v*2},camera);
      const hit=ray.intersectObjects(meshes,false)[0];
      assert.ok(hit?.object===expected,'Expected '+labels(expected).join(' ')+' at '+[u,v]);
    }
    // Sample the 4:3 reference at the marquee, badge and both ends of
    // the rainbow title. The stage fittings must stay below these rays.
    visibleAt(led,.5,.211);
    visibleAt(screen,.5,.50);
    visibleAt(screen,.293,.619);
    visibleAt(screen,.71,.619);
    // The speaker's stand is outside the supplied 4:3 photograph.
    const flowers=new Vector3(6.738,2.145,15.981);
    assert.ok(flowers.clone().project(camera).x>1);
    const start=walkingStart(room.floors,view);
    assert.equal(start.floor.y,0);
    assert.ok(Math.hypot(start.x-x,start.z-z)<.05);
    const visitor={x,z};
    start.floor.move(visitor,0,-5);
    assert.ok(Math.abs(visitor.z-z+5)<.01);
    start.floor.move(visitor,0,-4);
    assert.ok(visitor.z>17.1&&visitor.z<17.55,'Walking stops in front of the apron');
    start.floor.move(visitor,3,0);
    assert.ok(Math.abs(visitor.x-x-3)<.01);
    // Reach the oblique view down the centre aisle, across the open
    // front of the court and back up the outside of the blue chairs.
    const side=walkingStart(room.floors,stageViews[7]);
    assert.equal(side.floor,start.floor);
    const [u,,v,a,b,fov]=stageViews[7];
    const path={x,z};
    function to(X,Z){
      const steps=Math.ceil(Math.hypot(X-path.x,Z-path.z)/3);
      for(let i=steps;i>0;i--)start.floor.move(path,(X-path.x)/i,(Z-path.z)/i);
      assert.ok(Math.hypot(path.x-X,path.z-Z)<.01,'Blocked heading to '+[X,Z]);
    }
    to(x,19.37);to(u,19.37);to(u,v);
    to(x,v);to(x,z);
    for(const d of [-1,1]){
      const cross={x,z:23.73};
      start.floor.move(cross,5*d,0);
      assert.ok(Math.abs(cross.x)<1.42,'Cannot walk through a chair');
      // Check the opening from behind the aisle seat after all turns.
      const back=new Raycaster(new Vector3(),new Vector3(0,0,-1),0,.37);
      const shell=h=>{
        back.ray.origin.set(d*1.643,h,23.732+.4);
        return back.intersectObjects(meshes,false)[0]?.object;
      };
      const seat=shell(.655);
      assert.ok(seat&&seat===shell(.81));
      assert.equal(shell(.736),undefined);
    }
    camera.position.set(u,stageViews[7][1],v);
    camera.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
    camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    visibleAt(screen,.56,.546);
    visibleAt(led,.5,.363);
    const bouquet=flowers.clone().project(camera);
    assert.ok(bouquet.x>.55&&bouquet.x<.86&&Math.abs(bouquet.y)<.43);
    const ray=new Raycaster();
    ray.setFromCamera(bouquet,camera);
    const hit=ray.intersectObjects(meshes,false)[0];
    assert.ok(hit.point.distanceTo(flowers)<.075,'right wing flowers clear the curtains');
    // The court's lower guard and glazing line up with the upper sash.
    // Start beyond the basketball mast for the shutter. The last ray
    // hits the inward-facing vent on the overhead duct.
    for(const [y,z,x,origin] of [[1.25,31.7,-17.35,-9],[1.44,31.7,-17.668,-9],
      [4.9,31.7,-17.668,-9],[1.686,26.95,-17.509,-16.85],[8.255,32,-15.646,-9]]){
      ray.set(new Vector3(origin,y,z),new Vector3(-1,0,0));
      const front=ray.intersectObjects(meshes,false)[0];
      assert.ok(Math.abs(front.point.x-x)<.007,[y,z,front.point.x]);
    }
    const score=find('主 队');
    ray.set(new Vector3(0,5.3,30),new Vector3(0,0,1));
    const rear=ray.intersectObjects(meshes,false)[0];
    assert.ok(score&&rear.object===score&&Math.abs(rear.point.z-56.914)<.007);
    // Continue through the former dividing wall to the second court.
    to(x,55.5);to(x,z);
    for(let z=18.5;z<55;z+=.1)assert.ok(start.floor.safe(-10.12,z));
    const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(triangles<(compact?58000:64000),triangles);
    assert.ok(!find('Spring Concert')&&stageViews.slice(0,6).every(v=>v[2]<12.5));
  }finally{room.dispose()}
});
