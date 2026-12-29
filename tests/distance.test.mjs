import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import { distantTrees, orbitCanopy, closeToOrbit, bandBounds, selectBand } from '../distance.js';
import { parkedCarSilhouette } from '../models.js';

test('distant car fits the original space and keeps the paint mask', () => {
  const car = parkedCarSilhouette();
  car.computeBoundingBox();
  const { x, y, z } = car.boundingBox.getSize(new T.Vector3());
  assert.ok(x < 2 && y < 1.6 && z > 4 && z < 4.6);
  assert.ok(car.attributes.position.count / 3 <= 40);
  assert.ok(car.attributes.color.array.some(v => v === 1));
  assert.ok(car.attributes.color.array.some(v => v < .1));
});

test('tree cells preserve LOD boundaries, colors and visibility during free look', () => {
  const scene = new T.Scene();
  const shape = new T.BoxGeometry(6, 8, 6);
  const z = [-3600, -2600, -1700, -300, -299, 0, 299, 300, 410, 1200, 2000];
  const source = {
    n: z.length, a: z.map(z => ({ x: 0, z })),
    m: z.flatMap(d => new T.Matrix4().makeTranslation(0, 0, d).elements),
    c: z.flatMap((d, i) => [i, 0, 0])
  };
  const select = distantTrees(scene, source, [shape, new T.MeshStandardMaterial()]);
  const camera = new T.PerspectiveCamera(55, 1, .1, 9000);
  const frustum = new T.Frustum();
  function check(mode, offset, near, far) {
    select(0, offset, mode, 300);
    camera.position.z = offset;
    const expected = z.filter(d => Math.abs(d - offset) >= near && Math.abs(d - offset) < far);
    const active = scene.children.filter(m => m.visible);
    const seen = [];
    for (const mesh of active) {
      assert.equal(mesh.castShadow, mode !== 'ride');
      for (let i = 0; i < mesh.count; i++) {
        const d = mesh.instanceMatrix.array[i * 16 + 14];
        assert.equal(z[mesh.instanceColor.getX(i)], d);
        seen.push(d);
      }
    }
    assert.deepEqual(seen.sort((a,b) => a-b), expected);
    // Rotate without refreshing the distance bands.
    for (const dir of [-1, 1]) {
      camera.rotation.y = dir === -1 ? 0 : Math.PI;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const drawn = active.filter(m => frustum.intersectsObject(m));
      assert.ok(drawn.length < active.length);
      for (const d of expected.filter(d => (d - offset) * dir > 0)) {
        assert.ok(drawn.some(m => m.boundingSphere.containsPoint(new T.Vector3(0, 0, d))));
      }
    }
  }
  check('ride', 0, 300, 2600);
  check('low', -500, 300, Infinity);
  check('air', 0, 0, Infinity);
  check('ride', 200, 300, 2600);
});

test('a close orbit follows the camera and reuses the batch for small movements', () => {
  const position = {x: 757, z: -975};
  const first = orbitCanopy(null, position, 4, 39.7, false);
  assert.ok(closeToOrbit(first, position));
  assert.equal(orbitCanopy(first, {x:760,z:-973}, 7, 39.7, false), first);
  const moved = orbitCanopy(first, {x:797,z:-947}, 4, 39.7, false);
  assert.notEqual(first, moved);
  assert.equal(closeToOrbit(moved, position), false);
  assert.ok(closeToOrbit(moved, {x:801,z:-946}));
  assert.equal(orbitCanopy(moved, position, 56, 70, false), null);
  assert.equal(orbitCanopy(moved, position, 8, 90, false), null);
  assert.equal(closeToOrbit(null, position), false);
});

test('orbit detail falls off with height, respects touch budgets and staggers adjacent trees', () => {
  const eye = {x:0,z:0};
  const low = orbitCanopy(null, eye, 6, 50, false);
  const high = orbitCanopy(null, eye, 40, 50, false);
  const mobile = orbitCanopy(null, eye, 6, 50, true);
  for(const a of [mobile, high]){
    assert.ok(closeToOrbit(a, {x:14,z:10}));
    assert.ok(!closeToOrbit(a, {x:35,z:0}));
  }
  assert.ok(closeToOrbit(low, {x:35,z:0}));
  const ring = Array.from({length:80}, (_, i) => ({x:42*Math.sin(i), z:42*Math.cos(i)}));
  const flags = ring.map(t => closeToOrbit(low,t));
  assert.ok(flags.includes(true) && flags.includes(false));
  assert.deepEqual(flags,ring.map(t => closeToOrbit(low,t)));
});

test('distant car keeps red rear and cool front lenses independent of body paint',()=>{
  const {position,color,normal}=parkedCarSilhouette().attributes;
  const pairs=new Set();
  for(let i=0;i<position.count;i++){
    const z=position.getZ(i);
    if(Math.abs(z)<2.245)continue;
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
    assert.ok(z<0?r>.4&&g<.02&&b<.02:r<.8&&b>.97);
    assert.ok(normal.getZ(i)*z>2);
    pairs.add(Math.sign(position.getX(i))+','+Math.sign(z));
  }
  assert.equal(pairs.size,4);
});

test('street bands retain survey order, range boundaries and the orbit split',()=>{
  const a=[];
  for(let j=0;j<10;j++)for(let i=0;i<19;i++){
    a.push({x:(j-5)*152.43+Math.cos(i)*16,z:(i-9)*8.71});
  }
  a.push({x:-8,z:0},{x:0,z:8},{x:9.999,z:0},{x:10,z:0});
  const o={a,bounds:bandBounds(a)};
  assert.equal(o.bounds.byteLength,8*Math.ceil(a.length/16));
  for(const [x,z] of [[0,0],[-760.8,-30.2],[77.2,8.3],[330.23,51]]){
    for(const [near,far] of [[0,8],[8,10],[16,38],[0,78],[78,300],[155,650]]){
      for(const orbit of [false,true])for(const max of [0,1,7,200]){
        const eye={x:x+7.5,z:z+3,radiusSq:1024};
        const rows=[],instances={add:i=>rows.push(i)};
        const expected=[];
        for(const [i,p] of a.entries()){
          const d=(p.x-x)**2+(p.z-z)**2;
          if(d<near**2||d>=far**2)continue;
          if(orbit&&closeToOrbit(eye,p)!==(near===0))continue;
          expected.push(i);
        }
        selectBand({o,max,near,instances},x,z,near,far,orbit,eye);
        assert.deepEqual(rows,expected.slice(0,max));
      }
    }
  }
});

test('distant groups are skipped before touching their individual rows',()=>{
  const a=Array.from({length:33},(_,i)=>({x:i===32?-21.45:-401,z:-3.7}));
  const bounds=bandBounds(a);
  const guarded=new Proxy(a,{get(target,key){
    if(key!=='length'&&key!=='32')throw Error('Unnecessary distant row '+key);
    return target[key];
  }});
  const rows=[];
  selectBand({o:{a:guarded,bounds},instances:{add:i=>rows.push(i)},max:10},0,0,0,22);
  assert.deepEqual(rows,[32]);
});
