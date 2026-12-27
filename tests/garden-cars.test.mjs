import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {gardenCar} from '../garden-cars.js';
import {streetPan,panOffset} from '../garden-pan.js';
import {gardenSpaces,gardenLane,gardenLook} from '../garden-lane.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import data from '../data/world.json' with {type:'json'};

const specs={
  glc350:{size:[2.22,1.67,4.91],window:1.28,radius:.372,tread:.112,section:.25,axles:[.814,1.4365,-1.4365]},
  green4x4:{size:[2.15,1.91,5.377],window:1.6,radius:.40765,tread:.206,section:.285,axles:[.873,1.742,-1.418]},
  saloon:{size:[2.13,1.46,4.8],window:1.21,radius:.338,tread:.182,section:.22,axles:[.79,1.415,-1.415]},
  qx80:{size:[2.03,1.93,5.33],window:1.5,radius:.405,tread:.196,section:.279,axles:[.868,1.585,-1.49]}
};
const cars=gardenSpaces.filter(car=>car.vehicle);
const bodies=cars.map(car=>gardenCar(car.vehicle));
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} should be within ${tol} of ${b}`);

// Only the tyres reach the contact plane. Measure each tread separately
// from the final merged rubber, which also includes trim and wheel arches.
function contacts(body){
  const p=body.children.find(m=>m.material.name==='rubber').geometry.attributes.position;
  const feet=Array.from({length:4},()=>new T.Box3());
  for(let i=0;i<p.count;i++){
    if(p.getY(i)>.0001)continue;
    const v=new T.Vector3().fromBufferAttribute(p,i);
    feet[(v.x>0?1:0)+(v.z<0?2:0)].expandByPoint(v);
  }
  return feet.map(b=>{
    assert.ok(!b.isEmpty());
    return {point:b.getCenter(new T.Vector3()),width:b.max.x-b.min.x};
  });
}

for(const [i,{vehicle,axles}] of cars.entries()){
  const body=bodies[i],spec=specs[vehicle];
  test(vehicle+' has one valid mesh per finish, full body dimensions and four aligned wheels',()=>{
    const keys=new Set();
    for(const {geometry:g,material:m} of body.children){
      assert.ok(!keys.has(m.name),'duplicate batch '+m.name);
      keys.add(m.name);
      assert.equal(g.index,null);
      const {position:p,normal:n}=g.attributes;
      assert.ok(p.count>0&&p.count%3===0&&p.count===n.count);
      assert.ok(p.array.every(Number.isFinite));
      for(let j=0;j<n.count;j++)
        assert.ok(Math.abs(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))-1)<.001);
    }
    for(const k of ['paint','glass','rubber','alloy','chrome','brake','caliper','red','lamp'])
      assert.ok(keys.has(k),k);
    const bounds=new T.Box3().setFromObject(body);
    near(bounds.min.y,0);
    // Include mirror housings, roof rails and bumper trim.
    bounds.getSize(new T.Vector3()).toArray().forEach((v,j)=>near(v,spec.size[j],.08));
    assert.deepEqual([axles.half,axles.front,axles.rear],spec.axles);
    for(const [j,{point,width}] of contacts(body).entries()){
      near(point.x,(j%2?1:-1)*axles.half);
      near(point.z,j<2?axles.front:axles.rear);
      near(point.y,0);
      near(width,spec.tread,.01);
      // The shoulders curve up off the road. Probe the sidewalls above hub
      // height, below the wheel arch and above the underbody.
      const tire=body.children.find(m=>m.material.name==='rubber');
      const lateral=new T.Raycaster(new T.Vector3(2*Math.sign(point.x),spec.radius+.32,point.z),
        new T.Vector3(-Math.sign(point.x),0,0),0,1.4);
      const hits=lateral.intersectObject(tire);
      near(hits.at(-1).distance-hits[0].distance,spec.section,.012);
      const ray=new T.Raycaster(new T.Vector3(point.x+Math.sign(point.x)*.033,0,point.z),
        new T.Vector3(0,1,0),.01);
      assert.ok(ray.intersectObject(tire).some(hit=>Math.abs(hit.distance-2*spec.radius)<.002));
    }
  });

  test(vehicle+' exposes the right paint and glass on both flanks and both screens',()=>{
    function finish(origin,dir){
      const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir));
      return ray.intersectObject(body)[0].object.material;
    }
    for(const s of [-1,1]){
      const paint=finish([3*s,.65,.47],[-s,0,0]);
      assert.equal(paint.name,'paint');
      if(vehicle==='green4x4')assert.ok(paint.color.g>paint.color.r*2&&paint.color.g>paint.color.b);
      else for(const channel of paint.color.toArray())
        assert.ok(['glc350','saloon'].includes(vehicle)?channel>.8:channel<.03);
      const windows=[finish([.17,spec.window+.04,4*s],[0,0,-s]),
        ...[-.78,.14].map(z=>finish([3*s,spec.window,z],[-s,0,0]))];
      for(const glass of windows){
        assert.equal(glass.name,'glass');
        assert.ok(glass.roughness<paint.roughness&&glass.color.b<.1);
      }
    }
  });
}

test('rear model lettering reads from behind, with raised faces and open counters',()=>{
  const [glc,,saloon,qx]=bodies;
  function rear(car,x,y,front,back,clearance=.004){
    const ray=new T.Raycaster(new T.Vector3(x,y,-3),new T.Vector3(0,0,1),0,.8);
    const hits=ray.intersectObject(car);
    assert.equal(hits[0].object.material.name,front,[car.name,x,y]);
    if(back){
      const support=hits.find(hit=>hit.object.material.name===back);
      assert.ok(support);
      near(support.distance-hits[0].distance,clearance);
    }
  }
  // Upright and foot of L, then the unobstructed middle of the final 0.
  rear(glc,.488,.736,'chrome','paint');
  rear(glc,.473,.736,'paint');
  rear(glc,.473,.716,'chrome','paint');
  rear(glc,.303,.727,'paint');
  rear(glc,.303,.716,'chrome','paint');
  // Outline of Q, waist of 8, then the first I on the crossbar.
  rear(qx,-.521,.708,'chrome','paint');
  rear(qx,-.536,.708,'paint');
  rear(qx,-.626,.708,'chrome','paint');
  rear(qx,.232,.958,'caliper','chrome');
  rear(qx,.211,.958,'chrome');
  for(const [car,y] of [[glc,.407],[qx,.826],[saloon,.652]]){
    rear(car,0,y,'plate');
    for(const x of [-.164,.164])for(const h of [-.046,.046])
      rear(car,x,y+h,'alloy','plate',.0035);
  }
  for(const x of [-.665,.665])rear(qx,x,.47,'red','black',.005);
});

// Nine additional phone marks on the vehicle. Project the measured wheel
// plane, not a level body at the nominal map elevation.
function checkTurn(pose){
  const eye=gardenLook('#pan18'),cam=new T.PerspectiveCamera(eye.fov,9/16,.05,100);
  const marks=[
    [[1.024,.40765,-1.418],[167,594,941],[185,427,907],[204,214,889]], // hub
    [[.836,1.055,-2.457],[185,701,717],[204,489,686],[245,320,717]], // upper rear light
    [[.878,1.552,-1.7205],[185,532,568],[204,321,529],[245,127,539]] // satin post
  ];
  const errors=[];
  for(const [point,...samples] of marks)for(const [frame,u,v] of samples){
    const t=frame/29,{dx,dy,dz}=panOffset(t),{yaw,p,roll}=streetPan(t);
    const x=eye.x+dx,z=eye.z+dz;
    cam.position.set(x,W.ground(x,z)+eye.focus+dy,z);
    cam.rotation.set(-p,yaw,-roll,'YXZ');
    cam.updateMatrixWorld();
    const q=new T.Vector3(...point).applyMatrix4(pose).project(cam);
    const error=Math.hypot(360*(1+q.x)-u,640*(1-q.y)-v);
    assert.ok(q.z<1&&error<52,'G9 frame '+frame+' error '+error);
    errors.push(error);
  }
  const mean=errors.reduce((a,b)=>a+b,0)/errors.length;
  assert.ok(mean<33,'G9 mean pixel error '+mean);
}

test('all four cars sit on their driving surfaces and the GLC has clear space behind its rear tyres',()=>{
  assert.deepEqual(cars.map(c=>c.vehicle),['glc350','green4x4','saloon','qx80']);
  W.setData(data);
  W.prepRoads();
  const lane=new W.Buf(),skip={nv:0,v(){return this.nv++},tri(){},quad(){}};
  const cv=(width,height)=>[{width,height},{fillRect(){},beginPath(){},ellipse(){},
    fill(){},arc(){},strokeRect(){},fillText(){}}];
  const glc=cars[0],c=Math.cos(glc.s),s=Math.sin(glc.s);
  function box(key,x,y,z,w,h,d){
    const dx=x-glc.x,dz=z-glc.z;
    const u=c*dx-s*dz,v=s*dx+c*dz;
    // Include the old raised stop centred 2.61 m behind the vehicle origin.
    if(Math.abs(u)>1.12||v< -2.86||v>2.5)return;
    assert.ok(y+h<=W.ground(x,z)+.13,`raised ${key} ${w}×${d} at ${x},${z}`);
  }
  gardenLane({ground:W.ground,box,buf:k=>k==='lane'?lane:skip,walls:[],tops:[],
    rng:W.rng,lin:W.lin,night:[],mats:{gardenLeaf:true},fits:[],cv,tx:v=>v});
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  scene.add(new T.Mesh(lane.geo(),mats.lane));
  // The pan places both westbound cars on the road ribbon, while
  // the Infiniti remains on the apron north of the junction.
  const all=W.roads.slice();
  try{
    W.roads.splice(0,W.roads.length,all[628]);
    W.makeRoads([]);
    scene.add(new T.Mesh(W.buf('lane',...all[628].p[0]).geo(),mats.lane));
  }finally{W.roads.splice(0,W.roads.length,...all)}
  const m=new Float32Array(16*cars.length);
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a:cars,m},[],scene,mats,W.ground);
  for(const [i,body] of bodies.entries()){
    const pose=new T.Matrix4().fromArray(m,i*16);
    near(pose.determinant(),1);
    if(cars[i].vehicle==='green4x4')checkTurn(pose);
    const feet=contacts(body).map(({point})=>point.applyMatrix4(pose));
    const heights=parkingHeights(feet.map(p=>p.x),feet.map(p=>p.z),scene,mats,W.ground);
    feet.forEach(({x,y,z},j)=>{
      near(heights[j],W.ground(x,z)+(i>=2?.124:.13),.015);
      near(y,heights[j],.015);
    });
  }
});

test('each glass batch samples its own band of the street and retains a sky-only fallback',()=>{
  const texture=new T.Texture();
  for(const [i,{vehicle}] of cars.entries()){
    const batch=gardenCar(vehicle,texture);
    const glass=batch.children.find(b=>b.material.name==='glass').material;
    const plain=bodies[i].children.find(b=>b.material.name==='glass').material;
    assert.equal(glass.defines.GARDEN_STREET,1);
    assert.equal(plain.defines.GARDEN_G9,undefined);
    assert.equal(glass.defines.GARDEN_G9,vehicle==='green4x4'?1:undefined);
    assert.equal(plain.defines.GARDEN_STREET,undefined);
    const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
    glass.onBeforeCompile(shader);
    assert.equal(shader.uniforms.streetView.value,texture);
    // Texture images are flipped vertically at upload. The saloon shares the neighbouring G9 view.
    assert.equal(shader.uniforms.streetRow.value,['green4x4','saloon'].includes(vehicle)?.5:vehicle==='glc350'?5/6:1/6);
    assert.match(shader.fragmentShader,/textureLod\(streetView/);
    assert.equal(batch.children.length,bodies[i].children.length);
    for(const {geometry,material} of batch.children){
      geometry.dispose();
      material.dispose();
    }
  }
  texture.dispose();
});
