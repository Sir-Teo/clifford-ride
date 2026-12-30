import {estateWalkers} from "../estate-life.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {courtEntrances} from '../cuiyi-sixteen-gates.js';
import {street597,fifteenAxis,fifteenEdge,fifteenCut,fifteenLift,cuiyiFifteenSite,compactFifteen,
  cuiyiFifteen,isFifteenStreet,fifteenGarden} from '../cuiyi-fifteen.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[597];
function site(){
  const mesh={},boxes=[],solids=[];
  return {...W,mesh,boxes,solids,tops:[],walls:[],night:[],fits:[],mats:{},
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    sign(){},solid:(...q)=>solids.push(q)};
}
const compact=site();
compactCuiyiEast(compact,roofs);
compactFifteen(compact,roofs);
const cars=cuiyiFifteen(compact,true);
const full=site();
full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
const detailed=cuiyiFifteen(full,false);

test('十五街 retains the two junctions and a clear verge within 祈福新邨',()=>{
  assert.equal(cuiyiFifteenSite(W.D),W.D);
  assert.ok(isFifteenStreet(r));
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[597][5]));
  const other=[-1300,-4913,994,-4926];
  assert.equal(street597(other),other);
  const alternate=site();
  alternate.roads=W.roads.with(597,{...r,p:W.pts(data.roads[597][5])});
  assert.deepEqual(cuiyiFifteen(alternate,true),[]);
  compactFifteen(alternate,roofs);
  assert.equal(alternate.tops.length,0);
  for(let d=0;d<r.len;d+=.25){
    const [x,z]=W.at(r,d);
    assert.ok(Math.abs(fifteenAxis(x)-z)<1e-6);
    assert.ok(W.inside(estate,x,z));
  }
  for(const [x,z,k] of W.D.items){
    if(k>2||x< -1220||x>930||z< -4400||z> -4230)continue;
    assert.ok(W.roadGap(x/10,z/10)>.36,[x,z].join());
  }
  for(const {mesh,boxes} of [compact,full]){
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3){
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
    }
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

test('the thirteen paired blocks include the street faces of all three eastern path entrances',()=>{
  assert.equal(compact.tops.length,15); // one additional home is across path 576
  const path=compact.tops.filter(t=>t.cuiyi?.roadIndex===577);
  assert.deepEqual(path.map(t=>t.bi),[847,848,849]);
  assert.ok(path.every(t=>t.walkup.nz>0&&t.cuiyi.courtEdge!=null&&t.cuiyi.courtEdge!==t.walkup.edge));
  const check=site();
  check.tops=compact.tops;
  const entries=courtEntrances(check,fifteenAxis,fifteenEdge,597);
  assert.equal(entries.length,13);
  assert.equal(entries.filter(t=>t.walkup.nz>0).length,6);
  for(const {walkup:e} of entries){
    assert.ok(fifteenGarden(e.x-1,e.z,e.x+1,e.z));
    assert.ok(e.depth>1.7&&e.depth<9);
    for(const [a,b,x,z] of compact.walls){
      const u=(a+x)/2,v=(b+z)/2;
      if((v-e.z)*e.nz<=.02||(v-e.z)*e.nz>e.depth)continue;
      assert.ok(Math.abs(e.x-u)-Math.abs(a-x)/2>1.3,[e.x,e.z,u,v].join());
    }
  }
  assert.ok(!fifteenGarden(64,-473,74,-473));
  assert.ok(check.mesh.tile.nv>=12);
});

test('each outside tyre rests on a poured slab and each parking envelope clears the rider',()=>{
  assert.deepEqual(cars,detailed);
  assert.equal(cars.filter(a=>a.k===4).length,32);
  assert.equal(cars.filter(a=>a.k===5).length,2);
  assert.ok(!fifteenCut(40,-429.78,597)&&!fifteenCut(40,-435.01,599));
  assert.ok(!fifteenLift(-123,-433)&&!fifteenLift(95,-433));
  const trees=cars.filter(t=>t.k===0);
  for(const {x,z} of trees){
    assert.ok(W.inside(estate,x,z)&&fifteenAxis(x)-z>fifteenEdge(x)+.39);
    for(const [a,b,X,Z] of compact.walls){
      if(x>Math.min(a,X)-.24&&x<Math.max(a,X)+.24)
        assert.ok(z<Math.min(b,Z)-.23||z>Math.max(b,Z)+.23,[x,z,a,b,X,Z].join());
    }
  }
  const frames=cars.filter(t=>t.k!==0).map(({x,z,s,k})=>({x,z,c:Math.cos(s),s:Math.sin(s),car:k===4,
    w:k===4?1.2:.42,l:k===4?2.6:.88}));
  for(const a of frames){
    const {x,z,s,c,w,l,car}=a;
    assert.ok(fifteenCut(x,fifteenAxis(x)-2.38,597));
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*c*w+j*s*l,Z=z-i*s*w+j*c*l;
      assert.ok(fifteenAxis(X)-Z>.84,[X,Z,x,z].join());
      for(const door of [-98,-73.9,-45.8,-17.45,13.7,45.8,77.8])
        assert.ok(Math.abs(door-X)>1.05,[x,X,door].join());
      const u=x+i*c*(car?.87:.03)+j*s*(car?1.59:.68);
      const v=z-i*s*(car?.87:.03)+j*c*(car?1.59:.68);
      if(fifteenAxis(u)-v>2.29)assert.equal(fifteenLift(u,v),W.roadY(7),[u,v,x,z].join());
    }
    for(const b of frames){
      if(b===a)break;
      const extent=(t,u,v)=>t.w*Math.abs(u*t.c-v*t.s)+t.l*Math.abs(u*t.s+v*t.c);
      assert.ok([[s,c],[c,-s],[b.s,b.c],[b.c,-b.s]].some(([u,v])=>
        Math.abs((b.x-x)*u+(b.z-z)*v)>extent(a,u,v)+extent(b,u,v)),[x,b.x].join());
    }
  }
});

test('clipped hedge flanks the southern gate without encroaching on its tiles or lane',()=>{
  for(const {mesh} of [full,compact]){
    const h=mesh.hedge;
    const ends=[Infinity,-Infinity,Infinity,-Infinity];
    for(let i=0;i<h.nv;i++){
      const [x,y,z]=h.P.subarray(i*3,i*3+3);
      if(x<64.5||x>90||z< -429.21||z> -428.68)continue;
      assert.ok(Math.abs(x-77.5)>1.67);
      assert.ok(z-fifteenAxis(x)>2.4);
      assert.ok(y-W.ground(x,z)<.56);
      const side=x<77.5?0:2;
      ends[side]=Math.min(ends[side],x);
      ends[side+1]=Math.max(ends[side+1],x);
    }
    assert.deepEqual(ends.map(x=>+x.toFixed(2)),[64.51,75.82,79.18,89.93]);
  }
});

test('daytime neighbours stand on the east gate tiles, clear of the centre and lane',()=>{
  const neighbours=D=>estateWalkers(D,x=>x).filter(o=>o.path.area==='fifteenGate');
  assert.deepEqual(neighbours({}),[]);
  const group=neighbours(W.D);
  assert.equal(group.length,2);
  for(const {chat,path:{x,z,h,speed,lift,day}} of group){
    assert.ok(chat&&day&&speed===0);
    assert.ok(W.inside(estate,x,z)&&z-fifteenAxis(x)>2.4);
    assert.ok(x>77.5-.78&&x<77.5-.6);
    assert.ok(Math.cos(h)*(-429-z)>0);
    assert.equal(lift,.144);
    for(const {mesh} of [full,compact]){
      const tile=mesh.white;
      let onTile=false;
      for(let i=0;i<3*tile.nv;i+=3){
        const X=tile.P[i],Z=tile.P[i+2];
        if(Math.hypot(X-x,Z-z)<.2&&Math.abs(tile.P[i+1]-W.ground(X,Z)-lift)<.001){onTile=true;break}
      }
      assert.ok(onTile);
    }
  }
});

test('blue hatch clears the footway and the corner planting sits behind the end bay',()=>{
  const end=cars.find(t=>t.k===4&&t.x>90);
  assert.equal(end.parkModel,4);
  assert.ok(end.c[2]>end.c[1]&&Math.cos(end.s)<-.95&&Math.sin(end.s)<0);
  const shrubs=W.D.items.filter(([x,z,k])=>k===2&&x>=898&&x<=926&&z<=-4377&&z>=-4379);
  assert.equal(new Set(shrubs.map(t=>t[0])).size,4);
  for(const [x,z,k] of W.D.items)if(k<3&&x>=900&&x<927&&z< -4330)assert.ok(z< -4373);
  for(const {mesh} of [compact,full]){
    let east=-Infinity;
    const {P,nv}=mesh.lane;
    for(let i=0;i<3*nv;i+=3)if(P[i+2]<-434)east=Math.max(east,P[i]);
    assert.ok(Math.abs(east-92.78)<.001);
  }
  assert.equal(fifteenLift(92.7,-435),.13);
  assert.equal(fifteenLift(92.85,-435),0);
});
