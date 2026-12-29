import test from 'node:test';
import assert from 'node:assert/strict';
import {trafficLighting} from '../traffic-lighting.js';
import {indexCar} from '../car-access.js';
import {spatialHash} from '../navigation.js';

const car=(x,z,h=0)=>({x,z,h,r:{},k:0});
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' versus '+b);

test('paired low beams follow the heading and stop behind moving and parked vehicles',()=>{
  const {uniforms,update}=trafficLighting();
  const lens=uniforms.beamReach.value[0],origin=uniforms.beamAxes.value[0];
  const source=car(0,0),other=car(0,15,Math.PI/2);
  update([source,other],0,0,1);
  close(lens.x,15-.9-2.25);
  close(lens.y,lens.x);
  other.h=0;
  other.bus=true;
  update([source,other],0,0,1);
  close(lens.x,15-5.3-2.25);
  other.x=-1;
  update([source,other],0,0,1);
  close(lens.x,15-5.3-2.25);
  close(lens.y,34);
  other.x=null;
  source.h=Math.PI/2;
  const things=spatialHash(8),walls=spatialHash(12);
  things.put(13.5,-1.5,16.5,1.5,{k:4,x:15,z:0,s:0});
  update([source,other],0,0,1,null,things,walls);
  close(origin.z,1);
  close(origin.w,0);
  close(lens.x,15-.9-2.25);
  close(lens.y,lens.x);
  walls.put(6,-4,8,4,[7,-3,7,3]);
  update([source],0,0,1,null,things,walls);
  close(lens.x,7-2.25);
  close(lens.y,lens.x);
  source.h=-Math.PI/2;
  update([source],0,0,1,null,things,walls);
  close(lens.x,34);
  close(lens.y,34);
});

test('light selection fades at the fifth vehicle, excludes inactive vehicles and clears on return to daylight',()=>{
  const {uniforms,update}=trafficLighting();
  const fleet=[car(1,0),car(2,0),car(3,0),car(6,0),car(6,0),car(91,0),car(null,null),{x:0,z:0,r:null}];
  const {beamShape:shape,beamCount:count,beamReach:reach}=uniforms;
  update(fleet,0,0,1);
  assert.equal(count.value,4);
  close(shape.value[3].w,0);
  fleet[4].x=6.01;
  update(fleet,0,0,1);
  assert(shape.value[3].w>0 && shape.value[3].w<.001);
  fleet[0].bus=true;
  fleet[0].braking=.25;
  update(fleet,0,0,.35);
  assert.deepEqual(shape.value[0].toArray(),[5.3,5.3,.87,.35]);
  assert.equal(reach.value[0].z,1);
  assert.equal(reach.value[1].z,.12);
  update(fleet,0,0,0);
  assert.equal(count.value,0);
  update(fleet.slice(5),0,0,1);
  assert.equal(count.value,0);
});

test('close traffic shades each axle in daylight without casting any lamp rays',()=>{
  const {uniforms,update}=trafficLighting();
  const axles={front:1.4,rear:1.35,half:.77};
  const source={...car(2,7),axles,flash:-1};
  const unexpected={get(){throw Error('Daytime ray query')}};
  update([source],0,0,0,null,unexpected,unexpected,true);
  assert.equal(uniforms.beamCount.value,1);
  assert.equal(uniforms.beamShape.value[0].w,0);
  assert.deepEqual(uniforms.beamReach.value[0].toArray(),[0,0,.12,-1]);
  assert.deepEqual(uniforms.beamWheels.value[0].toArray(),[1.4,1.35,.77,1]);
  source.x=40;
  update([source],0,0,0,null,null,null,true);
  const fade=uniforms.beamWheels.value[0].w;
  assert(fade>0&&fade<.2);
  source.x=43;
  update([source],0,0,0,null,null,null,true);
  assert.equal(uniforms.beamCount.value,0);
});

test('the bicycle beam lights the carriageway and fades above the bumper',async()=>{
  const {bicycleBeam}=await import('../bicycle-light.js');
  const {data,width,height}=bicycleBeam().image;
  const sample=(x,y)=>data[(Math.floor(width*x)+width*Math.floor(height*y))*4];
  assert(sample(.5,.45)>238);
  assert(sample(.5,.65)<5);
  assert(sample(.5,.54)>sample(.5,.58));
  assert(sample(.5,.2)<sample(.5,.4));
  assert(sample(.8,.45)<sample(.5,.45));
});

test('the parked player sedan casts a tyre shadow without shining headlights',()=>{
  const {uniforms,update}=trafficLighting();
  const sedan=car(0,0);
  sedan.parked=true;
  update([sedan],0,0,1,null,null,null,true);
  assert.equal(uniforms.beamShape.value[0].w,0);
  assert.ok(uniforms.beamWheels.value[0].w>0);
});

test('each lens clips against each unchanged cell once on the 倚湖路 parking strip',()=>{
  // The two real bay centres, with an artificial wall beyond them. One
  // beam hits a bumper. The other clears both cars and reaches the wall.
  const things=spatialHash(8),walls=spatialHash(12);
  let bodies=0,edges=0;
  for(const x of [421.6,427.6])
    indexCar(things,{k:4,x,z:915.9,get s(){bodies++;return Math.PI/2}});
  const wall=[433,917,433,920];
  Object.defineProperty(wall,0,{get(){edges++;return 433}});
  walls.put(432,916,434,921,wall);
  const {update,uniforms}=trafficLighting();
  // Fresh arrays force the original exhaustive scan at every 2 m sample.
  const copy=grid=>({get:(...p)=>grid.get(...p).slice()});
  const source=car(400.2,917.4,Math.PI/2);
  function sample(t,w){
    bodies=edges=0;
    update([source],400,917,1,null,t,w);
    return {lengths:uniforms.beamReach.value[0].toArray().slice(0,2),bodies,edges};
  }
  const all=sample(copy(things),copy(walls)),once=sample(things,walls);
  assert.deepEqual(once.lengths,all.lengths);
  close(once.lengths[0],433-400.2-2.25);
  close(once.lengths[1],421.6-2.2-400.2-2.25);
  assert.ok(once.bodies<all.bodies/2);
  assert.ok(once.edges<all.edges);
});
