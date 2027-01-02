import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {internationalWalk} from '../school-international.js';
import {campusStart} from '../campus-guide.js';
import {floors,showcaseStops,facilityStops,frontX,frontZ,depth,doorZ,lessons,upperLessons,steps,studioDoors,internationalDoorWall} from '../international-plan.js';
import {entranceX,entranceZ,toCampus} from '../international-axis.js';
import {doorFor,doorstep} from '../school-entries.js';

const hallZ=-329.25,railZ=-327.98,aisleZ=-336.45;
const along=z=>toCampus(frontX,z).x;

test('the south entrance cuts through the plinth in both shell windings',()=>{
  assert.deepEqual([entranceX,entranceZ],[304.5,-327]);
  const old=[[338.5,-279.5],[338.5,-336]];
  assert.equal(internationalDoorWall({},...old,[-1,0,0],30,55,33,'plaster'),false);
  for(const k of [1,-1])for(const bottom of [30,33]){
    const quads=[],a=[274,-327],b=[334.6,-327],n=[0,0,k];
    const wall=k>0?[a,b]:[b,a];
    assert.ok(internationalDoorWall({quad:(...q)=>quads.push(q)},...wall,n,bottom,55,33,'plaster'));
    assert.equal(quads.length,4);
    let crossing=0;
    for(const [l,r,t,u,normal] of quads){
      assert.deepEqual(normal,n);
      assert.ok([l,r,t,u].every(p=>p[2]===-327));
      assert.ok(k*(r[0]-l[0])>0&&t[1]>l[1]);
      if(Math.min(l[0],r[0])<304.5&&Math.max(l[0],r[0])>304.5){
        assert.ok(Math.abs(k*(r[0]-l[0])-2.08)<1e-6);
        assert.ok(t[1]<=33.09||l[1]>=35.32);
        crossing++;
      }
    }
    assert.equal(crossing,2);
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
        if(Z<=entranceZ)assert.ok(Math.abs(h-feet)<.017,'smooth tread at '+[X,Z,h,feet]);
        feet=h;
        assert.ok(wing.pass(X,Z,h+1.74),['camera',X,Z,h].join(' '));
      }
    };
    wing.update(entranceX,entranceZ+47,0,0);
    assert.deepEqual(scene.children.map(g=>g.name),['International · 国际楼']);
    wing.update(304.5,-323.5,0,0);
    // Hall, lobby, atrium, 2F, four classrooms and the office beside 106.
    assert.equal(scene.children.length,9);
    const [hall,...initial]=scene.children;
    const second=scene.getObjectByName('Gallery · 2F');
    const lobby=scene.getObjectByName('International lobby · 国际楼大堂');
    const court=scene.getObjectByName('International atrium · 国际楼中庭');
    const classrooms=initial.filter(g=>/^\d/.test(g.name));
    assert.equal(classrooms.length,4);
    // Ground-floor teaching rooms share the same desks. Measure the
    // actual typed attributes, including the smaller atlas coordinates.
    let classBytes=0,classTriangles=0;
    for(const room of classrooms){
      assert.ok(room.children.length<=7);
      for(const {geometry:g} of room.children){
        classTriangles+=g.index.count/3;
        classBytes+=g.index.array.byteLength;
        for(const a of Object.values(g.attributes))classBytes+=a.array.byteLength;
      }
    }
    assert.ok(classBytes<2900000&&classTriangles<51000,[classBytes,classTriangles].join());
    const light=classrooms.find(g=>g.name.startsWith('104 '));
    light.updateMatrixWorld(true);
    const top=(x,z)=>new Raycaster(light.localToWorld(new Vector3(x,1.3,z)),new Vector3(0,-1,0))
      .intersectObjects(light.children,false)[0].point.y-light.position.y;
    assert.ok(Math.abs(top(2.568,1.14)-1.033)<.001,'paper box lid');
    assert.ok(Math.abs(top(2.976,1.018)-1.126)<.001,'collection card above the basket');
    assert.ok(Math.abs(top(2.976,1.30)-.937)<.001,'basket rim');
    // The halls and four original rooms retain their existing budget.
    // The connected lobby and atrium are measured in school-cis.
    let meshes=0,triangles=0;
    for(const g of [hall,...classrooms,second])g.traverse(m=>{
      if(!m.isMesh)return;
      meshes++;
      triangles+=m.geometry.index.count/3;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    });
    assert.ok(meshes<=42&&triangles<109000,[meshes,triangles].join(' '));
    // Walk north from the plaza, enter between the two folded leaves,
    // then turn east or west along the gallery at z = -329.25.
    walk(304.5,-323.5,304.5,hallZ);
    assert.equal(wing.pass(305.41,-327),false);
    assert.equal(wing.pass(304.5,-327,35.48),false);
    assert.equal(wing.level(304.5,-327),33.09);
    assert.equal(wing.inside(338.5,-307.75),false);
    assert.deepEqual(hall.position.toArray(),[304.5,33.09,-327]);
    assert.equal(hall.rotation.y,Math.PI/2);
    const cam=new PerspectiveCamera(62,1.7,.1,600);
    for(const {z,depth:size=depth} of lessons){
      const x=along(z);
      cam.position.set(x,34.58,aisleZ);
      cam.lookAt(304.5,34.58,-327);
      assert.equal(wing.enclosed(cam),z!==frontZ);
      cam.lookAt(x,34.58,-339.5);
      assert.equal(wing.enclosed(cam),true);
      assert.deepEqual(classrooms.map(g=>g.visible),lessons.map(l=>l.z===z));
      wing.showRooms();
      assert.ok(scene.children.every(g=>g.visible));
      walk(304.5,hallZ,x,hallZ);
      walk(x,hallZ,x,aisleZ);
      walk(x,aisleZ,x+size-doorZ-.8,aisleZ);
      assert.equal(wing.pass(x-.6,-331.65),false);
      assert.equal(wing.pass(x+1.73,-335.46),false,'no walking through desks');
      assert.equal(wing.pass(x,-341.3),false);
    }
    // The lobby opens south to the plaza. Looking through the rotated
    // frustum to the north must cull the exterior and the adjacent rooms.
    cam.position.set(304.5,34.58,hallZ);
    cam.lookAt(304.5,34.58,-317);
    assert.equal(wing.enclosed(cam),false);
    cam.lookAt(304.5,34.58,-338.5);
    assert.equal(wing.enclosed(cam),true);
    assert.ok(classrooms.every(g=>!g.visible));
    assert.ok(lobby.visible&&court.visible);
    wing.showRooms();
    // The other studios and library open on their own floors. Their
    // entrances are exercised on the connected route in school-cis.
    for(const {id} of studioDoors.filter(d=>!d.storey)){
      const door=doorFor(id),{x,z}=doorstep(door);
      walk(304.5,hallZ,x,hallZ);
      walk(x,hallZ,x,z);
      const end=doorstep(door,.53);
      walk(x,z,end.x,end.z);
    }
    const lower=entranceX+steps.begin-1,upper=entranceX+steps.end+1;
    wing.update(lower,hallZ,0,0);
    assert.equal(scene.children.length,12);
    // Bound the fully streamed footprint too. No second-floor meshes
    // participate in the estate visibility layer on outdoor passes.
    const upstairs=scene.children.filter(g=>g.position.y>feet+.1);
    assert.equal(upstairs.length,4);
    for(const group of upstairs){
      let count=0,tris=0;
      group.traverse(m=>{
        if(!m.isMesh)return;
        count++;tris+=m.geometry.index.count/3;
        assert.equal(m.layers.mask,2);
        assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      });
      assert.ok(count<=8&&tris<25000,[group.name,count,tris].join());
    }
    walk(entranceX,hallZ,lower,hallZ);
    walk(lower,hallZ,lower,railZ);
    const mid=(lower+upper)/2;
    for(const height of [feet,feet+steps.rise]){
      assert.equal(wing.pass(mid,railZ,null,height),false,'no cutting through the stair side');
      assert.equal(wing.pass(mid,-328.77,null,height),false,'rail');
    }
    // A camera halfway up can look down through 108 after crossing
    // the gallery slab. The floor must stay visible through the door.
    cam.position.set(mid+.1,feet+3.47,-327.57);
    cam.lookAt(entranceX+19.94,feet+.05,-332.5);
    assert.ok(wing.enclosed(cam));
    assert.ok(scene.children.find(g=>g.name.startsWith('108 ')).visible);
    wing.showRooms();
    walk(lower,railZ,upper,railZ);
    assert.ok(Math.abs(feet-36.69)<.001);
    // The hanging sign is batched with the stair rails one level down.
    cam.position.set(entranceX+23.3,feet+1.62,hallZ);
    cam.lookAt(entranceX+steps.end+.988,feet+2.71,-329.7);
    assert.ok(wing.enclosed(cam));
    assert.ok(scene.children[0].children.every(o=>!o.isMesh||o.visible),'upper exit sign');
    wing.showRooms();
    assert.equal(wing.pass(entranceX,entranceZ,null,feet),false,'no upper floor exit through the lobby');
    walk(upper,railZ,upper,hallZ);
    for(const {z,no} of upperLessons){
      const x=along(z);
      assert.equal(wing.lessonAt(x,1).no,no);
      walk(upper,hallZ,x,hallZ);
      walk(x,hallZ,x,aisleZ);
      walk(x,aisleZ,x+7.49,aisleZ);
      cam.position.set(x,feet+1.6,aisleZ);
      cam.lookAt(x,feet+1.6,entranceZ);
      assert.equal(wing.enclosed(cam),true);
      assert.ok(classrooms.every(g=>!g.visible));
      wing.showRooms();
    }
    walk(upper,hallZ,upper,railZ);
    walk(upper,railZ,lower,railZ);
    assert.equal(feet,33.09);
    wing.update(entranceX,-335.5,2,1);
    scene.traverse(o=>assert.ok(!o.isLight,'rooms carry their own light'));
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

for(const compact of [true,false])test('all five flights, classroom aisles and return in '+(compact?'compact':'full'),()=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),wing=internationalWalk(scene,()=>32,compact,33);
  const cam=new PerspectiveCamera(67,1.75,.1,500);
  const a=entranceX+steps.begin-1,b=entranceX+steps.end+1;
  const body={x:entranceX,y:33.09,z:hallZ};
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
        move(a,hallZ);move(a,railZ);move((a+b)/2,railZ);
        assert.equal(wing.flightAt(body.x,body.y),i-1);
        assert.equal(wing.pass(body.x,entranceZ-steps.edge,null,body.y),false);
        assert.equal(wing.pass(body.x,railZ,body.y+3.36,body.y),false,'ceiling');
        move(b,railZ);move(b,hallZ);
      }
      assert.equal(wing.storey(body),i);
      assert.ok(Math.abs(body.y-33.09-i*3.6)<.001);
      for(const s of showcaseStops.filter(s=>s.storey===i)){
        const room=wing.lessonAt(s.x,i),door=along(room.z);
        move(door,hallZ);move(door,s.z);move(s.x,s.z);
        assert.equal(room.no,Number(s.id));
        cam.position.set(body.x,body.y+1.6,s.z);
        cam.lookAt(body.x+7*Math.sin(s.h),body.y+1.4,s.z-7*Math.cos(s.h));
        assert.ok(wing.enclosed(cam));
        if(s.id==='201'){
          const resident=scene.children.filter(g=>/^\d/.test(g.name));
          assert.deepEqual(resident.map(g=>g.name.split(' ')[0]).sort(),['201','204','210']);
        }
        const rooms=scene.children.filter(g=>g.visible&&/^\d/.test(g.name));
        assert.equal(rooms.length,1);
        const active=rooms[0];
        assert.equal(active.name.split(' ')[0],s.id);
        const tris=active.children.reduce((n,o)=>n+o.geometry.index.count/3,0);
        assert.ok(tris<25000&&active.children.length<=8,[s.id,tris,active.children.length]);
        wing.showRooms();
        move(door+(room.depth??depth)-doorZ-.8,s.z);
        move(door,s.z);move(door,hallZ);
      }
      for(const s of facilityStops.filter(s=>s.storey===i)){
        const room=wing.lessonAt(s.x,i),door=along(room.z);
        move(door,hallZ);move(door,s.z);move(s.x,s.z);
        assert.ok(wing.inside(s.x,s.z));
        const active=scene.children.find(g=>g.name.startsWith(room.en));
        assert.ok(active.visible&&Math.abs(active.position.y-body.y)<.01,s.id);
        move(door,s.z);move(door,hallZ);
      }
      assert.equal(wing.pass(entranceX,entranceZ,null,body.y),i===0);
      for(const child of scene.children)if(/^\d/.test(child.name))
        assert.ok(Math.abs(child.position.y-body.y)<=steps.rise+.01,'release distant floors');
    }
    move(a,hallZ);move(a,railZ);
    assert.equal(wing.pass(a+1.1,railZ,null,body.y),false,'top guard');
    move(a,hallZ);
    for(let i=floors.length-2;i>=0;i--){
      move(b,hallZ);
      for(const d of floors[i].filter(d=>d.id!=='guidance'))assert.ok(scene.children.some(g=>g.name.startsWith(d.facility?d.en:d.no+' ')),
        'rebuild before descending to '+d.no);
      move(b,railZ);move(a,railZ);move(a,hallZ);
      assert.equal(wing.storey(body),i);
    }
    move(entranceX,hallZ);move(entranceX,entranceZ);
    assert.equal(body.y,33.09);
  }finally{
    wing.update(0,0,0,0);
    assert.equal(scene.children.length,0);
    globalThis.document=prev;
  }
});

test('the International doorway keeps the opposite entrance, far sill and oblique plaza views',()=>{
  const wing=internationalWalk(new Scene(),()=>32,false,33);
  const at=(dx,d,h=1.57)=>wing.street(new Vector3(entranceX+dx,33.09+h,entranceZ-d));
  for(const [x,d,h] of [[0,2.49],[0,8.1],[9,4],[30,4],[0,4,3.6],[0,4,-.01]])
    assert.equal(at(x,d,h),undefined);
  for(const x of [-.6,0,.6]){
    const cone=at(x,4);
    for(const u of [-1.04,1.04])for(const h of [0,2.23]){
      const corner=new Vector3(entranceX+u,33.09+h,entranceZ+.001);
      assert.ok(cone.containsPoint(corner));
    }
    assert.ok(cone.containsPoint(new Vector3(306.75,34,-284)));
    assert.ok(cone.containsPoint(new Vector3(307.65,34,-188)));
    assert.ok(!cone.containsPoint(new Vector3(entranceX,34,0)));
  }
  for(const x of [-4,4]){
    const cone=at(x,3);
    assert.ok(cone.containsPoint(new Vector3(entranceX-x*100,34,entranceZ+300)));
  }
  assert.ok(at(0,3,.6).containsPoint(new Vector3(entranceX,34,0)));
});
