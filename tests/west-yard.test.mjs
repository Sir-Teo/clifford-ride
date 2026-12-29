import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkingHeights} from '../parking-pose.js';
import {westYardPlan,makeWestYard,westYardMap,westYardPaved,westYardCars,westYardLift} from '../west-yard.js';

W.setData(data);
W.prepRoads();
const yard=westYardPlan(data),tops=[],walls=[],parts=[],buffers={},cylinders=[],posts=[];
makeWestYard({D:{west:{yard}},tops,walls,ground:W.ground,lin:W.lin,
  buf:m=>buffers[m]??=new W.Buf(),box:(...a)=>parts.push(a),solid:(...a)=>posts.push(a),
  cyl:(...a)=>cylinders.push(a)});

test('one anonymous four-level block replaces only 5769 on the expected road alignment',()=>{
  assert.equal(yard.old[0],data.buildings[5769]);
  assert.equal(yard.plan.length,1);
  assert.deepEqual(yard.plan[0].slice(0,4),[5,4,1,'']);
  assert.deepEqual(W.D.west.yard.plan,yard.plan);
  const buildings=data.buildings.slice(),roads=data.roads.slice();
  buildings[5769]=structuredClone(yard.old[0]);
  buildings[5769][4][2]++;
  roads[20]=structuredClone(data.roads[20]);
  roads[20][5][0]++;
  assert.equal(westYardPlan({}),null);
  assert.equal(westYardPlan({...data,buildings}),null);
  assert.equal(westYardPlan({...data,roads}),null);
  makeWestYard({D:{},tops});
  assert.equal(tops.length,1);
  assert.ok(tops[0].west&&tops[0].name===''&&tops[0].floors===4);
  assert.deepEqual(tops[0].p,W.pts(yard.plan[0][4]));
  assert.ok(tops[0].p.every(([x,z])=>W.ground(x,z)<tops[0].lo));
});

test('yard, shelters and stepped base clear road 20 and preserve the road trees',()=>{
  for(const ring of [tops[0].p,...westYardMap.decks])for(const [x,z] of ring){
    assert.ok(westYardPaved(x,z));
    assert.ok(W.roadGap(x,z)>2);
  }
  for(const [x,z] of [[-991,-52.8],[-986.4,-49.3],[-959.7,-51.2],[-910,-18],[-978,8]]){
    assert.equal(westYardPaved(x,z),false);
    assert.equal(westYardLift(x,z,W.ground),0);
  }
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=tops[0].top+.001);
  }
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  assert.ok(buffers.dquPane.nv>250);
  assert.ok(walls.length>=4&&posts.length>0&&cylinders.length>0);
});

test('all four wheel contacts follow the transversely pitched parking apron',()=>{
  const cars=westYardCars(),X=[],Z=[];
  assert.deepEqual(cars,westYardCars());
  assert.equal(cars.length,5);
  for(const [i,t] of cars.entries()){
    assert.ok(t.k===4&&Math.abs(Math.sin(t.s))===1);
    assert.ok(cars.slice(i+1).every(u=>Math.abs(t.z-u.z)>2.6));
    for(const x of [t.x-1.56,t.x+1.56])for(const z of [t.z-.88,t.z+.88]){
      assert.equal(westYardLift(x,z,W.ground),.115);
      assert.ok(!W.inside(tops[0].p,x,z)&&W.roadGap(x,z)>8);
      X.push(x);Z.push(z);
    }
  }
  const mats={pave:{}};
  const Y=parkingHeights(X,Z,{children:[{isMesh:true,material:mats.pave,geometry:buffers.pave.geo()}]},mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.115)<.004);
});

test('the tapered approach meets five level treads without obstructing the door',()=>{
  const treads=parts.filter(([m,,,,,,d])=>m==='plain'&&d===3.6);
  assert.equal(treads.length,5);
  let previous;
  for(let i=0;i<=140;i++){
    const x=-989+i*.05,z=-15.5,y=W.ground(x,z)+westYardLift(x,z,W.ground);
    if(i)assert.ok(y-previous>=-.0001&&y-previous<.14);
    previous=y;
  }
  assert.equal(previous,tops[0].lo);
  for(const [,x,y,z,,h] of treads)
    assert.ok(Math.abs(y+h-W.ground(x,z)-westYardLift(x,z,W.ground))<.0001);
  assert.ok(cylinders.every(([,x,,z])=>x< -985||x> -982||Math.abs(z+15.5)>1.8));
});

test('the two blue valves, hydrant and inspection lid stay on the grass east of the gate',()=>{
  const main=posts.find(([,z,w])=>z===-45.15&&w>5),hydrant=posts.find(([,z])=>z===-46.93);
  assert.ok(main&&hydrant);
  const valves=cylinders.filter(([,,,,r])=>r===.157);
  assert.equal(valves.length,2);
  for(const [,x,y,z] of valves){
    assert.ok(Math.abs(main[0]-x)<main[2]/2&&z===main[1]);
    assert.ok(y-W.ground(x,z)>.5&&y-W.ground(x,z)<1);
  }
  for(const [x,z,w,d] of [main,hydrant,[-991,-46,1.02,1.02]]){
    assert.ok(x-w/2> -994.5);
    for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){
      assert.equal(westYardLift(X,Z,W.ground),0);
      assert.ok(W.roadGap(X,Z)>3);
    }
  }
});
