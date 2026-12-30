import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {blueMoped,jointZebra,junctionGate,junctionLift,junctionPlan} from '../qingyi-junction.js';
import {cruiseRoad,blocksTravelLane,roadIndex,seg,spatialHash} from '../navigation.js';
import {crossingSites} from '../crossing-sites.js';
import {warningStrip} from '../tactile.js';
import {parkingHeights} from '../parking-pose.js';
import {restoreMap} from '../map-snapshot.js';
import {roadFollower} from '../follower.js';
import {motorRoad} from '../traffic-turns.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[6],{roadH}=roadIndex(roads);
const {cars}=D.qiJunction,estate=W.pts(data.estate[0]);
const near=(x,z)=>x>=-377&&x<=-295&&z>=75&&z<=109;

test('the crossing and gate stay inside the estate and fit only these two arms of 青怡路',()=>{
  for(const x of [-377,-295])for(const z of [75,109]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>400);
  }
  const wrong={...D,qiJunction:false,roads:D.roads.with(85,[7,5.5,0,0,'',[-3201,899]])};
  assert.equal(junctionPlan(wrong),wrong);
  assert.equal(junctionPlan(D),D);
  const again=junctionPlan({...D,qiJunction:false,items:data.items});
  for(const [j,t] of again.items.entries())if(t!==data.items[j]){
    for(const [x,z] of [t,data.items[j]].filter(Boolean))assert.ok(near(x/10,z/10));
  }
});

test('both maps route across the junction, motor traffic stays on 绿怡南路',()=>{
  const baked=restoreMap(structuredClone(map));
  assert.deepEqual(baked.roads[6],r);
  for(const network of [roads,baked.roads]){
    const advance=roadFollower(network),main=network[6],d=main.L[6];
    for(const dir of [-1,1])for(const i of [85,479]){
      const arm=network[i],exit=i===85?arm.len:0;
      assert.deepEqual(main.p[6],i===85?arm.p.at(-1):arm.p[0]);
      const f={r:main,d:d-dir,dir};
      assert.ok(advance(f,1.1,q=>q.i===i&&cruiseRoad(q),()=>0));
      assert.equal(f.r.i,i);
      assert.equal(f.d,exit);
      const g={r:arm,d:exit,dir:-f.dir};
      assert.ok(advance(g,.1,q=>q.i===6&&cruiseRoad(q),()=>0));
      assert.equal(g.r.i,6);
      assert.equal(g.d,d);
      const car={r:main,d:d-dir,dir,rider:false};
      assert.ok(advance(car,1.1,motorRoad,()=>0));
      assert.equal(car.r.i,6);
    }
  }
});

test('both tactile aprons lead to a walkable crossing clear of the parked row',()=>{
  const things=spatialHash(16),cut=W.kerbCuts(D.bays);
  const [X,Z]=W.at(r,jointZebra);
  for(const [u,v,k,a] of D.items){
    const x=u/10,z=v/10;
    if(k!==2)things.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,k,s:a/100});
    if(k===4)assert.ok(Math.hypot(x-X,z-Z)>9.6);
  }
  assert.ok(crossingSites(roads,()=>false,things,roadH).get(r)?.includes(jointZebra));
  for(const s of [-1,1])assert.ok(warningStrip(r,jointZebra,s,cut,()=>false));
  assert.equal(cars.length,6);
  for(const [x,z,,a] of cars){
    assert.ok(!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const [X,Z,k] of D.items)if(k<4)assert.ok(Math.abs(X-x)>14||Math.abs(Z-z)>28);
    for(const s of [-1,1])for(const t of [-1,1])assert.equal(junctionLift(x/10+s*1.16,z/10+t*2.57),.146);
  }
});

test('two basket bikes, moped, posts and open leaves keep separate foot and vehicle openings',()=>{
  const solids=[],b=new W.Buf(),box=()=>{},cyl=()=>{};
  junctionGate({...W,buf:()=>b,box,cyl,solid:(...t)=>solids.push(t)});
  assert.equal(solids.filter(t=>t[2]===1.75).length,2);
  assert.equal(solids.filter(t=>t[3]===3.67).length,2);
  assert.equal(solids.filter(t=>t[2]===.58).length,3);
  assert.ok(b.nv>1500);
  for(const [x,z,w,d,yaw=0] of [...solids,[blueMoped.x,blueMoped.z,.63,1.97,blueMoped.s]]){
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),half=(c*w+s*d)/2;
    assert.ok(near(x,z));
    assert.ok(Math.abs(x+313.25)>2.8+half);
    assert.ok(Math.abs(x+318.88)>1+half);
  }
});

for(const compact of [false,true])test('drive, footway and tyres have continuous support '+(compact?'in compact':'in full'),()=>{
  const X=[],Z=[];
  for(const [x,z] of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    X.push(x/10+u);Z.push(z/10+v);
  }
  for(const x of [-314.9,-313.27,-311.67,-318.83])for(let z=94.59;z<105.9;z+=.24){X.push(x);Z.push(z)}
  const scene=new T.Scene();
  for(const k of ['road','lane','pave','kerb','paint','plain'])W.mats[k]=new T.MeshBasicMaterial();
  const all=roads.splice(0,roads.length,r,roads[85],roads[480]);
  try{W.makeRoads([],compact);W.flush(scene)}
  finally{roads.splice(0,roads.length,...all)}
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const h=junctionLift(X[i],Z[i]);
    assert.equal(h,i<24 ? .146 : .151);
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-h)<.018,[i,X[i],Z[i],y].join());
  }
});

test('the north gate connects 青怡路 to both directions of 鸿福路 in both maps',()=>{
  for(const network of [roads,restoreMap(structuredClone(map)).roads]){
    const advance=roadFollower(network),main=network[67],arm=network[92];
    const j=main.p.findIndex(([x,z])=>x===arm.p.at(-1)[0]&&z===arm.p.at(-1)[1]);
    assert.ok(j>0&&j<main.p.length-1);
    const d=main.L[j];
    for(const dir of [-1,1]){
      const f={r:main,d:d-dir,dir};
      assert.ok(advance(f,1.1,q=>q.i===92&&cruiseRoad(q),()=>0));
      assert.equal(f.r.i,92);
      assert.equal(f.d,arm.len);
      assert.equal(f.dir,-1);
    }
    const g={r:arm,d:arm.len,dir:1};
    assert.ok(advance(g,.1,q=>q.i===67&&cruiseRoad(q),()=>0));
    assert.equal(g.r.i,67);
    assert.equal(g.d,d);
  }
});

test('the hydrant sits on the high kerb in front of the roadside tree',()=>{
  const boxes=[],poles=[],solids=[],b=new W.Buf();
  junctionGate({...W,buf:()=>b,box:(...a)=>boxes.push(a),cyl:(...a)=>poles.push(a),solid:(...a)=>solids.push(a)});
  const [x,z]=solids.find(([, ,w,d])=>w===.42&&d===.29);
  const pad=boxes.find(([k,u,,v])=>k==='kerb'&&u===x&&v===z);
  const top=pad[2]+pad[5];
  assert.ok(Math.abs(top-W.ground(x,z)-junctionLift(x,z))<1e-6);
  assert.ok(poles.some(([,u,y,v,r])=>u===x&&v===z&&r===.199&&y>top));
  assert.ok(D.items.some(([X,Z,k])=>!k&&Math.abs(X/10-x)<.15&&Z/10-z>1&&Z/10-z<1.4));
  assert.ok(cars.every(([X,Z])=>Math.abs(X/10-x)>1.45||Math.abs(Z/10-z)>2.9));
});

test('two weighted posts flank the three iron covers at the hatched drive',()=>{
  const boxes=[],poles=[],lids=[],b=new W.Buf();
  junctionGate({...W,box:(...p)=>boxes.push(p),cyl:(...p)=>poles.push(p),solid:()=>{},
    buf:k=>k==='laneIron'?{quad:(...p)=>lids.push(p)}:b});
  assert.equal(lids.length,3);
  for(const lid of lids)for(const [x,y,z] of lid.slice(0,4)){
    const clearance=y-W.ground(x,z)-junctionLift(x,z);
    assert.ok(clearance>0&&clearance<.02);
  }
  for(const x of [-317.45,-309.68]){
    const base=boxes.find(([,u,,z,w,,d])=>u===x&&z===95.09&&w===.38&&d===.38);
    assert.ok(base);
    const bands=poles.filter(([,u,,z,,,colour])=>u===x&&z===95.09&&colour==='#e7ae24');
    assert.equal(bands.length,2);
    assert.ok(Math.abs(bands[0][2]-base[2]-base[5])<1e-6);
    assert.ok(bands[1][2]>bands[0][2]+bands[0][5]);
  }
});
