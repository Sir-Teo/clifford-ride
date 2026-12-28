import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {sixteenEntrances} from '../cuiyi-sixteen-gates.js';
import {street598,sixteenAxis,sixteenEdge,sixteenCut,sixteenLift,cuiyiSixteenSite,compactSixteen,
  cuiyiSixteen,isSixteenStreet,sixteenGarden} from '../cuiyi-sixteen.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[598];
function site(){
  const mesh={},boxes=[],solids=[];
  return {...W,mesh,boxes,solids,tops:[],walls:[],night:[],fits:[],mats:{},
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)};
}
const compact=site();
compactCuiyiEast(compact,roofs);
compactSixteen(compact,roofs);
const cars=cuiyiSixteen(compact,true);
const full=site();
full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
const detailed=cuiyiSixteen(full,false);

test('十六街 retains the two junctions and a clear verge within 祈福新邨',()=>{
  assert.equal(cuiyiSixteenSite(W.D),W.D);
  assert.ok(isSixteenStreet(r));
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[598][5]));
  const other=[-1300,-4913,994,-4926];
  assert.equal(street598(other),other);
  const alternate=site();
  alternate.roads=W.roads.with(598,{...r,p:W.pts(data.roads[598][5])});
  assert.deepEqual(cuiyiSixteen(alternate,true),[]);
  compactSixteen(alternate,roofs);
  assert.equal(alternate.tops.length,0);
  for(let d=0;d<r.len;d+=.25){
    const [x,z]=W.at(r,d);
    assert.ok(Math.abs(sixteenAxis(x)-z)<1e-6);
    assert.ok(W.inside(estate,x,z));
  }
  for(const [x,z,k] of W.D.items){
    if(k>2||x< -1140||x>932||z< -5030||z> -4880)continue;
    assert.ok(W.roadGap(x/10,z/10)>.36,[x,z].join());
  }
  for(const {mesh,boxes} of [compact,full]){
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3){
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
    }
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

test('the fourteen portals include the street faces of all three eastern path entrances',()=>{
  assert.equal(compact.tops.length,15); // one additional home is across path 576
  const path=compact.tops.filter(t=>t.cuiyi.roadIndex===576);
  assert.deepEqual(path.map(t=>t.bi),[50,51,52]);
  assert.ok(path.every(t=>t.walkup.nz>0&&t.cuiyi.courtEdge!=null&&t.cuiyi.courtEdge!==t.walkup.edge));
  const check=site();
  check.tops=compact.tops;
  const entries=sixteenEntrances(check,sixteenAxis,sixteenEdge);
  assert.equal(entries.length,14);
  assert.equal(entries.filter(t=>t.walkup.nz>0).length,7);
  for(const {walkup:e} of entries){
    assert.ok(sixteenGarden(e.x-1,e.z,e.x+1,e.z));
    assert.ok(e.depth>1.7&&e.depth<9);
    for(const [a,b,x,z] of compact.walls){
      const u=(a+x)/2,v=(b+z)/2;
      if((v-e.z)*e.nz<=.02||(v-e.z)*e.nz>e.depth)continue;
      assert.ok(Math.abs(e.x-u)-Math.abs(a-x)/2>1.3,[e.x,e.z,u,v].join());
    }
  }
  assert.ok(!sixteenGarden(64,-473,74,-473));
  assert.ok(check.mesh.tile.nv>=12);
});

test('each outside tyre rests on a poured slab and each parking envelope clears the rider',()=>{
  assert.deepEqual(cars,detailed);
  assert.equal(cars.filter(a=>a.k===4).length,28);
  assert.equal(cars.filter(a=>a.k===5).length,5);
  assert.ok(!sixteenCut(40,-499.78,598)&&!sixteenCut(40,-495.01,599));
  assert.ok(!sixteenLift(-120,-493)&&!sixteenLift(95,-493));
  const frames=cars.map(({x,z,s,k})=>({x,z,c:Math.cos(s),s:Math.sin(s),car:k===4,
    w:k===4?1.2:.42,l:k===4?2.6:.88}));
  for(const a of frames){
    const {x,z,s,c,w,l,car}=a;
    assert.ok(sixteenCut(x,sixteenAxis(x)+2.38,598));
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*c*w+j*s*l,Z=z-i*s*w+j*c*l;
      assert.ok(Z-sixteenAxis(X)>.84);
      for(const door of [-101.3,-73.6,-45.35,-17.05,14.15,46.2,78.25])
        assert.ok(Math.abs(door-X)>1.05);
      const u=x+i*c*(car?.87:.03)+j*s*(car?1.59:.68);
      const v=z-i*s*(car?.87:.03)+j*c*(car?1.59:.68);
      if(v-sixteenAxis(u)>2.29)assert.equal(sixteenLift(u,v),W.roadY(7));
    }
    for(const b of frames){
      if(b===a)break;
      const extent=(t,u,v)=>t.w*Math.abs(u*t.c-v*t.s)+t.l*Math.abs(u*t.s+v*t.c);
      assert.ok([[s,c],[c,-s],[b.s,b.c],[b.c,-b.s]].some(([u,v])=>
        Math.abs((b.x-x)*u+(b.z-z)*v)>extent(a,u,v)+extent(b,u,v)),[x,b.x].join());
    }
  }
});
