import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {pathBends} from '../path-bends.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),turns=[[312,1],[312,2],[710,3],[711,4],[712,10],
  [718,1],[784,1],[784,5],[1089,20],[1090,3],[1091,22]];
const paths=[...new Set(turns.map(([i])=>roads[i]))];

test('switchbacks keep the straight sections and both sides turn without folded triangles',()=>{
  const area=([x,z],[a,b],[c,d])=>(a-x)*(d-z)-(b-z)*(c-x);
  for(const r of roads.filter(r=>r.c>=8)){
    const distances=r.L.slice(),rows=pathBends(r,distances);
    assert.equal(Boolean(rows),paths.includes(r));
    const ends=distances.filter(d=>!rows?.has(d));
    assert.deepEqual(ends,r.L.filter((d,j)=>!turns.some(([i,k])=>r.i===i&&j===k)));
    for(let i=1;i<distances.length;i++){
      const a=distances[i-1],b=distances[i];
      assert.ok(a<b);
      if(!rows?.has(a)||!rows.has(b)||b-a>5)continue;
      const [p,q]=rows.get(a),[u,v]=rows.get(b);
      assert.ok(area(p,u,v)>0&&area(p,v,q)>0);
    }
  }
});

for(const compact of [true,false])test('all 11 switchbacks cover both path edges in '+(compact?'compact':'full'),()=>{
  for(const k of ['road','lane','pave','paint','kerb','plain'])W.mats[k]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,W.roads.length,...paths);
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  // Sample across each arm right up to 2 cm from the mapped edges.
  for(const [id,j] of turns){
    const r=roads[id],X=[],Z=[];
    for(let k=-115;k<=115;k++){
      const [x,z,u,v]=W.at(r,r.L[j]+k*.05);
      for(let side=-10;side<=10;side++){
        const o=side*(r.w/2-.02)/10;
        X.push(x-v*o);Z.push(z+u*o);
      }
    }
    const Y=parkingHeights(X,Z,scene,{pave:W.mats.pave},W.ground);
    assert.ok(Y.every((y,i)=>y>W.ground(X[i],Z[i])+.03),'path '+id+' bend '+j);
  }
});
