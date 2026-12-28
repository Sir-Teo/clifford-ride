import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {beforeLaneFit} from './yue-surface.mjs';
import {yiyunGrade} from '../yiyun-grade.js';
import {yueGrade} from '../yue-grade.js';
import {yuePoint,fitYue,yueApproach} from '../yue-site.js';
import {shanApproachLift} from '../shan-approach.js';

const initial=beforeLaneFit(W,data);
W.setData(data);
W.prepRoads();
const current=W.terr.H,estate=W.pts(data.estate[0]);

test('月明轩 only adjusts the eight matching drives on the fitted hillside inside Qifu',()=>{
  const H=initial.slice(),grid={...W.terr,H};
  yueGrade({...W.D,roads:W.D.roads.slice(0,-1)},grid,W.box);
  assert.deepEqual(H,initial);
  const k=(668+1900)/12*392+(-970+2350)/12;
  H[k]+=.5;
  yueGrade(W.D,grid,W.box);
  H[k]-=.5;
  assert.deepEqual(H,initial);
  yueGrade(W.D,grid,W.box);
  let n=0;
  for(let i=0;i<H.length;i++){
    if(H[i]===initial[i])continue;
    const x=-2350+i%392*12,z=-1900+Math.floor(i/392)*12;
    for(let a=-12;a<=12;a+=2)for(const b of [-12,12]){
      assert.ok(W.inside(estate,x+a,z+b)&&W.inside(estate,x+b,z+a));
    }
    assert.ok(Math.abs(H[i]-initial[i])<5.4);
    n++;
  }
  assert.equal(n,249);
  // At the far end of the hill the road 20 fit shares grid vertices
  // with the apartments. Verify the final field in construction order.
  yiyunGrade(W.D,grid,W.box);
  assert.deepEqual(H,current);
});

function slopes(H,r){
  const prev=W.terr.H;
  W.terr.H=H;
  try{
    let cross=0,along=0,centre=0;
    const point=(d,t)=>{
      const [x,z,u,v]=W.at(r,d);
      return [x-v*t,z+u*t];
    };
    for(let d=0;d<=r.len-2;d+=.125){
      const a=W.ground(...point(d,-r.w/2)),b=W.ground(...point(d,r.w/2));
      cross=Math.max(cross,Math.abs(a-b)/r.w);
      for(const v of [-r.w/2,0,r.w/2]){
        const p=point(d,v),q=point(d+2,v);
        const grade=Math.abs(W.ground(...p)-W.ground(...q))/Math.hypot(q[0]-p[0],q[1]-p[1]);
        along=Math.max(along,grade);
        if(!v)centre=Math.max(centre,grade);
      }
    }
    return [cross,along,centre];
  }finally{W.terr.H=prev}
}

test('the loop, split gate, fountain and paths have continuous grades',()=>{
  const roads=W.roads.slice(W.D.yue.start);
  assert.equal(roads.length,8);
  for(const r of roads){
    const before=slopes(initial,r),after=slopes(current,r);
    if(r.i===1111)assert.ok(before[0]>.43&&after[0]<.06);
    if(r.i===1110)assert.ok(before[2]>.37&&after[2]<.16);
    if(r.i===1108)assert.ok(before[0]>.19&&after[0]<.06);
    assert.ok(after[0]<.10&&after[1]<.16&&after[2]<.16,[r.i,...after].join());
    for(let j=0;j<3;j++)assert.ok(after[j]<=before[j]+.001,[r.i,j,before[j],after[j]].join());
  }
});

test('all 52 paths support the bike continuously from the sill to the road',()=>{
  const {sites}=W.D.yue;
  let n=0;
  for(const site of sites){
    const s=fitYue(site,W.ground),{flights}=yueApproach(s,W.ground);
    for(const {v,V,h,Y,steps} of flights){
      n+=steps;
      for(const u of [-1.3,0,1.3])for(let j=0;j<=10;j++){
        const [x,z]=yuePoint(s,u*s.entry,s.entry*(v+(V-v)*j/10));
        assert.ok(W.inside(estate,x,z));
        const y=W.ground(x,z)+shanApproachLift(x,z,sites,W.ground);
        assert.ok(Math.abs(y-s.base-h-(Y-h)*j/10)<.001,[x,z,y].join());
      }
    }
  }
  assert.equal(n,371);
});
