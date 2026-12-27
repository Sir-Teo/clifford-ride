import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {isOffice,isVehicleShed,isTerminal,northernSite} from '../north-landmarks.js';
import {metroApproach,blocksMetroBParking} from '../metro-b-approach.js';
import {makeMingwangPodium} from '../mingwang-podium.js';

W.setData(data);
W.prepRoads();
const noop=()=>{},collect=a=>(...args)=>a.push(args);

test('only replace four compact shells with matching detailed models',()=>{
  for(const [match,count] of [[isOffice,1],[isTerminal,1],[isVehicleShed,2]]){
    const models=roofs.filter(t=>match(t,W.D));
    assert.equal(models.length,count);
    for(const t of models){
      assert.equal(match(t,{}),false);
      assert.equal(match({...t,floors:55},W.D),false);
      assert.equal(match({...t,p:t.p.slice().reverse()},W.D),false);
    }
  }
});

test('the approach to B clears the road, carries the three lamps and follows the steps',()=>{
  const terminal=roofs.find(t=>t.terminal);
  for(const portal of W.metroSite.portals){
    const boxes=[],plants=[],solids=[],pave=new W.Buf();
    metroApproach({...W,terminal,V:(...v)=>v,box:collect(boxes),cyl:noop,beam:noop,
      solid:collect(solids),buf:()=>pave,mats:{yardLamp:true}},portal,plants);
    if(portal.ref!=='B'){
      assert.equal(boxes.length+solids.length+pave.nv+plants.length,0);
      continue;
    }
    assert.equal(boxes.filter(([material])=>material==='yardLamp').length,3);
    const ribs=boxes.filter(q=>q[4]===.918);
    assert.equal(ribs.length,26);
    assert.ok(ribs[0][2]-ribs.at(-1)[2]>.30);
    assert.equal(boxes.filter(q=>q[7]==='#484e50').length,5);
    assert.equal(plants.filter(t=>t.k===1).length,1);
    assert.ok(pave.nv>400&&pave.P.subarray(0,3*pave.nv).every(Number.isFinite));
    assert.equal(solids.length,5);
    for(const [x,z,w,d,a] of solids)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const c=Math.cos(a),s=Math.sin(a);
      assert.ok(W.roadGap(x+c*u+s*v,z-s*u+c*v)>1);
    }
  }
});

test('remove the three partly obstructing bays with their cars and keep the plantings',()=>{
  const cars=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(blocksMetroBParking);
  const bays=data.bays.map(([x,z])=>({x:x/10,z:z/10,k:4})).filter(blocksMetroBParking);
  assert.deepEqual(cars,bays);
  assert.equal(cars.length,3);
  for(const t of cars){
    assert.ok(W.roadGap(t.x,t.z)<.4);
    assert.equal(blocksMetroBParking({...t,k:2}),false);
  }
});

test('compact northern trims share the unit box while tall posts remain visible',()=>{
  const trim=[],fixed=[],signs=[],canvases=[];
  const site=northernSite({lin:W.lin,details:{box:collect(trim)},box:collect(fixed),
    cv:(w,h)=>{canvases.push([w,h]);return [{},{scale:noop}]},sign:collect(signs)});
  site.box('metal',0,0,0,.32,7,.32,'#bababa');
  site.beam('metal',{x:0,y:1,z:0},{x:6,y:3,z:0},.08,.08,'#aabbcc');
  assert.equal(fixed.length,1);
  assert.equal(trim.length,1);
  assert.deepEqual(trim[0].slice(1,7),[3,1.96,0,.08,.08,Math.hypot(6,2)]);
  site.cv(4096,1024);
  assert.deepEqual(canvases,[[1536,384]]);
  site.sign('祈福总部',0,0,0,0,20,4,{});
  const ppm=signs[0][7].pixelsPerMetre;
  assert.ok(ppm*20<=416&&ppm*ppm*80<=68000);
});

test('Mingwang keeps shops and collision lines while simplifying upper windows and plants',()=>{
  const draw=compact=>{
    const buffers={},walls=[],solids=[],boxes=[];
    const g=new Proxy({createRadialGradient:()=>({addColorStop:noop}),
      createLinearGradient:()=>({addColorStop:noop}),measureText:()=>({width:20})},
      {get:(o,k)=>o[k]??noop});
    const site={...W,night:[],walls,mats:{},tx:()=>({}),cv:()=>[{},g],sign:noop,
      patch:noop,cyl:noop,box:collect(boxes),solid:collect(solids),buf:m=>buffers[m]??=new W.Buf()};
    makeMingwangPodium(compact?northernSite(site):site);
    return {walls,solids,boxes:boxes.length,shops:buffers.mingShops.nv,plants:buffers.dquFoliage.nv};
  };
  const full=draw(false),compact=draw(true);
  assert.ok(full.walls.length>0);
  assert.deepEqual(compact.walls,full.walls);
  assert.deepEqual(compact.solids,full.solids);
  assert.equal(compact.shops,full.shops);
  assert.equal(compact.shops,672);
  assert.ok(compact.boxes<full.boxes*.75);
  assert.ok(compact.plants<full.plants*.5);
});
