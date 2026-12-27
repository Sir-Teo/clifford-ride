import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {gradeYuzhengSite} from '../yuzheng-site.js';
import {
  gradeYuzhengSports,onYuzhengSports,makeYuzhengSports,
  sportsDatum,courts,athletics,straight,insideRadius,lane
} from '../yuzheng-sports.js';

W.setData(data);W.prepRoads();
const terr={...data.terrain,H:Float32Array.from(data.terrain.h,n=>n/20)};
const {nx,step}=terr;
function at(H,x,z){
  const a=(x-data.box[0])/step,b=(z-data.box[2])/step;
  const i=Math.floor(a),j=Math.floor(b),k=i+nx*j,u=a-i,v=b-j;
  return u+v<=1?H[k]*(1-u-v)+H[k+1]*u+H[k+nx]*v:
    H[k+nx+1]*(u+v-1)+H[k+1]*(1-v)+H[k+nx]*(1-u);
}
const before=terr.H.slice();
gradeYuzhengSports(terr,data.box);
gradeYuzhengSite(terr,data.box);
const level=([x,z])=>{
  assert.ok(Math.abs(at(terr.H,x,z)-sportsDatum)<1e-4);
  assert.ok(onYuzhengSports({x,z}));
};

test('the 200 m measurement line and all four courts lie on the school terrace',()=>{
  assert.ok(Math.abs(2*straight+2*Math.PI*(insideRadius+.30)-200)<1e-6);
  const outer=insideRadius+4*lane+.55;
  for(const k of [-1,1]){
    for(let v=-straight/2;v<=straight/2;v+=.25)level(athletics.at(k*outer,v));
    for(let a=0;a<Math.PI;a+=.004){
      level(athletics.at(outer*Math.cos(a),k*(straight/2+outer*Math.sin(a))));
    }
  }
  for(let u=-16.5;u<=16.5;u+=.5)for(let v=-16.5;v<=16.5;v+=.5){
    for(const court of courts)level(court.at(u,v));
  }
  for(let v=-62;v<=42.5;v+=.5)level(athletics.at(-23.42,v));
  for(let v=-26;v<=14;v+=.5)level(athletics.at(31.5,v));
});

test('grading leaves all sampled nearby lanes, verges and existing buildings unchanged',()=>{
  function unchanged(x,z){
    assert.ok(Math.abs(at(before,x,z)-at(terr.H,x,z))<1e-4);
    assert.ok(!onYuzhengSports({x,z}));
  }
  for(const i of [13,1001,1049]){
    const r=W.roads[i];
    for(let t=0;t<r.len;t+=.25){
      const [x,z,dx,dz]=W.at(r,t);
      for(const k of [-1,0,1]){
        const side=(r.w/2+.25)*k;
        unchanged(x-side*dz,z+side*dx);
      }
    }
  }
  for(const b of data.buildings){
    for(const [x,z] of W.pts(b[4]))if(x< -1290&&x> -1510&&z> -65&&z<200)unchanged(x,z);
  }
});

test('eight rim assemblies, goals and boundary walls sit clear of the inner lap',()=>{
  const goals=[],nets=[],walls=[],lights=[];
  let patches=0;
  makeYuzhengSports({
    box(m,x,y,z){if(m==='schoolFlood')lights.push([x,y,z])},
    cyl(){},beam(){},solid(){},lin:W.lin,walls,
    schoolGoal(...p){goals.push(p)},
    buf:m=>({quad(...p){if(m==='schoolCord')nets.push(p)}}),
    patch(){patches++}
  });
  assert.equal(patches,1);
  assert.equal(nets.length,8*12);
  assert.equal(goals.length,2);
  assert.equal(lights.length,14);
  for(const [x,y,z] of goals){
    assert.ok(Math.abs(y-sportsDatum-.076)<1e-5);
    level([x,z]);
  }
  for(const [x,z,X,Z] of walls){
    for(let i=0;i<=40;i++){
      const [u,v]=athletics.from(x+(X-x)*i/40,z+(Z-z)*i/40);
      assert.ok(Math.hypot(u,Math.max(0,Math.abs(v)-straight/2))>insideRadius+4*lane);
    }
  }
});

test('the flag stands east of the gym and clear of track, classrooms and road',async()=>{
  const {flagStaff:[x,z]}=await import('../yuzheng-sports.js');
  const {westCampus}=await import('../yuzheng-site.js');
  const cloth=[],walls=[];
  makeYuzhengSports({
    box(){},cyl(){},beam(){},solid(){},schoolGoal(){},patch(){},lin:W.lin,walls,
    buf:m=>({quad(...p){if(m==='white')cloth.push(...p.slice(0,4))}})
  });
  assert.ok(x>westCampus.E[2][0]&&z>westCampus.E[2][1]);
  assert.ok(cloth.length>50);
  for(const [u,h,v] of cloth){
    assert.ok(Math.hypot(u-x,v-z)<1.4&&h>sportsDatum+9&&h<sportsDatum+14);
  }
  const landing=walls.filter(([a,b])=>Math.hypot(x-a,z-b)<6);
  assert.equal(landing.length,4);
  for(const [u,v] of landing){
    assert.ok(W.roadGap(u,v)>4);
    assert.ok(Math.abs(W.ground(u,v)-sportsDatum)<.16);
  }
});
