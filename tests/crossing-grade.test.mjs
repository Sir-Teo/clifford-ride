import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {parkingHeights} from '../parking-pose.js';
import {obstructedParking} from '../parking-clearance.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice();
// Road, start and finish in metres, maximum incline, maximum crossfall.
const spans=[[717,0,roads[717].len,.155,.05],[713,440,roads[713].len,.115,.025],
  [620,102,138,.12,.02],[558,26,98,.09,.04]];

test('the diagonal car, apron and kerb cut on the lake approach are removed together',()=>{
  const [x,z,,a]=W.D.items.find(([x,z,k])=>k===4&&x===5431&&z===6033);
  const [X,Z,u,v]=W.at(roads[717],0);
  const tail=(x/10-X-2.4*Math.sin(a/100))*(-v)+(z/10-Z-2.4*Math.cos(a/100))*u;
  assert.ok(tail<1.2);
  const blocked=obstructedParking(W.D.items);
  assert.ok(blocked(x,z));
  const cuts=bays=>W.kerbCuts(bays)(x/10,z/10,roads[717],-.05);
  assert.ok(cuts(W.D.bays));
  assert.ok(!cuts(W.D.bays.filter(([x,z])=>!blocked(x,z))));
});

test('the lake junction, 环湖北路 and 景观大道 cross without steps at the centre or edges',()=>{
  for(const [id,start,end,limit,roll] of spans){
    const r=roads[id],h=r.w/2;
    for(let d=start;d<=end;d+=.05){
      const [x,z,u,v]=W.at(r,d);
      const level=(s,t)=>W.ground(x+u*s+v*t,z+v*s-u*t);
      const slope=t=>Math.abs(level(.025,t)-level(-.025,t))/.05;
      assert.ok(slope(0)<limit);
      assert.ok(Math.abs(level(0,h)-level(0,-h))<r.w*roll);
      for(const a of [-h,h])assert.ok(slope(a)<.21);
    }
  }
  const path=roads[713],landing=W.ground(...W.at(roads[717],40.94));
  for(let d=0;d<=3.7;d+=.1)assert.equal(W.ground(...W.at(path,path.len-d)),landing);
  const cuts=W.kerbCuts([]);
  assert.ok(cuts(536,604.2,roads[717],-.05));
  assert.ok(!cuts(535,598.3,roads[717],-.05));
});

for(const compact of [true,false])test('lake crossing and pond bends stay above their banks in '+(compact?'compact':'full'),()=>{
  for(const key of ['road','lane','kerb','pave','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,W.roads.length,...spans.map(([id])=>roads[id]));
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  for(const [id,start,end] of spans){
    const r=roads[id],X=[],Z=[];
    for(let d=start;d<end;d+=.2){
      const [x,z,u,v]=W.at(r,d);
      for(let a=-r.w/2+.15;a<=r.w/2-.15;a+=.25){
        X.push(x+v*a);Z.push(z-u*a);
      }
    }
    const sample=k=>parkingHeights(X,Z,scene,{[k]:W.mats[k]},(x,z)=>W.ground(x,z)-.18);
    // On 环湖北路 the kerb batch also includes 11 mm storm drain covers.
    const inlet=id===620?.012:0;
    const surface=sample(id===713?'pave':id===558?'road':'lane'),bank=sample('kerb');
    for(let i=0;i<X.length;i++){
      const y=W.ground(X[i],Z[i]);
      assert.ok(Math.abs(surface[i]-y-W.roadY(r.c))<.1,id+' surface at '+X[i]+', '+Z[i]);
      assert.ok(surface[i]>y+.01&&surface[i]+inlet>bank[i],id+' clearance at '+X[i]+', '+Z[i]);
    }
  }
});

test('restoring the map preserves the approaches and landing elevations',()=>{
  const samples=[];
  for(const [id,start,end] of spans)for(let d=start;d<end;d+=.25){
    const [x,z]=W.at(roads[id],d);
    samples.push([x,z,W.ground(x,z)]);
  }
  restoreMap(structuredClone(baked));
  for(const [x,z,y] of samples)assert.equal(W.ground(x,z),y);
});
