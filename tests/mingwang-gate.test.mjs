import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {plazaLevel} from '../mingwang-site.js';
import {linkRings} from '../mingwang-links.js';
import {birdCourt,courtRail} from '../mingwang-sculpture.js';
import {linkReturns,wonderlandLink,parkingEntry} from '../mingwang-gate.js';

W.setData(data);
W.prepRoads();

function scene(compact){
  const labels=new Set(),solids=[],batches={},night=[],mats={white:new MeshStandardMaterial()};
  const noop=()=>{},g=new Proxy({fillText:s=>labels.add(s),measureText:()=>({width:12})},
    {get:(o,k)=>o[k]??noop});
  const site={...W,compact,night,mats,buf:m=>batches[m]??=new W.Buf(),
    box:noop,solid:(...args)=>solids.push(args),cyl:noop,
    sign:(t,x,y,z,a,w,h,o)=>o.draw?.(g,800,324)};
  wonderlandLink(site);
  assert.equal(solids.length,0);
  linkReturns(site);
  parkingEntry(site);
  birdCourt(site);
  courtRail(site);
  return {labels,solids,batches,night,mats};
}
const full=scene(false),compact=scene(true);

test('Wonderland II flowers on the street face leave both glazed ends and the fire passage clear',()=>{
  const [, , [right,z],[left]]=linkRings[0];
  for(const {labels,batches,night,mats} of [full,compact]){
    assert.deepEqual([...labels],['祈福缤纷世界','CLIFFORD','WONDERLAND','II','5']);
    assert.ok(night.some(([m,n])=>m===mats.mingPetals&&n>0));
    const {nv,P}=batches.mingPetals;
    assert.ok(nv>2000);
    for(let i=0;i<3*nv;i+=3){
      assert.ok(P[i]>left+4&&P[i]<right-4);
      assert.ok(P[i+1]>plazaLevel+5.3&&P[i+1]<44.7);
      assert.ok(P[i+2]>z&&P[i+2]<z+1.1);
    }
  }
});

test('both modes keep the booth, rounded planters, stone balls and sloping rail out of traffic',()=>{
  assert.deepEqual(compact.solids,full.solids);
  assert.equal(full.solids.filter(q=>q[2]===.431).length,21);
  assert.ok(full.solids.some(([x,z])=>x===722.5&&z===-629.39));
  for(const [x,z,w,d,a=0] of full.solids){
    const c=Math.cos(a),s=Math.sin(a);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const gap=W.roadGap(x+u*c+v*s,z-u*s+v*c);
      assert.ok(gap>.7,`${x},${z} gap ${gap}`);
    }
  }
  for(const key of ['metal','dquFoliage']){
    assert.ok(compact.batches[key].nv>1000);
    assert.ok(compact.batches[key].nv<full.batches[key].nv);
  }
});

test('616 warning band and centre dashes follow the lane at paint height',async()=>{
  const {garageReader}=await import('../mingwang-ramp.js');
  const marks=[],boxes=[];
  garageReader({...W,box:(...a)=>boxes.push(a),solid(){},
    buf:m=>({quad:(...a)=>{if(m==='plain')marks.push(a.slice(0,4))}})});
  assert.equal(marks.length,19);
  assert.ok(boxes.length<=16);
  for(const quad of marks)for(const [x,y,z] of quad){
    assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(7)-.022)<.001);
    assert.ok(W.roadGap(x,z)<0);
  }
});
