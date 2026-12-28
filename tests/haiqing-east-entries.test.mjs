import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {southeast,byPool} from '../haiqing-service.js';
import {compactHaiqing} from '../haiqing.js';
import {seg} from '../navigation.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,ground}=W,all=D.haiqing.sites;
const sites=all.filter(s=>southeast(s)||byPool(s)),rest=new Set(remainingBlocks(roofs,sites));
const pane=new T.MeshStandardMaterial(),cells={},boxes=[];
const env={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const pos=(s,u,v)=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz];
const gap=(x,z)=>Math.min(...env.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));

test('the final five 海晴居 sections preserve the 20-corner shells and keep all details inside both polygons',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.deepEqual(sites.map(s=>s.index),[30,70,71,72,73]);
  assert.equal(env.tops.length,5);
  for(const t of env.tops){
    assert.equal(t.floors,6);
    assert.equal(t.p.length,20);
    assert.ok(Math.abs(t.top-t.lo-19.71)<.001);
    assert.ok(sites.some(s=>s.p===t.p));
  }
  assert.equal(env.walls.length,5*20+4*6);
  assert.equal(cells.tile.nv,416);
  assert.equal(cells.walkupIron.nv,2744);
  assert.equal(boxes.filter(a=>a[4]===.776).length,8);
  assert.ok(cells.dquFoliage.nv>7800);
  let n=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    n+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
  }
  assert.ok(n<75000&&boxes.length<1600);
  for(const [,x,,z,w,h,d,,a] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const [k,x,,z] of env.fits){
    assert.equal(k,3);
    inside(x,z);
    assert.ok(W.roadGap(x,z)>1.05);
  }
});

test('four rising walks and the short drop below the pool block join the kerbs with room to pass',()=>{
  for(const site of sites){
    const s=fitHaiqing(site,ground);
    const {door,flights,stops,sill,toe,floor}=entryLevels(s,ground);
    assert.equal(flights.length,2);
    const [landing,run]=flights;
    assert.deepEqual(landing,[door,run[0],sill,run[2],0]);
    assert.equal(toe,run[1]);
    if(byPool(s)){
      assert.equal(run[4],2);
      assert.ok((run[2]-run[3])/2<.17);
    }else{
      assert.equal(run[4],0);
      assert.ok(run[3]>0&&run[3]/(run[1]-run[0])<.062);
    }
    for(const [u,y,v] of stops){
      const [x,z]=pos(s,u,v);
      inside(x,z);
      const lift=gardenEntryLift(x,z,all,ground);
      assert.ok(Math.abs(lift-.151)<1e-5);
      assert.ok(Math.abs(lift+floor(u,v)-y)<1e-5);
      // roadGap omits pedestrian paths. Project onto the actual facing edge.
      const lane=W.roads[s.lane.i];
      const gap=Math.min(...lane.p.slice(1).map((q,j)=>seg(x,z,lane.p[j],q)[0]))-lane.w/2;
      assert.ok(Math.abs(gap)<.021);
    }
    for(const u of [-1.24,-.65,0,.65,1.24]){
      let last;
      for(let v=door+.61;v<=s.reach+u*s.lane.slope+.018;v+=.04){
        const [x,z]=pos(s,u,v),lift=gardenEntryLift(x,z,all,ground);
        inside(x,z);
        assert.ok(gap(x,z)>(Math.abs(u)>.65?.145:.59));
        assert.ok(lift>.13);
        const h=ground(x,z)+lift;
        if(last!==undefined)assert.ok(Math.abs(h-last)<.021);
        else assert.ok(Math.abs(h-s.base-sill)<.001);
        last=h;
      }
    }
  }
  for(const i of [462,468]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.14){
      const [x,z]=W.at(r,d);
      assert.equal(gardenEntryLift(x,z,all,ground),0);
      assert.ok(gap(x,z)>r.w/2+.7);
    }
  }
});

test('two shrubs move from the eastern patio into the existing bed outside the fence',()=>{
  for(const [X,Z,s] of [[-5219,3246,79],[-5235,3264,107]]){
    assert.ok(data.items.some(t=>t[0]===-5202&&t[1]===Z&&t[2]===2&&t[3]===s));
    assert.ok(!D.items.some(t=>t[0]===-5202&&t[1]===Z&&t[2]===2));
    assert.equal(D.items.filter(t=>t[0]===X&&t[1]===3215&&t[2]===2&&t[3]===s).length,1);
    const x=X/10,z=321.5;
    inside(x,z);
    assert.ok(gap(x,z)>2&&!haiqingBlocked({k:2,x,z,s:s/100}));
  }
});
