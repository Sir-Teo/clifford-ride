import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {registerRidge,hidden,wallView} from '../wall-view.js';
import {staticRange,terrainTiles} from '../static-range.js';
import {compactTerrain} from '../static-vertices.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {cutRamps} from '../hongfu-cut.js';
import {garageRing} from '../yihu-garage-plan.js';
import {driveCut} from '../horizon-drive.js';
import {northCuts} from '../horizon-north.js';
import {southCuts} from '../horizon-parking.js';
import {southCut} from '../horizon-south-drive.js';

W.setData(data);W.prepRoads();
const hill=()=>{
  const g=W.terrainGeometry(W.terr,W.box);
  cutMingwang(g,W.terr.step,W.box);
  cutRamps(g,W.tunnel,garageRing,driveCut,southCut,...northCuts,...southCuts);
  return g;
};
const cube=(x,y,z)=>new T.Box3(new T.Vector3(x-1,y-1,z-1),new T.Vector3(x+1,y+1,z+1));
function setup(g){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1.6,.1,4400);
  const group=terrainTiles(new T.Mesh(g,new T.MeshStandardMaterial()));
  scene.add(group);registerRidge(scene,group,g);
  // Establish the ordinary wall pass, with a distant wall behind the camera.
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([1600,0,0,1600,0,20,1600,20,20,1600,20,0],3));
  geo.setIndex([0,1,2,0,2,3]);
  const marker=new T.Mesh(geo,new T.MeshStandardMaterial());
  staticRange(marker,'plain');scene.add(marker);
  const renderer={info:{render:{frame:0}}};
  const view=(x=1241.4,z=232,h=2.2,heading=270)=>{
    camera.position.set(x,W.ground(x,z)+h,z);
    camera.rotation.y=-heading*Math.PI/180;
    scene.updateMatrixWorld();camera.updateMatrixWorld();
    renderer.info.render.frame++;
    return wallView(renderer,scene,camera);
  };
  return {scene,group,camera,view,renderer};
}
for(const compact of [false,true])test('Tianhu ridge screens low western scenery but not the skyline, compact='+compact,()=>{
  const g=hill();
  if(compact)compactTerrain(g);
  const {view,scene,group,camera,renderer}=setup(g);
  const behind=cube(105,23,232);
  assert.equal(view().length,5);
  assert.ok(hidden(behind,view()));
  assert.ok(!hidden(cube(105,90,232),view()));
  assert.ok(!hidden(cube(1140,20,232),view()));
  assert.ok(!hidden(cube(105,20,-520),view()));
  assert.ok(hidden(cube(190,25,388),view(1197,412,2.3,253)));
  // The sun and the street still choose independent draw ranges.
  const probe=new T.PlaneGeometry(1,1,36,36).rotateY(Math.PI/2).translate(105,23,232);
  probe.computeBoundingBox();
  const m=new T.Mesh(probe,new T.MeshStandardMaterial());
  staticRange(m);scene.add(m);view();
  m.onBeforeRender(renderer,scene,camera);
  assert.equal(probe.drawRange.count,0);
  const sun=new T.OrthographicCamera(-20,20,20,-20,1,300);
  sun.position.set(105,23,250);sun.updateMatrixWorld();
  m.onBeforeShadow(renderer,m,camera,sun);
  assert.equal(probe.drawRange.count,probe.index.count);
  const panels=[...view().panels];
  for(const attr of [g.index,...Object.values(g.attributes)])attr.onUploadCallback();
  assert.ok(hidden(behind,view()));
  assert.equal(panels[0],view().panels[0]);
  for(const pose of [[1241,232,-1],[1241,232,.21],[1241,232,9],[1241,232,2,180],
    [1262,294],[1256,232],[1130,232],[1160,175],[1160,485]])assert.equal(view(...pose).length,0);
  camera.userData.streetView={};assert.equal(view().length,0);
  camera.userData.streetView=null;camera.layers.set(7);assert.equal(view().length,0);
  camera.layers.set(0);camera.near=.85;camera.updateProjectionMatrix();assert.equal(view().length,0);
  camera.near=.1;camera.updateProjectionMatrix();assert.ok(hidden(behind,view()));
  const tile=group.children[0];
  group.visible=false;assert.equal(view().length,0);
  group.visible=true;tile.visible=false;assert.equal(view().length,0);
  tile.visible=true;tile.material.transparent=true;assert.equal(view().length,0);
  tile.material.transparent=false;assert.equal(view().length,5);
  group.remove(tile);assert.equal(view().length,0);
});

test('one missing triangle or lowered section disables the terrain pass',()=>{
  const g=hill(),{scene,group,view}=setup(g);
  const index=g.index.array,positions=g.attributes.position.array;
  const k=(172+10)*393+263+25;
  const i=index.findIndex((v,i)=>i%3===0&&v===k&&index[i+1]===k+393);
  assert.ok(i>=0);
  index[i]=k+1;
  registerRidge(scene,group,g);assert.equal(view().length,0);
  index[i]=k;
  registerRidge(scene,group,g);assert.equal(view().length,5);
  positions[k*3+1]=34;
  registerRidge(scene,group,g);assert.equal(view().length,0);
});
