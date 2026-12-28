import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {shanLift} from '../shan-gardens.js';
import {shanWalks} from '../shan-site.js';
import {ancillaryBlocked,shanAncillary} from '../shan-ancillary.js';
import {ridgeBlocked,ridgeLift,ridgeRows,ridgePoint,length,ridgePlants,makeRidge} from '../shan-ninth.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const limits=[data.estate[0],data.zones[4][3]].map(W.pts);
const close=(a,b,d=1e-6)=>assert.ok(Math.abs(a-b)<d,[a,b].join());
const ride=(x,z)=>ground(x,z)+shanLift(x,z,W.D.shan.sites,ground);
function local(x,z,r=0){
  for(const p of limits){
    assert.ok(W.inside(p,x,z));
    if(r)for(let i=0;i<p.length;i++)assert.ok(seg(x,z,p[i],p[(i+1)%p.length])[0]>r,[x,z,r].join());
  }
}
function model(){
  const faces=[],walls=[],fittings=[];
  makeRidge({ground,walls,mats:{shanWeave:{}},quad(m,p,c,n){faces.push({m,p,c,n})},
    box(m,x,y,z){fittings.push([x,z])},mesh(g,x,y,z){fittings.push([x,z])}});
  return {faces,walls,fittings};
}

test('the brick climb from 八街 joins the full width of 九街 and follows both estate limits',()=>{
  const {x,z,width}=shanWalks.find(s=>s.up==='w8');
  close(length,122.71735,.00001);
  for(const sign of [-1,1]){
    assert.deepEqual(ridgePoint(0,sign),[-1314.4-2*sign,266.4]);
    assert.deepEqual(ridgePoint(length,sign),[x,z+sign*width/2]);
  }
  for(let i=0;i<=540;i++){
    const [x,z]=ridgePoint(i*length/540);
    local(x,z,2.71);
    assert.ok(ridgeBlocked({x,z,k:0}));
    assert.ok(ridgeBlocked({x,z,k:4}));
  }
  const {faces,walls,fittings}=model();
  for(const {p} of faces)for(const [x,y,z] of p){
    local(x,z);
    assert.ok(Number.isFinite(y));
  }
  assert.equal(fittings.length,8);
  for(const [x,z] of fittings)local(x,z,.23);
  assert.equal(walls.length,1);
  const plants=[];
  ridgePlants(plants);
  for(const t of plants){
    local(t.x,t.z,t.s*[6.25,3.11,1][t.k]);
    assert.ok(!ridgeBlocked(t)&&!ancillaryBlocked(t),[t.x,t.z].join());
  }
});

test('each brick and stripe has two supported triangles, including beside the low building',()=>{
  const {faces}=model();
  const rows=ridgeRows(ground),paving=faces.slice(0,(rows.length-1)*9);
  assert.ok(paving.length>1400);
  for(const {p} of paving)for(const third of [1,3]){
    const mid=k=>(p[0][k]+p[third][k]+p[2][k])/3;
    const x=mid(0),z=mid(2),y=mid(1);
    close(ride(x,z),y);
    assert.ok(y-ground(x,z)>.11);
    assert.ok(!W.inside(shanAncillary[1].p,x,z));
  }
  for(const {d,xyz} of rows){
    for(const [x,y,z] of xyz)close(ride(x,z),y,.002);
    if(d>6&&d<109)assert.ok(Math.abs(xyz[0][1]-xyz.at(-1)[1])<.049);
  }
});

test('both tyre tracks clear the hydrant and retaining edges without a jump at the joins',()=>{
  const {walls,faces}=model();
  assert.equal(faces.filter(f=>f.c==='#bbb09e').length,7);
  assert.equal(faces.filter(f=>f.c==='#564c42').length,2);
  for(const offset of [-.68,0,.68]){
    let last;
    for(let i=0;i<=800;i++){
      const d=length*i/800,[x,z]=ridgePoint(d,offset),y=ride(x,z);
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>1.52);
      if(last)assert.ok(Math.abs(y-last.y)<.264*Math.hypot(x-last.x,z-last.z),d);
      if(i===0||i===800)close(ridgeLift(x,z,ground),.16,.002);
      last={x,y,z};
    }
  }
});
