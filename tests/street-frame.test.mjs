import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {streetVisibility,instanceView} from '../instance-view.js';
import {roadIndex,roadLift,spatialHash,parkedAvoidance} from '../navigation.js';
import {crowd} from './folk-kit.mjs';
import {makeLife} from '../life.js';

test('a stationary street reculls only after a band, camera or shadow change',()=>{
  const v=new T.Frustum(),s=new T.Frustum(),calls=[];
  const layer=cast=>({cast,instances:{draw(){calls.push(cast?'both':'eye')}}});
  const visibility=streetVisibility([layer(true),layer(false)],[{cull(){calls.push('tile')}}]);
  const check=expected=>{
    visibility.update(v,s);
    assert.deepEqual(calls,expected);
    calls.length=0;
  };
  const all=['tile','both','eye'];
  check(all);
  check([]);
  s.planes[2].constant+=.1;
  check(['both']);
  v.planes[3].normal.y+=1e-12;
  check(all);
  check([]);
  visibility.reset();
  check(all);
});

test('packed spheres match independent Three frusta through a full turn in both passes',()=>{
  const N=128,shape=new T.BoxGeometry(4,10,4);
  const mesh=new T.InstancedMesh(shape,new T.MeshBasicMaterial(),N);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*N),3);
  const m=new Float32Array(16*N),c=new Float32Array(3*N);
  const layer=instanceView({m,c},[mesh],N,true);
  const spheres=[],radius=Math.fround(shape.boundingBox.clone().expandByScalar(.095)
    .getBoundingSphere(new T.Sphere()).radius+.01);
  for(let i=0;i<N;i++){
    new T.Matrix4().makeTranslation(113*Math.cos(3*i),4*i%19,139*Math.sin(i)).toArray(m,i*16);
    c[3*i]=i;
    spheres.push(new T.Sphere(new T.Vector3().fromArray(m,16*i+12),radius));
    layer.add(i);
  }
  const eye=new T.PerspectiveCamera(51,1.8,.1,140);
  const sun=new T.OrthographicCamera(-65,65,65,-65,1,420);
  const frustum=cam=>{
    cam.updateMatrixWorld();
    return new T.Frustum().setFromProjectionMatrix(new T.Matrix4()
      .multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  };
  for(let j=0;j<48;j++){
    eye.rotation.y=j*Math.PI/24;
    sun.position.set(j-24,200,60);
    sun.lookAt(0,0,0);
    const a=frustum(eye),b=frustum(sun),front=[],back=[];
    spheres.forEach((p,i)=>{
      if(a.intersectsSphere(p))front.push(i);
      else if(b.intersectsSphere(p))back.push(i);
    });
    const rows=()=>Array.from({length:mesh.count},(_,k)=>mesh.instanceColor.getX(k));
    layer.draw(a,b);
    const combined=front.concat(back);
    assert.deepEqual(rows(),combined);
    mesh.onBeforeShadow();
    const last=combined.findLastIndex(i=>b.intersectsSphere(spheres[i]));
    assert.deepEqual(rows(),combined.slice(0,last+1));
    mesh.onAfterShadow();
    assert.deepEqual(rows(),combined);
    mesh.onBeforeRender();
    assert.deepEqual(rows(),front);
    mesh.onAfterRender();
  }
});

test('road lift preserves kerb thresholds, endpoint clamps and deck priority',()=>{
  const roads=[
    {w:6,c:5,s:1,p:[[-10,0],[0,0],[10,0]]},
    {w:4,c:4,s:0,p:[[0,-7],[0,6]]},
    {w:3,c:7,s:1,p:[[10,0],[10,0],[14,4]]}
  ];
  const {roadH}=roadIndex(roads);
  const y=c=>c/100;
  for(let x=-16;x<=20;x+=.25)for(const z of [-5.1,-5.099,-3,-2.999,0,2.999,3,5.099,5.1,6,9]){
    let deck=0,walk=0;
    for(const [a,b,r] of roadH.get(x,z)){
      const u=b[0]-a[0],v=b[1]-a[1];
      const t=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));
      const d=Math.hypot(x-(a[0]+t*u),z-(a[1]+t*v));
      if(d<r.w/2)deck=Math.max(deck,y(r.c));
      else if(r.s&&d<r.w/2+2.1)walk=Math.max(walk,y(r.c)+.11);
    }
    assert.equal(roadLift(roadH,x,z,y),deck||walk);
  }
});

test('traffic queries follow the deflected lane and deduplicate parked cars per actor',()=>{
  const things=spatialHash(8),dodge=parkedAvoidance(things,x=>x+.25);
  // The first probe shifts the lane into a new column containing the
  // second car. The next pair would push twice if the first car repeated.
  for(const [x,z] of [[7.5,0],[10.5,0],[7.35,16],[8.6,14]]){
    things.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,k:4,s:0});
  }
  for(let i=0;i<10;i++){
    assert.deepEqual(dodge(7,0,0,1,8,0,2),[8.5,0]);
    assert.deepEqual(dodge(7,16,0,1,8,16,1),[7.6,16]);
    assert.deepEqual(dodge(7,50,0,1,8,50,2),[7.25,50]);
  }
});

test('gate figures keep their height across detail switches and resample on a new street',async()=>{
  let samples=0;
  const geometry=new T.BufferGeometry(),material=new T.MeshBasicMaterial();
  const life=makeLife({S:new T.Scene(),W:{roads:[],at(){}},veh:[],
    surf:(x,z)=>{samples++;return z+2},blocked:()=>false,
    scoot:{scoot:[geometry],scootM:material},gates:[[0,4,.1,'talk',3],[0,174,1,'talk',4]]});
  life.people.length=0;
  const {folk,restore}=await crowd();
  life.dress(folk);
  const drawn=()=>[0,1].map(k=>folk.who.map(w=>w.lod[k]).find(l=>l.m.count));
  for(const [z,index,height] of [[-4,0,6],[-18,1,6],[-4,0,6],[163,0,176]]){
    life.update(.05,0,z,true,99);
    // The nearest level is still on its way, so the middle one shows.
    const lod=drawn();
    assert.ok(lod[index]&&!lod[1-index]);
    assert.equal(lod[index].m.instanceMatrix.array[13],height);
  }
  restore();
  assert.equal(samples,2);
});

test('a gate resident outside the view keeps a cached pose for turns and low sun',async()=>{
  const geometry=new T.BufferGeometry(),material=new T.MeshBasicMaterial();
  const camera=new T.PerspectiveCamera(60,1,.1,200),sunDirection=new T.Vector3(0,1,0);
  const g=[0,21,.1,'talk',3];
  let samples=0;
  const life=makeLife({S:new T.Scene(),camera,sunDirection,W:{roads:[],at(){}},veh:[],
    surf:()=>{samples++;return 1},blocked:()=>false,
    scoot:{scoot:[geometry],scootM:material},gates:[g]});
  life.people.length=0;
  const {folk,restore}=await crowd();
  life.dress(folk);
  const drawn=()=>[0,1].map(k=>folk.who.map(w=>w.lod[k]).find(l=>l.m.count));
  const step=()=>{
    life.update(.05,0,0,true,99);
    return +!!drawn()[1];
  };
  assert.equal(step(),0);
  camera.rotation.y=Math.PI;
  assert.equal(step(),1);
  const lod=drawn(),pose=lod[1].m.instanceMatrix.array.slice(),phase=lod[1].iF.array.slice();
  camera.rotation.y=0;
  assert.equal(step(),0);
  sunDirection.set(0,.1,-.995);
  assert.equal(step(),1);
  assert.equal(samples,1);
  restore();
  assert.deepEqual(lod[1].m.instanceMatrix.array,pose);
  assert.notDeepEqual(lod[1].iF.array,phase);
});

test('procedural pedestrians retain head, shoes and articulated parts within the startup budget',()=>{
  for(const compact of [false,true]){
    const S=new T.Scene();
    makeLife({S,touch:compact,compact,W:{roads:[],at(){}},surf:()=>0,blocked:()=>false,
      veh:[],scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
    const people=S.children.filter(m=>m.geometry?.attributes.iTop);
    assert.equal(people.length,2);
    for(const m of people){
      const g=m.geometry;
      assert.ok(g.index.count/3<=(compact?1200:2310));
      assert.deepEqual(new Set(g.attributes.part.array),new Set([0,1,2,3,4]));
      g.computeBoundingBox();
      assert.ok(g.boundingBox.max.y>1.74&&Math.abs(g.boundingBox.min.y+.003)<.0001);
      const saved=m.count;
      m.onBeforeRender(null,null,new T.PerspectiveCamera());
      m.onAfterRender();
      assert.equal(m.count,saved);
    }
  }
});
