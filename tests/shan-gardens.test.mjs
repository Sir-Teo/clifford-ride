import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {seg,roadIndex} from '../navigation.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanGardens,shanBlocked,shanLift} from '../shan-gardens.js';
import {courtBanks,courtPools,courtLift,makeShanCourt} from '../shan-court.js';
import {shanBanks} from '../shan-park.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const roadGap=(x,z)=>nearRoad(x,z)?.e??Infinity;
const end=s=>[s.x+s.entry*s.reach*s.fx,s.z+s.entry*s.reach*s.fz];
const court=shanSites.filter(s=>['w4','w5','court'].includes(s.row));
const [bridgeX,start]=end(court.find(s=>s.source===5446));
const finish=160.5;

test('the apartment approaches meet their pedestrian walks and the walks reach the kerbs',()=>{
  for(const w of shanWalks){
    assert.ok(Math.abs(roadGap(w.kerb(w.z),w.z))<.05);
    for(let i=1;i<20;i++){
      const x=w.x+(w.kerb(w.z)-w.x)*i/20;
      assert.equal(shanLift(x,w.z),.16);
      assert.ok(shanBlocked({x,z:w.z,k:3},shanSites));
    }
  }
  for(const s of shanSites){
    const [x,z]=end(s);
    if(s.row==='w3')assert.ok(Math.abs(roadGap(x,z))<.05);
    else assert.equal(shanLift(x,z),s.walkHeight);
  }
  assert.ok(Math.abs(roadGap(-1313,107.55))<.05);
  for(let x=-1308;x< -1175;x+=.05){
    if(roadGap(x,163)>0)assert.equal(shanLift(x,163),.16);
  }
  for(let z=107.55;z<=110.5;z+=.1)assert.ok(shanLift(-1313,z)>0);
  for(let z=128;z<=163;z+=.25)assert.ok(shanLift(-1308,z)>0);
});

test('the actual bridge deck follows the bicycle height, with a clear centre over stepped water',()=>{
  const walls=[],paving=[],water=[];
  const sink={nv:0,v(){this.nv++},tri(){},quad(){}};
  const plants=makeShanCourt({
    box(){},lin:W.lin,ground:W.ground,walls,mats:{},
    buf(m){
      if(m==='pave')return {quad(...q){paving.push(q.slice(0,4))}};
      if(m==='yueWater')return {quad(...q){if(q[4][1]===1)water.push(q.slice(0,4))}};
      return sink;
    }
  },shanSites);
  assert.deepEqual(plants,courtBanks());
  assert.ok(water.length>1);
  assert.deepEqual(water.map(p=>p.map(([x,,z])=>[x,z])),courtPools());
  for(const [i,p] of water.entries()){
    for(const [x,y,z] of p){
      assert.equal(y,p[0][1]);
      assert.ok(y>W.ground(x,z));
    }
    if(i)assert.ok(p[0][1]<water[i-1][0][1]);
  }
  const deck=paving.filter(p=>p[0][0]===p[1][0]&&p[0][0]<bridgeX&&p[2][0]>bridgeX&&
    p[0][2]>=start&&p[2][2]<=finish&&p[2][2]>p[0][2]);
  assert.ok(deck.length);
  let edge=start;
  for(const p of deck){
    assert.ok(Math.abs(p[0][2]-edge)<1e-6);
    for(const [x,y,z] of p){
      assert.ok(Math.abs(x-bridgeX)>1.25);
      assert.ok(Math.abs(y-W.ground(x,z)-shanLift(bridgeX,z))<1e-6);
    }
    edge=p[2][2];
  }
  assert.equal(edge,finish);
  for(let i=0;i<=90;i++){
    const t=i/90,z=start+(finish-start)*t;
    const height=.16+.68*4*t*(1-t);
    assert.ok(Math.abs(shanLift(bridgeX,z)-height)<1e-6);
    assert.ok(shanBlocked({x:bridgeX,z,k:2,s:.5},shanSites));
    for(const [x,a,X,b] of walls)assert.ok(seg(bridgeX,z,[x,a],[X,b])[0]>1.25);
  }
  assert.equal(courtLift(bridgeX+2,(start+finish)/2),0);
});

test('Spring Garden planting stays off the roads, approaches and promenades',()=>{
  const beds=shanGardens(shanSites,W.roads,W.D.items);
  assert.ok(beds.some(t=>t.k===2)&&beds.some(t=>t.k<2));
  assert.ok(beds.every(t=>!shanBlocked(t,shanSites)));
  for(const t of [...beds,...courtBanks(),...shanBanks()]){
    const r=t.s*[6.25,3.11,1][t.k];
    assert.ok(r>0&&roadGap(t.x,t.z)>r);
    for(const w of shanWalks)assert.ok(seg(t.x,t.z,...w.p)[0]>r+w.width/2);
    for(const s of shanSites){
      const x=t.x-s.x,z=t.z-s.z;
      if(Math.abs(x)>25||Math.abs(z)>45)continue;
      const u=Math.abs(x*s.fz-z*s.fx),v=s.entry*(x*s.fx+z*s.fz);
      const gap=Math.hypot(Math.max(0,u-1.37),Math.max(0,s.sill-v,v-s.reach));
      assert.ok(gap>r);
    }
  }
});
