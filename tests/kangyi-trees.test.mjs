import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {kangyiTrees} from '../kangyi-trees.js';

W.setData(data);
W.prepRoads();
const sites=W.D.kangyi.sites;
const plants=kangyiTrees(sites,W.roads);

test('the gardens mix trees, palms and shrubs within the instance budget',()=>{
  assert.ok(plants.length<=3200);
  assert.ok(plants.some(p=>p.k===1));
  for(const p of plants)assert.ok([p.x,p.z,p.s].every(Number.isFinite)&&p.s>0);
});

test('mature canopy fills the inner crescent with smaller trees between villas',()=>{
  const trees=plants.filter(p=>p.k===0);
  assert.ok(trees.length>=600);
  const grove=trees.filter(({x,z})=>x< -593.35&&Math.hypot(x+593.35,z-511)<61);
  assert.ok(grove.filter(t=>t.s>1.3).length>=10);
  assert.ok(trees.filter(t=>t.s<.4&&t.x< -670).length>=40);
});

test('trunks and shrubs clear lanes, villa walls, gates and driveways',()=>{
  for(const {x,z,k,s} of plants){
    const r=k===2?s:.5; // rider collision radius for a tree trunk
    assert.ok(W.roadGap(x,z)>=r,`road at ${x}, ${z}`);
    for(const site of sites){
      const dx=x-site.x,dz=z-site.z;
      const u=(dx*site.fz-dz*site.fx)*site.mirror,v=dx*site.fx+dz*site.fz;
      const a=site.width/2,b=site.depth/2;
      if(Math.abs(u)>a+r||v< -b-r||v>site.reach+r)continue;
      const label=`villa ${site.index} at local (${u}, ${v})`;
      assert.ok(Math.hypot(Math.max(0,Math.abs(u)-a),Math.max(0,Math.abs(v)-b))>=r,label);
      if(v>b){
        assert.ok(Math.abs(v-site.gate)>=r,label);
        if(v<site.gate)assert.ok(Math.abs(u)+r<=a-.17,label);
        assert.ok(Math.abs(u)>=1.01+r,label);
        assert.ok(Math.abs(u+.317*site.width)>=.1525*site.width+r,label);
      }
    }
  }
});

test('a low red hedge encircles the fountain inside the drive',()=>{
  const sectors=new Set();
  for(const {x,z,k,s,c} of plants){
    const dx=x+593.35,dz=z-511,r=Math.hypot(dx,dz);
    if(r>15)continue;
    assert.equal(k,2);
    assert.ok(c[0]>c[1]&&c[0]>c[2]);
    assert.ok(r-s>=11.8&&r+s<=14.6);
    sectors.add(Math.floor((Math.atan2(dz,dx)+2*Math.PI) * 18/Math.PI)%36);
  }
  assert.equal(sectors.size,36,'missing section of the hedge');
});

test('broadleaf crowns overlook both northern lanes while trunks stay behind the hedges',()=>{
  const rows=new Map();
  for(const {x,z,s,k,growth} of plants.filter(t=>t.growth)){
    assert.equal(k,0);
    assert.ok(growth*s>.42&&growth*s<.69);
    assert.ok(W.roadGap(x,z)>1.2);
    for(const site of sites){
      const dx=x-site.x,dz=z-site.z;
      const u=(dx*site.fz-dz*site.fx)*site.mirror,v=dx*site.fx+dz*site.fz;
      const distance=Math.hypot(Math.max(0,Math.abs(u)-site.width/2),Math.max(0,Math.abs(v)-site.depth/2));
      assert.ok(distance>=6.25*s+.349,'crown against villa '+site.index);
      if(u<1.5||u>site.width/2||v<site.depth/2||v>site.gate)continue;
      assert.ok(site.gate-v>.70&&site.gate-v<.8);
      rows.set(site.row,(rows.get(site.row)??0)+1);
    }
  }
  for(const row of 'ABCD')assert.ok(rows.get(row)>=15,'missing shade in '+row);
});
