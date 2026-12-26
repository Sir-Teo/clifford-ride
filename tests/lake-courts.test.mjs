import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeBasin,lakePools,lakeClub,lakeBlocked,lakeLift,lakePlants,makeLakeCourts} from '../lake-courts.js';

W.setData(data);
W.prepRoads();
const mesh={},walls=[],tops=[],boxes=[];
const plants=makeLakeCourts({ground:W.ground,lin:W.lin,walls,tops,mats:{},
  buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>boxes.push([x,y,z,w,h,d]),
  cyl:(m,x,y,z,r,h)=>boxes.push([x,y,z,r,h,r])});

test('The two pool surfaces are horizontal, above terrain and within their raised paving',()=>{
  const water=mesh.yueWater;
  let start=0;
  for(const p of lakePools){
    const Y=water.P[start*3+1];
    for(let i=0;i<p.length;i++){
      const j=(start+i)*3;
      assert.equal(water.P[j+1],Y);
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
      for(let k=0;k<10;k++){
        const u=x+(X-x)*k/10,v=z+(Z-z)*k/10,g=W.ground(u,v);
        assert.ok(Y>g+.03);
        assert.ok(Math.abs(lakeLift(u,v,W.ground)+g-Y-.34)<.02);
      }
    }
    start+=p.length;
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
    for(let x=Math.min(...xs);x<Math.max(...xs);x+=1.5)
      for(let z=Math.min(...zs);z<Math.max(...zs);z+=1.5)
        if(W.inside(p,x,z))assert.ok(W.ground(x,z)<Y);
  }
  assert.equal(water.nv,start);
  assert.equal(tops.length,1);
  assert.deepEqual(tops[0].p,lakeClub);
  assert.ok(tops[0].lakeClub&&tops[0].floors===2&&tops[0].top>tops[0].lo+7);
  assert.ok(boxes.every(b=>b.every(Number.isFinite)&&Math.min(...b.slice(3))>0));
  assert.ok(walls.every(w=>w.every(Number.isFinite)));
});

test('Pool grading never moves existing road edges or residential tower foundations',()=>{
  const sample=[];
  for(const id of [5,19,240,241,242,330,620]){
    const r=W.roads[id];
    for(let j=0;j<r.len;j+=1.5){
      const [x,z,tx,tz]=W.at(r,j),w=r.w/2+2.1*r.s;
      for(const t of [-1,0,1])sample.push([x+t*w*tz,z-t*w*tx]);
    }
  }
  for(let i=1124;i<1154;i++){
    const p=W.pts(data.buildings[i][4]);
    p.forEach(([x,z],j)=>{
      const [X,Z]=p[(j+1)%p.length];
      for(let t=0;t<1;t+=.05)sample.push([x+t*(X-x),z+t*(Z-z)]);
    });
  }
  const initial=W.terr.H.slice();
  W.terr.H.set(data.terrain.h.map(n=>n/20));
  try{
    const heights=sample.map(p=>W.ground(...p));
    lakeBasin(W.terr,W.box);
    for(const [j,p] of sample.entries())assert.equal(W.ground(...p),heights[j]);
  }finally{W.terr.H.set(initial)}
});

test('The planted fringe stays out of the pools and access decks',()=>{
  assert.deepEqual(lakePlants(),plants);
  for(const {x,z} of plants){
    assert.ok(!lakePools.some(p=>W.inside(p,x,z))&&!W.inside(lakeClub,x,z));
    assert.equal(lakeLift(x,z,W.ground),0);
  }
  for(const [x,z,k] of data.items)if(k>=3)assert.ok(!lakeBlocked({x:x/10,z:z/10,k}));
});
