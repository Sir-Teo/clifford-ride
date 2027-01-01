import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3,DoubleSide} from '../lib/three.module.min.js';
import {walkBy,walkLevels,walkingStart} from '../school-walk.js';
import {makeSchoolRoom} from '../school-room.js';
import {schoolRooms,schoolLink} from '../school-tour.js';
import {upperCourt} from '../academy-court.js';
import {academyWall,academyLift} from '../academy-site.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

test('school links address individual viewpoints and reject unknown rooms and positions',()=>{
  assert.equal(new Set(schoolRooms.map(t=>t[0])).size,schoolRooms.length);
  for(const [i,[id,en,zh,,list]] of schoolRooms.entries()){
    assert.ok(en&&zh&&list.length>=3);
    assert.deepEqual(schoolLink('#school/'+id),[i,0]);
    list.forEach((_,j)=>assert.deepEqual(schoolLink('#school/'+id+'/'+(j+1)),[i,j]));
    assert.equal(schoolLink('#school/'+id+'/'+(list.length+1)),undefined);
  }
  for(const hash of ['#academy','#schoolyard','#school/hall/0','#school/toString','#school/hall/2/3','#school/../school','#school/library/1.5'])
    assert.equal(schoolLink(hash),undefined);
});

function build(draw,compact,id){
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeSchoolRoom(draw,compact,walkLevels(id))}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}
function lightUniforms(m){
  const shader={uniforms:{},vertexShader:'',fragmentShader:''};
  m.onBeforeCompile(shader);
  return shader.uniforms;
}
for(const [name,,,draw,views] of schoolRooms)for(const compact of [true,false]){
  test(name+' has clear viewpoints, bounded batches and no retained textures, compact='+compact,()=>{
    const {scene,dispose,floors}=build(draw,compact,name);
    const meshes=scene.children.filter(m=>m.isMesh);
    const resources=new Set(),canvases=new Set(),volumes=new Set();
    let triangles=0,pixels=0;
    for(const {geometry:g,material:m} of meshes){
      resources.add(g);resources.add(m);
      for(const map of [m.map,m.alphaMap])if(map&&!resources.has(map)){
        resources.add(map);
        if(map.isCanvasTexture)canvases.add(map.image);
        pixels+=map.image.width*map.image.height;
      }
      if(!m.isMeshBasicMaterial&&!m.transparent){
        const texture=lightUniforms(m).roomVolume.value;
        assert.ok(texture.isData3DTexture);
        resources.add(texture);
        volumes.add(texture);
      }
      m.side=DoubleSide;
      triangles+=g.index.count/3;
      const p=g.attributes.position;
      assert.ok(p.array.every(Number.isFinite));
      assert.ok(g.index.array.every(i=>i<p.count));
      assert.ok(g.attributes.color.count===p.count);
    }
    assert.equal(volumes.size,1);
    const {width,height,depth,data}=volumes.values().next().value.image;
    assert.equal(data.length,4*width*height*depth);
    assert.ok(data.byteLength<=(compact?1700000:3400000),data.byteLength);
    assert.ok(meshes.length<=18,meshes.length);
    assert.ok(triangles>2500&&triangles<50000,triangles);
    assert.ok(pixels<(compact?2200000:4200000),pixels);
    assert.ok(floors.reduce((sum,f)=>sum+f.bytes,0)<=560000);
    // Stage 7 and 8 stand on the arena floor. Their full geometry and
    // both viewpoints are walked and ray-tested in school-assembly.
    for(const [x,y,z,a,b,fov] of name==='stage'?views.slice(0,6):views){
      const start=walkingStart(floors,[x,y,z]);
      assert.ok(start,name+' '+[x,y,z].join());
      const {floor}=start;
      assert.ok(floor.safe(start.x,start.z));
      if(name==='atrium')assert.equal(floor.y,y>7?7.2:y>4?3.6:0);
      if(name==='hall')assert.equal(floor.y,34.4);
      // Check every starting place against the actual mesh, independently
      // of the occupancy map, including elevated corridors and platforms.
      const feet=new Vector3(start.x,floor.y+.12,start.z);
      assert.ok(new Raycaster(feet,new Vector3(0,-1,0),0,.16).intersectObjects(meshes,false).length);
      for(let i=0;i<8;i++){
        const p={x:start.x,z:start.z};
        for(let j=0;j<95;j++)walkBy(floor,p,i*Math.PI/4,0,1,.08);
        assert.ok(floor.safe(p.x,p.z));
      }
      const yaw=a*Math.PI/180,pitch=b*Math.PI/180;
      const pos=new Vector3(x,y,z);
      const look=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
      assert.ok(Number.isFinite(look.length())&&fov>25&&fov<100);
      const aim=new Raycaster(pos,look,0,.54).intersectObjects(meshes,false);
      assert.equal(aim.length,0,[name,x,y,z,aim[0]?.distance].join());
      for(let i=0;i<6;i++){
        const v=new Vector3();
        v.setComponent(i%3,i<3?1:-1);
        assert.equal(new Raycaster(pos,v,0,.095).intersectObjects(meshes,false).length,0,[name,x,y,z,i].join());
      }
    }
    // Simulate first upload after the walk mask and all ray checks. The
    // immutable corner highlights should release their CPU copy too.
    for(const {geometry:{attributes:{uv}}} of meshes)if(uv){
      assert.ok(uv.array.length>0);
      uv.onUploadCallback();
      assert.equal(uv.array.byteLength,0,name);
    }
    // Indoor maps do not share mutable sources.
    for(const texture of resources)if(texture.isCanvasTexture||texture.isData3DTexture){
      assert.equal(typeof texture.onUpdate,'function',name);
      texture.onUpdate(texture);
      assert.equal(texture.onUpdate,null);
      if(texture.isCanvasTexture)assert.deepEqual([texture.image.width,texture.image.height],[1,1]);
      if(texture.isData3DTexture)assert.equal(texture.image.data,null);
    }
    for(const obj of resources)obj.addEventListener('dispose',()=>resources.delete(obj));
    dispose();
    assert.equal(resources.size,0);
    for(const c of canvases)assert.deepEqual([c.width,c.height],[0,0]);
    assert.equal(scene.children.length,0);
    assert.equal(floors.length,0);
  });
}

test('upper school paving, four badminton courts and all six levels share the surveyed opening',()=>{
  W.setData(data);
  const ring=W.pts(W.D.buildings[5776][4]),estate=W.pts(W.D.estate[0]);
  const walls=ring.filter(([x,z],i)=>{
    const p=ring[(i+1)%ring.length];
    return x>=296.6&&x<=317.6&&z>=-254&&z<=-227&&p[1]>=-254&&p[1]<=-227;
  });
  for(const p of walls)assert.ok(academyWall(5776,p,ring[(ring.indexOf(p)+1)%ring.length]));
  assert.equal(walls.length,7);
  for(const compact of [true,false]){
    const courts=[],lights=[],paint=[],posts=[],solids=[],labels=[];
    upperCourt({compact,ball(){},cyl(){},lin:W.lin,ground:W.ground,
      solid:(...s)=>solids.push(s),sign:(...s)=>labels.push(s),
      box(m,x,y,z,w,h,d){
        assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
        if(h>20&&w>.4&&w<1)posts.push([x,z]);
      },
      buf:m=>({quad:(...q)=>{if(['foyer','academyPane','academyQuiet'].includes(m))lights.push(q)}}),
      patch(x,z,X,Z,px,draw,h){
        for(let i=x;i<=X;i+=.74)for(let j=z;j<=Z;j+=.89){
          assert.ok(W.inside(estate,i,j)&&!W.inside(ring,i,j));
          assert.equal(academyLift(i,j,W.ground),h);
        }
        draw({fillRect(...a){if(this.fillStyle==='#ebece4')paint.push(a);if(this.fillStyle==='#167e6c')courts.push(a)},createLinearGradient:()=>({addColorStop(){}})},X-x,Z-z);
      }
    },{lo:33.2,top:55.8});
    // Eight classroom windows and sixteen door lights on the galleries,
    // plus eight windows on the short ends and one opening per landing.
    // Upper floors have four stair windows and a bank above the south doors.
    assert.equal(lights.length,32*6+5*5+2);
    assert.equal(paint.length,48);
    assert.equal(courts.length,4);
    for(const [i,[x,z,w,d]] of courts.entries()){
      assert.equal(w>d,i===0);
      for(const [a,b,c,e] of courts.slice(0,i))
        assert.ok(x>=a+c+.6||z>=b+e+.6);
      assert.equal(paint.filter(([u,v,l,h])=>u>=x-.04&&v>=z-.04&&u+l<=x+w+.04&&v+h<=z+d+.04).length,12);
    }
    const stair=[];
    for(const [a,b,c,d,n] of lights)for(const [x,,z] of [a,b,c,d]){
      assert.ok(!W.inside(ring,x,z),[x,z].join());
      if(W.inside(ring,x-.12*n[0],z-.12*n[2]))continue;
      assert.ok(Math.abs(x-307.1)<3.3&&z> -253.1&&z< -251.4);
      stair.push(a);
    }
    assert.equal(stair.length,4*4*5);
    assert.equal(labels.map(([t])=>t[0].replaceAll(' ','')).join(''),'双语教育学贯中西');
    assert.equal(posts.length,16);
    for(const [x,z] of posts)assert.ok(solids.some(([a,b])=>x===a&&z===b));
    // The 28.5 cm walk radius fits all along all outer doubles lines.
    const edges=[];
    for(const [x,z,w,d,yaw=0] of solids){
      const cross=Math.abs(Math.sin(yaw))>.5;
      const dx=(cross?d:w)/2+.285,dz=(cross?w:d)/2+.285;
      assert.ok(Math.abs(x-308.4)>dx||Math.abs(z+232.6)>dz);
      for(const [u,v,l,h] of courts){
        const a=296.9+u,b=-253.7+v;
        assert.ok(x+dx<a||x-dx>a+l||z+dz<b||z-dz>b+h);
      }
      if(w>20)edges.push([x+dx*Math.sin(yaw),z+dz*Math.cos(yaw)]);
    }
    assert.equal(edges.length,4);
    for(const [x,z] of edges)assert.equal(academyLift(x,z,W.ground),.08);
  }
});

test('room cylinders share ring vertices with separate flat caps and no degenerate faces',()=>{
  for(const r1 of [0,.5,1]){
    const {scene,dispose}=build(W=>W.cyl('metal',0,1,0,1,2,'#ffffff',16,r1),true);
    const g=scene.children.find(m=>m.isMesh).geometry;
    const p=g.attributes.position;
    assert.equal(p.count,66);
    assert.equal(g.index.count/3,16*(r1?4:2));
    for(let j=0;j<g.index.count;j+=3){
      const [a,b,c]=[0,1,2].map(i=>new Vector3().fromBufferAttribute(p,g.index.getX(j+i)));
      const cross=b.sub(a).cross(c.sub(a));
      assert.ok(cross.lengthSq()>1e-8);
      assert.ok(cross.dot(new Vector3().fromBufferAttribute(g.attributes.normal,g.index.getX(j)))>0);
    }
    dispose();
  }
});

test('walking slides along walls and cannot cross a thin upright, a net or an open edge',()=>{
  const room=build(W=>{
    W.plane('plain',0,0,0,10,8);
    W.panel('plain',0,.32,0,10,1.08);
    W.box('plain',0,0,-2,.008,2,4,'#fff');
    W.box('plain',-2,2.12,-1,4,.27,2,'#fff');
  },true);
  const [floor]=room.floors;
  const p={x:-2,z:-2};
  floor.move(p,4,1);
  assert.ok(p.x<-.17&&p.x>-.42&&Math.abs(p.z+1)<1e-5);
  floor.move(p,0,5);
  assert.ok(p.z<-.17&&p.z>-.42);
  floor.move(p,-6,0);
  assert.ok(p.x> -4.85&&p.x< -4.5);
  assert.ok(!floor.safe(5.4,0)&&!floor.safe(NaN,2));
  const q={x:-3,z:2};
  walkBy(floor,q,0,1,1,8);
  assert.ok(Math.abs(Math.hypot(q.x+3,q.z-2)-1.8*.08)<.00001);
  room.dispose();
});

test('the window casts light across open space and an opaque partition stops it',()=>{
  function sample(blocked){
    const room=build(({box,panel,art})=>{
      box('plain',0,0,0,6,.06,5,'#ffffff');
      art('daylight',8,8,()=>{},true);
      panel('daylight',-2.8,.3,0,4,3,Math.PI/2);
      if(blocked)box('plain',-1,.06,0,.45,3.1,4,'#dddddd');
    },true);
    const m=room.scene.children.find(o=>o.isMesh&&!o.material.isMeshBasicMaterial).material;
    const {roomMin,roomInv,roomVolume}=lightUniforms(m);
    const {width,height,depth,data}=roomVolume.value.image;
    const p=new Vector3(.1,.43,-.45).sub(roomMin.value).multiply(roomInv.value)
      .multiply(new Vector3(width,height,depth)).floor();
    const beam=data[4*(p.x+width*(p.y+height*p.z))+2];
    room.dispose();
    return beam;
  }
  assert.ok(sample(false)>100);
  assert.ok(sample(true)<5);
});

test('indoor windows follow the outdoor sky without reloading the light volume',()=>{
  const room=build(schoolRooms.find(r=>r[0]==='library')[3],true,'library');
  try{
    const m=room.scene.children.find(o=>o.isMesh&&!o.material.isMeshBasicMaterial).material;
    const {roomVolume,roomWindow}=lightUniforms(m),texture=roomVolume.value;
    assert.equal(roomWindow.value,1);
    room.setSky(2);
    assert.ok(roomWindow.value<.1);
    room.setSky(0,1);
    assert.ok(roomWindow.value>.5&&roomWindow.value<1);
    room.setSky(0);
    assert.equal(roomWindow.value,1);
    assert.equal(lightUniforms(m).roomVolume.value,texture);
  }finally{room.dispose()}
});
