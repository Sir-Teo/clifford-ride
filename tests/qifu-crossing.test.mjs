import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {signSites} from '../street-signs.js';
import {carLow} from '../models.js';
import {obstructedParking} from '../parking-clearance.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {qifuCrossingPlan,qifuCrossing,crossingLift} from '../qifu-crossing.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),ring=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const check=(x,z)=>assert.ok(W.inside(ring,x,z),[x,z].join());
const cars=W.D.items.filter(([x,z,k])=>x>=-1680&&x<=-1340&&z> -2782&&z< -2060&&k===4)
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));

test('the 青怡六街 crossing keeps every car and tree inside 祈福新邨',()=>{
  const graded=new Set(),d=qifuCrossingPlan(data,graded);
  assert.equal(qifuCrossingPlan(d,graded),d);
  for(const id of [7,8,78,594]){
    const bad={...data,roads:data.roads.with(id,data.roads[22])};
    assert.equal(qifuCrossingPlan(bad,graded),bad);
  }
  assert.deepEqual([...graded],[d.qifuTurn]);
  assert.deepEqual(d.bays[260],[-1673,-2579,0]);
  assert.deepEqual(d.items[323],[-1673,-2579,4,0]);
  assert.deepEqual(d.items.map(t=>t[2]),data.items.map(t=>t[2]));
  for(const [i,t] of d.items.entries())if(t!==data.items[i]){
    for(const [x,z] of [t,data.items[i]])check(x/10,z/10);
  }
  const blade=signSites(roads,roadH).find(t=>t.name==='青怡六街'&&t.x> -150);
  assert.ok(blade.z> -236&&blade.z< -232);
  check(blade.x,blade.z);
});

test('all 49 vehicles clear the through lanes, the entrance and the yellow crossing',()=>{
  assert.equal(cars.length,49);
  const blocked=obstructedParking(W.D.items);
  for(const {x,z,s} of cars){
    assert.equal(blocked(Math.round(10*x),Math.round(10*z)),false);
    assert.equal(blocksTravelLane(x,z,roadH,s),false);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const a=x+u*Math.sin(s)+v*Math.cos(s),b=z+u*Math.cos(s)-v*Math.sin(s);
      check(a,b);
      assert.ok(W.roadGap(a,b)>.1,[x,z,a,b].join());
      assert.ok(b< -254||b> -240.5);
      assert.ok(Math.abs(b+229.57)>1.18);
    }
  }
  for(const x of [-164,-158,-149.5,-140,-134.8]){
    assert.equal(crossingLift(x,-248),.108);
    assert.equal(crossingLift(x,-243.9),0);
  }
});

for(const compact of [true,false])test('paint, planting and tyre support in '+(compact?'compact':'full'),()=>{
  const bs={},solid=[];
  const site={...W,buf:k=>bs[k]??=new W.Buf(),solid:(...p)=>solid.push(p),
    V:(x,y,z)=>new T.Vector3(x,y,z),beam(){},box:(m,x,y,z)=>check(x,z),cyl:(m,x,y,z)=>check(x,z)};
  qifuCrossing(site);
  for(const b of Object.values(bs))for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    check(x,z);
    assert.ok(Number.isFinite(y));
  }
  assert.equal(bs.laneIron.nv,20);
  assert.equal(bs.plain.nv>0,true);
  for(const [x,z,w,d] of solid)for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){
    check(X,Z);
    assert.ok(W.roadGap(X,Z)>.1,[X,Z].join());
  }
  const scene=new T.Scene();
  for(const k of ['road','lane','kerb','pave','plain','paint'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,...[7,8,78,594].map(i=>roads[i]));
    W.makeRoads([W.D.qifuTurn],compact);
    qifuCrossing({...site,buf:(k,x,z)=>W.mats[k]?W.buf(k,x,z):bs[k]});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const tyres=[],m=new Float32Array(cars.length*16);
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a:cars,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(m,i*16);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  const gap=tyres.map((t,i)=>Math.abs(t.y-y[i]));
  const above=tyres.map((t,i)=>y[i]-W.ground(t.x,t.z));
  assert.equal(gap.length,196);
  assert.ok(Math.max(...gap)<.006,'worst gap '+Math.max(...gap));
  assert.ok(Math.min(...above)>.08&&Math.max(...above)<.15,[Math.min(...above),Math.max(...above)].join());
});
