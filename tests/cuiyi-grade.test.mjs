import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {cuiyiGrade} from '../cuiyi-grade.js';
W.setData(data);
W.prepRoads();
const raw=Float32Array.from(data.terrain.h,v=>v/20);
const estate=W.pts(data.estate[0]);

test('the 绿怡 approach grade only touches the registered block of 12 m terrain cells',()=>{
  const H=raw.slice(),terrain={...W.terr,H};
  cuiyiGrade(data,terrain,W.box);
  assert.deepEqual(H,raw);
  const first=((-568+1900)*terrain.nx+2350-118)/12;
  H[first]+=1;
  cuiyiGrade(W.D,terrain,W.box);
  H[first]-=1;
  assert.deepEqual(H,raw);
  cuiyiGrade(W.D,terrain,W.box);
  let n=0;
  for(let i=0;i<H.length;i++)if(H[i]!==raw[i]){
    const x=-2350+i%terrain.nx*12,z=-1900+Math.floor(i/terrain.nx)*12;
    assert.ok(x>=-118&&x<=-58&&z>=-568&&z<=-496);
    assert.ok(x> -106||z> -520,'keep original elevations under the gate');
    if(z<=-544)assert.ok(x< -70,'preserve the garden portrait slope');
    if(x===-58)assert.ok(z>=-532&&z<=-520);
    for(const dx of [-12,12])for(const dz of [-12,12])
      assert.ok(W.inside(estate,x+dx,z+dz));
    assert.equal(H[i],W.terr.H[i]);
    n++;
  }
  assert.equal(n,22);
});

function peak(i,H){
  const orig=W.terr.H;
  try{
    const r=W.roads[i];
    W.terr.H=H;
    const sample=(d,t)=>{
      const [x,z,u,v]=W.at(r,d);
      return W.ground(x-t*v,z+t*u);
    };
    let max=0,across=0;
    for(let d=0;d<r.len-2;d+=.125){
      const [x,z]=W.at(r,d);
      if(x> -46||x< -138||z< -580||z> -452)continue;
      for(const t of [-r.w/2,0,r.w/2])max=Math.max(max,Math.abs(sample(d,t)-sample(d+2,t))/2);
      across=Math.max(across,Math.abs(sample(d,r.w/2)-sample(d,-r.w/2))/r.w);
    }
    return [max,across];
  }finally{W.terr.H=orig}
}

test('the climb from 祈福大道 through the sixteen and seventeen street entrances stays continuous',()=>{
  const [along,across]=peak(598,raw);
  assert.ok(along>.4&&across>.19);
  for(const i of [8,575,576,598,599]){
    const [s,t]=peak(i,W.terr.H);
    assert.ok(s>0&&s<.15&&t<.08,[i,s,t].join());
    assert.ok(s<=peak(i,raw)[0]+1e-6);
  }
});
