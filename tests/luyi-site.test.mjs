import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {terraceDoorIndex} from '../terrace-doors.js';
import d from '../data/world.json' with {type:'json'};
import sources from '../docs/footprint-sources.json' with {type:'json'};

W.setData(d);
W.prepRoads();
const index=luyiSiteIndex(d,W);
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
  assert.equal(rear,43);
  const removed=d.items.filter(([X,Z,k])=>index.blocksItem({x:X/10,z:Z/10,k}));
  assert.deepEqual(removed.map(t=>t[2]),[2,2,2,2,2,2]);
});
