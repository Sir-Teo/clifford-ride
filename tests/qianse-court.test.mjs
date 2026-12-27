import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtVerge,courtEntrance,columns} from '../qianse-court.js';
import {qianseGrove} from '../qianse-grove.js';
import {inQiansePlaza} from '../qianse.js';
import {parkRoute} from '../park-walk.js';

W.setData(data);W.prepRoads();
const cells={},cylinders=[],solids=[],walls=[],panels=[],boxes=[];
const noop=()=>{};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]??noop});
courtEntrance({...W,walls,mats:{},cv:()=>[null,ctx],tx:()=>null,buf:k=>cells[k]??=new W.Buf(),
  cyl:(...v)=>cylinders.push(v),solid:(...v)=>solids.push(v),
  box:(...v)=>boxes.push(v),sign:(...v)=>{panels.push(v);v.at(-1).draw(ctx,900,240)}});

test('seven pillars hold a level lintel across six clear openings on a slope',()=>{
  const bases=cylinders.filter(c=>c[4]===.461);
  assert.equal(bases.length,7);
  assert.equal(columns.length,7);
  assert.equal(cylinders.filter(c=>c[4]===.243).length,7);
  for(const [i,[x,z]] of columns.entries()){
    assert.ok(inQiansePlaza(x,z));
    assert.ok(Math.abs(bases[i][2]-W.ground(x,z)-.005)<1e-6);
    assert.ok(solids.some(([u,v])=>u===x&&v===z));
    if(i){
      const [u,v]=columns[i-1];
      assert.ok(Math.hypot(x-u,z-v)-.922>1.39);
    }
  }
  assert.equal(new Set(boxes.filter(b=>b[4]===.71).map(b=>b[2])).size,1);
  assert.ok(walls.length>35&&walls.every(([x,z])=>x>124&&W.roadGap(x,z)>2.5));
  assert.equal(panels.length,1);
  assert.ok(panels[0][1]>131&&panels[0][4]===-Math.PI/2);
  for(const b of Object.values(cells)){
    assert.ok(b.ni>0);
    for(const arr of [b.P,b.U])assert.ok(arr.every(Number.isFinite));
  }
});

test('palms, shade trees and parked scooters frame the plaza without cutting the entrance',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  qianseGrove(items);
  const before=items.length;
  courtVerge(items);
  assert.equal(items.length-before,11);
  assert.equal(items.slice(before).filter(t=>t.k===1).length,8);
  assert.equal(items.slice(before).filter(t=>t.k===5).length,2);
  for(const {x,z} of items){
    assert.ok(!inQiansePlaza(x,z),x+','+z);
    if(z<-268||z>-245||x<103||x>134)continue;
    assert.ok(x>106.48||Math.abs(z+256.8)>5.8);
    if(x>126)assert.ok(Math.hypot(x-120,z+256.8)>13.18);
    assert.ok(parkRoute.every(([u,v])=>Math.hypot(u-x,z-v)>2));
  }
});
