import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {gardenCar} from '../garden-cars.js';
import {makePlayerCar,parkedPaint} from '../player-car.js';
import {prepareRollingWheels} from '../wheels.js';
import {carLow,tintPaint} from '../models.js';
import pack from '../models/cars.json' with {type:'json'};

function sedan(k=0){
  const bytes=Buffer.from(pack.data,'base64'),{geo:g}=pack.head.cars[k];
  const p=new T.BufferAttribute(new Float32Array(g.n*3),3);
  const kind=new T.BufferAttribute(new Float32Array(g.n),1);
  for(let i=0;i<g.n;i++){
    for(let k=0;k<3;k++)p.array[i*3+k]=g.mn[k]+g.s[k]*bytes.readUInt16LE(g.p[0]+8*i+2*k)/65535;
    kind.setX(i,bytes[g.nn[0]+4*i+3]);
  }
  return new T.BufferGeometry().setAttribute('position',p).setAttribute('kind',kind);
}

const start={x:243,y:34,z:-211,h:Math.PI/2,pitch:.08,bank:-.018,dt:.05};
for(const low of [false,true])test('driver pose and lamps stay independent of '+(low?'low-data traffic':'sedan traffic'),()=>{
  const g=low?carLow().g:sedan(),S=new T.Scene();
  const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
  const traffic=new T.InstancedMesh(g.clone(),moving,1);
  prepareRollingWheels([traffic]);
  const key=moving.customProgramCacheKey(),prepare=moving.onBeforeCompile;
  const {root,axles,lighting,update,halfWidth,halfLength}=makePlayerCar({S,CARS:{cars:[[g]],moving}});
  assert.ok(!root.visible&&S.children.includes(root));
  assert.ok(Math.abs(halfWidth-(low?1.0296:.9699))<.001&&Math.abs(halfLength-(low?2.329:2.387))<.001);
  assert.equal(moving.onBeforeCompile,prepare);
  assert.equal(moving.customProgramCacheKey(),key);
  assert.equal(g.attributes.wheelHub,undefined);
  assert.equal(g.attributes.plate,undefined);
  assert.ok(axles.radius>.32&&axles.radius<.35);
  const shader={...T.ShaderLib.standard,uniforms:{}};
  root.material.onBeforeCompile(shader);
  assert.equal(shader.vertexShader.match(/vec3 wheelRotation\(/g).length,1);
  const {wheelRoll,brake,turn}=root.geometry.attributes;

  update({...start,steer:.11,travel:axles.radius*Math.PI/2,brake:true,night:.83});
  assert.deepEqual(root.position.toArray(),[start.x,start.y,start.z]);
  assert.ok(root.getWorldDirection(new T.Vector3()).x>.99);
  assert.equal(root.rotation.x,-start.pitch);
  assert.equal(root.rotation.z,start.bank);
  assert.equal(wheelRoll.getY(0),1);
  assert.ok(wheelRoll.getW(0)<wheelRoll.getZ(0)&&wheelRoll.getZ(0)<0);
  assert.equal(brake.getX(0),1);
  assert.equal(turn.getX(0),-1);
  assert.equal(shader.uniforms.carL.value,.83);
  assert.ok(lighting.axles===axles&&lighting.braking&&lighting.flash===-1);
  for(let i=0;i<8;i++)update({...start,steer:.11});
  assert.equal(turn.getX(0),0);

  update({...start,h:0,travel:-axles.radius*Math.PI/2,steer:-.1});
  assert.equal(wheelRoll.getX(0),1);
  assert.equal(turn.getX(0),1);
  assert.ok(root.getWorldDirection(new T.Vector3()).z<-.99);
  assert.equal(brake.getX(0),0);
  if(!low)assert.equal(shader.uniforms.reversing.value,1);
  update(start);
  assert.equal(turn.getX(0),0);
  assert.equal(Math.abs(wheelRoll.getW(0)),0);
});

function compile(m){
  const s={...T.ShaderLib.standard,uniforms:{}};
  m.onBeforeCompile(s);
  return s;
}

test('select shares all eight sources and switches body, lamp shape and wheel pose together',()=>{
  const cars=pack.head.cars.map((_,k)=>[sedan(k)]),S=new T.Scene();
  const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
  prepareRollingWheels(cars.map(([g])=>new T.InstancedMesh(g.clone(),moving,1)));
  const driver=makePlayerCar({S,CARS:{cars,moving}}),{root,lighting}=driver;
  const initial=root.geometry,firstKey=root.material.customProgramCacheKey(),bodies=[];
  const red=new T.Color(.61,.034,.014),original=new T.Color();
  root.getColorAt(0,original);
  root.visible=true;
  for(let pass=0;pass<3;pass++)for(let k=0;k<8;k++){
    driver.select({k,color:red,plate:10+k});
    const g=root.geometry,source=cars[k][0];
    if(!pass)bodies.push(g);else assert.equal(g,bodies[k]);
    assert.equal(g.attributes.position,source.attributes.position);
    assert.ok(!source.attributes.plate&&!source.attributes.turn&&!source.attributes.wheelHub);
    assert.equal(g.attributes.plate.getX(0),10+k);
    assert.equal(g.attributes.brake.getX(0),0);
    assert.equal(g.attributes.turn.getX(0),0);
    assert.equal(g.attributes.wheelRoll.getZ(0),0);
    assert.equal(driver.root,root);
    assert.equal(driver.lighting,lighting);
    assert.equal(lighting.k,k);
    assert.equal(driver.axles,lighting.axles);
    assert.ok(driver.axles.radius>.22&&driver.axles.radius<.48);
    assert.equal(root.count,1);
    assert.ok(root.visible&&root.customDepthMaterial);
    assert.equal(S.children.length,1);
    const out=new T.Color();
    root.getColorAt(0,out);
    assert.deepEqual(out.toArray(),red.toArray().map(Math.fround));
    source.computeBoundingBox();
    const {min,max}=source.boundingBox;
    assert.equal(driver.halfWidth,Math.max(-min.x,max.x));
    assert.equal(driver.halfLength,Math.max(-min.z,max.z));
    assert.equal(firstKey===root.material.customProgramCacheKey(),k===0);
    assert.equal(compile(root.material).vertexShader.match(/vec3 wheelRotation\(/g).length,1);
    driver.update({...start,steer:.1,travel:1,brake:true});
    assert.equal(g.attributes.brake.getX(0),1);
    assert.equal(g.attributes.turn.getX(0),-1);
    assert.notEqual(g.attributes.wheelRoll.getY(0),0);
    root.computeBoundingSphere();
    assert.ok(root.boundingSphere.radius>=driver.halfLength);
  }
  driver.select();
  assert.equal(root.geometry,initial);
  assert.equal(root.geometry.attributes.plate.getX(0),18);
  const color=new T.Color();
  root.getColorAt(0,color);
  assert.deepEqual(color,original);
});

test('the parked atlas hash follows the original position and numeric IDs survive a switch',()=>{
  const hash='sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*437.585';
  function shaderMaterial(expr){
    const m=new T.MeshStandardMaterial();
    m.onBeforeCompile=s=>{s.vertexShader+=`\nvNo=floor(64.*fract(${expr}));`};
    return m;
  }
  const still=shaderMaterial(hash),saved=parkedPaint(still);
  assert.notEqual(saved,still);
  assert.ok(compile(still).vertexShader.includes(hash));
  const vertex=compile(saved).vertexShader;
  assert.ok(vertex.includes('attribute vec3 savedPlate;'));
  assert.ok(vertex.includes('floor(savedPlate.xy*4.)'));
  assert.ok(vertex.includes('savedPlate.z/64.+.004'));
  assert.ok(!vertex.includes(hash));
  const moving=shaderMaterial('plate/64.+.004');
  const model=makePlayerCar({S:new T.Scene(),CARS:{cars:[[sedan()]],moving}});
  const s=compile(model.root.material);
  assert.ok(s.vertexShader.includes('floor(plateOrigin*4.)'));
  const plate={x:-34.85,z:321.7};
  model.select({plate});
  model.update(start);
  assert.deepEqual(s.uniforms.plateOrigin.value.toArray(),[plate.x,plate.z]);
  assert.equal(model.root.geometry.attributes.plate.getX(0),-1);
  model.select({plate:0});
  assert.equal(model.root.geometry.attributes.plate.getX(0),0);
  assert.ok(!compile(moving).vertexShader.includes('plateOrigin'));
});

test('custom finishes retain the original buffers, tyre contacts and independent tail lights',()=>{
  const {g}=carLow(),S=new T.Scene();
  const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
  const model=makePlayerCar({S,CARS:{cars:Array(8).fill([g]),moving}});
  const body=gardenCar('green4x4'),{root}=model,plain=root.geometry;
  body.matrixAutoUpdate=body.visible=false;
  body.matrix.makeRotationY(.7).setPosition(25,-10,50);
  const old=body.matrix.clone();
  model.select({vehicle:'green4x4',body});
  const [group]=root.children;
  assert.ok(group.visible&&!body.visible);
  assert.equal(root.count,0);
  assert.ok(group.matrix.equals(new T.Matrix4()));
  assert.ok(model.halfLength>2.6&&model.halfWidth>1);
  assert.ok(Math.abs(model.axles.front-1.742)<1e-5&&Math.abs(model.axles.rear-1.418)<1e-5);
  const lamp=group.children.find(m=>m.material.name==='red');
  const shader=compile(lamp.material);
  for(const [i,m] of group.children.entries()){
    assert.equal(m.geometry,body.children[i].geometry);
    if(m.material.name==='glass')assert.equal(m.material,body.children[i].material);
  }
  model.update({...start,steer:.09,travel:1,brake:true,night:.57});
  assert.deepEqual(shader.uniforms.driverSignals.value.toArray(),[.57,1,-1]);
  assert.ok(old.equals(body.matrix));
  model.select({k:6});
  assert.equal(root.geometry,plain);
  assert.equal(root.count,1);
  assert.equal(root.children.length,0);
  model.select({vehicle:'green4x4',body});
  assert.equal(root.children[0],group);
  model.select({vehicle:'roadster'});
  assert.ok(Math.abs(model.axles.front-1.24)<1e-5);
  model.select({vehicle:'unavailable',k:99});
  assert.equal(root.geometry,plain);
  assert.equal(root.count,1);
  assert.equal(S.children.length,1);
});

test('each local body rolls four wheels and steers its front brakes in both colour and depth passes',()=>{
  const {g}=carLow(),moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
  const model=makePlayerCar({S:new T.Scene(),CARS:{cars:[[g]],moving}});
  for(const vehicle of ['lemonHatch','darkPickup','xueyuanVan','coveredPickup','flatbed','roadster','saloon','green4x4','glc350','qx80']){
    const body=gardenCar(vehicle);
    model.select({vehicle,body});
    const {radius,front,rear,half}=model.axles,[group]=model.root.children;
    assert.equal(group.children.length,body.children.length);
    const corners=new Set();
    let roll;
    for(const [i,m] of group.children.entries()){
      const {geometry:j}=m,range=j.userData.wheelRange;
      assert.equal(j,body.children[i].geometry);
      if(!range)continue;
      assert.equal(j.index,null);
      assert.equal(j.attributes.wheelHub,undefined);
      const shader=compile(m.material),depth=compile(m.customDepthMaterial);
      roll??=shader.uniforms.wheelRoll;
      assert.equal(shader.uniforms.wheelRoll,roll);
      assert.equal(depth.uniforms.wheelRoll,roll);
      assert.deepEqual(shader.uniforms.wheelRange.value.toArray(),range);
      const [start,end]=range,p=j.attributes.position;
      if(m.material.name==='caliper')assert.equal(start,end);
      for(let k=start;k<p.count;k++){
        const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
        assert(Math.abs(Math.abs(x)-half)<.25,vehicle);
        assert(Math.hypot(y-radius,z-(z>0?front:-rear))<radius+.02,vehicle);
        if(k<end&&m.material.name==='rubber')corners.add(Math.sign(x)+2*Math.sign(z));
      }
    }
    assert.equal(corners.size,4,vehicle);
    const travel=radius*Math.PI/2;
    model.update({...start,travel,steer:.12});
    assert.equal(roll.value.y,1);
    assert(roll.value.w<roll.value.z&&roll.value.z<0);
    model.update({...start,travel:-travel,steer:0});
    assert(roll.value.equals(new T.Vector4(1,0,0,0)));
  }
});
