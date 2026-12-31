import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {instanceView,trafficRange,trafficBatch} from '../instance-view.js';
import {distantTrees} from '../distance.js';

function view(direction=0,x=0){
  const cam=new T.PerspectiveCamera(30,1,.1,1200);
  cam.rotation.y=direction;
  cam.position.x=x;
  cam.updateMatrixWorld();
  return new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
}
function source(points){
  return {
    a:points.map(([x,z])=>({x,z})),n:points.length,
    m:points.flatMap(([x,z])=>new T.Matrix4().makeTranslation(x,0,z).elements),
    c:points.flatMap((_,i)=>[i,.3,.5])
  };
}

test('view and light share visible instances and retain unuploaded rows across ticks',()=>{
  const data=source([[0,-30],[0,30],[200,-30],[400,-30]]);
  const meshes=[1,2].map(size=>new T.InstancedMesh(new T.BoxGeometry(size,size,size),new T.MeshBasicMaterial(),4));
  const [a,b]=meshes;
  b.instanceMatrix=a.instanceMatrix;
  a.instanceColor=b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(12),3);
  const layer=instanceView(data,meshes,4,true);
  for(let i=0;i<data.n;i++)layer.add(i);
  const check=ids=>{
    for(const m of meshes){
      assert.equal(m.count,ids.length);
      for(const [j,i] of ids.entries()){
        assert.equal(m.instanceColor.getX(j),i);
        assert.equal(m.instanceMatrix.array[j*16+14],data.a[i].z);
      }
    }
  };
  layer.draw(view(),view(0,200));
  check([0,2]);
  for(const m of meshes)m.onBeforeRender();
  check([0]);
  for(const m of meshes)m.onAfterRender();
  check([0,2]);
  const version=a.instanceMatrix.version;
  layer.draw(view(),view(0,200));
  assert.equal(a.instanceMatrix.version,version);
  layer.draw(view(Math.PI),view(0,200));
  check([1,2]);
  assert.deepEqual(a.instanceMatrix.updateRanges,[{start:0,count:32}]);
  a.instanceMatrix.clearUpdateRanges();
  layer.draw(view(Math.PI),view(0,400));
  check([1,3]);
  assert.deepEqual(a.instanceMatrix.updateRanges,[{start:16,count:16}]);
  layer.draw();
  check([0,1,2,3]);
  layer.reset();
  layer.draw();
  assert(!a.visible&&!b.visible);
});

test('a short shadow pass restores all camera rows, including nonconsecutive survey IDs',()=>{
  const data=source([[1,90],[0,-25],[0,-100],[0,30],[0,-45]]);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(12),3);
  const layer=instanceView(data,[mesh],4,true);
  for(const i of [1,4,2,3])layer.add(i);
  const camera=view(),light=new T.OrthographicCamera(-8,8,8,-8,1,50);
  function check(z,casts,total){
    light.position.z=z;
    light.updateMatrixWorld();
    layer.draw(camera,new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)));
    mesh.onBeforeShadow();
    assert.equal(mesh.count,casts);
    mesh.onAfterShadow();
    assert.equal(mesh.count,total);
    mesh.onBeforeRender();
    assert.equal(mesh.count,3);
    assert.deepEqual([0,1,2].map(i=>mesh.instanceColor.getX(i)),[1,4,2]);
    mesh.onAfterRender();
    assert.equal(mesh.count,total);
  }
  check(0,2,3);
  const version=mesh.instanceMatrix.version;
  check(-120,0,3);
  assert.equal(mesh.instanceMatrix.version,version);
  check(40,4,4);
  assert.equal(mesh.instanceColor.getX(3),3);
  layer.draw();
  mesh.onBeforeShadow();
  assert.equal(mesh.count,4);
});

test('turning in place culls subcells and returning to orbit restores shadow casters',()=>{
  const scene=new T.Scene();
  const select=distantTrees(scene,source([[0,-400],[400,-400],[0,400],[400,400]]),
    [new T.BoxGeometry(4,10,4),new T.MeshStandardMaterial()]);
  const ids=()=>scene.children.filter(m=>m.visible).flatMap(m=>
    Array.from({length:m.count},(_,i)=>m.instanceColor.getX(i))).sort();
  select(0,0,'ride',10);
  select.cull(view());
  assert.deepEqual(ids(),[0]);
  const versions=scene.children.map(m=>m.instanceMatrix.version);
  select.cull(view());
  assert.deepEqual(scene.children.map(m=>m.instanceMatrix.version),versions);
  select.cull(view(Math.PI));
  assert.deepEqual(ids(),[2]);
  select(0,0,'air',10);
  select.cull(view());
  assert.deepEqual(ids(),[0,1,2,3]);
  assert(scene.children.every(m=>m.castShadow));
});

test('driving reuses interior tree rows and refits the two moving band edges before upload',()=>{
  const scene=new T.Scene();
  const select=distantTrees(scene,source([[12,-780],[395,-960],[25,-1000]]),
    [new T.BoxGeometry(3,6,3),new T.MeshBasicMaterial()]);
  const [mesh]=scene.children,attr=mesh.instanceMatrix;
  const ids=()=>mesh.visible?Array.from({length:mesh.count},(_,i)=>mesh.instanceColor.getX(i)):[];
  function drive(z,near,far){
    const before=attr.version;
    select(0,z,'ride',near,far,true);
    assert.equal(attr.version,before);
    select.cull(view());
  }
  drive(0,10,2000);
  assert.deepEqual(ids(),[0,2]);
  const version=attr.version;
  drive(7,10,2000);
  assert.equal(attr.version,version);
  drive(7,10,1007);
  assert.deepEqual(ids(),[0]);
  drive(0,790,2000);
  assert.deepEqual(ids(),[2]);
  drive(0,10,200);
  assert.deepEqual(ids(),[]);
  drive(0,10,2000);
  assert.deepEqual(ids(),[0,2]);
  select(0,0,'air',10,2000,true);
  assert.deepEqual(ids(),[0,1,2]);
  assert.ok(mesh.castShadow);
});

test('distant tree updates preserve pending rows through a hidden frame and a shorter selection',()=>{
  const scene=new T.Scene();
  const select=distantTrees(scene,source([[10,-500],[170,-500],[320,-500],[470,-500]]),
    [new T.BoxGeometry(4,6,4),new T.MeshBasicMaterial()]);
  const [mesh]=scene.children;
  const attrs=[mesh.instanceMatrix,mesh.instanceColor];
  const cull=(lo,hi)=>select.cull({intersectsBox:({min,max})=>max.x>=lo&&min.x<=hi});
  select(0,0,'ride',20);
  for(const attr of attrs)attr.clearUpdateRanges();
  const version=attrs[0].version;
  cull(0,200);
  assert.equal(mesh.count,2);
  assert.equal(attrs[0].version,version);
  cull(150,200);
  assert.equal(mesh.instanceColor.getX(0),1);
  for(const attr of attrs)assert.deepEqual(attr.updateRanges,[{start:0,count:attr.itemSize}]);
  cull(600,650);
  assert.equal(mesh.visible,false);
  cull(150,500);
  for(const attr of attrs)assert.deepEqual(attr.updateRanges,[{start:0,count:3*attr.itemSize}]);
  assert.equal(mesh.instanceColor.getX(2),3);
  for(const attr of attrs)attr.clearUpdateRanges();
  select(0,0,'air',20);
  assert.equal(mesh.count,4);
  for(const attr of attrs)assert.deepEqual(attr.updateRanges,[{start:0,count:3*attr.itemSize}]);
});

test('traffic trims only trailing invisible slots and restores the batch after each pass',()=>{
  const m=new T.InstancedMesh(new T.BoxGeometry(2,2,5),new T.MeshBasicMaterial(),4);
  const eye=new T.PerspectiveCamera(40,1,.1,150);
  const sun=new T.OrthographicCamera(-9,9,9,-9,.1,90);
  sun.position.x=40;
  sun.updateMatrixWorld();
  const move=(i,x,z)=>m.setMatrixAt(i,new T.Matrix4().makeRotationY(.72).setPosition(x,0,z));
  move(0,0,-20);move(1,40,-30);move(2,0,-15);move(3,0,35);
  const start=m.instanceMatrix.array.slice();
  trafficRange(m);
  m.onBeforeShadow(null,m,eye,sun);
  assert.equal(m.count,2);
  m.onAfterShadow();
  assert.equal(m.count,4);
  m.onBeforeRender(null,null,eye);
  assert.equal(m.count,3);
  m.onAfterRender();
  assert.equal(m.count,4);
  assert.deepEqual(m.instanceMatrix.array,start);
  eye.rotation.y=Math.PI;
  eye.updateMatrixWorld();
  m.onBeforeRender(null,null,eye);
  assert.equal(m.count,4);
  m.onAfterRender();
  move(3,1000,35);
  m.onBeforeRender(null,null,eye);
  assert.equal(m.count,0);
  m.onAfterRender();
  assert.equal(m.count,4);
  // The centre is outside the lens but the rotated body crosses its edge.
  move(3,8.4,20);
  m.onBeforeRender(null,null,eye);
  assert.equal(m.count,4);
});

test('traffic packs interior holes without reassigning selectable simulation rows',()=>{
  const g=new T.BoxGeometry(2,2,5),mat=new T.MeshBasicMaterial();
  const cars=new T.InstancedMesh(g,mat,4);
  const plate=new T.InstancedBufferAttribute(new Float32Array([11,22,33,44]),1);
  g.setAttribute('plate',plate);
  for(let i=0;i<4;i++){
    cars.setMatrixAt(i,new T.Matrix4().makeTranslation([0,310,200,0][i],0,-25-i));
    cars.setColorAt(i,new T.Color(i,0,0));
  }
  const {mesh,update}=trafficBatch(cars);
  const visible=view(),sun=view(0,200);
  const check=ids=>{
    assert.equal(mesh.count,ids.length);
    assert.equal(mesh.visible,!!ids.length);
    for(const [j,i] of ids.entries()){
      assert.equal(mesh.instanceMatrix.array[16*j+14],-25-i);
      assert.equal(mesh.instanceColor.getX(j),i);
      assert.equal(mesh.geometry.attributes.plate.getX(j),plate.getX(i));
    }
  };
  assert.equal(mesh.geometry.attributes.position,g.attributes.position);
  update(visible,sun);check([0,2,3]);
  const version=mesh.geometry.attributes.plate.version;
  update(visible,sun);check([0,2,3]);
  assert.equal(mesh.geometry.attributes.plate.version,version);
  update(view(Math.PI),view(Math.PI));check([]);
  update(visible,visible);check([0,3]);
  plate.setX(2,57);plate.needsUpdate=true;
  update(visible,visible);check([0,3]);
  update(visible,sun);check([0,2,3]);
  update();check([0,1,2,3]);
  assert.deepEqual([...plate.array],[11,22,57,44]);
});

test('moving batches share one projection until the lens, pose or shadow pass changes',()=>{
  const cam=new T.PerspectiveCamera(30,1,.1,200);
  const sun=new T.OrthographicCamera(-2,2,2,-2,1,60);
  const batch=Array.from({length:12},()=>{
    const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),1);
    m.setMatrixAt(0,new T.Matrix4().makeTranslation(12,0,-20));
    trafficRange(m);
    return m;
  });
  const original=T.Frustum.prototype.setFromProjectionMatrix;
  let builds=0;
  T.Frustum.prototype.setFromProjectionMatrix=function(...args){
    builds++;
    return original.apply(this,args);
  };
  function pass(expected,shadow=false){
    for(const m of batch){
      if(shadow)m.onBeforeShadow(null,m,cam,sun);
      else m.onBeforeRender(null,null,cam);
      assert.equal(m.count,expected);
      if(shadow)m.onAfterShadow();
      else m.onAfterRender();
      assert.equal(m.count,1);
    }
  }
  try{
    pass(0);
    cam.fov=90;cam.updateProjectionMatrix();
    pass(1);
    pass(0,true);
    pass(1);
    cam.position.x=-40;cam.updateMatrixWorld();
    pass(0);
    assert.equal(builds,5);
  }finally{T.Frustum.prototype.setFromProjectionMatrix=original}
});

test('stretched crowns have tighter bounds and retain every wind-padded corner under rotation and shear',()=>{
  const data=source([[0,0]]);
  const g=new T.BoxGeometry(4,8,2).translate(.5,3.5,-.75);
  const mesh=new T.InstancedMesh(g,new T.MeshBasicMaterial(),1);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3),3);
  const layer=instanceView(data,[mesh],1,true);
  const padding=.02+.015*7.5;
  const box=g.boundingBox.clone().expandByScalar(padding);
  const centre=box.getCenter(new T.Vector3());
  const plane=(n,p)=>({planes:Array(6).fill(new T.Plane(n,-n.dot(p)))});
  for(const shear of [0,.42,-.3]){
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(.37,.42,-.9))
      .scale(new T.Vector3(.45,2,.68)).setPosition(129,14,-600);
    m.elements[4]+=shear;
    m.elements[9]-=shear*.57;
    data.m=new Float32Array(m.elements);
    layer.reset();layer.add(0);
    const c=centre.clone().applyMatrix4(m);
    const n=new T.Vector3(1,0,0);
    // The old largest-scale sphere reached past this plane.
    const outside=plane(n,c.clone().addScaledVector(n,8.9));
    if(!shear){
      layer.draw(outside,outside);
      assert.equal(mesh.count,0);
    }
    for(let bits=0;bits<8;bits++){
      const p=new T.Vector3(...['x','y','z'].map((a,i)=>(bits&(1<<i)?box.max:box.min)[a])).applyMatrix4(m);
      const tangent=plane(p.clone().sub(c).normalize(),p);
      layer.draw(tangent,outside);
      mesh.onBeforeRender();
      assert.equal(mesh.count,1);
      mesh.onAfterRender();
      layer.draw(outside,tangent);
      mesh.onBeforeShadow();
      assert.equal(mesh.count,1);
      mesh.onAfterShadow();
    }
  }
});
