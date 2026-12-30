import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hujingTrees} from '../hujing-parking.js';
import {roadIndex} from '../navigation.js';
import {stationItems,stationEdge,lakeviewItems,streetEdgeLift,stationVerge,lakeviewVerge} from '../lakeview-verges.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
function build(make){
  const signs=[],parts=[],solids=[],meshes={};
  const part=(...a)=>parts.push(a);
  make({ground:W.ground,lin:W.lin,box:part,cyl:part,solid:(...a)=>solids.push(a),
    sign:(...a)=>signs.push(a),buf:k=>meshes[k]??=new W.Buf()});
  for(const [,x,y,z,w,h] of parts)assert.ok([x,y,z,w,h].every(Number.isFinite)&&w>0&&h>0);
  return {signs,parts,solids,meshes};
}

test('the Lake View 1 plate reads from right to left in world X, clear of the tree trunks',()=>{
  const {signs,solids}=build(stationVerge),trees=stationItems();
  assert.deepEqual(signs.map(a=>a[0]),[['湖景','LAKEVIEW'],['1','STREET']]);
  assert.ok(signs[0][1]>signs[1][1]&&signs.every(a=>a[4]===Math.PI));
  assert.equal(trees.length,13);
  for(const t of trees){
    assert.ok(nearRoad(t.x,t.z).e>.8);
    assert.ok(signs.every(([,x,,z])=>Math.hypot(x-t.x,z-t.z)>1.2));
    assert.equal(t.k,0);
  }
  assert.ok(stationEdge({x:-464.5,z:856.5,k:1}));
  assert.ok(!stationEdge({x:-464.5,z:856.5,k:3}));
  assert.ok(solids.some(([x,z])=>x===-454.52&&z===854.63));
});

test('the west promenade follows the incline past the shelter with a clear ride to the gate',()=>{
  const {meshes,solids}=build(stationVerge);
  for(const mesh of Object.values(meshes)){
    for(let i=0;i<mesh.nv;i++){
      const [x,y,z]=mesh.P.subarray(i*3,i*3+3),h=y-W.ground(x,z);
      if(x>=-408&&x<=-404&&z>856&&z<858.24){
        assert.ok(Math.abs(h-streetEdgeLift(x,857))<.001);
      }else if(x>=-468&&x< -459&&z<865){
        assert.ok(h>.093&&h<.261);
        assert.ok(nearRoad(x,z).e>0,"raised pavement must remain outside traffic");
        assert.ok(Math.abs(h-streetEdgeLift(x,Math.max(856.11,z)))<.001);
      }else assert.ok(h>.093&&h<.104);
    }
  }
  for(let z=859;z<=897;z+=.2){
    assert.ok(streetEdgeLift(-461.6,z)>.09);
    assert.ok(solids.every(([x,Z,w,d])=>Math.abs(Z-z)>d/2+.6||Math.abs(x+461.6)>w/2+.6));
  }
  assert.equal(streetEdgeLift(-461,851),0);
  assert.equal(streetEdgeLift(-455,857),.097);
});

test('ivy, bins and parked cars leave the Hujing turns and raised table open',()=>{
  const {solids}=build(lakeviewVerge);
  assert.ok(solids.some(([x,z])=>x===109.99&&z===499.75));
  for(const [x,z,w,d] of solids){
    for(let Z=z-d/2;Z<=z+d/2;Z+=.5)
      assert.ok(nearRoad(x,Z).e>w/2);
  }
  const cars=lakeviewItems();
  assert.equal(cars.length,6);
  for(const {x,z} of cars){
    const n=nearRoad(x,z);
    assert.equal(n.r.i,622);
    assert.ok(n.d>2.8);
    assert.ok(Math.abs(z-332)>3.7&&Math.abs(z-343.7)>5&&Math.abs(z-512.3)>5);
    assert.ok(cars.every(p=>p.z===z||Math.abs(z-p.z)>6));
  }
});

test('the Twelve hydrant recess and bins leave the western footway open',()=>{
  const {solids,meshes}=build(lakeviewVerge);
  const west=solids.filter(([x])=>x<112);
  assert.equal(west.length,5);
  const [north,south,tap,...bins]=west;
  assert(north[1]+north[3]/2<tap[1]-.55);
  assert(south[1]-south[3]/2>tap[1]+.55);
  assert.equal(meshes.hedge.ni/3,176);
  const trees=hujingTrees().filter(t=>t.x>109&&t.k===0&&t.z>480&&t.z<510);
  assert.equal(trees.length,2);
  const {nearRoad}=roadIndex([W.roads[622]]);
  for(const [x,z,w] of west)assert(nearRoad(x,z).d-w/2>W.roads[622].w/2+2.1);
  for(const [x,z] of [tap,...bins])for(const t of trees)
    assert(Math.hypot(t.x-x,t.z-z)>.9);
});
