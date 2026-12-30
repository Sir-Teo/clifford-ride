import * as T from '../lib/three.module.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';
import {stationSamples,stationPaint} from '../station-return.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const lift=(x,z)=>roadLift(roadH,x,z,W.roadY);

test('the pavement falls to the 498 lane while the opposite walk and traffic levels stay fixed',()=>{
  for(const z of [843.7,844.25,845.25]){
    let h=lift(-459,z);
    for(let i=0;i<=700;i++){
      const x=-459+i/50,next=lift(x,z);
      assert.ok(Math.abs(next-h)<.002,[x,z,next,h].join());
      assert.equal(lift(x,849.8),.15);
      assert.equal(lift(x,855.35),.26);
      if(Math.abs(x+451.93)<2.28)assert.equal(next,.13);
      if(x< -457.43||x> -447.83)assert.equal(next,.26);
      h=next;
    }
  }
  const r=W.roads[647];
  const marks=stationSamples(r,r.L).map(d=>stationPaint(W.at(r,d)[0])).filter(Boolean);
  assert.deepEqual(marks,['#ae4639','#efeadf','#ae4639']);
});

for(const compact of [true,false])test('the graded return and inlet are visible over the lane, compact='+compact,()=>{
  const roads=W.roads.slice();
  for(const key of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial({side:T.DoubleSide});
  const scene=new T.Scene();
  try{
    W.roads.splice(0,roads.length,roads[498],roads[647]);
    W.makeRoads(data.bays,compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  scene.updateMatrixWorld();
  function hit(x,z){
    const ray=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0));
    return ray.intersectObject(scene,true)[0];
  }
  for(const side of [-1,1])for(let k=0;k<=(side<0?30:16);k++){
    const x=-451.93+side*(2.4+k/10),z=844.25;
    const h=hit(x,z);
    assert.equal(h.object.material,W.mats.pave);
    assert.ok(Math.abs(h.point.y-W.ground(x,z)-lift(x,z))<.02,[x,z,h.point.y-W.ground(x,z),lift(x,z)].join());
  }
  const x=-450.42,z=845.165,drain=hit(x,z);
  assert.equal(drain.object.material,W.mats.kerb);
  assert.ok(Math.abs(drain.point.y-W.ground(x,z)-.142)<.012);
});
