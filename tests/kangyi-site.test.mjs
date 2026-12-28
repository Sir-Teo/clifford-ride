import {upperLine,upperWidth} from '../haiqing-upper-plan.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {bridgeWalk} from '../haiqing-bridge-plan.js';
import {eastLane} from '../haiqing-lane-plan.js';
import {avenueApproach} from '../avenue-approach.js';
import {sceneBuildings} from '../hupan-site.js';
import {fitKangyi,gardenPoint,kangyiLanes,kangyiModel} from '../kangyi-site.js';
import {kangyiDoor} from '../kangyi-house.js';
import {buildGraph,distances,key} from '../route-graph.js';

W.setData(data);
W.prepRoads();
const {kangyi,hupan}=W.D;
const sites=kangyi.sites;
const lanes=W.roads.slice(kangyi.start,W.D.yue.start);
const label=s=>s.row+' #'+s.index;

test('康怡雅园 guards the source layout and preserves unrelated buildings, roads and 湖畔豪庭',()=>{
  const raw={...data,buildings:structuredClone(data.buildings),roads:structuredClone(data.roads)};
  const overlay=kangyiModel(raw);
  assert.equal(overlay.buildings,raw.buildings);
  assert.deepEqual(raw.buildings,data.buildings);
  assert.deepEqual(raw.roads,data.roads);
  assert.equal(kangyiModel(W.D),W.D);
  const altered=structuredClone(raw.buildings[5519]);
  altered[4][0]++;
  const moved={...raw,buildings:raw.buildings.with(5519,altered)};
  assert.equal(kangyiModel(moved),moved);
  const detached={...raw,roads:raw.roads.with(453,raw.roads[454])};
  assert.equal(kangyiModel(detached),detached);

  assert.deepEqual(kangyi.removed,new Set(W.D.buildings.slice(5519,5688)));
  assert.deepEqual(overlay.roads.slice(0,kangyi.start),data.roads);
  // The complete scene also applies the separate 海晴居 east paths.
  const lane=p=>[8,3,0,0,'',p.flat().map(v=>Math.round(v*1000)/100)];
  const prior=avenueApproach(data).roads.with(462,lane(eastLane)).with(464,lane(bridgeWalk))
    .with(466,[8,3,0,0,'',data.roads[466][5]])
    .with(473,[9,upperWidth,0,0,'',upperLine.flat().map(n=>Math.round(n*100)/10)]);
  assert.deepEqual(W.D.roads.slice(0,kangyi.start),prior);
  const scene=kangyi.buildings;
  assert.equal(scene.length,hupan.buildings.length+222-169);
  for(const [i,b] of hupan.buildings.entries())
    if(!kangyi.removed.has(b))assert.equal(scene[i],b);
  for(const [i,s] of sites.entries()){
    const b=scene[i<169?5519+i:hupan.buildings.length+i-169];
    assert.deepEqual(b.slice(0,4),[0,3,1,'']);
    assert.deepEqual(b[4],s.p.flat().map(v=>v*10));
  }
});

test('174 straight sites and both crescents sit inside the estate on solid foundations',()=>{
  const zone=W.pts(data.zones[2][3]);
  assert.equal(sites.length,222);
  const inZone=sceneBuildings(W.D).filter(b=>W.pts(b[4]).some(([x,z])=>W.inside(zone,x,z)));
  assert.equal(inZone.length,222);
  const rows=[...'ABCDEFGHIJKLM','outer','inner'];
  assert.deepEqual(rows.map(r=>sites.filter(s=>s.row===r).length),
    [29,25,24,20,14,6,5,9,13,10,9,6,4,40,8]);
  for(const [i,s] of sites.entries()){
    assert.equal(s.index,i);
    assert.ok(Math.abs(Math.hypot(s.fx,s.fz)-1)<1e-8);
    const {base,foundation}=fitKangyi(s,W.ground);
    for(const [x,z] of s.p){
      assert.ok(W.inside(zone,x,z),label(s)+' outside estate');
      const y=W.ground(x,z);
      assert.ok(base>y&&base+foundation<y,label(s)+' foundation');
    }
  }
});

test('the directed planner can reach every drive from the original fountain and return',()=>{
  assert.equal(lanes.length,kangyiLanes.length);
  assert.ok(lanes.length>0);
  const ring=W.roads[453];
  const graph=buildGraph([ring,...lanes],[],true);
  const fromRing=distances(graph,key(ring.p[0]));
  for(const r of lanes){
    assert.ok(!r.one&&r.c===7&&r.len>0);
    for(const p of r.p)assert.ok(fromRing.has(key(p)),'unreachable '+key(p));
  }
  // Even a single link would make the undirected drive network reachable.
  // Check that both north and south connections actually join the loop.
  const nodes=new Set(lanes.flatMap(r=>r.p.map(key)));
  const joins=ring.p.filter(p=>nodes.has(key(p)));
  assert.ok(joins.some(([,z])=>z<500)&&joins.some(([,z])=>z>520));
});

function local(s,[x,z]){
  x-=s.x;z-=s.z;
  return [x*s.fz-z*s.fx,x*s.fx+z*s.fz];
}

// Exact distance from a finite centreline to an oriented foundation.
// After separating on the three axes, the nearest pair includes either
// a road endpoint or a house corner. Also catches a road across the middle.
function gap(s,a,b){
  const [x,z]=local(s,a),[X,Z]=local(s,b);
  const u=s.width/2,v=s.depth/2,dx=X-x,dz=Z-z;
  if(Math.max(x,X)>=-u&&Math.min(x,X)<=u&&Math.max(z,Z)>=-v&&Math.min(z,Z)<=v
      &&Math.abs(dx*z-dz*x)<=u*Math.abs(dz)+v*Math.abs(dx))return 0;
  const end=(i,j)=>Math.hypot(Math.max(0,Math.abs(i)-u),Math.max(0,Math.abs(j)-v));
  let best=Math.min(end(x,z),end(X,Z));
  for(const i of [-u,u])for(const j of [-v,v]){
    const t=Math.max(0,Math.min(1,((i-x)*dx+(j-z)*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(i-x-t*dx,j-z-t*dz));
  }
  return best;
}

test('villa outlines clear one another, the public paths and roads, and all driveways',()=>{
  const segments=[];
  for(const r of W.roads)for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1],b=r.p[i];
    if(Math.min(a[0],b[0])<-450&&Math.max(a[0],b[0])>-920&&
       Math.min(a[1],b[1])<810&&Math.max(a[1],b[1])>310)segments.push([a,b,r]);
  }
  for(const s of sites){
    for(const other of sites.slice(0,s.index)){
      if(Math.hypot(other.x-s.x,other.z-s.z)>20)continue;
      for(const [j,p] of other.p.entries())
        assert.ok(gap(s,p,other.p[(j+1)%4])>0,label(s)+' intersects '+label(other));
    }
    for(const [a,b,r] of segments){
      const d=gap(s,a,b)-r.w/2;
      assert.ok(d>0,label(s)+' road '+r.i+' clearance '+d.toFixed(3));
    }
  }
});

test('a clear pedestrian approach runs straight from every front door to a reachable drive',()=>{
  for(const s of sites){
    const u=kangyiDoor(s),v=s.depth/2;
    let reach=Infinity;
    for(const r of lanes)for(let i=1;i<r.p.length;i++){
      const [x,z]=local(s,r.p[i-1]),[X,Z]=local(s,r.p[i]);
      if(x===X||u<Math.min(x,X)||u>Math.max(x,X))continue;
      const d=z+(Z-z)*(u-x)/(X-x)-v;
      if(d>=0)reach=Math.min(reach,d);
    }
    assert.ok(reach>0&&reach<18,label(s)+' door to lane centre '+reach);
    assert.ok(s.gate>v+1.5&&s.gate<s.reach&&s.reach<v+reach,label(s)+' gate setback');
    // The planner rounds street vertices to the nearest decimetre, while
    // the approach follows the original unrounded line to the kerb.
    const kerb=gardenPoint(s,u,s.reach);
    assert.ok(Math.abs(W.roadGap(...kerb))<.071,label(s)+' approach misses the kerb');
    const door=gardenPoint(s,u,v),drive=gardenPoint(s,u,v+reach);
    for(const other of sites)if(other!==s){
      assert.ok(gap(other,door,drive)>.75,label(s)+' approach blocked by '+label(other));
    }
  }
});

test('garage openings follow the terrain rather than hanging above steep approaches',()=>{
  for(const site of sites){
    const s=fitKangyi(site,W.ground);
    const u=-s.mirror*s.width*.317,v=s.depth/2;
    const y=s.base+s.garageY;
    const street=W.ground(...gardenPoint(s,u,s.gate))+.16;
    assert.ok(Number.isFinite(y)&&y<=s.base&&y>s.base+s.foundation,label(s));
    assert.ok(Math.abs(y-street)/(s.gate-v)<.18,label(s)+' drive grade');
    for(const side of [-1,0,1]){
      const point=gardenPoint(s,u+side*s.width*.1525,v);
      assert.ok(y>W.ground(...point)+.14,label(s)+' covered sill');
    }
  }
});
