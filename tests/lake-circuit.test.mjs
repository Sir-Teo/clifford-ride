import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {lakeCircuit,creeperWall,buoys} from '../lake-circuit.js';
import {clearCircuit,benches,globes,play,paddle,knot} from '../lake-circuit-plan.js';
import {front,gardens,gardenLevel} from '../lake-drive-plan.js';
import {shoreField,shoreDistance} from '../lake-shore.js';
import {lakeLife} from '../lake-life.js';
import {lin} from '../mesh-buffer.js';
import {beachWidth,sandHeight} from '../lake-island.js';
import {onPier} from '../lake-pier.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);W.prepRoads();
const row=data.water.find(w=>w[3]==='祈福湖');
const lake={o:W.pts(row[1]),h:row[2].map(W.pts),y:row[0]/100};

test('the shore field agrees with the surveyed banks',()=>{
  const field=shoreField(lake),exact=shoreDistance(lake);
  for(let i=0;i<400;i++){
    const x=280+300*((i*.618034)%1),z=405+405*((i*.7548777)%1),d=exact(x,z);
    if(d>-.9&&d<11.5)assert.ok(Math.abs(field.at(x,z)-d)<.7,`${x} ${z} ${d} ${field.at(x,z)}`);
  }
});
test('fittings are finite, on dry ground and clear of the roads',()=>{
  const dry=shoreField(lake);
  for(const [x,z] of [...benches,...globes,...buoys]){
    assert.ok(dry.at(x,z)<-.3,`${x},${z} stands in the lake`);
    assert.ok(W.roadGap(x,z)>.3,`${x},${z} blocks a road`);
  }
  for(const compact of [false,true]){
    const meshes={},walls=[],signs=[];
    const count=()=>{};
    lakeCircuit({compact,ground:W.ground,mats:{white:new T.MeshStandardMaterial(),northPool:1},night:[],lin,V:(...a)=>new T.Vector3(...a),
      buf:m=>meshes[m]??=new W.Buf(),box:count,cyl:count,beam:count,put:count,at:count,sign:(...a)=>signs.push(a),solid:count,walls},lake,lake.y);
    for(const m of Object.values(meshes))assert.ok(m.P.subarray(0,m.nv*3).every(Number.isFinite));
    const sum=Object.values(meshes).reduce((n,m)=>n+m.ni/3,0);
    assert.ok(sum<(compact?32000:80000),`${sum} triangles`);
    assert.equal(signs.length,13);
  }
});
test('the creeper hangs on the rubble under the east gardens',()=>{
  for(const [a,b] of creeperWall.runs)for(let x=a;x<=b;x+=3){
    assert.equal(front(x),creeperWall.z);
    const i=gardens.findIndex(([p,q])=>x>=p&&x<=q),h=gardenLevel(W.ground,i)-W.ground(x,creeperWall.z);
    assert.ok(h>3.3&&h<4.9,`${x} ${h}`);
  }
});
test('plants leave the fittings room',()=>{
  const items=data.items.map(([x,z,k,a])=>({x:x/10,z:z/10,k,a}));
  clearCircuit(items);
  const plants=items.filter(t=>t.k<3);
  for(const [p,r] of [[play,5],[paddle,3],[knot,3]])
    assert.ok(!plants.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<r));
});
test('环湖西路 has low fan palms on the west verge only',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  clearCircuit(items);
  const verge=items.filter(t=>t.k===1&&t.z>=395&&t.z<=742&&t.x>225&&t.x<250);
  assert.ok(verge.length>40&&verge.every(t=>t.fanBed&&t.x<228));
});
test('the island beach is low and slopes one way',()=>{
  for(let z=532;z<574;z+=3)for(let x=beachWidth(z)[0]+.3;x<beachWidth(z)[1];x+=.5){
    const y=sandHeight(x,z,W.ground,18.31);
    assert.ok(y>18.33&&y<19.45,`${x},${z} ${y}`);
  }
});
test('birds keep to open water for ten minutes',()=>{
  const added=[],life=lakeLife({add:m=>added.push(m)},lake,{compact:true});
  const exact=shoreField(lake).at,camera={position:{x:400,y:20,z:600}};
  assert.equal(added.length,3);
  const fed=new Set(),preened=new Set();
  for(let i=0;i<6000;i++){
    life.update(.1,camera,1,0);
    for(const b of life.swans){
      assert.ok(exact(b.x,b.z)>.6&&!onPier(b.x,b.z,1));
      if(b.feed>.8)fed.add(b.i);
      if(b.preen>.8)preened.add(b.i);
    }
  }
  assert.ok(fed.size>=8&&preened.size>=8);
  assert.ok(life.herons.count>0);
  life.update(.1,camera,2,0);
  assert.equal(life.herons.visible,false);
  life.update(.1,{position:{x:2000,y:20,z:0}},0,0);
  assert.equal(life.mesh.visible,false);
});
