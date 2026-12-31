import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
// 湖景十五街 joins the opposite side at the north gate.
const reference=roadIndex(W.roads.map(r=>r.i===622?{...r,i:-1}:r)).roadH;
const lift=(x,z)=>roadLift(roadH,x,z,W.roadY);
const gates=[[120.09,442.8],[120.755,697.9]];

test('the dropped pavement at both west arches leaves the road and opposite pavement alone',()=>{
  for(const [x,z] of gates){
    for(const dx of [.24,1,1.85]){
      let last=.26;
      for(let i=-160;i<=160;i++){
        const Z=z+i/50,h=lift(x+dx,Z);
        assert.ok(Math.abs(h-last)<.002,[x+dx,Z,last,h]);
        if(Math.abs(i)<=65)assert.ok(Math.abs(h-.156)<.001);
        assert.equal(lift(x-2,Z),.15);
        assert.equal(lift(x-8.5,Z),roadLift(reference,x-8.5,Z,W.roadY));
        assert.equal(lift(x-.1,Z),.15);
        last=h;
      }
    }
  }
});

for(const compact of [true,false])test('the tiles follow both shoulders and meet the arch approach, compact='+compact,()=>{
  const roads=W.roads.slice(),scene=new T.Scene();
  for(const m of ['road','lane','kerb','pave','paint','plain','laneIron'])
    W.mats[m]=new T.MeshBasicMaterial({side:T.DoubleSide});
  try{
    W.roads.splice(0,roads.length,roads[622],roads[715],roads[719]);
    W.makeRoads(data.bays,compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  scene.updateMatrixWorld();
  function check(x,z){
    const ray=new T.Raycaster(new T.Vector3(x,90,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(scene,true)[0];
    assert.ok(hit&&hit.object.material===W.mats.pave,[x,z]);
    const h=hit.point.y-W.ground(x,z);
    assert.ok(Math.abs(h-lift(x,z))<.02,[x,z,h,lift(x,z)]);
  }
  for(const [x,z] of gates){
    for(let i=-32;i<=32;i++)for(const dx of [.32,1.08,1.85])check(x+dx,z+i/10);
    for(let u=x+.04;u<125.4;u+=.12)for(const v of [-.56,0,.56])check(u,z+v);
  }
});
