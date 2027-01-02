import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {academyLift} from '../academy-site.js';
import {fieldWalk} from '../academy-entrance-plan.js';
import {seat,waste,marks,treeSeat,wastePoint,courtGames} from '../school-front-fittings.js';
import {lakesideGarden,mound,sand} from '../lakeside-garden.js';

W.setData(data);
W.prepRoads();
const build=(f,compact)=>{
  const solids=[],cells={};let triangles=0;
  const plants=f({lin:W.lin,ground:W.ground,compact,sign(){},solid:(...s)=>solids.push(s),
    buf:m=>cells[m]??=new W.Buf(),box(){triangles+=12},cyl:(...c)=>{triangles+=4*(c[7]??14)}});
  for(const B of Object.values(cells)){
    triangles+=B.ni/3;
    assert.ok(B.P.subarray(0,B.nv*3).every(Number.isFinite));
    for(let i=0;i<B.ni;i+=3){
      const [a,b,c]=B.I.subarray(i,i+3),d=j=>[0,1,2].map(k=>B.P[3*j+k]-B.P[3*a+k]);
      const [x,y,z]=d(b),[u,v,w]=d(c),n=B.N.subarray(4*a,4*a+3);
      const area=(y*w-z*v)*n[0]+(z*u-x*w)*n[1]+(x*v-y*u)*n[2];
      assert.ok(area>-1e-6,'triangle faces its normal');
    }
  }
  return {solids,plants,cells,triangles};
};
const clear=(x,z,solids,r=.4)=>solids.every(([X,Z,w,d,a=0])=>{
  const u=x-X,v=z-Z,c=Math.cos(a),s=Math.sin(a);
  return Math.abs(u*c-v*s)>w/2+r||Math.abs(u*s+v*c)>d/2+r;
});

test('the tiled seat leaves a way past the classrooms and the gallery',()=>{
  for(const compact of [true,false]){
    const {solids,plants,triangles}=build(treeSeat,compact);
    assert.ok(triangles<(compact?180:420),triangles+' triangles');
    for(const z of [-126.3,-131.6])for(let x=317;x<326;x+=.1)assert.ok(clear(x,z,solids),String([x,z]));
    assert.ok(!clear(seat.x,seat.z,solids));
    for(const {x,z} of plants)assert.ok(Math.hypot(x-seat.x,z-seat.z)<seat.r-.3);
    for(let x=318;x<326;x+=.5)assert.ok(academyLift(x,-127,W.ground)===.116);
  }
});

test('the waste sorting point stays beside the covered walk',()=>{
  const {solids,triangles}=build(wastePoint,true);
  assert.ok(triangles<420,triangles+' triangles');
  for(let i=1;i<fieldWalk.length;i++){
    const [a,b]=fieldWalk[i-1],[c,d]=fieldWalk[i];
    for(let t=0;t<=1;t+=.01)assert.ok(clear(a+(c-a)*t,b+(d-b)*t,solids));
  }
  for(const u of waste.bins)assert.ok(!clear(waste.x+.52,waste.z-u,solids));
});

test('court games lie flat on the red margin of the south courts',()=>{
  const {cells,triangles}=build(courtGames,false),{P,nv}=cells.white;
  assert.ok(triangles<340,triangles+' triangles');
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    assert.ok(x>390.65&&x<391.95&&z> -388&&z< -341.4);
    assert.ok(Math.abs(y-W.ground(x,z)-.099)<.001);
  }
  assert.ok(marks.circles.every(([,z])=>Math.abs(z-marks.ladder)>3.2));
});

test('the lakeside garden keeps a walk from the court past the mound and sandpit',()=>{
  const {solids,triangles}=build(lakesideGarden,false);
  assert.ok(triangles<4200,triangles+' triangles');
  const path=[[724.5,741.5],[727.2,745],[729.6,744.4],[739.6,744.2],[741.6,747.6],[741.6,751.6],[744,751.9]];
  for(let i=1;i<path.length;i++)for(let t=0;t<=1;t+=.02){
    const x=path[i-1][0]+(path[i][0]-path[i-1][0])*t,z=path[i-1][1]+(path[i][1]-path[i-1][1])*t;
    assert.ok(clear(x,z,solids,.35),String([x,z]));
  }
  assert.ok(!clear(mound.x,mound.z,solids)&&clear(sand.x,sand.z,solids,0));
});
