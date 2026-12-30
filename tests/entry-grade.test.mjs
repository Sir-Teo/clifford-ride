import * as T from '../lib/three.module.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift,seg} from '../navigation.js';
import {kerbShift} from '../funing-walk.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const estate=W.pts(data.estate[0]),cut=W.kerbCuts(data.bays);
function sample(i,s,d){
  const r=W.roads[i],[a,b,u,v]=W.at(r,d),f=5.05*s,t=kerbShift(r,d,f);
  const x=a+u*t-v*f,z=b+v*t+u*f;
  assert.ok(W.inside(estate,x,z));
  return {x,z,y:roadLift(roadH,x,z,W.roadY)};
}
test('entry paving covers four footpath overlaps without raising the lanes',()=>{
  for(const [i,s,d,path] of [[449,-1,18,561],[449,1,20,435],[725,-1,20,435],[725,1,16,435]]){
    const {x,z,y}=sample(i,s,d);
    assert.ok(roadH.get(x,z).some(([a,b,r])=>r.i===path&&seg(x,z,a,b)[0]<r.w/2));
    assert.equal(cut(x,z,W.roads[i],.2),false);
    assert.equal(y,W.roadY(6)+.11);
    assert.equal(sample(i,0,d).y,W.roadY(6));
  }
});
test('the motor road 191 still cuts the east entry paving',()=>{
  const {x,z,y}=sample(725,1,24);
  assert.equal(cut(x,z,W.roads[725],.2),true);
  assert.equal(y,W.roadY(W.roads[191].c));
});

for(const compact of [true,false])test('entry crossings have a matching pavement mesh, compact='+compact,()=>{
  const samples=[[449,-1,18],[449,1,20],[725,-1,20],[725,1,16]].map(p=>sample(...p));
  const roads=W.roads.slice();
  for(const key of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,roads.length,...[435,449,561,725,191].map(i=>roads[i]));
    W.makeRoads(data.bays,compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  scene.updateMatrixWorld();
  for(const {x,y,z} of samples){
    const ray=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(scene,true).find(h=>h.object.material===W.mats.pave);
    assert.ok(hit&&Math.abs(hit.point.y-W.ground(x,z)-y)<.02);
  }
});
