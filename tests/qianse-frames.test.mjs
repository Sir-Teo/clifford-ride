import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {seg} from '../navigation.js';
import {parkRoute,parkBranch,parkPaving,parkPlants,parkLift} from '../park-walk.js';
import {qianseGrove} from '../qianse-grove.js';
import {edgeVerge} from '../qianse-edge.js';
import {frameRings,gardenFrames,underFrame} from '../qianse-frames.js';

W.setData(data);W.prepRoads();
const estate=W.pts(data.estate[0]),garden=W.pts(data.areas[135][1]);
const cells={},posts=[],ties=[],blocks=[];
gardenFrames({...W,buf:m=>cells[m]??=new W.Buf(),V:(...p)=>p,
  box:(...a)=>blocks.push(a),beam:(...a)=>ties.push(a),solid:(...a)=>posts.push(a)});
const distance=(x,z,line)=>Math.min(...line.slice(1).map((p,i)=>seg(x,z,line[i],p)[0]));
const edge=(x,z,ring)=>distance(x,z,[...ring,ring[0]]);
const path=(x,z)=>Math.min(distance(x,z,parkRoute),distance(x,z,parkBranch));

test('the three pitched covers and all their piers match the garden plan',()=>{
  const plans=map.D.sitePlans.filter(([k])=>k==='shelter').map(([,p])=>p);
  assert.deepEqual(plans,frameRings.map(r=>r.map(p=>p.map(n=>Math.round(n*100)/100))));
  assert.deepEqual(plans.map(p=>p.length),[8,8,4]);
  for(const [i,ring] of frameRings.entries()){
    const supports=posts.filter(([x,z])=>W.inside(ring,x,z));
    assert.equal(supports.length,i===2?6:13);
    for(const [x,z] of ring){
      assert.ok(W.inside(estate,x,z)&&edge(x,z,estate)>495);
      assert.ok(W.inside(garden,x,z)&&edge(x,z,garden)>5);
      assert.ok(!data.buildings.some(t=>W.inside(W.pts(t[4]),x,z)));
    }
    for(const [x,z,w,d] of supports)for(const s of [-1,1])for(const t of [-1,1]){
      assert.ok(path(x+s*w/2,z+t*d/2)>(i===2?1.72:2.6));
    }
    for(const [x,z] of [...parkBranch,...parkRoute]){
      assert.ok(!W.inside(ring,x,z));
      assert.ok(edge(x,z,ring)>(i===2?1.49:2.36));
    }
  }
  assert.equal(posts.length,32);
});

test('two cross gables and the south hip agree with the triangulated bearings',()=>{
  const points=ties.flatMap(([,a,b])=>[a,b]);
  for(const [x,z,d] of [[118.1,-430.6,.68],[119.3,-414.6,.68],[111,-423,.45],
    [119.1,-408,.2],[119.5,-391.9,.39],[112,-400.2,.25],[112.8,-372.9,1.6],[111.7,-363.4,3.01]]){
    assert.ok(points.some(([u,y,v])=>y-W.ground(u,v)>4.38&&Math.hypot(x-u,z-v)<d));
  }
  for(const [m,b] of Object.entries(cells)){
    assert.ok(b.nv>0&&b.P.every(Number.isFinite)&&b.I.subarray(0,b.ni).every(i=>i<b.nv));
    for(let i=0;i<b.nv*3;i+=3){
      const [x,y,z]=b.P.subarray(i,i+3);
      assert.ok(W.inside(garden,x,z));
      if(m==='metal')assert.ok(y-W.ground(x,z)>2.75);
      if(m==='pave'&&y>W.ground(x,z))assert.ok(Math.abs(y-W.ground(x,z)-.097)<.001);
    }
  }
  assert.ok(blocks.length>=posts.length*3);
  assert.ok(underFrame(112.7,-423)&&parkPaving(112.7,-423)&&!underFrame(112.7,-426));
  assert.ok(underFrame(119,-405)&&!underFrame(119,-410)&&underFrame(114,-372));
});

test('the new bend clears the tree line and returns to the original north turn',()=>{
  const leg=parkRoute.filter(([,z])=>z>=-479.2&&z< -376.01);
  assert.ok(leg.length>150&&Math.max(...leg.map(([x])=>x))<124.04);
  const Y=p=>W.ground(...p)+parkLift(...p);
  let length=0;
  for(const [i,[x,z]] of leg.entries()){
    assert.ok(W.inside(garden,x,z)&&edge(x,z,garden)>8.62);
    if(z>=-430.62&&z<=-391.95)assert.ok(x>123.22);
    if(!i)continue;
    const a=leg[i-1],d=Math.hypot(x-a[0],z-a[1]);
    assert.ok(Math.abs(Y([x,z])-Y(a))<.047*d);
    length+=d;
  }
  assert.ok(length>105.8&&length<106.1);
  assert.deepEqual(parkRoute[0],[105.99,-564.265]);
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  qianseGrove(items);parkPlants(items);edgeVerge(items);
  for(const {x,z,k} of items)if(k<2&&x>=105&&x<=131&&z>=-440&&z< -361){
    assert.ok(!underFrame(x,z)&&path(x,z)>1.2,x+','+z);
  }
});
