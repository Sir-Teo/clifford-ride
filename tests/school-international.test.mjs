import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from '../lib/three.module.min.js';
import {internationalWalk} from '../school-international.js';
import {campusStart} from '../campus-guide.js';
import {floors,showcaseStops,classX,frontX,frontZ,depth,doorZ,lessons,upperLessons,steps,studioDoors,internationalDoorWall} from '../international-plan.js';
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


test('Open Day bookmarks cover the fifteen programme rooms in order',()=>{
  assert.deepEqual(showcaseStops.map(s=>Number(s.id)),[104,105,106,108,201,204,210,302,303,405,407,408,502,503,510]);
  for(const s of showcaseStops){
    assert.equal(campusStart('#showcase/'+s.id),s);
    assert.equal(s.storey+1,Math.floor(Number(s.id)/100));
  }
  assert.equal(campusStart('#showcase/unknown'),undefined);
});

for(const compact of [true,false])test('all four flights, classroom aisles and return in '+(compact?'compact':'full'),()=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),wing=internationalWalk(scene,()=>32,compact,33);
  const cam=new PerspectiveCamera(67,1.75,.1,500);
  const x=340.75,X=339.48,a=frontZ+steps.begin-1,b=frontZ+steps.end+1;
  const body={x,y:33.09,z:frontZ};
  const track=()=>wing.update(body.x,body.z,2,.5,body.y+1.62,body);
  const move=(toX,toZ)=>{
    const {x,z}=body,n=Math.max(1,Math.ceil(Math.hypot(toX-x,toZ-z)/.023));
    for(let i=1;i<=n;i++){
      body.x=x+(toX-x)*i/n;body.z=z+(toZ-z)*i/n;
      const {x:u,y,z:v}=body;
      assert.ok(wing.pass(u,v,null,y),'walker '+[u,y,v]);
      const h=wing.level(u,v,y);
      assert.ok(Math.abs(y-h)<.013,'slope '+[u,y,h,v]);
      assert.ok(wing.pass(u,v,h+1.62,y),'camera '+[u,y,v]);
      body.y=h;
      if(i%6===0||i===n)track();
    }
  };
  try{
    track();
    for(let i=0;i<floors.length;i++){
      if(i){
        move(x,a);move(X,a);move(X,(a+b)/2);
        assert.equal(wing.flightAt(body.z,body.y),i-1);
        assert.equal(wing.pass(frontX+steps.edge,body.z,null,body.y),false);
        assert.equal(wing.pass(X,body.z,body.y+3.36,body.y),false,'ceiling');
        move(X,b);move(x,b);
      }
      assert.equal(wing.storey(body),i);
      assert.ok(Math.abs(body.y-33.09-i*3.6)<.001);
      for(const s of showcaseStops.filter(s=>s.storey===i)){
        const door=wing.lessonAt(s.z,i).z;
        move(x,door);move(s.x,door);move(s.x,s.z);
        assert.equal(wing.lessonAt(s.z,i).no,Number(s.id));
        cam.position.set(body.x,body.y+1.6,s.z);
        cam.lookAt(body.x,body.y+1.4,s.z+7);
        assert.ok(wing.enclosed(cam));
        const rooms=scene.children.filter(g=>g.visible&&/^\d/.test(g.name));
        assert.equal(rooms.length,1);
        const room=rooms[0];
        assert.equal(room.name.split(' ')[0],s.id);
        const tris=room.children.reduce((n,o)=>n+o.geometry.index.count/3,0);
        assert.ok(tris<25000&&room.children.length<=8,[s.id,tris,room.children.length]);
        wing.showRooms();
        move(s.x,door+(wing.lessonAt(s.z,i).depth??depth)-doorZ-.8);
        move(s.x,door);move(x,door);
      }
      assert.equal(wing.pass(frontX,frontZ,null,body.y),i===0);
      for(const child of scene.children)if(/^\d/.test(child.name))
        assert.ok(Math.abs(child.position.y-body.y)<=steps.rise+.01,'release distant floors');
    }
    move(x,a);move(X,a);
    assert.equal(wing.pass(X,a+1.1,null,body.y),false,'top guard');
    move(x,a);
    for(let i=floors.length-2;i>=0;i--){
      move(x,b);move(X,b);move(X,a);move(x,a);
      assert.equal(wing.storey(body),i);
    }
    move(x,frontZ);move(frontX,frontZ);
    assert.equal(body.y,33.09);
  }finally{
    wing.update(0,0,0,0);
    assert.equal(scene.children.length,0);
    globalThis.document=prev;
  }
});
