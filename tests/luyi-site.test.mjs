import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {firstPlant} from '../luyi-streets.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {terraceDoorIndex} from '../terrace-doors.js';
import d from '../data/world.json' with {type:'json'};
import sources from '../docs/footprint-sources.json' with {type:'json'};

W.setData(d);
W.prepRoads();
const index=luyiSiteIndex(W.D,W);
const rings=d.buildings.map(b=>W.pts(b[4]));
const targets=sources.osm.filter(([i,,,,,,zone])=>zone===34&&[6,8].includes(rings[i].length));

test('all and only the compact 绿怡居 rows match without claiming terrace yards',()=>{
  assert.equal(targets.length,348);
  assert.deepEqual([...index.keys()],targets.map(([i])=>d.buildings[i]));
  assert.equal(targets.filter(q=>q[8]==='4').length,288);
  const match=terraceDoorIndex(d.yards,W.rng);
  for(const [i] of targets){
    assert.equal(match(rings[i]),null);
    const t=index.get(d.buildings[i]);
    assert.equal(t.type,'row');
    assert.equal(t.street,d.roads[t.roadIndex][4]);
    assert.equal(t.edges[t.frontEdge].kind,'front');
  }
  assert.equal(luyiSiteIndex({...d,zones:[]},W).size,0);
});

test('door bays clear the kerbs and adjacent outlines, including shared side walls',()=>{
  let rear=0,party=0;
  const doors=[];
  for(const [i] of targets){
    const {door:e,edges}=index.get(d.buildings[i]);
    assert.ok(e&&edges[e.edge].exposed[e.bay]);
    if(edges[e.edge].kind==='rear')rear++;
    assert.ok(e.y>e.grade && (e.y-e.grade)/e.steps<=.17);
    assert.ok(e.run>=.74 && e.depth>=e.run && e.steps<=3);
    const neighbours=rings.filter(r=>r.some(([x,z])=>Math.abs(e.x-x)<18&&Math.abs(e.z-z)<18));
    for(const edge of edges){
      if(edge.kind==='party')party++;
      assert.equal(edge.projects.length,edge.count);
      assert.ok(edge.projects.every((v,j)=>!v||edge.exposed[j]));
    }
    for(let j=-3;j<=3;j++)for(let k=1;k<=6;k++){
      const s=j*.38,h=k*e.depth/6;
      const x=e.x+e.dx*s+e.nx*h,z=e.z+e.dz*s+e.nz*h;
      assert.ok(W.roadGap(x,z)>.2);
      assert.ok(!neighbours.some(p=>W.inside(p,x,z)));
    }
    for(const q of doors){
      const x=q.x-e.x,z=q.z-e.z;
      assert.ok(Math.abs(x*e.dx+z*e.dz)>2.3 || Math.abs(x*e.nx+z*e.nz)>q.depth+e.depth);
    }
    doors.push(e);
  }
  assert.equal(party,582);
  assert.equal(rear,23);
  const removed=W.D.items.filter(([X,Z,k])=>index.blocksItem(firstPlant({x:X/10,z:Z/10,k})));
  assert.deepEqual(removed.map(t=>t[2]),[2,2,2,2,2]);
});

test('the longer front walks meet the kerb between existing trees and shrubs',()=>{
  const walks=[];
  const items=W.D.items.filter(([x,z])=>x>-1300&&x<1100&&z>-2600&&z<900)
    .map(([x,z,k])=>firstPlant({x:x/10,z:z/10,k})).filter(o=>!index.blocksItem(o));
  for(const s of index.values()){
    const e=s.door;
    if(!e.walk)continue;
    assert.equal(s.edges[e.edge].kind,'front');
    const point=(u,v)=>[e.x+e.dx*u+e.nx*v,e.z+e.dz*u+e.nz*v];
    assert.deepEqual(e.walk[0],[0,e.run-.08,.94]);
    const [u,v,w]=e.walk.at(-1);
    const gap=W.roadGap(...point(u,v));
    assert.ok(gap>.23&&gap<.35);
    for(const a of [-w,w])assert.ok(W.roadGap(...point(u+a,v))>.22);
    const line=e.walk.map(([a,b,h])=>[...point(a,b),h]);
    for(const [x,z,h] of line){
      assert.ok(h>=.41);
      for(const [X,Z,H] of walks)assert.ok((x-X)**2+(z-Z)**2>(h+H)**2);
    }
    for(const o of items){
      if(Math.abs(o.x-e.x)>8||Math.abs(o.z-e.z)>17)continue;
      for(let i=1;i<line.length;i++){
        const [x,z,h]=line[i-1],[X,Z,H]=line[i],dx=X-x,dz=Z-z;
        const t=Math.max(0,Math.min(1,((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz)));
        assert.ok(Math.hypot(o.x-x-t*dx,o.z-z-t*dz)>=Math.max(h,H)+(o.k===2?.46:.5));
      }
    }
    walks.push(...line);
  }
  assert.equal([...index.values()].filter(s=>s.door.walk).length,215);
});
