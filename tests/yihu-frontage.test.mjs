import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {yihuLow,yihuDoors} from '../yihu-low.js';
import {yihuTerraces} from '../yihu-terraces.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex([W.roads[19]]);
const sites=W.D.shore.sites;
function draw(compact){
  const items=[],lamps=[],mats={},batches={},noop=()=>{};
  const env={compact,items,mats,ground:W.ground,lin:W.lin,roads:W.roads,
    box:noop,buf:k=>batches[k]??=new W.Buf(),
    cyl:(m,x,y,z,r,h)=>{
      assert.ok([x,y,z,r,h].every(Number.isFinite)&&r>0&&h>0);
      if(m==='white'&&r===.247)lamps.push([x,y,z]);
    }};
  for(const s of sites){
    yihuLow(env,s);
    yihuTerraces(env,s,items);
  }
  return {items,mats,batches,lamps};
}

test('Yihu clear panels, lanterns and planting agree across rendering profiles',()=>{
  const high=draw(false),low=draw(true);
  assert.deepEqual(low.items,high.items);
  assert.deepEqual(low.lamps,high.lamps);
  assert.ok(low.lamps.length>1&&low.lamps.length<10);
  for(const {batches,mats} of [high,low]){
    const m=mats.yihuBalustrade;
    assert.ok(m.transparent&&!m.depthWrite&&m.opacity>0&&m.opacity<.5);
    assert.ok(batches.yihuBalustrade.nv>=14*6*3*4);
    for(const q of Object.values(batches)){
      assert.ok(q.P.subarray(0,3*q.nv).every(Number.isFinite));
      assert.ok(q.I.subarray(0,q.ni).every(i=>i<q.nv));
    }
  }
});

test('the garden strip clears the road and the fourteen intercom approaches',()=>{
  const {items}=draw(true);
  const doors=sites.flatMap(s=>yihuDoors(s,W.ground).map(d=>({...d,a:s.a})));
  assert.ok(items.length>400);
  for(const {x,z,y,s,k} of items){
    assert.equal(k,2);
    assert.ok(nearRoad(x,z).e>.48);
    assert.ok(y>=W.ground(x,z)-.121);
    for(const d of doors){
      const gap=Math.abs((x-d.x)*Math.cos(d.a)+(z-d.z)*Math.sin(d.a));
      if(Math.abs(z-d.z)>5)continue;
      assert.ok(gap>1.21+s*.36);
    }
  }
});

test('yellow garden-edge paint stays inside the kerb over terrain changes',()=>{
  const {batches:{white,kerb}}=draw(true);
  assert.ok(kerb.nv>2800);
  let count=0;
  for(let i=0;i<white.nv;i++){
    const [x,y,z]=white.P.subarray(3*i,3*i+3);
    if(y-W.ground(x,z)>.42)continue;
    const gap=-nearRoad(x,z).e;
    assert.ok(gap>.095&&gap<.224,gap);
    assert.ok(y-W.ground(x,z)>.071);
    count++;
  }
  assert.ok(count>350);
});
