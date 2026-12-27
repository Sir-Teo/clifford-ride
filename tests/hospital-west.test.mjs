import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeHospitalWest,hospitalWestLift,hospitalWestBlocked} from '../hospital-west.js';

W.setData(data);
W.prepRoads();
const {ground,roadGap,D}=W;
const tops=[920,921].map(i=>{
  const [st,floors,,name,ring,,part]=D.buildings[i],p=W.pts(ring);
  const lo=Math.max(...p.map(q=>ground(...q)))+.25;
  return {p,st,name,lo,top:lo+part.height,floors};
});
const solids=[],signs=[],rooms=[],materials=new Set();
let clearance=99,triangles=0;
function point(x,y,z){
  assert.ok([x,y,z].every(Number.isFinite));
  if(roadGap(x,z)<=0)clearance=Math.min(clearance,y-ground(x,z));
}
const env={...W,tops,mats:{lobbyGlass:{}},
  box(m,x,y,z,w,h,d,c,a=0){
    assert.ok(w>0&&h>0&&d>0);
    for(const X of [-w/2,0,w/2])for(const Z of [-d/2,0,d/2])
      point(x+X*Math.cos(a)+Z*Math.sin(a),y,z+Z*Math.cos(a)-X*Math.sin(a));
    triangles+=12;
  },
  cyl(m,x,y,z,r,h,c,n){
    assert.ok(roadGap(x,z)>r&&h>0);
    triangles+=4*n;
  },
  solid(...s){solids.push(s)},
  sign(...s){signs.push(s)},
  buf(m){return {quad(a,b,c,d,n,uv,col,id){
    materials.add(m);
    assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
    assert.ok([...uv.flat(),...col].every(Number.isFinite));
    for(const p of [a,b,c,d])point(...p);
    if(m==='hosp')rooms.push(id);
    triangles+=2;
  }}}
};
makeHospitalWest(env);

test('No. 1 canopy spans the lane without kerb collisions or blocked trees',()=>{
  assert.equal(solids.length,2);
  assert.ok(clearance>4.75,clearance);
  for(const [x,z,w,d] of solids){
    assert.ok(roadGap(x,z)>Math.hypot(w,d)/2);
    assert.ok(hospitalWestBlocked({x,z,k:1}));
  }
  assert.equal(D.items.filter(([x,z,k])=>hospitalWestBlocked({x:x/10,z:z/10,k})).length,0);
  for(const x of [-382,-377.7,-373]){
    const lift=hospitalWestLift(x,-746.2-Math.abs(x+377.7)*.06-.12,ground);
    assert.ok(lift>0&&lift<.27);
    assert.equal(hospitalWestLift(x,-749,ground),0);
    if(x>=-382.7&&x<=-371.2)assert.equal(hospitalWestLift(x,-754,ground),.105);
  }
});

test('north portal and east tower name accompany independently lit ward glazing',()=>{
  assert.ok(materials.has('lobbyGlass'));
  assert.ok(rooms.length>300&&rooms.every(Number.isInteger));
  assert.ok(new Set(rooms).size>.95*rooms.length);
  assert.ok(signs.some(([name,,,,yaw])=>name==='CLIFFORD HOSPITAL'&&Math.cos(yaw)<-.99));
  assert.ok(signs.some(([name,,,,yaw])=>Array.isArray(name)&&name.join('')==='祈福医院'&&Math.sin(yaw)>.95));
  assert.ok(triangles<16000,triangles);
});

test('missing campus signatures leave the existing buildings alone',()=>{
  makeHospitalWest({D:data});
  makeHospitalWest({D,tops:[tops[0]]});
});

test('the Fuyi return carries the blue emblem and upright bilingual name',()=>{
  const west=signs.find(([,,,,a,,h])=>Math.sin(a)<-.95&&h>40);
  assert.ok(west);
  const [,x,y,z,,w,h,options]=west;
  assert.ok(x< -417&&z< -720&&y-h/2>tops[1].top);
  const text=[];
  const pen=new Proxy({fillText:t=>text.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  options.draw(pen,128,850);
  assert.equal(text.join(''),'祈福医院HOSPITALCLIFFORD');
  assert.ok(w*h*options.pixelsPerMetre**2<110000);
});
