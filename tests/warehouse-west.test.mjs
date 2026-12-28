import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import models from '../models/cars.json' with {type:'json'};
import {warehouseSite} from '../warehouse-fronts.js';
import {warehouseWestSite,warehouseWestShell,warehouseWestLift,warehouseWest} from '../warehouse-west.js';
import {sceneBuildings} from '../hupan-site.js';

W.setData(D);
W.prepRoads();
const [x,z,a,b]=W.at(W.roads[1064],0);
const point=(s,v)=>[x+a*s-b*v,z+b*s+a*v];
const local=(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b];
const tops=roofs.filter(t=>warehouseWestShell(t,W.D));
const original=warehouseSite(D),site=warehouseWestSite(original);

function build(compact){
  const batches={},signs=[],boxes=[],solids=[],night=[],mats={};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},
    {get:(t,k)=>t[k]??(()=>{})});
  const frame=warehouseWest({...W,tops,night,mats,buf:k=>batches[k]??=new W.Buf(),
    cv:(width,height)=>[{width,height},ctx],tx:x=>x,V:(...a)=>a,beam(){},cyl(){},ball(){},
    box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a),solid:(...a)=>solids.push(a)},compact);
  return {frame,batches,boxes,signs,solids,mats};
}

test('only the registered western shells replace the generated geometry in both maps',()=>{
  assert.equal(warehouseWestSite(D),D);
  assert.equal(warehouseWestSite(site),site);
  const changed={...original,buildings:original.buildings.slice()};
  changed.buildings[5355]=structuredClone(changed.buildings[5355]);
  changed.buildings[5355][4][0]++;
  assert.equal(warehouseWestSite(changed),changed);
  assert.equal(site.buildings.length,original.buildings.length+2);
  assert.deepEqual(tops.map(t=>t.floors),[5,1]);
  for(const [i,record] of [W.D.warehouseWest,W.D.inspectionHut].entries()){
    assert.ok(sceneBuildings(W.D).includes(record));
    assert.deepEqual(tops[i].p,W.pts(record[4]).reverse());
    const moved=structuredClone(tops[i]);
    moved.p[3][0]+=.1;
    assert.equal(warehouseWestShell(moved,W.D),false);
  }
  const southOfShowroom=Math.min(...W.pts(D.buildings[5355][4]).map(p=>local(...p)[0]));
  assert.ok(southOfShowroom-Math.max(...tops[0].p.map(p=>local(...p)[0]))>9);
  assert.equal(warehouseWestLift(1230,-650),0);
  assert.deepEqual(warehouseWest({tops:[],D:W.D},true).cars,[]);
});

test('ground cars, trees and bays clear the wall, both buildings and inspection lane',()=>{
  assert.equal(original.items.length-site.items.length,63);
  assert.equal(original.items.filter(t=>t[2]===0).length,site.items.filter(t=>t[2]===0).length);
  const trees=[];
  for(const [X,Z,k] of [...site.items,...site.bays.map(([x,z])=>[x,z,4])]){
    if(X<11500||X>12600||Z< -7200||Z> -6050||k===3)continue;
    const [s,v]=local(X/10,Z/10);
    if(v>=0||s<39||s>127||v< -60)continue;
    if(k===4){
      assert.ok(s<=69||v<=-56.5);
      assert.ok(s<=45.4||v<=-32.6||s>=68);
      assert.ok(v<=-9.5);
    }
    if(k===0&&s<116)trees.push([s,v]);
  }
  assert.equal(trees.length,2);
  assert.ok(trees.every(([s])=>s>44&&s<45));
  assert.ok(Math.abs(trees[0][1]-trees[1][1])>8.8);
});

test('all 63 rooftop cars clear the parapet, stair, service rooms and one another',()=>{
  // Use the widest and longest meshes for every slot, regardless of model order.
  const halfWidth=Math.max(...models.head.cars.map(({geo:g})=>g.s[0]/2));
  const halfLength=Math.max(...models.head.cars.map(({geo:g})=>Math.max(-g.mn[2],g.mn[2]+g.s[2])));
  const full=build(false).frame,{frame}=build(true);
  assert.equal(frame.cars.length,63);
  assert.deepEqual(full.cars,frame.cars);
  const placed=[];
  for(const car of frame.cars){
    const [s,v]=local(car.x,car.z);
    assert.equal(car.k,4);
    assert.equal(car.deckY,frame.site.top-1.08);
    assert.ok(Math.abs(Math.sin(car.s)*a+Math.cos(car.s)*b)<1e-8);
    assert.ok(s-halfWidth>80.18&&s+halfWidth<123.74);
    assert.ok(v-halfLength> -54.74&&v+halfLength< -11.26);
    assert.ok(s+halfWidth<118.22||v+halfLength< -16.99);
    for(const [S,V] of placed)
      assert.ok(Math.abs(S-s)>2*halfWidth+.32||Math.abs(V-v)>2*halfLength+.32);
    placed.push([s,v]);
  }
});

test('both profiles carry the garage down the full slope, with readable signs and a clear road',()=>{
  for(const compact of [true,false]){
    const {frame,solids,batches,mats,signs,boxes}=build(compact);
    assert.ok(frame.bottom<frame.site.lo-4.3);
    for(const [s,v] of [[72,-55],[72,-11],[124,-55],[124,-11]])
      assert.ok(frame.bottom<W.ground(...point(s,v))-.6);
    assert.ok(boxes.some(([,x,y,z,w,h,d])=>w===52&&d===44&&y===frame.bottom&&y+h>=frame.site.lo));
    assert.equal(batches.garageBays.nv,4*5*(6+5+6+5));
    const mat=mats.garageBays;
    assert.equal(mat.map.image,null);
    const draw=(x,z)=>mat.onBeforeRender(null,null,{position:{x,y:20,z}});
    draw(112,-19);
    assert.deepEqual(mat.map.image,{width:128,height:256});
    assert.deepEqual(mat.emissiveMap.image,{width:64,height:128});
    const version=mat.map.version;
    mat.map.onUpdate(mat.map);
    mat.emissiveMap.onUpdate(mat.emissiveMap);
    draw(220,-422);
    assert.equal(mat.map.version,version);
    draw(1193,-660);
    assert.deepEqual(mat.map.image,{width:512,height:1024});
    assert.deepEqual(mat.emissiveMap.image,{width:256,height:512});
    assert.equal(mat.map.version,version+1);
    draw(1230,-690);
    assert.equal(mat.map.version,version+1);
    const label=signs.find(([s])=>s.includes('查'));
    assert.ok(label&&Math.sin(label[4])*a+Math.cos(label[4])*b>.999);
    assert.ok(solids.some(([, ,w])=>w>75));
    for(const [x,z,w,d] of solids)assert.ok(local(x,z)[1]+d*.5< -4.9);
    for(const [s,v] of [[39,-8],[40.01,-2.31],[65,-6.99],[74,-5],[110,-3],[64,-22]])
      assert.equal(warehouseWestLift(...point(s,v),frame),.112);
    for(const [s,v] of [[39,-7.21],[40.01,-2.28],[75,-1],[65,5],[115.01,-4]])
      assert.equal(warehouseWestLift(...point(s,v),frame),0);
  }
});
