import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactKangyi} from '../kangyi-compact.js';
import {kangyiSideParking} from '../kangyi-side-parking.js';
import {kangyiVerge} from '../kangyi-verge.js';
import {diewuSite,kangyiGardenId} from '../diewu-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {walkupPlan} from '../diewu-elevation.js';
import {rowOpening,rowPorch,rowVerge} from '../kangyi-rows.js';
import {roadIndex,seg} from '../navigation.js';
import {signSites} from '../street-signs.js';

W.setData(data);
W.prepRoads();
const {D,ground,roadGap,pts,inside}=W;
const area=[pts(D.estate[0]),pts(D.zones[7][3])];
function within(x,z){
  for(const p of area)if(!inside(p,x,z))assert.fail([x,z].join());
}
const rows=[
  [1007,1008,1014,1013,1004,1003,1001,1002],
  [1009,1010,1023,1011,1012,1018,1005,1017,1016,1015],
  [960,958,1019,1020,1006,956,957]
];
const homes=rows.flatMap((row,j)=>row.map(bi=>{
  const b=D.buildings[bi],p=pts(b[4]),diewu=diewuSite(b),order=p.join(),reverse=p.toReversed().join();
  const t=roofs.find(t=>t.p.join()===order||t.p.join()===reverse);
  return {...t,diewu,bi,lane:491+j};
}));
const mesh={},boxes=[],env={...W,tops:[],walls:[],items:D.items,
  box:(...q)=>boxes.push(q),buf:m=>mesh[m]??=new W.Buf()};
const blocked=planDiewuDoors(homes,env);
compactKangyi(env,homes);

test('Only the three front rows on 491–493 get the fitted bays and end windows',()=>{
  assert.equal(env.tops.length,25);
  assert.deepEqual(D.buildings.flatMap(b=>diewuSite(b)?.porch?.bi??[]).sort((a,b)=>a-b),
    rows.flat().sort((a,b)=>a-b));
  const centres=[],ends=[],walls=[];
  for(const {p,diewu:d,walkup:e,bi,lane,top,lo} of homes){
    assert.equal(d.roadIndex,lane);
    assert.equal(kangyiGardenId(d),bi);
    assert.equal(rowPorch(lane,p)?.bi,bi);
    assert.equal(rowPorch(lane,p.toReversed()),undefined);
    assert.ok(Math.abs(top-lo-19.6)<.02);
    assert.equal(e.hits.length,0);
    assert.ok(e.nz<-.99&&e.depth>2.1&&e.depth<4.25);
    const plan=walkupPlan(p,d,e),front=plan[e.edge];
    if(front.kangyiCentre){
      centres.push(bi);
      assert.deepEqual(front.cells.slice(2,5),['loggia','stair','loggia']);
    }
    const count=plan.filter(t=>t.endBay).length;
    if(count)ends.push([bi,count]);
    kangyiVerge(e,{...env,walls,front:front.kangyiCentre?null:p,blocked,
      buf:()=>new W.Buf(),indoors:(x,z)=>homes.some(t=>inside(t.p,x,z))});
  }
  assert.deepEqual(centres,[1007,1008,1001,1009,1010,1011,958,1006,956]);
  assert.deepEqual(ends,[[1009,9],[1015,5]]);
  assert.equal(walls.length+homes.reduce((s,t)=>s+t.p.length,0),env.walls.length);
  for(const q of walls)assert.ok(env.walls.some(w=>q.join()===w.join()));
});

test('The paving reaches the south kerb clear of parking, trees, signposts and grates',()=>{
  const cut=W.kerbCuts(D.bays),{roadH}=roadIndex(W.roads);
  for(const {bi,lane,walkup:e} of homes){
    const r=W.roads[lane],a=[e.x,e.z],b=[e.x+e.nx*e.depth,e.z+e.nz*e.depth];
    for(const s of [-1.19,0,1.19]){
      const x=b[0]+s*e.dx,z=b[1]+s*e.dz;
      assert.ok(cut(x,z,r,0)&&rowOpening(lane,x,z));
      assert.ok(!rowOpening(lane,x,z-r.w));
      const gap=seg(x,z,...r.p)[0]-r.w/2;
      assert.ok(gap>.15&&gap<.23,[bi,gap].join());
    }
    const local=env.walls.filter(([x,z])=>Math.abs(e.x-x)<25&&Math.abs(e.z-z)<15);
    for(let j=1;j<=40;j++){
      const t=e.depth*j/40,x=e.x+e.nx*t,z=e.z+e.nz*t;
      for(const s of [-.94,0,.94])within(x+s*e.dx,z+s*e.dz);
      for(const [u,v,U,V] of local)assert.ok(seg(x,z,[u,v],[U,V])[0]>Math.min(t-.001,1.4));
    }
    for(const [X,Z,k] of D.items)if(Math.abs(X/10-e.x)<5&&Math.abs(Z/10-e.z)<9){
      assert.ok(seg(X/10,Z/10,a,b)[0]>(k===4?3.5:1.65),[bi,X,Z,k].join());
    }
    for(const pole of signSites([r],roadH))assert.ok(seg(pole.x,pole.z,a,b)[0]>1.54);
  }
  const stations=[];
  W.streetDrains(W.roads[492],cut,(_,p,d,side)=>{
    if(side<0)return;
    stations.push(d);
    for(const u of [-.425,.425]){
      const [x]=p(u,.315);
      for(const {walkup:e,lane} of homes)if(lane===492)assert.ok(Math.abs(e.x-x)>1.9);
    }
  });
  assert.deepEqual(stations,[25.5,64.5,106.5,181.5,220.5,262.5]);
});

test('Moving four trees and sixteen shrubs in their original rows keeps every vehicle and both boundaries',()=>{
  // The fitted row of parked cars moves one shrub before this pass.
  const parked=kangyiSideParking(data,new Set());
  const before={...D,rowVerge:false,items:parked.items},after=rowVerge(before);
  assert.equal(D.rowVerge,true);
  assert.equal(rowVerge(after),after);
  assert.equal(before.items.length,after.items.length);
  const changed={...before,roads:before.roads.with(493,before.roads[492])};
  assert.equal(rowVerge(changed),changed);
  const moved=after.items.filter((t,i)=>t!==before.items[i]);
  assert.equal(moved.length,20);
  assert.equal(moved.filter(t=>t[2]===0).length,4);
  for(const [X,Z,k] of moved){
    const x=X/10,z=Z/10;
    assert.ok((k===0||k===2)&&roadGap(x,z)>.66);
    for(let i=0;i<12;i++){
      const r=k===0?2.25:.56;
      within(x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6));
    }
    for(const [u,v,h] of after.items)if(X!==u||Z!==v)assert.ok(Math.hypot(X-u,Z-v)>(k===0&&h<2?38:8.9));
  }
  for(const [a,b,c,d] of env.walls)for(let i=0;i<=12;i++)within(a+(c-a)*i/12,b+(d-b)*i/12);
  for(const [,x,y,z,w,h,d,,a=0] of boxes){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const s of [-.5,.5])for(const t of [-.5,.5])
      within(x+w*s*Math.cos(a)+d*t*Math.sin(a),z-w*s*Math.sin(a)+d*t*Math.cos(a));
  }
  let triangles=0;
  for(const {P,I,nv,ni} of Object.values(mesh)){
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let j=0;j<nv;j++){
      const x=P[3*j],z=P[3*j+2];
      within(x,z);
      if(!Number.isFinite(P[3*j+1])||roadGap(x,z)<.15)assert.fail([x,z].join());
    }
    triangles+=ni/3;
  }
  assert.ok(triangles<90000);
});
