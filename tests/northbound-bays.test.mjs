import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {northboundBays,northboundLift} from '../northbound-bays.js';
import {southAvenueVerge} from '../south-avenue.js';
import {hujingMedian} from '../hujing-parking.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);W.prepRoads();

test('the median stays clear of the entire northbound apron including the cross lanes',()=>{
  const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  hujingMedian(items);
  const order=items.slice();
  const blocks=t=>t.k<=3&&t.x>=-137.58&&t.x< -126&&t.z>=147&&t.z<=837;
  assert.equal(items.filter(t=>t.k===3&&blocks(t)).length,11);
  southAvenueVerge(items);
  assert.ok(items.every((t,i)=>t===order[i]));
  assert.deepEqual(items.filter(blocks),[]);
  const road=W.roads[17],stripes=zebraCrossings(W.roads).get(road);
  assert.equal(stripes.length,2);
  for(const d of stripes){
    const z=W.at(road,d)[1];
    for(const dz of [-1.5,0,1.5])assert.equal(northboundLift(-132,z+dz),0);
  }
  for(const z of [478.24,488.34])assert.equal(northboundLift(-133,z),0);
  let count=0;
  northboundBays({ground:W.ground,buf:()=>({quad(){count++}})});
  assert.ok(count>1700&&count<1900);
});

for(const compact of [false,true])test((compact?'compact':'full')+' · the inner apron carries all 180 northbound cars',()=>{
  const scene=new T.Scene(),all=W.roads.slice(),X=[],Z=[];
  for(const k of ['lane','kerb','pave','road','paint','plain','hedge'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,all[17],all[21],all[619]);
    W.makeRoads([],compact);
    northboundBays(W);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...all)}
  const excluded=obstructedParking(W.D.items);
  for(const [x,z,k,a] of W.D.items){
    if(k!==4||x!==-1349||z<=1500||z>=8370||z>=4740&&z<4930||excluded(x,z))continue;
    for(const f of [-1.35,1.35])for(const side of [-.82,.82]){
      X.push(x/10+f*Math.sin(a/100)+side*Math.cos(a/100));
      Z.push(z/10+f*Math.cos(a/100)-side*Math.sin(a/100));
    }
  }
  assert.equal(X.length,720);
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,x] of X.entries()){
    assert.equal(northboundLift(x,Z[i]),.138);
    assert.ok(Math.abs(y[i]-W.ground(x,Z[i])-.138)<.015,[x,Z[i],y[i]-W.ground(x,Z[i])].join());
  }
});
