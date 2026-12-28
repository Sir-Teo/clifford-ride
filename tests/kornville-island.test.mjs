import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {islandPlan,islandLift,islandGarden,islandFloor} from '../kornville-island.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH,nearRoad}=roadIndex(roads),estate=W.pts(data.estate[0]);
const {islandCars}=D.kornvilleEntry,batch=new W.Buf(),solids=[],plates=[];
const inside=(x,z)=>assert.ok(x>=-548&&x<=-495&&z>=692&&z<=757&&W.inside(estate,x,z),[x,z].join());
const rotate=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
const site={...W,buf:()=>batch,solid:(...t)=>solids.push(t),sign:(...t)=>plates.push(t),cyl:(k,x,y,z,r)=>{
  inside(x-r,z-r);inside(x+r,z+r);
},box:(k,x,y,z,w,h,d,c,a=0)=>{
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])inside(...rotate(x,z,a,u,v));
}};
islandGarden(site);
islandFloor(site);

test('the two private drives turn inside the villa rail, with no route through the gate',()=>{
  for(const x of [-548,-495])for(const z of [692,757]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>150);
  }
  for(let i=0;i<batch.nv;i++)inside(batch.P[i*3],batch.P[i*3+2]);
  assert.deepEqual(plates.map(t=>t.at(-1).draw.name),['straightAhead','speed20']);
  const rail=solids.filter(([x,z,w,d])=>x===-502.74&&d===.455);
  assert.equal(rail.length,5);
  const gate=solids.find(([x,z,w])=>x===-502.74&&w===.168);
  assert.ok(Math.abs(gate[1]-gate[3]/2-727.81)<1e-6);
  let end=gate[1]+gate[3]/2;
  for(const [x,z,w] of rail){
    assert.ok(Math.abs(z-w/2-end)<1e-6);
    end=z+w/2;
  }
  assert.ok(end>753&&nearRoad(-502.74,730.49).e>5);
  assert.deepEqual(roads[1099].p.at(-1),[-515.3,710.7]);
  assert.deepEqual(roads[1104].p.at(-1),[-514.2,745.9]);
  assert.equal(islandLift(-499.64,734.29),.042);
  assert.equal(islandPlan(D),D);
  const stale={...D,kornvilleEntry:{innerCars:[]},roads:roads.with(1099,[])};
  assert.equal(islandPlan(stale),stale);
});

test('two dark cars sit inside the gate and the silver saloon clears the apron',()=>{
  const occupied=obstructedParking(D.items);
  const silver=D.fuyiCourt.cars.find(([x,z])=>x===-4963&&z===7232);
  assert.ok(silver&&!occupied(silver[0],silver[1]));
  assert.equal(islandCars.length,2);
  for(const t of islandCars){
    const [x,z,,a]=t;
    assert.ok(D.qiBays.paint.get(t).c.every(c=>c<.08));
    assert.ok(!occupied(x,z)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const u of [-1.07,1.07])for(const v of [-2.56,2.56]){
      const [X,Z]=rotate(x/10,z/10,a/100,u,v);
      inside(X,Z);
      assert.ok(X< -503.12);
      assert.equal(islandLift(X,Z),.115);
    }
  }
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  for(const {x,z} of plants)if(x>=-536&&x<=-495&&z>708&&z<746)
    assert.equal(islandLift(x,z),0,[x,z].join());
});

for(const compact of [true,false])test('the poured loop, private tyres and gate cut follow the '+(compact?'compact':'full')+' mesh',()=>{
  const X=[],Z=[],scene=new T.Scene();
  function add(x,z){X.push(x);Z.push(z)}
  for(let x=-534.24;x< -495.86;x+=.207)for(let z=708.7;z<745.94;z+=.161)if(islandLift(x,z)>.11)add(x,z);
  for(const [x,z,,a] of islandCars)for(const u of [-.89,.89])for(const v of [-1.61,1.61])
    add(...rotate(x/10,z/10,a/100,u,v));
  for(const k of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  const heights=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of heights.entries()){
    const x=X[i],z=Z[i],h=islandLift(x,z);
    // The two existing private drive caps are higher than the court.
    const cap=x< -512&&(z<713||z>742);
    assert.ok(h>.11&&Math.abs(y-W.ground(x,z)-h)<(cap?.03:.012),[x,z,h,y-W.ground(x,z)].join());
  }
});
