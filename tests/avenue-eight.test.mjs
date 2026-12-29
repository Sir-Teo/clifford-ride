import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {eightParking,eightLift,eightVerge} from '../avenue-eight.js';
import {parkingHeights} from '../parking-pose.js';
import {obstructedParking} from '../parking-clearance.js';
import {clearTableParking} from '../luyi-tables.js';

W.setData(data);W.prepRoads();
const blocked=obstructedParking(W.D.items);
const items=W.D.items.filter(([x,z,k])=>k!==4||!blocked(x,z))
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
for(const t of items)clearTableParking(t);
const before=items.map(t=>t.x);
eightVerge(items);
const cars=items.filter(t=>t.k===4&&t.x===-163.2&&t.z>=-517&&t.z< -342.25).sort((a,b)=>a.z-b.z);

test('the western shoulder keeps 39 distinct bays and a clear reversing aisle',()=>{
  assert.equal(cars.length,39);
  assert.equal(items.filter((t,i)=>t.k===4&&before[i]!==t.x).length,10);
  for(const [i,t] of cars.entries()){
    assert.equal(t.s,-1.19);
    if(i)assert.ok(t.z-cars[i-1].z>2.89);
    assert.ok(t.z< -468||t.z> -457);
  }
  assert.equal(cars.find(t=>t.z===-430.5).parkModel,2);
  assert.ok(cars.find(t=>t.z===-450.8).silverCover);
});

for(const compact of [true,false])test((compact?'compact':'full')+' · all 156 tyre contacts follow the concrete',()=>{
  const scene=new T.Scene(),all=W.roads.slice(),X=[],Z=[];
  for(const k of ['lane','laneIron','kerb','pave','road','paint','plain'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,all[7]);
    W.makeRoads([],compact);
    eightParking({...W,box(){},solid(x,z,w){assert.ok(x-w/2>=-166.9&&x+w/2< -166.06)}});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...all)}
  for(const {x,z,s} of cars)for(const f of [-1.35,1.35])for(const side of [-.82,.82]){
    X.push(x+f*Math.sin(s)+side*Math.cos(s));
    Z.push(z+f*Math.cos(s)-side*Math.sin(s));
  }
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,x] of X.entries()){
    const z=Z[i];
    assert.equal(eightLift(x,z),.124);
    assert.equal(eightLift(-167.7,z),.089);
    assert.equal(eightLift(-154,z),0);
    assert.ok(Math.abs(y[i]-W.ground(x,z)-.124)<.009,[x,z,y[i]-W.ground(x,z)].join());
  }
});
