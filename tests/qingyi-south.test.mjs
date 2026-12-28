import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {qiBay,qiCorner,qiParking,qiPole,qiZebra} from '../qingyi-south.js';
import {roadIndex,blocksTravelLane,seg,spatialHash} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraCrossings} from '../tactile.js';
import {crossingSites} from '../crossing-sites.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {roads,D}=W,r=roads[6],estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const cars=D.qiBays.cars.map(([x,z,,a])=>[x/10,z/10,Math.sin(a/100),Math.cos(a/100)]);

test('the parking pockets are confined to the west approach to the roundabout',()=>{
  for(const [x,z] of [[-307,46],[-199,46],[-199,123],[-307,123]]){
    assert.ok(W.inside(estate,x,z));
    for(let i=0;i<estate.length;i++)assert.ok(seg(x,z,estate[i],estate[(i+1)%estate.length])[0]>500);
  }
  const old={...data,roads:data.roads.with(6,[5,10,1,0,'绿怡南路',[-7128,912,-1856,887]])};
  assert.equal(qiParking(old),old);
  assert.equal(qiParking(D),D);
  const plain=qiParking(data);
  assert.equal(plain.items.length,data.items.length+10);
  assert.equal(plain.roads,data.roads);
  for(let i=0;i<data.items.length;i++)if(plain.items[i]!==data.items[i]){
    for(const [x,z] of [plain.items[i],data.items[i]]){
      assert.ok(W.inside(estate,x/10,z/10));
      assert.ok(x>=-3070&&x<=-1990&&z>=460&&z<=1230);
    }
  }
});

test('both banks leave the lanes clear, including the bumper of the red saloon',()=>{
  assert.equal(cars.length,16);
  assert.equal(cars.filter(([,z])=>z<89).length,11);
  for(const [x,z,s,c] of cars){
    assert.ok(!blocksTravelLane(x,z,roadH,Math.atan2(s,c)));
    assert.ok(Math.abs(c)>.99);
    for(const [u,v] of cars)if(x!==u||v!==z)assert.ok(Math.hypot(x-u,z-v)>2.91);
    for(const [u,v,k] of D.items)if(k<4){
      assert.ok(Math.abs(x-u/10)>1.3||Math.abs(z-v/10)>2.78);
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      const X=x+a*c*1.07+b*s*2.59,Z=z-a*s*1.07+b*c*2.59;
      assert.ok(qiBay(X,Z)&&W.roadGap(X,Z)>.14);
    }
  }
});

test('the two camera positions match a raised triangle strip and an accessible zebra',()=>{
  const marks=zebraCrossings(roads),walk=marks.get(r),cross=[];
  assert.deepEqual(walk,[10,189,247.95,388.15,504.25]);
  for(const [road,ds] of marks)for(const d of ds)cross.push([...W.at(road,d).slice(0,2),road.w/2]);
  const things=spatialHash(8);
  for(const [X,Z,k,a] of D.items){
    const x=X/10,z=Z/10;
    if(k!==2)things.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,k,s:a/100});
  }
  assert.ok(crossingSites(roads,()=>false,things,roadH).get(r)?.includes(qiZebra));
  const humps=speedHumps(roads,roadH,cross),here=humps.filter(t=>t.r===r);
  assert.deepEqual(here.map(t=>t.d),[193.5,184.5,490.5]);
  const t=here.at(-1),lift=humpField(humps);
  assert.ok(t.table&&t.centred&&Math.abs(t.x+222.37)<.01);
  for(const v of [-4.2,-1.4,0,1.4,4.2]){
    assert.equal(lift(...t.point(0,v)),.05);
    assert.equal(lift(...t.point(-1,v)),0);
    assert.equal(lift(...t.point(qiZebra-t.d,v)),0);
  }
});

test('the hanging plate, direction arrow, red hydrant and tree roots stay outside the crossing',()=>{
  const signs=signSites(roads,roadH).filter(t=>t.x>-302&&t.x< -195&&t.z>70&&t.z<105);
  assert.equal(signs.length,1);
  assert.ok(signs[0].meadows);
  assert.deepEqual([signs[0].x,signs[0].z],qiPole);
  const labels=[],solid=[],b=new W.Buf();
  qiCorner({...W,buf:()=>b,cyl(){},box(){},solid:(x,z)=>solid.push([x,z]),
    sign:(t,x,y,z,a,w,h,opt)=>{
      const g=new Proxy({fillText:s=>labels.push(s)},{get:(g,k)=>g[k]??(()=>{})});
      opt.draw(g,180,126);
    }});
  assert.deepEqual(labels,['青怡南路','QINGYI NANLU','康怡雅园']);
  assert.equal(solid.length,4);
  assert.ok(solid.some(([x,z])=>x===-212.16&&z===80.81));
  const [X]=W.at(r,qiZebra);
  for(const [x,z] of solid){
    assert.ok(Math.abs(x-X)>2.15&&W.roadGap(x,z)>2);
    assert.ok(W.inside(estate,x,z));
  }
});

for(const compact of [false,true])test('the painted pockets support all 64 tyre contacts '+(compact?'in compact':'in full'),()=>{
  const X=[],Z=[];
  for(const [x,z,s,c] of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    X.push(x+c*u+s*v);Z.push(z+c*v-s*u);
  }
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  const all=roads.splice(0,roads.length,r);
  try{W.makeRoads([],compact);W.flush(scene)}
  finally{roads.splice(0,roads.length,...all)}
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    assert.ok(qiBay(X[i],Z[i]));
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.146)<.015);
  }
});
