import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {gardenWalk,passages,passageFloor,walkClearance,haiqingWalk} from '../haiqing-walk.js';
import {byGardenWalk} from '../haiqing-service.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {roads,D,ground}=W;
const estate=W.pts(D.estate[0]),path=roads[467];
const kerb=W.kerbCuts(D.bays);
const metres=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const distance=(x,z,p)=>Math.min(...p.slice(1).map((b,j)=>segmentDistance(x,z,p[j],b)));

test('the Haiqing garden keeps both original junctions and the map uses the same walk',()=>{
  assert.equal(D.haiqingWalk,true);
  assert.equal(haiqingWalk(D,new Set()),D);
  assert.equal(path.c,9);
  assert.equal(path.w,2.4);
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[467][5]));
  assert.deepEqual(map.roads[467].p,gardenWalk);
  assert.ok(path.len>170&&path.len<172);
  for(const p of passages)assert.ok(map.walks.some(w=>w.w===1.7&&w.p.join()===p.join()));
  for(const [x,z,i] of [[-786,277,457],[-626,276.5,458],[-717.5,239,468],[-692.7,307.7,459]])
    assert.ok(kerb(x,z,roads[i],.01),'open kerb at '+i);
});

test('both passages connect the rear garden to the sloping drives between wings',()=>{
  const wings=D.haiqing.sites.filter(byGardenWalk).map(t=>t.p);
  assert.equal(wings.length,10);
  for(const [i,p] of passages.entries()){
    const edge=i?p.at(-1):p[0],joint=i?p[0]:p.at(-1);
    const r=roads[i?459:468];
    assert.ok(distance(...joint,path.p)<.01);
    assert.ok(distance(...edge,r.p)<r.w/2);
  }
  for(const p of [gardenWalk,...passages])for(let j=1;j<p.length;j++){
    const a=p[j-1],b=p[j],len=metres(a,b);
    for(let k=0;k<=Math.ceil(len*5);k++){
      const t=Math.min(1,k/(5*len));
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      assert.ok(W.inside(estate,x,z));
      assert.ok(walkClearance(x,z,0));
      if(p!==gardenWalk)assert.ok(passageFloor(x,z));
      for(const wing of wings){
        assert.ok(!W.inside(wing,x,z));
        assert.ok(distance(x,z,[...wing,wing[0]])>1.4);
      }
    }
    assert.ok(Math.abs(ground(...b)-ground(...a))<.11*len);
  }
});

test('garden planting and parked vehicles leave the paths open',()=>{
  for(const [x,z,k] of D.items){
    if(k===4)assert.ok(!walkClearance(x/10,z/10,2.86));
    if(k<4)assert.ok(!walkClearance(x/10,z/10,.22));
  }
  for(const [x,z] of D.bays)assert.ok(!walkClearance(x/10,z/10,2.7));
  const west=D.items.filter(([x,z,k])=>k===4&&x>=-7832&&x<=-7831&&z>2680&&z<2830);
  assert.equal(west.length,3);
  for(const [x,z] of west)assert.ok(D.bays.some(b=>b.join()===[x,z,157].join()));
  for(const {x,z,s,k} of haiqingGardens(D.haiqing.sites,roads,D.items))
    assert.ok(!walkClearance(x,z,s*[6.25,3.11,.85][k]));
});
