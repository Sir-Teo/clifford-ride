import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {streetTree,companionTree} from '../street-trees.js';
import {laneTrees} from '../luyi-laneway.js';
import {gardenBlocked,gardenDriveway,gardenTrees,villas} from '../garden-lane.js';
import {gardenRowGateHalf,gardenRowGateX} from '../garden-row-frontage.js';
import {laneItems} from '../villa-lane.js';
import {onLuyiVerge} from '../luyi-verge.js';

W.setData(data);
W.prepRoads();
const row=villas.filter(v=>v.row>=2&&v.row<18&&v.x>205);
const trees=laneTrees.filter(t=>t.k===0);
const mapped=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
laneItems(mapped,W.roads);
const other=mapped.filter(t=>t.x>208&&t.x<226&&t.k===0&&!gardenBlocked(t));
const trunks=new Set([...other,...gardenTrees.filter(t=>t.k===0),...trees]);

test('west verge planting is reproducible and keeps kerbs and villa approaches clear',()=>{
  assert.equal(trees.length,17);
  assert.deepEqual(new Set(trees.map(t=>t.crown)),new Set([0,1]));
  for(const t of laneTrees){
    const {x,z,k,s,azimuth,stretch,c}=t;
    assert.ok(k===0||k===2);
    assert.ok([x,z,s,azimuth,...c].every(Number.isFinite)&&c.length===3);
    assert.ok(z> -512&&z< -124&&x>219.8&&x<221.6);
    assert.ok(!gardenDriveway(x,z)&&!onLuyiVerge(x,z));
    assert.ok(W.roadGap(x,z)>(k===0?1:s*.95));
    for(const v of row){
      if(Math.abs(v.edge-z)>6)continue;
      assert.ok(x-gardenRowGateX(v)>gardenRowGateHalf(v)+1.5);
      assert.ok(x>v.x+v.width/2+.9);
    }
    if(k===0){
      assert.ok(Number.isFinite(stretch));
      for(const u of trunks)if(u!==t)assert.ok(Math.hypot(x-u.x,z-u.z)>4.5,[x,z,u.x,u.z].join());
    }
  }
});

test('street tree branches miss the end walls and leave headroom over the road',()=>{
  for(const t of trees){
    const {x,z,crown,s,azimuth,stretch}=t;
    const seed=[[17,38],[29,58]][crown][companionTree(t)];
    const tree=streetTree(seed,crown,W.rng),sn=Math.sin(azimuth),cs=Math.cos(azimuth);
    const near=row.filter(v=>Math.abs(z-v.z)<17);
    for(const [a,b] of tree.W){
      for(const f of [0,.5,1]){
        const p=a.clone().lerp(b,f);
        const X=x+s*(p.x*cs+p.z*sn),Z=z+s*(p.z*cs-p.x*sn);
        if(p.y*s*stretch<3.65)assert.ok(W.roadGap(X,Z)>.1,[x,z]);
        for(const v of near){
          const dx=Math.max(0,Math.abs(X-v.x)-v.width/2);
          const dz=Math.max(0,Math.abs(Z-v.z)-v.depth/2);
          assert.ok(Math.hypot(dx,dz)>.4,[x,z,v.row]);
        }
      }
    }
  }
});
