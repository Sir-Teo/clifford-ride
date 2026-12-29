import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadLift} from '../navigation.js';
import {officeApronLift,officeLanding,clubZebraRoad,clubZebraStations} from '../office-landing.js';
import {warningStrip,zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();

test('bank and convention walks match the paving and stop at its perimeter',()=>{
  for(const [x,z] of [[628.36,-944],[628.36,-918.04],[661.38,-916.31],[671.95,-916.31],[619,-993],[722,-913]])
    assert.equal(officeApronLift(x,z),.08);
  for(const [x,z] of [[618.99,-944],[722.01,-960],[656.85,-993.01],[656.85,-912.99],[656.85,-906]])
    assert.equal(officeApronLift(x,z),0);
});

test('both sides and middle of the crossing meet the north sidewalk without a step',()=>{
  const road=W.roads[333],cell={get:()=>[[road.p[1],road.p[2],road]]};
  for(const x of [655.25,656.85,658.45]){
    let previous=.08;
    for(let i=0;i<=80;i++){
      const z=-916.3+i*.05;
      const y=Math.max(officeApronLift(x,z),roadLift(cell,x,z,W.roadY));
      assert.ok(y>=previous&&y-previous<.005);
      previous=y;
    }
    assert.equal(previous,.26);
  }
});

test('the landing and side slopes share the walk height in one paving batch',()=>{
  const mesh=new W.Buf();
  officeLanding({...W,buf:m=>{assert.equal(m,'pave');return mesh}});
  assert.equal(mesh.ni,30);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.slice(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-officeApronLift(x,z)-.006)<.0001);
  }
});

test('the club-side dropped kerb spans the zebra and leaves traffic, median and returns at grade',()=>{
  const road=W.roads[724],cell={get:()=>[[road.p[6],road.p[7],road]]};
  const height=(x,z)=>roadLift(cell,x,z,W.roadY);
  assert.ok(clubZebraRoad(road));
  assert.ok(!clubZebraRoad({...road,one:0}));
  const sections=clubZebraStations(road,[]);
  assert.equal(sections.length,4);
  for(const x of [655.25,656.85,658.45]){
    let previous=.15;
    for(let i=0;i<=49;i++){
      const y=height(x,-894.45+i*.05);
      assert.ok(y>=previous&&y-previous<.006);
      previous=y;
    }
    assert.ok(previous>.25);
    assert.equal(height(x,-897.8),.15);
    assert.equal(height(x,-902),.26);
  }
  for(const x of [654,660])assert.equal(height(x,-893.8),.26);
  const d=zebraCrossings(W.roads).get(road)[1];
  const strip=warningStrip(road,d,1,()=>false,()=>false);
  for(const [x,y,z] of strip)assert.ok(Math.abs(y-W.ground(x,z)-height(x,z)-.01)<.006);
});
