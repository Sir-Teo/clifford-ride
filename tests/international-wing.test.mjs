import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeInternationalWing} from '../international-wing.js';

W.setData(data);
W.prepRoads();
const raw=W.D.buildings[5775][4];
const p=Array.from({length:raw.length/2},(_,i)=>[raw[2*i]/10,raw[2*i+1]/10]);
const lo=Math.max(...p.map(([x,z])=>W.ground(x,z)))+.25;
const floors=W.D.buildings[5775][1];
const t={p,lo,top:lo+floors*3.6+1,academy:5775,floors};
const boxes=[],signs=[],collisions=[],cells={};
const buf=m=>cells[m]??=new W.Buf();
makeInternationalWing({buf,ground:W.ground,lin:W.lin,
  box(m,x,y,z,w,h,d,col,yaw=0){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite)&&w>0&&h>0&&d>0);
    const a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw));
    boxes.push({x,y,z,w:w*a+d*b,h,d:d*a+w*b,col});
  },
  sign(text,x,y,z,ry,w,h,o){signs.push({text,x,y,z,ry,w,h,o})},
  cyl(){},ball(){},solid(x,z,w,d,yaw=0){
    const a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw));
    collisions.push({x,z,w:w*a+d*b,d:d*a+w*b});
  }},t);

test('the four corner caps shelter the roof without covering the open court',()=>{
  assert.equal(t.floors,6);
  const caps=boxes.filter(b=>b.y>t.top+2&&b.w>10&&b.d>10);
  assert.equal(caps.length,4);
  for(const b of caps)assert.ok(W.inside(t.p,b.x,b.z));
  for(const {x,z,w,d} of [...boxes,...collisions]){
    assert.ok(x-w/2>335&&x+w/2<398.5,'within the school fence and west apron');
    assert.ok(z-d/2> -337.5&&z+d/2< -277,'outside the tracks and pool');
    assert.ok(x+w/2<=353||x-w/2>=379||z+d/2<=-322||z-d/2>=-293,'court clear');
  }
});

test('glazing follows six floor lines with pitched entrance lettering on the west',()=>{
  const {P,N,nv}=cells.foyer;
  const levels=Array.from({length:4},()=>new Set());
  for(let i=0;i<nv;i++){
    const nx=N[i*4],nz=N[i*4+2];
    levels[nz>0?0:nx<0?1:nz<0?2:3].add(Math.floor((P[i*3+1]-lo)/3.6));
  }
  for(const row of levels)assert.deepEqual([...row].sort(),[0,1,2,3,4,5]);
  for(const {P,U,nv} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
  }
  const label=signs.find(o=>o.text.includes('INTERNATIONAL'));
  assert.ok(label.x<337&&label.z===-307.75&&Math.sin(label.ry)<-.99);
  assert.ok(label.text.join('').replaceAll(' ','').includes('国际楼'));
  const steps=boxes.filter(b=>b.x<337.5&&b.y<lo+.1&&b.h<.1&&b.d>9).sort((a,b)=>a.x-b.x);
  assert.ok(steps.length>=5);
  for(const [i,b] of steps.entries()){
    if(i)assert.ok(b.y>steps[i-1].y&&b.y-steps[i-1].y<.19);
    assert.ok(collisions.some(c=>Math.abs(c.x-b.x)<=c.w/2&&c.d>9));
  }
  const first=steps[0];
  assert.ok(Math.abs(first.y+first.h-W.ground(first.x,first.z))<.20,'flight meets apron');
});
