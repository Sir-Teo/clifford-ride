import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {fitHaiqing} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {sixth,uphill} from '../haiqing-slope.js';
import {compactHaiqing} from '../haiqing.js';
import {seg} from '../navigation.js';
import {remainingBlocks} from '../compact-grounds.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,ground}=W,all=D.haiqing.sites;
const sites=all.filter(s=>sixth(s)||uphill(s)),rest=new Set(remainingBlocks(roofs,sites));
const pane=new T.MeshStandardMaterial(),cells={},boxes=[];
const env={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const pos=(s,u,v)=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz];
const gap=(x,z)=>Math.min(...env.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));

test('six uphill 海晴居 sections preserve the 20-corner shells and keep all details inside both polygons',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.deepEqual(sites.map(s=>s.index),[49,50,51,61,62,63]);
  assert.equal(env.tops.length,6);
  for(const t of env.tops){
    assert.equal(t.floors,6);
    assert.equal(t.p.length,20);
    assert.ok(Math.abs(t.top-t.lo-19.71)<.001);
    assert.ok(sites.some(s=>s.p===t.p));
  }
  assert.equal(env.walls.length,6*20+3*6);
  assert.equal(cells.tile.nv,492);
  assert.equal(cells.walkupIron.nv,2688);
  assert.equal(boxes.filter(a=>a[4]===.776).length,6);
  assert.ok(cells.dquFoliage.nv>6200);
  let n=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    n+=nv;
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
  }
  assert.ok(n<75000&&boxes.length<2130);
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

test('the six split approaches follow every flight and join the two lanes while keeping the centre clear',()=>{
  const counts=[];
  for(const site of sites){
    const s=fitHaiqing(site,ground),garden=sixth(s);
    const {door,flights,stops,sill,toe,floor}=entryLevels(s,ground);
    assert.equal(flights.length,garden?6:5);
    assert.ok(flights[2][1]-flights[2][0]>=1);
    const ns=flights.filter(f=>f[4]).map(f=>f[4]);
    counts.push(ns);
    if(garden)assert.equal(ns.at(-1),2);
    for(const [i,[v,V,y,Y,n]] of flights.entries()){
      assert.ok(V>v&&y>=Y);
      if(i)assert.deepEqual([v,y],[flights[i-1][1],flights[i-1][3]]);
      if(n)assert.ok((y-Y)/n<.171&&(V-v)/n>.295);
    }
    assert.equal(flights.at(-1)[1],toe);
    for(const [u,y,v] of stops){
      const [x,z]=pos(s,u,v);
      inside(x,z);
      const lift=gardenEntryLift(x,z,all,ground);
      assert.ok(Math.abs(lift-(garden?.106:.136))<.00001);
      assert.ok(Math.abs(lift+floor(u,v)-y)<.00001);
    }
    for(const u of [-1.24,-.65,0,.65,1.24]){
      let last;
      for(let v=door+.61;v<=s.reach;v+=.04){
        const [x,z]=pos(s,u,v),lift=gardenEntryLift(x,z,all,ground);
        inside(x,z);
        assert.ok(gap(x,z)>(Math.abs(u)>.65?.145:.59));
        assert.ok(lift>.08);
        const h=ground(x,z)+lift;
        if(last!==undefined)assert.ok(Math.abs(h-last)<.022);
        else assert.ok(Math.abs(h-s.base-sill)<.001);
        last=h;
      }
    }
  }
  assert.deepEqual(counts,[[11,11],[10,9],[9,8],[8,7,2],[9,8,2],[6,6,2]]);
  for(const i of [460,473]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.14){
      const [x,z]=W.at(r,d);
      assert.equal(gardenEntryLift(x,z,all,ground),0);
      assert.ok(gap(x,z)>r.w/2+.7);
    }
  }
});
