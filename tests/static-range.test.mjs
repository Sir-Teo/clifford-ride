import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {staticRange,terrainTiles,enableStaticSpans} from '../static-range.js';

function city({transparent=false,wide=false,small=false}={}) {
  const geo=new T.BufferGeometry(), positions=[], original=[];
  // Deliberately interleave distant corners of the cell in the source order.
  for(let j=0;j<(small?2:20);j++)for(let k=0;k<900;k++){
    const i=k*239%900;
    const x=i%30*10-150, z=Math.floor(i/30)*10-150;
    const a=positions.length/3;
    positions.push(x,j,z,x+1,j,z,x,j+1,z+1);
    original.push(a,a+1,a+2);
  }
  // The first vertex is outside the view. The opposite edge crosses it.
  const a=positions.length/3;
  positions.push(-180,3,-10,180,3,-10,0,10,-10);
  original.push(a,a+1,a+2);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(new T.BufferAttribute(wide?new Uint32Array(original):new Uint16Array(original),1));
  geo.computeBoundingBox();
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent}));
  staticRange(mesh);
  return {mesh,geo,original,positions};
}

test('range clustering preserves each original triangle and its winding exactly once',()=>{
  for(const wide of [false,true]){
    const {geo,original}=city({wide}), indices=geo.index.array;
    const seen=new Set();
    for(let i=0;i<indices.length;i+=3){
      const j=indices[i];
      assert.equal(j%3,0);
      assert.equal(indices[i+1],original[j+1]);
      assert.equal(indices[i+2],original[j+2]);
      seen.add(j);
    }
    assert.equal(seen.size*3,original.length);
  }
});

test('opaque bins follow one continuous walk across all 16 terrain tiles',()=>{
  const g=new T.BufferGeometry(),positions=[],indices=[];
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const k=positions.length/3;
    positions.push(x,0,z,x+.1,0,z,x,0,z+.1);
    for(let j=0;j<8;j++)indices.push(k,k+1,k+2);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setIndex(indices);
  g.computeBoundingBox();
  staticRange(new T.Mesh(g,new T.MeshBasicMaterial()));
  const seen=new Set();
  let px,pz;
  for(let i=0;i<256;i++){
    const k=g.index.getX(i*24),x=positions[k*3],z=positions[k*3+2];
    if(i)assert.equal(Math.abs(px-x)+Math.abs(pz-z),1);
    if(i%16)assert.ok((px>>2)===(x>>2)&&(pz>>2)===(z>>2));
    seen.add(k);
    px=x;pz=z;
  }
  assert.equal(seen.size,256);
});

test('a rotated view and an independent shadow camera retain every intersecting triangle',()=>{
  const {geo,mesh,positions}=city();
  mesh.position.set(2,0,-3);
  mesh.rotation.y=.15;
  mesh.updateMatrixWorld();
  const camera=new T.PerspectiveCamera(48,.5,.2,160);
  const sun=new T.OrthographicCamera(-18,18,18,-18,1,260);
  sun.position.set(-35,110,50);
  sun.lookAt(-35,0,50);
  sun.updateMatrixWorld();
  // Simulate Buf freeing its CPU arrays after upload. Keep a test-only copy.
  const indices=geo.index.array;
  geo.index.array=null;
  geo.attributes.position.array=null;
  function check(c){
    const matrix=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(mesh.matrixWorld);
    const frustum=new T.Frustum().setFromProjectionMatrix(matrix);
    const {start,count}=geo.drawRange;
    assert.equal(start%3,0);
    assert.equal(count%3,0);
    assert(start>=0 && start+count<=indices.length);
    const bounds=new T.Box3(),point=new T.Vector3();
    for(let i=0;i<indices.length;i+=3){
      if(i>=start && i<start+count)continue;
      bounds.makeEmpty();
      for(let j=i;j<i+3;j++)bounds.expandByPoint(point.fromArray(positions,indices[j]*3));
      assert(!frustum.intersectsBox(bounds),'dropped triangle '+i/3);
    }
  }
  for(const yaw of [0,1,2,Math.PI,4.5]){
    camera.rotation.y=yaw;
    camera.updateMatrixWorld();
    mesh.onBeforeShadow(null,mesh,camera,sun);
    check(sun);
    assert(geo.drawRange.count<indices.length);
    mesh.onBeforeRender(null,null,camera);
    check(camera);
  }
});

test('tight cell bounds reject a whole mesh then restore it, retaining transparent order',()=>{
  for(const opts of [{small:true},{transparent:true}]){
    const {geo,mesh,original}=city(opts);
    assert.deepEqual([...geo.index.array],original);
    const camera=new T.PerspectiveCamera(40,1,.1,500);
    camera.position.set(0,100,0);
    camera.lookAt(0,200,0);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.equal(geo.drawRange.count,0);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.equal(geo.drawRange.count,original.length);
  }
});

test('ground tiles reuse buffers and cover each visible triangle exactly once',()=>{
  const ground=new T.PlaneGeometry(200,180,100,90).rotateX(-Math.PI/2);
  const mesh=new T.Mesh(ground,new T.MeshBasicMaterial());
  mesh.receiveShadow=true;
  const all=new Set();
  const tiles=terrainTiles(mesh);
  assert.equal(tiles.children.length,16);
  const camera=new T.PerspectiveCamera(46,.5,.1,320);
  camera.position.set(0,8,100);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  const frustum=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const tile of tiles.children){
    const g=tile.geometry;
    assert.equal(g.index,ground.index);
    assert.equal(g.attributes.position,ground.attributes.position);
    assert(tile.receiveShadow);
    if(!frustum.intersectsObject(tile))continue;
    tile.onBeforeRender(null,null,camera);
    const {start,count}=g.drawRange;
    for(let i=start;i<start+count;i+=3){
      assert(!all.has(i));
      all.add(i);
    }
  }
  assert(all.size>0&&all.size<ground.index.count/6);
  const point=new T.Vector3(),box=new T.Box3();
  for(let i=0;i<ground.index.count;i+=3){
    if(all.has(i))continue;
    box.makeEmpty();
    for(let k=i;k<i+3;k++)box.expandByPoint(point.fromBufferAttribute(
      ground.attributes.position,ground.index.getX(k)));
    assert(!frustum.intersectsBox(box),'missing ground at '+i);
  }
});

test('a large hidden middle span is skipped while a light can still see every group',()=>{
  // Hilbert order visits the lower-left, lower-right and upper-left cells.
  // A narrow orthographic view captures just the two on the left.
  const g=new T.BufferGeometry();
  const xyz=[],ix=[];
  // Two visible bins follow the gap. Skipping the short tail scan
  // must still submit both in the second draw.
  for(const [x,z,n] of [[-4,-10,10],[4,-10,4200],[-4,-4,7],[-4,-3,10]]){
    const k=xyz.length/3;
    xyz.push(x,0,z,x+.2,0,z,x,.2,z);
    for(let j=0;j<n;j++)ix.push(k,k+1,k+2);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setIndex(ix);
  g.computeBoundingBox();
  const m=new T.Mesh(g,new T.MeshBasicMaterial()),calls=[];
  staticRange(m);
  const r={renderBufferDirect(camera,scene,geometry,material,object,group){
    const {start,count}=group||geometry.drawRange;
    calls.push([start,count]);
  }};
  enableStaticSpans(r);
  const cam=new T.OrthographicCamera(-5,-3,1,-1,.1,16);
  const light=new T.OrthographicCamera(-6,6,1,-1,.1,16);
  const draw=group=>{r.renderBufferDirect(cam,null,g,m.material,m,group);return calls.splice(0)};
  m.onBeforeRender(r,null,cam);
  assert.deepEqual(draw(),[[0,30],[ix.length-51,51]]);
  assert.deepEqual(draw({start:12,count:6}),[[12,6]]);
  m.material.wireframe=true;
  assert.deepEqual(draw(),[[0,ix.length]]);
  m.material.wireframe=false;
  m.onBeforeShadow(r,m,cam,light);
  assert.deepEqual(draw(),[[0,ix.length]]);
  m.onBeforeRender(r,null,cam);
  assert.deepEqual(draw(),[[0,30],[ix.length-51,51]]);
});

test('a doorway limits the main view and leaves the street shadow pass intact',()=>{
  const {mesh,geo}=city();
  const renderer={info:{render:{frame:1}}};
  const main=new T.PerspectiveCamera(89,1,.05,680);
  main.position.set(0,9,278);main.updateMatrixWorld();
  const shadow=main.clone();
  mesh.onBeforeRender(renderer,null,main);
  const before=geo.drawRange.count;
  assert.ok(before>0);
  // From an indoor viewpoint the wall hides this entire cell.
  main.userData.streetView={intersectsBox:()=>false};
  mesh.onBeforeRender(renderer,null,main);
  assert.equal(geo.drawRange.count,0);
  mesh.onBeforeShadow(renderer,mesh,main,shadow);
  assert.equal(geo.drawRange.count,before);
  main.userData.streetView=null;
  mesh.onBeforeRender(renderer,null,main);
  assert.equal(geo.drawRange.count,before);
});

test('compact street detail returns on approach, zoom, shadow and overview passes',()=>{
  const lens=new T.PerspectiveCamera(70,1.3,.1,3000);
  const shadow=new T.OrthographicCamera(-30,30,30,-30,.1,3000);
  const calls=[],r={renderBufferDirect(){calls.push(1)}};
  enableStaticSpans(r);
  for(const [name,compact,far] of [
    ['kettleLeaves',true,false],['qianseLeaves',true,false],['vergeSprays',true,false],['gardenLeaf',true,false],
    ['paint',true,true],['flatpaint',true,true],['iron',true,true],['laneIron',true,true],
    ['zebra',true,true],['paint',false,true],['flowerRail',true,false],['kyGlobe',true,false],['gardenLeaf',false,false],['kettleLeaves',false,true],['plain',true,true],
    ['cloth',true,false],['walkIron',true,false],['crossRail',true,false],['hongfuInterior',true,false],
    ['rail',true,true],['yueGuard',true,true],['dquTrim',true,true],
    ['shopProduce',false,false],['shopProduce',true,false],['white',false,true],
    ['pave',true,true],['compactHome',true,true],['lakeTurf',true,true]
  ]){
    const g=new T.PlaneGeometry(8,4,50,30).translate(0,0,-480);
    g.computeBoundingBox();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial());
    staticRange(mesh,name,null,compact);
    const check=(z,fov,near,shown)=>{
      lens.position.z=z;
      lens.fov=fov;lens.near=near;lens.updateProjectionMatrix();lens.updateMatrixWorld();
      mesh.onBeforeRender(r,null,lens);
      calls.length=0;
      r.renderBufferDirect(lens,null,g,mesh.material,mesh);
      assert.equal(calls.length,Number(shown),name);
      assert.equal(g.drawRange.count,shown?g.index.count:0,name);
    };
    check(0,70,.1,far);
    if(compact&&(name==='gardenLeaf'||name==='qianseLeaves')){
      check(-309,70,.1,false);
      check(-311,70,.1,true);
    }
    mesh.onBeforeShadow(r,mesh,lens,shadow);
    assert.equal(g.drawRange.count,g.index.count);
    check(0,70,.1,far);
    check(-330,70,.1,true);
    check(0,24,.1,true);
    check(0,70,4,true);
    check(0,70,.1,far);
  }
});

test('compact ground finishes remain on approach, narrow lenses and elevated views',()=>{
  const lens=new T.PerspectiveCamera(70,1,.1,3000);
  const r={};
  for(const name of ['kerb','pave','lane','hedge','road','plain','compactTower','paint','iron','laneIron','flatpaint']){
    const g=new T.PlaneGeometry(8,4,50,30).translate(0,0,-920);
    g.computeBoundingBox();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial());
    staticRange(mesh,name,null,true);
    const visible=(z,fov,near)=>{
      lens.position.z=z;lens.fov=fov;lens.near=near;
      lens.updateProjectionMatrix();lens.updateMatrixWorld();
      mesh.onBeforeRender(r,null,lens);
      return g.drawRange.count===g.index.count;
    };
    assert.equal(visible(0,70,.1),['road','plain','compactTower'].includes(name));
    const marking=['paint','iron','laneIron','flatpaint'].includes(name);
    assert.equal(visible(-130,70,.1),!marking);
    assert.ok(visible(-145,70,.1));
    assert.ok(visible(0,26,.1));
    assert.ok(visible(0,70,3));
  }
});

test('full street detail extends beyond compact range and preserves distant roofs and shadow casters',()=>{
  const lens=new T.PerspectiveCamera(70,1,.1,3000);
  const light=new T.OrthographicCamera(-8,8,8,-8,.1,3000);
  const renderer={};
  for(const [name,reach] of [['gardenLeaf',212],['gardenSpray',212],['qianseLeaves',212],['kettleLeaves',510],['walkupIron',610],['kyGlobe',610],['pave',1050],
      ['cloth',610],['walkIron',610],['crossRail',610],['hongfuInterior',610],
      ['rail',0],['yueGuard',0],['dquTrim',0],
      ['paint',780],['flatpaint',780],['iron',780],['laneIron',780],['zebra',0],
      ['hedge',1050],['kerb',1050],['lane',1050],['road',0],['plain',0],['white',0]]){
    const g=new T.PlaneGeometry(8,4,50,30).translate(0,0,-(reach||1100)-10);
    g.computeBoundingBox();
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial());
    staticRange(mesh,name,null,false);
    const visible=(z,near=.1,fov=70)=>{
      lens.position.z=z;
      lens.near=near;lens.fov=fov;
      lens.updateProjectionMatrix();lens.updateMatrixWorld();
      mesh.onBeforeRender(renderer,null,lens);
      return g.drawRange.count===g.index.count;
    };
    assert.equal(visible(0),!reach,name);
    mesh.onBeforeShadow(renderer,mesh,lens,light);
    assert.equal(g.drawRange.count,g.index.count);
    assert.ok(visible(-15)&&visible(0,1)&&visible(0,.1,36),name);
    assert.equal(visible(0),!reach);
  }
});

test('dense compact batches retain winding and all 1024 bins while reusing index scratch',()=>{
  const work={};
  for(const Type of [Uint16Array,Uint32Array,Uint16Array]){
    const g=new T.BufferGeometry(),points=[],indices=[];
    for(let i=0;i<1024;i++){
      const x=i%32,z=i>>5,k=i*3;
      points.push(x,0,z,x+.1,0,z,x,0,z+.1);
      for(let j=0;j<32;j++)indices.push(k,k+1,k+2);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setIndex(new T.BufferAttribute(new Type(indices),1));
    g.computeBoundingBox();
    staticRange(new T.Mesh(g,new T.MeshBasicMaterial()),'plain',work,true);
    const seen=new Set(),out=g.index.array;
    for(let i=0;i<out.length;i+=96){
      const k=out[i];
      assert.equal(k%3,0);
      for(let j=0;j<96;j++)assert.equal(out[i+j],k+j%3);
      if(i){
        const last=out[i-96]*3;
        assert.equal(Math.abs(points[k*3]-points[last])+Math.abs(points[k*3+2]-points[last+2]),1);
      }
      seen.add(k);
    }
    assert.equal(seen.size,1024);
  }
});
