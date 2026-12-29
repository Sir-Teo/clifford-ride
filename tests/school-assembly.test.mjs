import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {walkLevels,walkingStart} from '../school-walk.js';
import {schoolLink} from '../school-tour.js';
import {makeStage,stageViews} from '../school-stage.js';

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
  try{return makeSchoolRoom(makeStage,compact,walkLevels('stage'))}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('assembly sightlines and audience floor, compact='+compact,()=>{
  const room=build(compact);
  try{
    const [id]=schoolLink('#school/stage');
    assert.deepEqual(schoolLink('#school/stage/7'),[id,6]);
    const view=stageViews[6],[x,y,z,yaw,pitch,lens]=view;
    const meshes=room.scene.children.filter(o=>o.isMesh);
    const labels=o=>o.material.map?.image.labels||[];
    const find=text=>meshes.find(o=>labels(o).some(s=>s.includes(text)));
    const screen=find('The Founding Assembly of the Alumni Association');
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
    assert.ok(find('Spring Concert')&&stageViews.slice(0,6).every(v=>v[2]<12.5));
  }finally{room.dispose()}
});
