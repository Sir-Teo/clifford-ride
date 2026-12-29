import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from '../lib/three.module.min.js';
import {internationalWalk} from '../school-international.js';
import {classX,frontX,frontZ,depth,doorZ,lessons,studioDoors,internationalDoorWall} from '../international-plan.js';
import {doorstep} from '../school-entries.js';

test('the entrance is open through the plinth in both shell windings',()=>{
  for(const k of [1,-1])for(const bottom of [30,33]){
    const quads=[],a=[frontX,frontZ-28*k],b=[frontX,frontZ+28*k];
    assert.ok(internationalDoorWall({quad:(...q)=>quads.push(q)},a,b,[-1,0,0],bottom,55,33,'plaster'));
    assert.equal(quads.length,4);
    for(const [l,r,t] of quads){
      assert.ok(k*(r[2]-l[2])>0&&t[1]>l[1]);
      if(Math.min(l[2],r[2])<frontZ&&Math.max(l[2],r[2])>frontZ)
        assert.ok(t[1]<=33.09||l[1]>=35.32);
    }
  }
});

for(const compact of [true,false])test('International classrooms share one continuous walk in '+(compact?'compact':'full'),()=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    const scene=new Scene(),wing=internationalWalk(scene,()=>32,compact,33);
    const walk=(x,z,u,v)=>{
      const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/.025));
      for(let i=0;i<=n;i++){
        const X=x+(u-x)*i/n,Z=z+(v-z)*i/n;
        assert.ok(wing.pass(X,Z),[X,Z].join(' '));
        assert.ok(wing.pass(X,Z,34.83),['camera',X,Z].join(' '));
      }
    };
    wing.update(335,frontZ,0,0);
    assert.equal(scene.children.length,5);
    let meshes=0,triangles=0;
    scene.traverse(m=>{
      if(!m.isMesh)return;
      meshes++;triangles+=m.geometry.index.count/3;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    });
    assert.ok(meshes<=34&&triangles<95000,[meshes,triangles].join(' '));
    walk(335,frontZ,340.75,frontZ);
    assert.equal(wing.pass(frontX,frontZ+.91),false);
    assert.equal(wing.pass(frontX,frontZ,35.48),false);
    assert.equal(wing.level(frontX,frontZ),33.09);
    const cam=new PerspectiveCamera(62,1.7,.1,600);
    for(const {z,depth:size=depth} of lessons){
      cam.position.set(347.95,34.58,z);
      cam.lookAt(frontX,34.58,frontZ);
      assert.equal(wing.enclosed(cam),z!==frontZ);
      cam.lookAt(351,34.58,z);
      assert.equal(wing.enclosed(cam),true);
      assert.deepEqual(scene.children.slice(1).map(g=>g.visible),lessons.map(l=>l.z===z));
      wing.showRooms();
      assert.ok(scene.children.every(g=>g.visible));
      walk(340.75,frontZ,340.75,z);
      walk(340.75,z,347.95,z);
      walk(347.95,z,347.95,z+size-doorZ-.8);
      assert.equal(wing.pass(classX,z-.6),false);
      assert.equal(wing.pass(346.96,z+1.73),false,'no walking through desks');
      assert.equal(wing.pass(352.8,z),false);
    }
    cam.position.set(340.75,34.58,frontZ);
    cam.lookAt(350,34.58,frontZ);
    assert.equal(wing.enclosed(cam),true);
    assert.deepEqual(scene.children.slice(1).map(g=>g.visible),[false,true,false,false]);
    wing.showRooms();
    for(const door of studioDoors){
      const {x,z}=doorstep(door);
      walk(340.75,frontZ,340.75,z);
      walk(340.75,z,x,z);
      const end=doorstep(door,.53);
      walk(x,z,end.x,end.z);
    }
    wing.update(347,frontZ,2,1);
    assert.equal(scene.children[0].children.filter(c=>c.isLight&&c.visible).length,2);
    const groups=scene.children.slice();
    wing.update(220,0,0,0);
    assert.equal(scene.children.length,0);
    for(const group of groups)assert.equal(group.children.length,0);
  }finally{globalThis.document=prev}
});
