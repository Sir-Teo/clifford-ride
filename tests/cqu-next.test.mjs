import test from 'node:test';
import assert from 'node:assert/strict';
import {cquSites,fitCqu} from '../cqu-site.js';
import {terraceSurvey,tileRepair} from '../cqu-roofs.js';
import {cquBlock} from '../cqu-block.js';
import {lin,rng} from '../world.js';

// Each row gives the strip, exposed halves, likely covers and unresolved
// halves. Include both rows of the shortened eastern group in strip 11.
const counts=[
  [6,45,9,14], [7,34,7,19], [8,43,13,12], [9,28,7,9],
  [10,24,9,11], [11,24,6,10], [12,26,9,17], [13,27,7,18],
  [14,36,8,8], [15,42,4,6], [16,36,11,5], [17,26,5,21],
  [18,37,4,11], [19,26,9,17], [20,22,10,20], [21,25,9,18]
];
const sites=fitCqu(cquSites,()=>0);
const near=(a,b)=>Math.abs(a-b)<1e-6;

function roofs(s){
  const covers={},hatches=[];
  function box(m,x,y,z,w,h,d,tint){
    const u=x-s.x,v=(z-s.z-s.slope*u)*s.side;
    if(near(y-s.base,9.36)&&near(w,1.37)&&near(u,0))hatches.push(v);
    if(m!=='metal'||!near(d,9.36)||!near(h,.09))return;
    assert.ok(near(y-s.base,11.22)&&near(v,5.355));
    assert.ok(near(Math.abs(u),.28*s.width)&&Math.abs(u)>w/2);
    const half=u<0?'west':'east';
    assert.equal(covers[half],undefined);
    covers[half]=tint;
  }
  cquBlock({lin,rng,mats:{bquTile:{}},buf:()=>({quad(){}}),fits:[],box},s);
  assert.equal(hatches.length,1);
  assert.ok(near(hatches[0],s.n>=9&&s.n<=11?8.42:5.36));
  return covers;
}

test('C区 strips 6–21 keep each terrace half aligned with its stair and face',()=>{
  for(const [n,open,covered,unresolved] of counts){
    const actual=[0,0,0];
    for(const s of sites.filter(s=>s.n===n)){
      assert.ok(!s.pitched&&!tileRepair(s));
      const survey=terraceSurvey(s),visible=roofs(s);
      let estimated;
      for(const half of ['west','east']){
        const mark=survey?.[half]??'?';
        const id=`strip ${n}, stair ${s.index}, ${half}`;
        if(mark==='?'){
          // Keep the same site and seed, but bypass the observations.
          estimated??=roofs({...s,index:-1});
          assert.deepEqual(visible[half],estimated[half],id);
          actual[2]++;
        }else if(mark==='.'){
          assert.equal(visible[half],undefined,id);
          actual[0]++;
        }else{
          assert.match(mark,/^#[a-f0-9]{6}$/,id);
          assert.deepEqual(visible[half],lin(mark),id);
          actual[1]++;
        }
      }
    }
    assert.deepEqual(actual,[open,covered,unresolved],`strip ${n}`);
  }
});

test('C区 roof landmarks retain their observed positions from north to south',()=>{
  const at=(n,group,side,j)=>{
    const face=sites.filter(s=>s.n===n&&s.group===group&&s.side===side);
    const {west,east}=terraceSurvey(face[j]);
    return [west,east];
  };
  const pale='#e3e1d5',blue='#b1c3c9',buff='#d3bfa7',red='#af7762';
  assert.deepEqual(at(8,0,-1,3),[pale,blue]);
  assert.deepEqual(at(8,2,1,3),[blue,'.']);
  assert.deepEqual(at(10,0,-1,0),['.',pale]);
  assert.deepEqual(at(10,0,-1,1),[pale,'.']);
  assert.deepEqual(at(11,2,1,2),[buff,buff]);
  assert.deepEqual(at(13,1,1,2),[pale,pale]);
  assert.deepEqual(at(16,0,-1,0),[red,red]);
  assert.deepEqual(at(18,1,1,1),[buff,pale]);
  assert.deepEqual(at(20,1,-1,1),[buff,'.']);
  assert.deepEqual(at(21,1,1,2),['?',blue]);
});
