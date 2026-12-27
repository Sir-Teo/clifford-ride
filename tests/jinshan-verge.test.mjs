import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {jinshanVerge,jinshanVergeAt} from '../jinshan-verge.js';

W.setData(data);W.prepRoads();
function build(compact){
  const walls=[],buffers={},solids=[];
  const g={beginPath(){},lineTo(){},closePath(){},fill(){},stroke(){},fillRect(){}};
  const site={...W,walls,mats:{plain:{clone:()=>({})},jinshanGrass:{}},
    cv:(width,height)=>[{width,height},g],tx:c=>c,box(){},beam(){},V:(...p)=>p,
    buf:m=>buffers[m]??=new W.Buf(),solid:(...s)=>solids.push(s)};
  const plants=jinshanVerge(site,W.tunnel,compact);
  return {plants,buffers,walls,solids};
}

test('East cut leaves the Hongfu merge, Jinshan pavement and 500 m sign clear',()=>{
  const full=build(false),small=build(true);
  assert.deepEqual(small.walls,full.walls);
  assert.deepEqual(small.solids,full.solids);
  assert.equal(full.solids.length,1);
  assert.ok(full.walls.length>120);
  for(const {plants,buffers,walls} of [full,small]){
    for(const {x,y,z,k} of plants){
      assert.ok(Number.isFinite(y)&&jinshanVergeAt(x,z));
      assert.ok(W.roadGap(x,z)>2.3);
      if(k===0&&z< -1497&&z> -1510)assert.ok(W.roadGap(x,z)>10);
    }
    for(const [x,z,X,Z] of walls)assert.ok(W.roadGap((x+X)/2,(z+Z)/2)>2.5);
    for(const b of Object.values(buffers))for(let i=0;i<b.nv*3;i+=3){
      const [x,y,z]=b.P.subarray(i,i+3);
      assert.ok(Number.isFinite(y)&&W.roadGap(x,z)>2.35);
    }
    assert.ok(buffers.jinshanStone.nv>150);
    assert.ok(buffers.jinshanGrass.nv>250);
  }
  assert.ok(small.plants.length<full.plants.length);
  assert.equal(jinshanVergeAt(785.9,-1509.4),true);
  assert.equal(jinshanVergeAt(807.1,-1569.2),true);
  assert.equal(jinshanVergeAt(619,-1140),false);
  for(const [x,z] of W.roads[188].p)assert.equal(jinshanVergeAt(x,z),false);
  assert.deepEqual(jinshanVerge({},undefined,true),[]);
});
