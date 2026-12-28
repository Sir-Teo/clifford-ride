import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {westCourt} from '../haiqing-end-gardens.js';
import {waveFront} from '../haiqing-wave-front.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {segmentDistance} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const sites=W.D.haiqing.sites;
const selected=sites.filter(westCourt).map(s=>fitHaiqing(s,W.ground));
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const inside=(x,z)=>{
  assert.ok(x>=-782&&x<=-754&&z>=165&&z<=225);
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>2);
};
const cells={},walls=[],boxes=[];
const nearest=(x,z)=>Math.min(...walls.map(p=>segmentDistance(x,z,p.slice(0,2),p.slice(2))));
for(const s of selected){
  const env=hupanEnv({...W,walls,buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)},s);
  waveFront(env,s);
}

test('walk 469 has four bounded patios, twenty bowed balconies and six glazed storeys per wing',()=>{
  assert.deepEqual(selected.map(s=>s.index),[17,28]);
  assert.equal(W.D.zones[3][0],'海晴居');
  for(const s of selected){
    for(const p of s.p)inside(...p);
    waveFront({},{...s,lane:{...s.lane,c:5}});
    waveFront({},{...s,dir:-s.dir});
    waveFront({},{...s,index:s.index+1});
    const b=s.depth/2,g=b+3.47;
    for(const side of [-1,1]){
      for(let k=0;k<=60;k++){
        const u=side*(1.642+(7.648-1.642)*k/60);
        assert.ok(nearest(s.x+s.fz*u+s.fx*g,s.z-s.fx*u+s.fz*g)<.0001);
      }
    }
  }
  assert.equal(walls.length,4*3);
  assert.equal(cells.walkupIron.nv,(20*5+4*3)*4);
  assert.equal(cells.dquPane.nv,4*6*(3+3)*4);
  assert.equal(cells.cloth.nv,7*4);
  assert.equal(cells.dquFoliage.nv,2*11*3*4);
  for(const {P,nv} of Object.values(cells)){
    for(let i=0;i<nv;i++)inside(P[3*i],P[3*i+2]);
  }
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
});

test('both the sloped landing and split stair stay clear of the new fences and planting',()=>{
  for(const s of selected){
    const {flights,door,stops}=entryLevels(s,W.ground);
    assert.equal(flights.reduce((n,f)=>n+f[4],0),s.index===28?7:0);
    for(const [u,,lip] of stops)for(let i=0;i<=340;i++){
      const v=door+(lip-door)*i/340,x=s.x+s.fz*u+s.fx*v,z=s.z-s.fx*u+s.fz*v;
      assert.ok(nearest(x,z)>.364);
      const lift=gardenEntryLift(x,z,sites,W.ground);
      assert.ok(lift>.128);
      if(i===0)assert.ok(Math.abs(lift+W.ground(x,z)-s.base)<1e-5);
      if(i===340)assert.ok(Math.abs(lift-.136)<.001);
    }
  }
  const check=({x,z,s,k})=>{
    if(x< -781||x> -757||z<176||z>211)return;
    assert.ok(nearest(x,z)>(k===2?s*.85+.11:.53),[x,z].join());
  };
  for(const [X,Z,k,S] of W.D.items){
    const t={x:X/10,z:Z/10,k,s:S/100};
    if(!haiqingBlocked(t))check(t);
  }
  for(const t of haiqingGardens(sites,W.roads,W.D.items))check(t);
});
