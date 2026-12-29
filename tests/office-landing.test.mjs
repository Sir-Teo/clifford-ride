import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadLift} from '../navigation.js';
import {officeApronLift,officeLanding} from '../office-landing.js';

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
