import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeAcademyTheatre} from '../academy-theatre.js';

W.setData(data);
W.prepRoads();
const ring=W.D.buildings[5777][4];
const p=Array.from({length:ring.length/2},(_,i)=>[ring[2*i]/10,ring[2*i+1]/10]);
const lo=Math.max(...p.map(q=>W.ground(...q)))+.25;
const cells={},walls=[],boxes=[];
makeAcademyTheatre({
  ground:W.ground,lin:W.lin,walls,buf:m=>cells[m]??=new W.Buf(),
  box(m,x,y,z,w,h,d){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    boxes.push({x,y,z,w,h,d});
  }
},{p,lo,academy:5777});

test('three walls connect to the theatre and keep clear of the pool walkway and roads',()=>{
  assert.equal(walls.length,3);
  for(const [x,z,X,Z] of walls){
    if(z!==Z){
      const back=Math.max(z,Z);
      assert.ok(W.inside(p,x,back+.02)&&!W.inside(p,x,back-.02));
    }
    for(let j=0;j<=40;j++){
      const u=x+(X-x)*j/40,v=z+(Z-z)*j/40;
      assert.ok(W.roadGap(u,v)>2.1&&v>=-194.1);
    }
    for(const [u,v] of [[x,z],[X,Z]]){
      const {P,nv}=cells.plain,contact=[];
      for(let i=0;i<nv;i++)if(Math.abs(P[3*i]-u)<.001&&Math.abs(P[3*i+2]-v)<.001)contact.push(P[3*i+1]);
      assert.ok(Math.min(...contact)<W.ground(u,v)&&Math.max(...contact)>lo+6.8);
    }
  }
  assert.ok(boxes.every(b=>b.z-b.d/2> -196.1));
  assert.ok(boxes.filter(b=>b.z<-195).every(b=>b.y-W.ground(b.x,b.z)>2.25));
});

test('two rows of glazing, a sloping roof and a raised hood face the pool',()=>{
  assert.equal(cells.foyer.nv,40);
  let roof=0,hood=0;
  for(const {P,N,I,ni} of Object.values(cells))for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3),pt=k=>new Vector3().fromArray(P,k*3);
    const v=pt(a),n=pt(b).sub(v).cross(pt(c).sub(v)).normalize();
    assert.ok(n.dot(new Vector3().fromArray(N,4*a))>125);
    assert.ok(v.y<lo+8&&v.z> -196.1);
    if(v.y>lo+6.9&&n.y>.9&&n.z<0)roof++;
    if(v.z< -195.5&&n.y>0&&n.z<0)hood++;
  }
  assert.ok(roof>=4&&hood>=4);
});

test('four-by-four glazing faces the pool and the eight hood ribs leave the approach clear',()=>{
  const {metal,plain,foyer}=cells;
  const rows=Array.from({length:5},()=>[]);
  for(let i=0;i<metal.nv;i+=4){
    if(metal.N[4*i+2]!==-127)continue;
    const centre=(metal.P[3*i]+metal.P[3*i+6])/2;
    rows[2+Math.round((centre-362.15)/6.26)].push(metal.P[3*i+1]);
  }
  for(const [i,heights] of rows.entries()){
    assert.equal(heights.length,i===0?8:10);
    const upper=heights.slice(-5);
    for(let j=1;j<upper.length;j++)assert.ok(Math.abs(upper[j]-upper[j-1]-.515)<.001);
  }
  const ribs=new Set();
  for(let i=0;i<plain.nv;i+=4){
    if(Math.abs(plain.P[3*i+3]-plain.P[3*i]-.09)>.001)continue;
    ribs.add(plain.P[3*i]);
    for(let j=i;j<i+4;j++){
      const [x,y,z]=plain.P.subarray(3*j,3*j+3);
      assert.ok(y-W.ground(x,z)>2.25);
    }
  }
  assert.equal(ribs.size,8);
  assert.ok(boxes.length*12+(plain.ni+metal.ni+foyer.ni)/3<1420);
});
