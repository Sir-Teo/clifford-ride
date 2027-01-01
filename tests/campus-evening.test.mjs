import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {Scene} from '../lib/three.module.min.js';
import {eveningFittings,campusEvening,flagGeometry,mothLamp} from '../campus-evening.js';
import {schoolLenses} from '../school-lenses.js';
import {bakeCampus,campusLenses,schoolWeight} from '../campus-light.js';
import {eveningPaths,campusWalkers,positionOnPath} from '../campus-life.js';
import {clippedGlobe} from '../xueyuan-planting.js';
import {X,Z} from '../academy-entrance-plan.js';

W.setData(data);
W.prepRoads();
const canopies=[-2.72,2.72].map(u=>({x:304.5+u,z:-325.81,h:3}));
const fittings=eveningFittings(W.ground,[{x:328.6,z:-173.7,s:2.1},{x:300,z:-120,s:.8}],canopies);
const at=(field,x,z)=>{
  const k=4*(Math.floor((z+612)*2)*field.width+Math.floor((x-176)*2));
  return field.data.subarray(k,k+4);
};

test('every lens and pool stays on the school grounds, at a height a fitting could have',()=>{
  assert.ok(fittings.length>120&&fittings.length<190,fittings.length);
  for(const f of fittings){
    assert.ok(schoolWeight(f.x,f.z)>.9);
    const h=f.y-W.ground(f.x,f.z);
    assert.ok(h>.1&&h<6.2,`${f.x},${f.z}: ${h}`);
    assert.ok([f.x,f.y,f.z].every(Number.isFinite));
    if(f.reach)assert.ok(f.level>0&&f.level<.7&&f.reach<=20);
  }
  // The low strips sit in the coping and face the walk, never the lawn.
  for(const f of fittings.filter(f=>f.form==='strip'&&Math.abs(f.normal[1])<.5&&Math.abs(f.normal[0]+f.normal[2])===1)){
    const u=f.normal[0]?f.x-X:f.z-Z,n=f.normal[0]||f.normal[2];
    assert.ok(Math.abs(Math.abs(u)-3.203)<1e-6&&u*n<0);
  }
});

test('a wall between a lamp and the paving leaves a soft shadow without darkening the lit side',()=>{
  const lamp=[{x:300,z:-300,y:W.ground(300,-300)+4,reach:6,level:.6}];
  const open=bakeCampus(W.ground,[],[],lamp),shut=bakeCampus(W.ground,[],[],lamp,[[302,-305,302,-295]]);
  assert.equal(at(shut,298,-300)[0],at(open,298,-300)[0]);
  const lit=at(open,303.4,-300)[0],shade=at(shut,303.4,-300)[0];
  assert.ok(lit>60&&shade<lit*.35&&shade>0,`${shade} of ${lit}`);
});

test('unlit texels keep a lamp height above their own ground, so pools have no dark rim',()=>{
  const field=bakeCampus(W.ground,[],campusLenses(W.ground),fittings);
  for(const [x,z] of [[296,-210],[262,-300],[330,-380],[304,-60]]){
    const h=at(field,x,z)[2]/4-W.ground(x,z);
    assert.ok(h>1&&h<14,h);
  }
  // Pergola, coping and palm pools reach the map.
  for(const f of fittings)if(f.reach)assert.ok(at(field,f.x,f.z)[0]>40);
});

test('the evening adds four small meshes, none of them drawn away from the school',()=>{
  const scene=new Scene(),night=[],clock={value:12};
  const update=campusEvening(scene,{ground:W.ground,night},fittings,clock);
  assert.equal(scene.children.length,4);
  const triangles=scene.children.reduce((n,{geometry:g})=>n+(g.index?.count??g.attributes.position.count)/3,0);
  assert.ok(triangles<1900,triangles);
  const shown=()=>scene.children.filter(m=>m.visible).map(m=>m.name);
  update(262,-154,2,1,0);
  assert.deepEqual(shown(),['School lenses','Moths']);
  update(262,-154,1,1,0);
  assert.ok(shown().includes('School flag')&&!shown().includes('Moths'));
  update(304,-310,2,1,0);
  assert.ok(shown().includes('Damp tiles')&&!shown().includes('Moths'));
  update(0,0,2,0,0);
  assert.deepEqual(shown(),[]);
  assert.equal(night.length,1);
  const still=new Scene();
  campusEvening(still,{ground:W.ground,night:[]},fittings,clock,true);
  assert.ok(!still.children.some(m=>m.name==='Moths'));
  const lamp=mothLamp(W.ground);
  assert.ok(fittings.some(f=>f.form==='disc'&&Math.hypot(f.x-lamp.x,f.z-lamp.z)<.01&&Math.abs(f.y-lamp.y)<.3));
});

test('the flag keeps five gold stars in the hoist half',()=>{
  const {position:p,color:c}=flagGeometry().attributes;
  let gold=0;
  for(let i=0;i<p.count;i++)if(c.getY(i)>.1){
    gold++;
    assert.ok(p.getX(i)>0&&p.getX(i)<.75&&p.getY(i)<0&&p.getY(i)>-.55);
  }
  assert.equal(gold,5*10*3*2);
});

test('students on the way to class keep to paved walks and come out only at night',()=>{
  const people=campusWalkers(W.ground,x=>x).filter(o=>o.path.evening);
  assert.equal(people.length,eveningPaths().length);
  for(const {path} of people)for(let t=0;t<2*path.half/path.speed;t+=.4){
    const {x,z}=positionOnPath(path,t,{});
    if(path.eastWest)assert.ok(Math.abs(z-Z)<2.4&&x>287.5&&x<300.7);
    else if(path.x<280)assert.ok(x>273.3&&x<275);
    else assert.ok(z<-294&&z>-323&&x>299&&x<309);
  }
});

test('a clipped globe is closed, even in compact mode, and stays within its pot spacing',()=>{
  for(const compact of [false,true]){
    let triangles=0;
    const points=[];
    const B={nv:0,v(x,y,z){points.push([x,y,z]);return this.nv++},tri(){triangles++},
      quad(...q){for(const p of q.slice(0,4))points.push(p);triangles+=2}};
    clippedGlobe({compact,buf:()=>B,rng:W.rng,mats:{vergeSprays:{}},tx:1,cv:1},0,0,0,.78);
    assert.ok(triangles<=(compact?220:490),triangles);
    for(const [x,y,z] of points)assert.ok(Math.hypot(x,y/.83,z)<.78*1.28);
  }
  assert.ok(Array.isArray(schoolLenses));
});
