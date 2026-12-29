import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {circleBays,circleCut,circleLift,circleVerge} from '../avenue-circle-bays.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),{roadH}=roadIndex(roads);

test('only the northwest outer kerb opens, with a clear approach from 7',()=>{
  assert.ok(circleCut(119,-186,55.4));
  assert.ok(!circleCut(119,-170,67));
  for(const i of [6,7,8,119]){
    const r=roads[i];
    for(let d=.4;d<r.len;d+=.5){
      const [x,z,u,v]=W.at(r,d);
      for(const offset of [-.46,0,.46]){
        const X=x-v*offset*r.w,Z=z+u*offset*r.w;
        assert.equal(circleLift(X,Z),0);
        if(!offset)assert.equal(circleCut(i,X,Z),false);
      }
    }
  }
});

for(const compact of [false,true])test('parking, shade and tyre heights in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),walls=[],items=W.D.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  circleVerge(items);
  const fixtures=items.filter(t=>t.x< -150&&t.x> -215&&t.z>=19&&t.z<95&&t.k!==2);
  let cars,triangles=0;
  for(const k of ['lane','kerb','pave','road','paint','plain','hedge'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,...[6,7,8,119].map(i=>roads[i]));
    W.makeRoads([],compact);
    cars=circleBays({...W,walls,box(m,x,y,z,w,h,d){
      assert.ok([x,y,z,w,h,d].every(Number.isFinite));
      triangles+=12;
    }},compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  assert.equal(cars.length,18);
  assert.ok(triangles<(compact?530:770));
  const X=[],Z=[];
  for(const [x,z,u,v] of walls)assert.ok(W.roadGap(x,z)>4&&W.roadGap(u,v)>4);
  for(const {x,z,s} of cars){
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const a of [-2.6,2.6])for(const b of [-1.2,1.2]){
      const u=x+a*Math.sin(s)+b*Math.cos(s),v=z+a*Math.cos(s)-b*Math.sin(s);
      assert.equal(circleLift(u,v),.137);
      assert.ok(W.roadGap(u,v)>2.5);
    }
    for(const p of fixtures){
      const dx=p.x-x,dz=p.z-z;
      const d=Math.abs(dx*Math.sin(s)+dz*Math.cos(s)),h=Math.abs(dx*Math.cos(s)-dz*Math.sin(s));
      assert.ok(d>3.31||h>1.7);
    }
    for(const a of [-1.35,1.35])for(const b of [-.82,.82]){
      X.push(x+a*Math.sin(s)+b*Math.cos(s));Z.push(z+a*Math.cos(s)-b*Math.sin(s));
    }
  }
  const ground=parkingHeights(X,Z,scene,W.mats,W.ground);
  const errors=ground.map((y,i)=>Math.abs(y-W.ground(X[i],Z[i])-.137));
  assert.ok(Math.max(...errors)<.008,String(Math.max(...errors)));
});
