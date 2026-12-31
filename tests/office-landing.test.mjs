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
  assert.ok(clubZebraRoad(road));
  assert.ok(!clubZebraRoad({...road,p:road.p.with(1,[716.5,-906.4])}));
  const height=(x,z)=>Math.max(officeApronLift(x,z),roadLift(cell,x,z,W.roadY));
  const sections=clubZebraStations(road,[]);
  assert.equal(sections.length,4);
  for(const [i,d] of sections.entries()){
    const [x,z,u,v]=W.at(road,d);
    assert.ok(Math.abs(x-v*3.8-[659.37,658.53,655.17,654.33][i])<.0001);
  }
  for(const x of [655.25,656.85,658.45]){
    const back=-906.4+(x-716.6)*1.8/98.9-5.9*Math.hypot(1,1.8/98.9);
    let previous=.08;
    for(let i=-60;i<=42;i++){
      const y=height(x,back+i*.05);
      assert.ok(Math.abs(y-previous)<.005,[x,i,y,previous].join());
      if(i===0)assert.equal(y,.26);
      if(i>0)assert.ok(y<=previous);
      previous=y;
    }
    assert.ok(Math.abs(previous-.17)<.00001);
    assert.equal(height(x,back+2.12),.15);
  }
  for(const x of [654,660])assert.equal(height(x,-911.65),.26);
  const d=zebraCrossings(W.roads).get(road)[1];
  const strip=warningStrip(road,d,1,()=>false,()=>false);
  for(const [x,y,z] of strip)assert.ok(Math.abs(y-W.ground(x,z)-height(x,z)-.01)<.006);
});

test('the landing and side slopes share the walk height in one paving batch',()=>{
  const mesh=new W.Buf();
  officeLanding({...W,buf:m=>{assert.equal(m,'pave');return mesh}});
  assert.equal(mesh.ni,30);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.slice(3*i,3*i+3);
    const back=-906.4+(x-716.6)*1.8/98.9-5.9*Math.hypot(1,1.8/98.9);
    const offset=y-W.ground(x,z)-officeApronLift(x,z);
    if(z>back){
      assert.ok(Math.abs(z-back-.06)<.0001);
      assert.ok(offset<0&&offset>-.004);
    }else assert.ok(Math.abs(offset-.006)<.0001);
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

for(const compact of [false,true])test('both zebra approaches have continuous paving at walking height, compact='+compact,()=>{
  const roads=W.roads.slice(),batches=new Map();
  for(const id of [333,724]){
    const B=W.buf('pave',...roads[id].p[0]);
    batches.set(B,B.ni);
  }
  try{
    W.roads.splice(0,W.roads.length,roads[333],roads[724]);
    W.makeRoads([],compact);
  }finally{
    W.roads.splice(0,W.roads.length,...roads);
  }
  const triangles=[];
  for(const [B,first] of batches)for(let i=first;i<B.ni;i+=3){
    const points=Array.from(B.I.slice(i,i+3),k=>B.P.slice(k*3,k*3+3));
    if(points.some(([x])=>Math.abs(x-656.85)<3))triangles.push(points);
  }
  function paving(x,z){
    let y=-Infinity;
    for(const [[a,b,c],[d,e,f],[g,h,j]] of triangles){
      const det=(d-a)*(j-c)-(g-a)*(f-c);
      if(Math.abs(det)<1e-8)continue;
      const u=((x-a)*(j-c)-(g-a)*(z-c))/det,v=((d-a)*(z-c)-(x-a)*(f-c))/det;
      if(u>=0&&v>=0&&u+v<=1)y=Math.max(y,b+(e-b)*u+(h-b)*v);
    }
    return y;
  }
  for(const [id,i] of [[333,1],[724,6]]){
    const r=roads[id],cell={get:()=>[[r.p[i],r.p[i+1],r]]};
    const d=zebraCrossings(roads).get(r)[1];
    for(let u=-1.5;u<=1.5;u+=.25){
      const [a,b,tx,tz]=W.at(r,d+u);
      for(let v=4;v<5.89;v+=.1){
        const x=a-v*tz,z=b+v*tx;
        const error=paving(x,z)-W.ground(x,z)-roadLift(cell,x,z,W.roadY);
        assert.ok(Math.abs(error)<.01,[id,u,v,error].join());
      }
    }
  }
});
