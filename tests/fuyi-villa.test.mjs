import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {villaTower,courtLift,courtPlan} from '../fuyi-court.js';
import {courtFurniture} from '../fuyi-mast.js';
import {roadIndex} from '../navigation.js';
import {laneMarks} from '../road-markings.js';
import {speedHumps} from '../speed-humps.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,cars=D.fuyiCourt.cars.filter(t=>t[1]>5430&&t[1]<6190);
const [x,z]=villaTower,walls=[],boxes=[],posts=[],batches={};
courtFurniture({...W,mats:{},walls,cyl(){},sign(){},buf:k=>batches[k]??=new W.Buf(),
  box:(...b)=>{if(b[3]>550&&b[3]<620)boxes.push(b)},solid:(a,b,w,d)=>{if(b>550&&b<620)posts.push([a,b,w,d])}});

test('the plinth, four striped feet, five boards and trimmed beds match the gate views',()=>{
  assert.ok(Math.abs(x+483.53)<.005&&z===586);
  assert.deepEqual(posts,[[x,z,5.85,6.46],[x,z-4.8,4.73,2.28],[x,z+4.52,4.73,2.28]]);
  assert.equal(walls.filter(([a,b])=>Math.abs(b-z)<2.2&&Math.abs(x-a)<2.2).length,4);
  assert.equal(boxes.filter(b=>b[7]==='#902b31').length,4);
  assert.deepEqual(boxes.filter(b=>b[6]===.012).map(b=>b[7]),['#b6922f','#982e32','#34538c','#2e6759']);
  assert.ok(boxes.some(b=>b[7]==='#bab8aa'&&b[1]===x&&b[3]>z));
  for(const id of [224,649]){
    const r=D.roads[id],stale={...D,fuyiCourt:null,roads:D.roads.with(id,[...r.slice(0,5),[0,0]])};
    assert.equal(courtPlan(stale),stale);
  }
});

test('19 crosswise cars keep both traffic lanes and all three existing speed controls open',()=>{
  assert.equal(cars.length,19);
  assert.equal(cars.filter(t=>D.qiBays.paint.get(t).samplePaint).length,6);
  const tables=speedHumps(roads,roadIndex(roads).roadH,[])
    .filter(t=>(t.r.i===224||t.r.i===649)&&t.z>543&&t.z<620);
  assert.equal(tables.length,3);
  for(const {r,d} of tables)
    assert.ok(laneMarks(r).every(([a,b])=>a>d+1||b<d-1));
  const rows=[];
  for(const [X,Z,,yaw] of cars){
    const u=X/10,v=Z/10;
    assert.equal(Math.abs(yaw),157);
    assert.ok(Math.abs(u-x)<3&&Math.abs(u-x)>2.59);
    for(const [a,b,w,d] of posts)
      assert.ok(Math.abs(u-a)>2.56+w/2||Math.abs(v-b)>1.09+d/2);
    for(const [a,b] of rows)
      assert.ok(Math.abs(u-a)>5.12||Math.abs(v-b)>2.18);
    rows.push([u,v]);
    for(const t of tables)
      assert.ok(Math.abs(u-t.x)>t.half+2.56||Math.abs(v-t.z)>2.03);
  }
});

for(const compact of [true,false])test('two flush apron joints from 476 and 477 to the southern return in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  for(let z=498.41;z<619.99;z+=.19){
    for(const [i,d,s] of [[649,z+873.04,1],[224,839.6-z,-1]]){
      const [x]=W.at(roads[i],d);
      for(const edge of [4.68,4.702,4.717,4.75,4.81]){
        X.push(x+s*edge);
        Z.push(z);
      }
    }
  }
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,Y] of y.entries()){
    const x=X[i],z=Z[i],h=Y-W.ground(x,z);
    if(i%5)assert.equal(courtLift(x,z),.148);
    assert.ok(Math.abs(h-.148)<.025,[x,z,h].join());
    if(i%5)assert.ok(Math.abs(y[i]-y[i-1])<.012,[x,z,y[i]-y[i-1]].join());
  }
});
