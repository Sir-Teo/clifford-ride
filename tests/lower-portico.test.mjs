import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import outlines from '../data/compact.json' with {type:'json'};
import {makeAcademyPlaza} from '../academy-plaza.js';

W.setData(data);
W.prepRoads();
const X=307.65,Z=-132.36,base=W.ground(X,Z)+.13;
for(const compact of [true,false])test('lower school openings match the front photograph, compact='+compact,()=>{
  const boxes=[],walls=[],panes=[],noop=()=>{};
  const tops=outlines.filter(t=>[767,5776,5777].includes(t.academy));
  const {top,lo}=tops.find(t=>t.academy===767);
  makeAcademyPlaza({...W,tops,compact,mats:{academyQuiet:{}},patch:noop,cyl:noop,ball:noop,sign:noop,
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    solid:(x,z,w,d)=>walls.push({x,z,w,d}),
    buf:m=>m==='academyTurf'?new W.Buf():({quad(a,b,c,d){
      if(m==='classroom'&&a[2]<-125.6&&a[2]>-125.7&&a[1]>lo+.67*(top-lo)&&
        Math.abs(a[0]-b[0])<2.9)panes.push([a,b,c,d]);
    }})});
  assert.equal(panes.length,12);
  // Two paired windows in each projecting section and two under the
  // end canopy on either side of the centre stack.
  for(const side of [-1,1]){
    const row=panes.map(([a,b])=>side*((a[0]+b[0])/2-X)).filter(x=>x>0).sort((a,b)=>a-b);
    assert.equal(row.length,6);
    for(let j=0;j<6;j+=2)assert.ok(row[j+1]-row[j]<3.3);
  }
  const front=walls.filter(t=>Math.abs(t.z-Z)<.001).sort((a,b)=>a.x-b.x);
  assert.equal(front.length,4);
  const gap=i=>front[i+1].x-front[i].x-(front[i].w+front[i+1].w)/2;
  const span=front[3].x-front[0].x+(front[3].w+front[0].w)/2;
  assert.ok(Math.abs(gap(1)/span-124/311)<.02);
  assert.ok(Math.abs(gap(0)/span-39/311)<.02&&Math.abs(gap(0)-gap(2))<.01);
  const head=x=>Math.min(...boxes.filter(t=>Math.abs(t.x-x)<t.w/2&&Math.abs(t.z-Z)<t.d/2&&
    t.y>base+2).map(t=>t.y-base));
  for(const s of [-1,1])assert.ok(Math.abs((head(X)-head(X+5.88*s))/span-16/311)<.01);
  const posts=walls.filter(t=>t.z>Z&&t.z<Z+1.1&&Math.abs(t.x-X)<3.25);
  assert.equal(posts.length,2);
  for(const p of posts)assert.ok(Math.abs(p.x-X)-p.w/2>1.86);
});
