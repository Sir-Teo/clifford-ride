import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {basin,sculpture} from '../wonderland-basin.js';
import {northPlaza} from '../wonderland-plaza.js';
import {wonderlandLook} from '../wonderland-ride.js';

W.setData(data);
W.prepRoads();
const [x,z,width,depth]=basin;
const boxes=[],obstacles=[],buffers={},night=[],mats={};
const api={ground:W.ground,box:(...a)=>boxes.push(a),solid:(...a)=>obstacles.push(a),
  buf:m=>buffers[m]??=new W.Buf(),night,mats};
sculpture(api);
const meshes=Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,b.geo()]));
const {chrome,poolImage,pondMirror}=meshes;
const level=pondMirror.boundingBox.max.y;
const position=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.attributes.position,i);

test('level water and the rounded coping fit above the sloping site, away from traffic',()=>{
  assert.deepEqual(obstacles,[basin]);
  assert.equal(level,pondMirror.boundingBox.min.y);
  for(let i=0;i<pondMirror.attributes.position.count;i++){
    const p=position(pondMirror,i);
    assert.ok(Math.abs(p.x-x)<width/2 && Math.abs(p.z-z)<depth/2);
    assert.ok(level-W.ground(p.x,p.z)>.16);
    assert.ok(W.roadGap(p.x,p.z)>2);
  }
  const lights=boxes.filter(([m])=>m==='poolLamp');
  for(const dir of [-1,1]){
    const row=lights.filter(([,,y,Z,,,,,,pitch])=>Math.sign(Z-z)===dir&&y>level&&pitch*dir>0);
    assert.equal(row.length,13);
  }
  assert.ok(night.some(([m,k])=>m===mats.poolLamp&&k>1));
  assert.ok(Object.values(meshes).reduce((n,g)=>n+g.index.count/3,boxes.length*12)<16000);
});

test('steel, rolled edges and reflected shell have consistent winding and no folded triangles',()=>{
  for(const mesh of [chrome,poolImage]){
    const indices=mesh.index.array;
    for(let i=0;i<indices.length;i+=3){
      const ids=indices.subarray(i,i+3);
      const triangle=new T.Triangle(...Array.from(ids,k=>position(mesh,k)));
      assert.ok(triangle.getArea()>1e-6);
      const face=triangle.getNormal(new T.Vector3());
      for(const id of ids){
        const n=new T.Vector3().fromBufferAttribute(mesh.attributes.normal,id);
        assert.ok(Math.abs(n.length()-1)<.01);
        assert.ok(n.dot(face)>.5);
      }
    }
  }
  assert.ok(chrome.boundingBox.min.y>level&&chrome.boundingBox.min.y<level+.05);
  assert.ok(chrome.boundingBox.max.y-level>7&&chrome.boundingBox.max.y-level<7.5);
  for(let i=0;i<poolImage.attributes.position.count;i++){
    const real=position(chrome,i),mirror=position(poolImage,i);
    assert.equal(real.x,mirror.x);
    assert.equal(real.z,mirror.z);
    assert.ok(Math.abs(real.y+mirror.y-2*level)<1e-5);
  }
});

test('the north view frames the beak, curl and both feet from outside the pool',()=>{
  const pose=wonderlandLook('#silverpool');
  const c=new T.PerspectiveCamera(pose.fov,4/3,.1,9000),h=W.ground(x,z)+pose.focus;
  const d=pose.d*Math.cos(pose.p);
  c.position.set(x+Math.sin(pose.yaw)*d,h+pose.d*Math.sin(pose.p),z+Math.cos(pose.yaw)*d);
  c.lookAt(x,h,z);
  c.updateMatrixWorld();
  assert.ok(c.position.z<z-depth/2);
  for(let i=0;i<chrome.attributes.position.count;i++){
    const point=position(chrome,i).project(c);
    assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<.93&&point.z>0&&point.z<1);
  }
});

test('Clifford Suites keeps the paired panels, six transoms and planting above the plaza',()=>{
  const p=W.pts(data.buildings[5770][4]).reverse();
  const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
  for(const compact of [false,true]){
    const plants=[],walls=[],panes=[];
    const mats={hedge:{map:null},glass:{map:compact?null:{}}};
    const buffers={};
    const g={scale(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}};
    northPlaza({p,lo,top:lo+101.8},{...api,mats,plants,night:[],RB:Array(6).fill('#fff'),
      cv:()=>[{},g],tx:()=>null,cyl(){},sign(){},box:(...q)=>walls.push(q),
      patch:()=>({material:new T.MeshStandardMaterial()}),
      buf:m=>m==='glass'?{quad:(...a)=>panes.push(a)}:buffers[m]??=new W.Buf()});
    assert.equal(walls.filter(a=>a[7]==='#b77b6a').length,2);
    assert.equal(walls.filter(a=>a[7]==='#54b5c3').length,6);
    assert.ok(panes.every(a=>compact?a[6][0]<.1:a[6][0]>.7));
    assert.ok(plants.length>85);
    for(const [u,v,y] of plants){
      assert.ok(v< -920&&v> -1004);
      assert.ok(y>W.ground(u,v)&&y<W.ground(u,v)+2);
    }
  }
});
