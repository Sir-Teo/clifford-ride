import {instanceView,streetVisibility} from '../instance-view.js';
import {distantTrees} from '../distance.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {staticRange,terrainTiles} from '../static-range.js';
import {batchWalls,hidden,wallView} from '../wall-view.js';

function wall({type='plain',material={},reverse=false,tilt=0,x=4,z=-5,halfHeight=3}={}){
  const g=new T.BufferGeometry();
  const p=[-x,-halfHeight,z,x,-halfHeight,z,x,halfHeight,z,-x+tilt,halfHeight,z];
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial(material));
  staticRange(mesh,type);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(96,1,.12,300);
  scene.add(mesh);
  const r={info:{render:{frame:1}}};
  function view(){
    r.info.render.frame++;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    return wallView(r,scene,camera)??[];
  }
  return {mesh,scene,camera,r,view};
}

const volume=(x,y,z,size=1)=>new T.Box3().setFromCenterAndSize(
  new T.Vector3(x,y,z),new T.Vector3(size,size,size));

test('a wall missing a batch cannot hide any of its ranges, including at the corners',()=>{
  const {scene,camera,view}=wall(),scratch=[];
  for(const z of [-18,-25,-36])scene.add(wall({z}).mesh);
  let skipped=0,kept=0,screened=0,clear=0;
  for(const x of [-11,0,11]){
    camera.position.x=x;
    const walls=view(),initial=walls.slice();
    for(let u=-33;u<=33;u+=3)for(let v=-52;v<0;v+=4){
      const batch=volume(u,0,v,10);
      const selected=batchWalls(batch,walls,scratch)??[];
      skipped+=walls.length-selected.length;
      kept+=selected.length;
      for(const dx of [-4.5,0,4.5])for(const dz of [-4.5,0,4.5]){
        const part=volume(u+dx,0,v+dz);
        const covered=hidden(part,walls);
        assert.equal(hidden(part,selected),covered);
        if(covered)screened++;else clear++;
      }
    }
    assert.deepEqual(walls.slice(),initial);
  }
  assert.ok(skipped&&kept&&screened&&clear);
});

test('a real opaque rectangle screens only entirely concealed bounds',()=>{
  const {mesh,view,camera}=wall();
  const a=view();
  assert.ok(hidden(volume(0,0,-10),a));
  for(const p of [[0,0,-2],[0,0,-5],[7.5,0,-10],[-7.5,0,-10],[0,-5.6,-10],[0,5.6,-10]])
    assert.equal(hidden(volume(...p),a),false);
  assert.ok(hidden(volume(11,0,-20),a));
  camera.position.x=-7;
  assert.equal(hidden(volume(-4,0,-10),view()),false);
  camera.position.x=0;
  mesh.visible=false;
  assert.equal(view().length,0);
  mesh.visible=true;mesh.position.x=1;
  assert.equal(view().length,0);
});

test('a distant facade hides only complete bounds and releases them on a turn',()=>{
  const {camera,view}=wall({x:15,z:-156,halfHeight:12});
  const covered=volume(0,0,-234);
  assert.ok(hidden(covered,view()));
  for(const [x,y,z] of [[22.25,0,-234],[-22.25,0,-234],[0,17.75,-234],[0,-17.75,-234],[0,0,-156.7]])
    assert.equal(hidden(volume(x,y,z),view()),false);
  camera.rotation.y=Math.PI*.5;
  assert.equal(hidden(covered,view()),false);
  camera.rotation.y=0;
  camera.position.x=64;
  assert.equal(hidden(covered,view()),false);
  camera.position.x=0;
  assert.ok(hidden(covered,view()));
});

test('a second row can use spare slots without displacing a nearer facade',()=>{
  const {scene,view}=wall({x:6,z:-212,halfHeight:15});
  const target=volume(0,0,-268);
  assert.ok(hidden(target,view()));
  assert.ok(!hidden(volume(8,0,-268),view()));
  assert.ok(!hidden(volume(0,0,-208),view()));
  // This wall would win on projected width alone.
  scene.add(wall({x:58,z:-210,halfHeight:70}).mesh);
  for(let i=0;i<40;i++){
    const {mesh}=wall({x:5,z:-40-i});
    scene.add(mesh);
  }
  const selected=view();
  assert.equal(selected.length,40);
  assert.ok(selected.every(p=>hidden(volume(0,0,-94),[p])));
});

test('a broad distant wall can screen the approach behind a row of narrow gables',()=>{
  const {scene,view}=wall({x:27,z:-200,halfHeight:5.5});
  for(let i=0;i<40;i++)scene.add(wall({x:6,z:-200-i*.5,halfHeight:10}).mesh);
  const selected=view();
  assert.equal(selected.length,40);
  assert.ok(hidden(volume(24,0,-230),selected));
  assert.ok(hidden(volume(0,8,-230),selected));
  assert.ok(!hidden(volume(24,8,-230),selected));
  assert.ok(!hidden(volume(24,0,-190),selected));
});

test('cutouts, sloping corners, backfaces and clipped panels cannot hide the view',()=>{
  for(const options of [{tilt:.1},{reverse:true},{type:'cloth'},{material:{alphaTest:.4}},
    {material:{depthWrite:false}},{material:{transparent:true}}])assert.equal(wall(options).view().length,0);
  assert.ok(wall({reverse:true,material:{side:T.DoubleSide}}).view().length);
  const {camera,view}=wall();
  camera.position.z=-4.88;
  assert.equal(view().length,0);
});

test('a hidden batch retains independent shadow ranges and is restored as the eye moves',()=>{
  const {r,scene,camera,view}=wall(),g=new T.PlaneGeometry(1,1,36,36).translate(0,0,-20);
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial());
  g.computeBoundingBox();
  staticRange(mesh);
  scene.add(mesh);
  view();
  mesh.onBeforeRender(r,scene,camera);
  assert.equal(g.drawRange.count,0);
  const light=new T.OrthographicCamera(-10,10,10,-10,1,100);
  light.updateMatrixWorld();
  mesh.onBeforeShadow(r,mesh,camera,light);
  assert.equal(g.drawRange.count,g.index.count);
  camera.position.x=12;
  view();
  mesh.onBeforeRender(r,scene,camera);
  assert.equal(g.drawRange.count,g.index.count);
});

test('shared ground tiles can be revisited after releasing every uploaded CPU attribute',()=>{
  const ground=new T.PlaneGeometry(200,180,100,90).rotateX(-Math.PI/2);
  const tiles=terrainTiles(new T.Mesh(ground,new T.MeshStandardMaterial()));
  const camera=new T.PerspectiveCamera(48,1,.12,220);
  camera.position.set(0,3,75);
  function draw(yaw){
    camera.rotation.y=yaw;
    camera.updateMatrixWorld();
    return tiles.children.map(tile=>{
      tile.onBeforeRender(null,null,camera);
      return {...tile.geometry.drawRange};
    });
  }
  const ranges=draw(0);
  assert.ok(ranges.some(q=>q.count>0));
  for(const a of [...Object.values(ground.attributes),ground.index]){
    a.onUploadCallback();
    assert.equal(a.array.length,0);
  }
  assert.notDeepEqual(draw(Math.PI),ranges);
  assert.deepEqual(draw(0),ranges);
});

test('wide retail frontages stop at their actual ends, including from an oblique street',()=>{
  for(const width of [180.5,239.1]){
    const {camera,view}=wall({x:width/2,z:-30,halfHeight:10});
    const a=view();
    assert.ok(hidden(volume(0,0,-85),a));
    assert.ok(hidden(volume(width-3,0,-60),a));
    assert.ok(!hidden(volume(width+2,0,-60),a));
    assert.ok(!hidden(volume(0,21,-60),a));
    camera.position.x=width/2-4;
    assert.ok(hidden(volume(width/2,0,-60),view()));
    assert.ok(!hidden(volume(width/2+6,0,-60),view()));
  }
});

test('a continuous foundation and upper panel screen a box across the joint only when flush',()=>{
  function panels({gap=0,dx=0,dz=0,reverse=false,split=false}={}){
    const g=new T.BufferGeometry(),p=[],ids=[];
    function add(l,r,y,Y,z,rev=false){
      const k=p.length/3;
      p.push(l,y,z,r,y,z,r,Y,z,l,Y,z);
      for(const i of rev?[0,2,1,0,3,2]:[0,1,2,0,2,3])ids.push(k+i);
    }
    add(-90,90,-4,0,-20);
    if(split){
      add(-90,-4,0,12,-20);
      add(4,90,0,12,-20);
    }else add(-90+dx,90+dx,gap,12,-20+dz,reverse);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(ids);
    const m=new T.Mesh(g,new T.MeshStandardMaterial());
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.1,800);
    staticRange(m,'plain');
    scene.add(m);scene.updateMatrixWorld();cam.updateMatrixWorld();
    return wallView({info:{render:{frame:1}}},scene,cam);
  }
  const across=volume(0,0,-60,2);
  const joined=panels();
  assert.equal(joined.length,1);
  assert.ok(hidden(across,joined));
  for(const change of [{gap:.001},{dx:.01},{dz:.02},{reverse:true},{split:true}])
    assert.ok(!hidden(across,panels(change)),JSON.stringify(change));
  assert.ok(!hidden(volume(0,12,-60),panels({split:true})));
});

test('street foliage reappears when an opaque wall moves, including at a fixed camera',()=>{
  const {scene,camera,mesh,view}=wall();
  const points=[{x:4,z:-210},{x:188,z:-210}];
  const select=distantTrees(scene,{n:2,a:points,c:[1,0,0,0,1,0],
    m:points.flatMap(({x,z})=>new T.Matrix4().makeTranslation(x,0,z).elements)},
    [new T.BoxGeometry(4,12,4),new T.MeshBasicMaterial()]);
  const trees=scene.children.at(-1),street=streetVisibility([],[select]);
  const eye=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
  select(0,0,'ride',15,900,true);
  street.update(eye,eye,view());
  assert.equal(trees.count,1);
  assert.equal(trees.instanceColor.getY(0),1);
  mesh.position.x=80;
  street.update(eye,eye,view());
  assert.equal(trees.count,2);
});

test('a fully screened detailed instance still casts, while a grazing one remains visible',()=>{
  const {scene,camera,r,mesh}=wall();
  camera.updateMatrixWorld();
  scene.updateMatrixWorld();
  const panels=wallView(r,scene,camera,r.info.render.frame+1);
  r.info.render.frame++;
  assert.equal(panels,wallView(r,scene,camera));
  const eye=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
  const source={m:new Float32Array(32),c:[1,0,0,0,1,0]};
  new T.Matrix4().makeTranslation(0,0,-10).toArray(source.m);
  new T.Matrix4().makeTranslation(7.5,0,-10).toArray(source.m,16);
  for(const detail of [1,5]){
    const group=new T.InstancedMesh(new T.BoxGeometry(1,1,1,detail,detail,detail),new T.MeshBasicMaterial(),2);
    group.instanceColor=new T.InstancedBufferAttribute(new Float32Array(6),3);
    const instances=instanceView(source,[group],2,true);
    instances.add(0);instances.add(1);
    const street=streetVisibility([{cast:true,instances}],[]);
    street.update(eye,eye,panels);
    assert.equal(group.count,2);
    group.onBeforeRender();
    assert.equal(group.count,detail===1?2:1);
    if(detail>1)assert.equal(group.instanceColor.getY(0),1);
    group.onAfterRender();
    assert.equal(group.count,2);
    mesh.visible=false;
    // Swap the occluder for one that intersects the instance.
    // The panel count, camera and shadow frustum all stay the same.
    const low=wall({halfHeight:1.15,z:-9.5}).mesh;
    scene.add(low);
    scene.updateMatrixWorld();
    const next=wallView(r,scene,camera,++r.info.render.frame);
    assert.equal(next.length,1);
    street.update(eye,eye,next);
    group.onBeforeRender();
    assert.equal(group.count,2);
    scene.remove(low);mesh.visible=true;
    wallView(r,scene,camera,++r.info.render.frame);
  }
});

test('static spans reuse a stationary view until a wall, lens, pass or clipping volume changes',()=>{
  const {scene,camera,mesh,r,view}=wall();
  const g=new T.PlaneGeometry(2,2,50,50).translate(0,0,-25);
  g.computeBoundingBox();
  const street=new T.Mesh(g,new T.MeshStandardMaterial());
  scene.add(street);
  staticRange(street,'plain');
  const update=g.setDrawRange.bind(g);
  let changes=0;
  g.setDrawRange=(...args)=>{changes++;update(...args)};
  const draw=()=>{
    view();street.onBeforeRender(r,scene,camera);
    return g.drawRange.count;
  };
  assert.equal(draw(),0);
  for(let i=0;i<25;i++)assert.equal(draw(),0);
  assert.equal(changes,1);
  mesh.visible=false;
  assert.equal(draw(),g.index.count);
  assert.equal(changes,2);
  camera.fov=50;camera.updateProjectionMatrix();
  assert.equal(draw(),g.index.count);
  assert.equal(changes,3);
  const shadow=new T.OrthographicCamera(8,12,2,-2,.1,100);
  street.onBeforeShadow(r,street,camera,shadow);
  assert.equal(g.drawRange.count,0);
  assert.equal(draw(),g.index.count);
  camera.userData.streetView={intersectsBox:()=>false};
  assert.equal(draw(),0);
  camera.userData.streetView.intersectsBox=()=>true;
  assert.equal(draw(),g.index.count);
  delete camera.userData.streetView;
  camera.position.x=100;
  assert.equal(draw(),0);
  street.position.x=100;
  assert.equal(draw(),g.index.count);
  street.position.x=0;
  assert.equal(draw(),0);
});

test('bearing lists preserve the full wall test through wraparound and camera turns',()=>{
  const {scene,camera,view}=wall({x:8,z:-9,material:{side:T.DoubleSide}});
  // Surround the eye with axis-aligned and oblique walls in both windings.
  for(let i=0;i<64;i++){
    const g=new T.BufferGeometry(),a=i*Math.PI/32,r=13+i%3;
    const x=Math.cos(a),z=Math.sin(a);
    const p=(s,y)=>[r*x-s*z,y,r*z+s*x];
    g.setAttribute('position',new T.Float32BufferAttribute(
      [...p(-4,-5),...p(4,-5),...p(4,6),...p(-4,6)],3));
    g.setIndex(i%2?[0,2,1,0,3,2]:[0,1,2,0,2,3]);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide}));
    staticRange(mesh,'plain');
    scene.add(mesh);
  }
  for(let turn=0;turn<8;turn++){
    camera.rotation.y=turn*Math.PI/4;
    camera.position.set(turn%3-1,0,turn%2);
    const selected=view(),all=selected.slice();
    assert.ok(selected.sectors.some(list=>list.length<all.length));
    for(let i=0;i<512;i++){
      const a=i*Math.PI/256;
      for(const r of [4,14,29,75]){
        const b=volume(camera.position.x+r*Math.cos(a),i%9-4,camera.position.z+r*Math.sin(a),.2+i%4);
        assert.equal(hidden(b,selected),hidden(b,all));
      }
    }
  }
  camera.near=2;
  assert.equal(view().length,0);
});

test('the Lake View tile can screen scenery through either face only while opaque',()=>{
  for(const reverse of [false,true]){
    const {mesh,view}=wall({type:'hujingTile',material:{side:T.DoubleSide},reverse});
    assert.ok(hidden(volume(0,0,-12),view()));
    assert.equal(hidden(volume(0,0,-4),view()),false);
    mesh.material.transparent=true;
    assert.equal(view().length,0);
  }
});
