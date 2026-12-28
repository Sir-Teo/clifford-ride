import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {paintCrossing} from '../zebra-paint.js';
import {zhongyunVerge,zhongyunTrees,zhongyunRed} from '../zhongyun-verge.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const marks=zebraCrossings(W.roads);

test('the mall pair and western X939 crossing are independent on a stale map',()=>{
  const red=[];
  for(const [r,ds] of marks)for(const d of ds)if(zhongyunRed(r,d))red.push([r.i,d]);
  assert.deepEqual(red,[[294,21.5],[341,31.5],[761,W.roads[761].L[10]+2.05]]);
  const roads=W.roads.with(341,{...W.roads[341],one:0}),stale=zebraCrossings(roads);
  assert.equal(stale.get(roads[294])[0],11.5);
  assert.equal(stale.get(roads[341])[0],10.5);
  assert.deepEqual(stale.get(roads[761]),marks.get(roads[761]));
  zhongyunVerge({roads});
});

test('X939 has one bed between the survey points and no invented crossing on the far side',()=>{
  const west=W.roads[761],far=W.roads[189],[d]=marks.get(west);
  const [x,z,tx,tz]=W.at(west,d);
  assert(Math.hypot(x+1023.39,z+707.11)<.02);
  for(const [X,Z,sign]of [[-1017,-706.91,-1],[-1029.13,-704.01,1]]){
    const along=sign*((X-x)*tx+(Z-z)*tz);
    assert(along>5&&along<7);
  }
  assert(marks.get(far).every(s=>Math.abs(s-far.L[22])>20));
  for(const side of [-1,1])assert.equal(warningStrip(west,d,side,()=>false,()=>false),undefined);
  const stale={...west,p:west.p.with(10,[-1021.5,-707.6])};
  assert(!zebraCrossings(W.roads.with(761,stale)).has(stale));
  assert(!zhongyunRed(stale,d));
  assert(!zhongyunRed(west,d+2));
});

test('the red bed spans each approach from gutter to gutter on the same road triangles as the bars',()=>{
  W.makeRoads([]);
  for(const r of [W.roads[341],W.roads[294],W.roads[761]]){
    const white=new W.Buf(),bed=new W.Buf();
    paintCrossing(white,r,marks.get(r)[0],bed);
    assert(white.nv>bed.nv);
    const {P,I,ni}=bed;
    let area=0;
    for(let i=0;i<ni;i+=3){
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      area+=Math.abs((P[b]-P[a])*(P[c+2]-P[a+2])-(P[c]-P[a])*(P[b+2]-P[a+2]))*.5;
    }
    assert(Math.abs(area-3.2*(r.w-.62))<.005);
    for(let i=0;i<3*bed.nv;i+=3)
      assert(Math.abs(P[i+1]-W.ground(P[i],P[i+2])-W.roadY(r.c)-.007)<.03);
  }
});

test('the camera array clears traffic and the island, pole and four drums leave the walk clear',()=>{
  const solids=[],beams=[],boxes=[],posts=[],checks=new W.Buf();
  zhongyunVerge({...W,V:(...p)=>new Vector3(...p),beam:(...p)=>beams.push(p),box:(...p)=>boxes.push(p),
    solid:(...p)=>solids.push(p),buf:()=>checks,cyl:(...p)=>posts.push(p)});
  assert.equal(boxes.filter(p=>p[4]===.231).length,8);
  assert.equal(posts.filter(p=>p[4]===.317).length,4);
  assert.equal(checks.nv,4*4*16*4);
  assert(beams.length>2);
  for(const [,a,b] of beams)for(const {x,y,z} of [a,b])assert(y>W.ground(x,z)+6);
  const [X,Z,tx,tz]=W.at(W.roads[341],31.5);
  assert(solids.length>20);
  for(const [x,z,w,h,r=0] of solids)for(const u of [-w/2,w/2])for(const v of [-h/2,h/2]){
    const px=x+Math.cos(r)*u+Math.sin(r)*v,pz=z-Math.sin(r)*u+Math.cos(r)*v;
    assert(W.roadGap(px,pz)>1.8);
    assert((px-X)*tx+(pz-Z)*tz< -2);
  }
});

test('moving trees out of the splitter preserves the model sequence and road clearance',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  zhongyunTrees(items,W.roads);
  const moved=items.filter(({x,z},i)=>x!==data.items[i][0]/10||z!==data.items[i][1]/10);
  assert.equal(moved.length,10);
  assert.deepEqual(items.map(t=>t.k),data.items.map(a=>a[2]));
  for(const t of moved)assert(!t.k&&W.roadGap(t.x,t.z)>4.5);
});
