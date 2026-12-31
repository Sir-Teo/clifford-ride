import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {drivePoint,driveHeight,C,S,L} from '../horizon-drive.js';
import {westGarage} from '../horizon-garage.js';

W.setData(raw);
W.prepRoads();
const [X,Z]=drivePoint(0,0);
const local=([x,y,z])=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C,y];
const faces=[],boxes=[];
let triangles=0,queries=0;
westGarage({...W,walls:[],solid(){},V:(...p)=>p,
  ground(x,z){queries++;return W.ground(x,z)},
  buf:m=>({quad(a,b,c,d,n,uv,col){
    faces.push({m,q:[a,b,c,d].map(local),col});
    triangles+=2;
  }}),
  box(m,x,y,z,w,h,d,col){
    boxes.push({centre:local([x,y,z]),w,h,d,col});
    triangles+=12;
  },
  beam(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n}
},[]);

test('the parking plate clears its pole and the P and arrow sit beyond the blue face',()=>{
  const plate=boxes.find(b=>b.col==='#174788');
  const pole=boxes.find(b=>b.col==='#d5d2cb');
  assert.ok(plate.centre[1]+plate.d/2<pole.centre[1]-pole.d/2);
  const ink=faces.filter(({q})=>q.every(([u,d])=>Math.abs(u-plate.centre[0])<.26&&Math.abs(d-plate.centre[1])<.04));
  assert.equal(ink.length,11);
  assert.ok(ink.every(face=>face.m==='metal'));
  for(const {q} of ink)for(const [,d,y] of q){
    assert.ok(Math.abs(plate.centre[1]-plate.d/2-d-.006)<1e-6);
    assert.ok(y>plate.centre[2]&&y<plate.centre[2]+plate.h);
  }
});

test('the west drain and closed access cover track the ramp across its slope',()=>{
  const slots=faces.filter(({col})=>col[0]===.042);
  assert.equal(slots.length,65);
  const cover=faces.filter(({col})=>col[0]===.104);
  assert.equal(cover.length,8);
  for(const {q} of cover){
    assert.ok(Math.hypot(q[0][0]+1.446,q[0][1]-1.716)<1e-6);
    for(const [u,d] of q.slice(1))assert.ok(Math.abs(Math.hypot(u+1.446,d-1.716)-.335)<1e-6);
  }
  for(const {q} of [...slots,...cover])for(const [u,d,h] of q)
    assert.ok(Math.abs(h-driveHeight(u,d,W.ground)-(d>0?.022:.014))<1e-6);
  const signs=faces.filter(({q})=>q.every(([,d])=>Math.abs(d-L+.024)<1e-6));
  assert.equal(new Set(signs.map(({q})=>q[0][0].toFixed(3))).size,6);
  assert.ok(queries<=1454,queries);
  assert.ok(triangles<=2470,triangles);
});
