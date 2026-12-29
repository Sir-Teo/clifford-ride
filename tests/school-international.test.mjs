import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from '../lib/three.module.min.js';
import {internationalWalk} from '../school-international.js';
import {classX,frontX,frontZ,depth,doorZ,lessons,upperLessons,steps,studioDoors,internationalDoorWall} from '../international-plan.js';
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
    let feet=33.09;
    const walk=(x,z,u,v)=>{
      const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/.025));
      for(let i=0;i<=n;i++){
        const X=x+(u-x)*i/n,Z=z+(v-z)*i/n;
        assert.ok(wing.pass(X,Z,null,feet),[X,Z,feet].join(' '));
        const h=wing.level(X,Z,feet)??32;
        if(X>=frontX)assert.ok(Math.abs(h-feet)<.017,'smooth tread at '+[X,Z,h,feet]);
        feet=h;
        assert.ok(wing.pass(X,Z,h+1.74),['camera',X,Z,h].join(' '));
      }
    };
    wing.update(335,frontZ,0,0);
    assert.equal(scene.children.length,6);
    let meshes=0,triangles=0;
    scene.traverse(m=>{
      if(!m.isMesh)return;
      meshes++;triangles+=m.geometry.index.count/3;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    });
    assert.ok(meshes<=42&&triangles<109000,[meshes,triangles].join(' '));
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
      assert.deepEqual(scene.children.slice(1,5).map(g=>g.visible),lessons.map(l=>l.z===z));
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
    assert.deepEqual(scene.children.slice(1,5).map(g=>g.visible),[false,true,false,false]);
    wing.showRooms();
    for(const door of studioDoors){
      const {x,z}=doorstep(door);
      walk(340.75,frontZ,340.75,z);
      walk(340.75,z,x,z);
      const end=doorstep(door,.53);
      walk(x,z,end.x,end.z);
    }
    const lower=frontZ+steps.begin-1,upper=frontZ+steps.end+1;
    wing.update(340.75,lower,0,0);
    assert.equal(scene.children.length,9);
    // Bound the fully streamed footprint too. No second-floor meshes
    // participate in the estate visibility layer on outdoor passes.
    for(const group of scene.children.slice(5)){
      let count=0,tris=0;
      group.traverse(m=>{
        if(!m.isMesh)return;
        count++;tris+=m.geometry.index.count/3;
        assert.equal(m.layers.mask,2);
        assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      });
      assert.ok(count<=8&&tris<25000,[group.name,count,tris].join());
    }
    walk(340.75,frontZ,340.75,lower);
    walk(340.75,lower,339.48,lower);
    const mid=(lower+upper)/2;
    for(const height of [feet,feet+steps.rise]){
      assert.equal(wing.pass(339.48,mid,null,height),false,'no cutting through the stair side');
      assert.equal(wing.pass(340.27,mid,null,height),false,'rail');
    }
    // A camera halfway up can look down through 108 after crossing
    // the gallery slab. The floor must stay visible through the door.
    cam.position.set(frontX+.57,feet+3.47,mid+.1);
    cam.lookAt(classX+.85,feet+.05,frontZ+19.94);
    assert.ok(wing.enclosed(cam));
    assert.ok(scene.children.find(g=>g.name.startsWith('108 ')).visible);
    wing.showRooms();
    walk(339.48,lower,339.48,upper);
    assert.ok(Math.abs(feet-36.69)<.001);
    // The hanging sign is batched with the stair rails one level down.
    cam.position.set(frontX+2.25,feet+1.62,frontZ+23.3);
    cam.lookAt(frontX+2.7,feet+2.71,frontZ+steps.end+.988);
    assert.ok(wing.enclosed(cam));
    assert.ok(scene.children[0].children.every(o=>!o.isMesh||o.visible),'upper exit sign');
    wing.showRooms();
    assert.equal(wing.pass(frontX,frontZ,null,feet),false,'no upper floor exit through the lobby');
    walk(339.48,upper,340.75,upper);
    for(const {z,no} of upperLessons){
      assert.equal(wing.lessonAt(z,true).no,no);
      walk(340.75,upper,340.75,z);
      walk(340.75,z,347.95,z);
      walk(347.95,z,347.95,z+7.49);
      cam.position.set(347.95,feet+1.6,z);
      cam.lookAt(frontX,feet+1.6,z);
      assert.equal(wing.enclosed(cam),true);
      assert.ok(scene.children.slice(1,5).every(g=>!g.visible));
      wing.showRooms();
    }
    walk(340.75,upper,339.48,upper);
    walk(339.48,upper,339.48,lower);
    assert.equal(feet,33.09);
    wing.update(347,frontZ,2,1);
    assert.equal(scene.children[0].children.filter(c=>c.isLight&&c.visible).length,2);
    const groups=scene.children.slice();
    wing.update(220,0,0,0);
    assert.equal(scene.children.length,0);
    for(const group of groups)assert.equal(group.children.length,0);
  }finally{globalThis.document=prev}
});
