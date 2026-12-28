import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {blocksTravelLane,roadIndex,seg} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {vergePlan,vergeRoots,vergeBay} from '../qingyi-verge.js';

W.setData(data);
W.prepRoads();
const {roads,D}=W,r=roads[6],estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const {cars,roots}=D.qiVerge;

test('The north shoulder between 福怡路 and 青怡路 fits only the internal row and retains all trees',()=>{
  const old={...D,qiVerge:null,items:data.items};
  const now=vergePlan(old);
  assert.equal(vergePlan(D),D);
  const changed={...old,items:old.items.filter(t=>t[0]!==-4431)};
  assert.equal(vergePlan(changed),changed);
  assert.equal(now.items.length,old.items.length+9);
  for(const [i,t] of now.items.entries())if(t!==old.items[i]){
    for(const [x,z] of [t,old.items[i]].filter(Boolean)){
      assert.ok(x>=-4513&&x<=-3707&&z>=750&&z<=862,[x,z].join());
      assert.ok(W.inside(estate,x/10,z/10));
      for(const [j,a] of estate.entries())assert.ok(seg(x/10,z/10,a,estate[(j+1)%estate.length])[0]>420);
    }
  }
  assert.equal(roots.length,4);
  assert.ok(roots.every(t=>D.items.includes(t)));
  assert.equal(cars.length,13);
  for(const [i,t] of cars.entries()){
    const [X,Z,,a]=t;
    assert.ok(D.items.includes(t)&&D.qiBays.paint.has(t));
    assert.ok(!blocksTravelLane(X/10,Z/10,roadH,a/100));
    if(i)assert.ok(X-cars[i-1][0]>=30);
    for(const [x,z,k] of D.items)if(k<4)assert.ok(Math.abs(x-X)>14||Math.abs(z-Z)>28,[x,z,k,X,Z].join());
    for(const u of [-1.12,1.12])for(const v of [-2.56,2.56]){
      const x=X/10+u,z=Z/10+v;
      assert.ok(vergeBay(x,z)&&W.roadGap(x,z)>.16);
    }
  }
});

test('All root fans meet the slope behind the kerb. Their ridges stay above the earth',()=>{
  const mesh=new W.Buf();
  vergeRoots({...W,buf:()=>mesh},roots);
  assert.equal(mesh.ni/3,2104);
  const spans=roots.map(()=>[1,-1]);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(i*3,i*3+3),h=y-W.ground(x,z);
    const j=roots.findIndex(([X,Z])=>Math.hypot(x-X/10,z-Z/10)<1.96);
    assert.ok(j>=0&&W.inside(estate,x,z)&&W.roadGap(x,z)>5.92);
    spans[j][0]=Math.min(spans[j][0],h);
    spans[j][1]=Math.max(spans[j][1],h);
    assert.ok(Math.abs(Math.hypot(...mesh.N.subarray(i*4,i*4+3))/127-1)<.01);
  }
  for(const [bottom,top] of spans)assert.ok(bottom<-.04&&top>.26&&top<.53);
});

for(const compact of [false,true])test('The 26 stalls support the tyres and keep both drains clear, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const k of ['road','lane','pave','kerb','paint','plain'])W.mats[k]=new T.MeshBasicMaterial();
  const all=roads.splice(0,roads.length,r);
  try{W.makeRoads([],compact);W.flush(scene)}
  finally{roads.splice(0,roads.length,...all)}
  const X=[],Z=[];
  for(const [x,z] of cars)for(const u of [-.96,.96])for(const v of [-1.68,1.68]){
    X.push(x/10+u);Z.push(z/10+v);
  }
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.146)<.016);
  const grates=[];
  W.streetDrains(r,W.kerbCuts([]),(_,point,d,side)=>{
    if(side>0||d<280||d>320)return;
    grates.push(d);
    for(const u of [-.425,.425])for(const v of [.04,.59]){
      const [x,,z]=point(u,v);
      assert.ok(vergeBay(x,z));
      for(const [X,Z] of cars)assert.ok(Math.abs(X/10-x)>1.26||Math.abs(Z/10-z)>2.65);
    }
  },compact);
  assert.deepEqual(grates,[292.5,316.5]);
});
