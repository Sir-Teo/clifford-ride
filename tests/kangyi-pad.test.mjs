import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {padLift,padVerge,kangyiPad} from '../kangyi-pad.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground}=W,{nearRoad}=roadIndex(roads);

test('a single low rimmed rectangle with the apron outside its walls',()=>{
  const mesh=new W.Buf(),solids=[];
  kangyiPad({ground,solid:(...p)=>solids.push(p),buf:k=>{assert.equal(k,'plain');return mesh}});
  assert.equal(mesh.ni/3,46);
  assert.equal(solids.length,1);
  const [cx,cz,w,d]=solids[0];
  assert.ok(Math.abs(cx+664.2)<.001&&Math.abs(cz-606.5)<.001);
  assert.ok(Math.abs(w-7.6)<.001&&Math.abs(d-10.2)<.001);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(i*3,i*3+3);
    assert.ok(nearRoad(x,z).e>1.1);
    const h=y-ground(x,z);
    assert.ok(h>=-.081&&h<.8);
    if(z>611.61&&h>0)assert.ok(Math.abs(h-.082)<.001);
  }
  assert.equal(padLift(-664,612.37,ground),.082);
  assert.equal(padLift(-664,613.86,ground),0);
  assert.equal(padLift(-659.5,606,ground),0);
  assert.equal(padLift(-664.2,595,()=>assert.fail('bounds check')),0);
  for(const i of [1097,1104]){
    const {p}=roads[i];
    for(let j=1;j<p.length;j++){
      const [x,z]=p[j-1],[u,v]=p[j];
      for(let t=0;t<=1;t+=.01)assert.equal(padLift(x+(u-x)*t,z+(v-z)*t,ground),0);
    }
  }
});

test('move only three trunks and keep the walk from 1104 to 1097 clear',()=>{
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  const originals=plants.map(t=>({...t}));
  padVerge(plants);
  const moved=plants.filter((t,i)=>t.x!==originals[i].x||t.z!==originals[i].z);
  assert.equal(moved.length,3);
  for(const t of moved){
    assert.ok(nearRoad(t.x,t.z).e>1.8);
    for(const q of plants)if(q!==t&&q.k<2)assert.ok(Math.hypot(t.x-q.x,t.z-q.z)>1.3);
  }
  for(const {x,z} of plants){
    assert.equal(padLift(x,z,ground),0);
    if(z>595&&z<615)assert.ok(Math.abs(x+659.5)>.7);
  }
});
