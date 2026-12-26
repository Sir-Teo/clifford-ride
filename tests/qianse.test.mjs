import {qianseGrove} from '../qianse-grove.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {qiansePlaza,inQiansePlaza} from '../qianse.js';

test('the medallion falls inside 千色园, just south of the 十二街 axis',()=>{
  const park=W.pts(data.areas[135][1]);
  assert.ok(data.pois.some(([name,,x,z])=>name==='千色园'&&inQiansePlaza(x,z)));
  assert.ok(W.inside(park,120,-256.8));
  const street=data.roads[633];
  assert.equal(street[4],'绿怡花园十二街');
  const [x,z]=W.pts(street[5]).sort((a,b)=>a[0]-b[0])[0];
  assert.ok(x>136&&x<141&&z< -256.8&&z> -262);
  for(const p of [[120,-256.8],[113,-271],[106,-257],[114,-246]])
    assert.ok(inQiansePlaza(...p));
  for(const p of [[99,-257],[132.8,-270.9],[139,-260],[120,-239],[105,-274]])
    assert.ok(!inQiansePlaza(...p));
});

test('shared stone and hedge batches hug the grade and stop short of both pavements',()=>{
  W.setData(data);
  W.prepRoads();
  const cells={pave:new W.Buf(),hedge:new W.Buf()};
  qiansePlaza({buf:m=>cells[m],ground:W.ground});
  let count=0;
  const radii=new Set();
  for(const b of Object.values(cells)){
    count+=b.ni/3;
    b.orient();
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(inQiansePlaza(x,z));
      assert.ok(W.roadGap(x,z)>2.1);
      const h=y-W.ground(x,z);
      assert.ok(h>-.041&&h<=.571);
      radii.add(Math.round(Math.hypot(x-120,z+256.8)*100));
    }
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3);
      const edge=j=>b.P.slice(3*j,3*j+3).map((v,k)=>v-b.P[3*a+k]);
      const [x,y,z]=edge(c),[X,Y,Z]=edge(d);
      const [u,v,w]=b.N.subarray(a*4,a*4+3);
      assert.ok((y*Z-z*Y)*u+(z*X-x*Z)*v+(x*Y-y*X)*w>.001);
    }
  }
  for(const r of [289,965,1465,1680])assert.ok(radii.has(r));
  assert.ok(count<1800);
});

test('park planting is confined to the grove, with no trunks or shrubs on the plaza',()=>{
  W.setData(data);
  W.prepRoads();
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const near=items.filter(({x,z})=>inQiansePlaza(x,z));
  assert.equal(near.length,16);
  const park=W.pts(data.areas[135][1]);
  const before=items.map(t=>[t.x,t.z,t.s]);
  qianseGrove(items);
  assert.equal(items.length,before.length);
  assert.equal(items.filter(({x,z})=>inQiansePlaza(x,z)).length,0);
  let moved=0,taller=0;
  for(const [i,{x,z,s}] of items.entries()){
    const [X,Z,S]=before[i];
    if(X!==x||Z!==z){
      assert.ok(inQiansePlaza(X,Z)&&W.inside(park,x,z));
      assert.ok(W.roadGap(x,z)>2.2);
      moved++;
    }else if(s!==S){
      assert.ok(W.inside(park,x,z)&&s<=1.68&&s>1.15);
      taller++;
    }
  }
  assert.equal(moved,near.length);
  assert.equal(taller,96);
});
