import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,PerspectiveCamera,Raycaster,Scene,Vector3} from '../lib/three.module.min.js';
import {teachingWalk} from '../school-teaching-walk.js';
import {readingDoors,hallMouth} from '../school-reading-hall.js';
import {upperX as X,upperZ as Z} from '../upper-entry.js';
import {names} from '../school-entries.js';
import {compass} from '../school-inside.js';

function run(compact,check){
  const original=globalThis.document;
  const gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),hall=teachingWalk(scene,()=>33.3,compact,1);
  try{check(scene,hall)}
  finally{
    hall.update(0,0);
    if(original)globalThis.document=original;else delete globalThis.document;
  }
}
const wing='Reading Month · 英文读书月';
const point=(x,z)=>new Vector3(X+x,35.12,Z+z);
for(const compact of [true,false]){
  test('Upper hall has four open doorways and a clear return from the curved end, compact='+compact,()=>run(compact,(scene,hall)=>{
    const visit=(x,z)=>hall.update(X+x,Z+z,35.12,0,0);
    visit(0,3);
    assert.equal(scene.getObjectByName(wing),undefined);
    visit(0,hallMouth);
    assert.equal(scene.children.length,2,'no side rooms on the central axis');
    const gallery=scene.getObjectByName(wing);
    assert.ok(gallery.children.length<=6);
    assert.ok(gallery.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<4600);
    const sight=(from,to)=>{
      scene.updateMatrixWorld(true);
      const ray=new Raycaster(from,to.clone().sub(from).normalize(),.01,from.distanceTo(to));
      ray.layers.set(1);
      assert.equal(ray.intersectObjects(scene.children,true).length,0,'opaque geometry in opening');
    };
    for(const side of [-1,1]){
      const a=point(side*1.6,hallMouth),b=point(side*3.4,hallMouth);
      sight(a,b);sight(b,a);
      for(let i=0;i<=404;i++){
        const x=side*i*.05;
        visit(x,hallMouth);
        assert.ok(hall.pass(X+x,Z+hallMouth),'feet at '+x);
        assert.ok(hall.pass(X+x,Z+hallMouth,35.12),'camera at '+x);
      }
    }
    for(const {x,z,id} of readingDoors){
      visit(x,z+.82);
      for(const offset of [-.38,.38]){
        const a=point(x+offset,z+.85),b=point(x+offset,z-.72);
        sight(a,b);sight(b,a);
        assert.equal(hall.pass(X+x+offset,Z+z),true,id);
      }
      const {exit}=hall.location({x:X+x,z:Z+z+.18,h:0});
      assert.equal(exit.x,x);
      assert.ok(exit.z>z+1);
    }
    visit(0,10);
    assert.equal(scene.children.length,1,'no side rooms retained outdoors');
  }));
  test('The solid return hides the calligraphy suite until the east turn, compact='+compact,()=>run(compact,(scene,hall)=>{
    const camera=new PerspectiveCamera(65,1,.05,60);
    const art=()=>scene.getObjectByName(names('calligraphy').slice(0,2).join(' · '));
    const look=(x,z)=>{
      const eye=point(x,z);
      hall.update(eye.x,eye.z,eye.y,0,0);
      camera.position.copy(eye);camera.lookAt(point(20,-23.2));
      hall.enclosed(camera);
    };
    look(14.7,hallMouth);
    look(17,-6.1);
    assert.ok(!art(),'no calligraphy build behind the robotics wall');
    look(20,hallMouth);
    const suite=art();
    assert.ok(suite?.visible,'the open passage reveals the suite');
    look(14.7,hallMouth);
    assert.equal(suite.visible,false,'return hides the same suite on the way out');
    look(20,-21);
    assert.ok(art()===suite&&suite.visible,'reuse through the turn');
  }));
  test('Oblique views through the two openings reveal the library and robot lab, compact='+compact,()=>run(compact,(scene,hall)=>{
    const camera=new PerspectiveCamera(44,1,.05,100);
    const main=scene.getObjectByName.bind(scene,'Upper Elementary · 高年级教学楼');
    for(const [id,x,z,u,v] of [['stacks',0,-5.405,-10.5,-10.86],['robotics',0,-5.28,10.98,-10.86]]){
      const eye=point(x,z),target=point(u,v);
      hall.update(eye.x,eye.z,eye.y,0,0);
      camera.position.copy(eye);camera.lookAt(target);
      hall.enclosed(camera);
      const room=scene.getObjectByName(names(id).slice(0,2).join(' · '));
      assert.equal(room?.visible,true,id+' visible from lobby');
      camera.position.copy(target);camera.lookAt(eye);
      hall.enclosed(camera);
      assert.ok(scene.getObjectByName(wing).visible);
      assert.ok(main().children.some(m=>m.isMesh&&m.visible));
      camera.lookAt(point(u,v-3));
      hall.enclosed(camera);
      assert.equal(scene.getObjectByName(wing).visible,false);
      assert.equal(main().children.some(m=>m.isMesh&&m.visible),false);
      hall.restore();
    }
    // The first robot-lab photograph includes both openings in the
    // frustum. Their projections are disjoint so the foyer stays hidden.
    const [a,,b]=hall.branches.robotics[0];
    camera.aspect=16/9;camera.fov=60;camera.updateProjectionMatrix();
    camera.position.set(a,35.12,b);camera.lookAt(point(2.4,hallMouth));
    hall.enclosed(camera);
    assert.ok(scene.getObjectByName(wing).visible);
    assert.equal(main().children.some(m=>m.isMesh&&m.visible),false);
  }));
}

for(const compact of [true,false])test('The compass steers around the trolley and PC benches to the lawn, compact='+compact,()=>run(compact,(_,hall)=>{
  let turn;
  const dial=new Proxy({rotate(a){turn=a}},{get:(o,k)=>o[k]??(()=>{})});
  // Some reference views lean over furniture. Start with those on foot.
  for(const [id,indices] of [['computers',[0,1,5]],['robotics',[0,1,3,4,5]]]){
    for(const i of indices){
      const [x,,z,h]=hall.branches[id][i];
      const p={x,z,h:h*Math.PI/180,dx:0,dz:0};
      for(let j=0;j<800;j++){
        hall.update(p.x,p.z,35.12,0,0);
        const r=hall.location(p);
        if(!r)break;
        if(!j)assert.equal(r.id,id);
        compass(dial,r,false);
        p.h+=turn;
        p.dx=.056*Math.sin(p.h);p.dz=-.056*Math.cos(p.h);
        p.x+=p.dx;p.z+=p.dz;
        assert.ok(hall.pass(p.x,p.z),id+' '+(i+1)+' blocked at '+[p.x,p.z]);
      }
      assert.ok(p.z>Z&&Math.abs(p.x-X)<.62,id+' '+(i+1)+' reached the lawn');
    }
  }
}));

test('Upper Elementary keeps the plaza beyond both jambs and releases the street on exit',()=>run(false,(scene,hall)=>{
  // The outer opening, including the edge of the lintel, must stay in
  // the exterior frustum even when the viewer is off the central axis.
  const eye=point(.92,-16.69),base=eye.y-1.6;
  hall.update(eye.x,eye.z,eye.y,0,0);
  const exterior=new Mesh(new BoxGeometry(.5,.5,.5));
  exterior.position.copy(point(20,5));
  exterior.updateMatrixWorld();
  scene.add(exterior);
  try{
    for(const u of [-.92,0,.92]){
      eye.x=X+u;
      const view=hall.street(eye);
      for(const dx of [-.93,.93])for(const h of [.01,2.49]){
        const edge=new Vector3(X+dx,base+h,Z+.28);
        const beyond=edge.clone().sub(eye).multiplyScalar(3).add(eye);
        assert.ok(view.containsPoint(edge)&&view.containsPoint(beyond));
      }
      assert.equal(exterior.visible,false);
      hall.restore();
      assert.equal(exterior.visible,true);
    }
    assert.equal(hall.street(point(0,-.32)),undefined);
  }finally{
    scene.remove(exterior);
    exterior.geometry.dispose();
    exterior.material.dispose();
  }
}));
