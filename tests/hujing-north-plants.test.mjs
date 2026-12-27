import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {hujingNorth} from '../hujing-site.js';
import {hujingNorthPlants} from '../hujing-north-plants.js';
import {hujingCars,hujingBlocked} from '../hujing-parking.js';
import {streetTree,companionTree} from '../street-trees.js';

W.setData(data);
W.prepRoads();
const plants=hujingNorthPlants(),trees=plants.filter(t=>t.k===0);
const {nearRoad}=roadIndex(W.roads);
const radius=t=>t.k===0?.45:.96*t.s;

test('nine walks stay open, with clipped privet in front of the taller wine hedge',()=>{
  assert.deepEqual(plants,hujingNorthPlants());
  for(const t of plants){
    assert.ok([t.x,t.z,t.s,t.stretch,t.azimuth,...t.c].every(Number.isFinite));
    for(const v of hujingNorth)assert.ok(Math.abs(t.x-v.x)>1.25+radius(t));
  }
  for(const v of hujingNorth)for(const side of [-1,1]){
    const hedge=plants.filter(t=>t.k===2&&(t.x-v.x)*side>0&&(t.x-v.x)*side<6);
    const green=hedge.filter(t=>t.c[1]>.6),wine=hedge.filter(t=>t.c[1]<.3);
    assert.ok(green.length>=9&&wine.length>=8);
    for(const t of wine){
      assert.ok(t.z+radius(t)<v.z-4.35);
      assert.ok(green.every(g=>g.s<t.s&&g.z<t.z));
    }
  }
});

test('the strip clears the back of the walk, lamps, and parked vehicles',()=>{
  const objects=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>-50&&t.x<120&&t.z>80&&t.z<115&&!hujingBlocked(t));
  const lamps=objects.filter(t=>t.k===3);
  const cars=[...hujingCars(),...objects.filter(t=>t.k===4)];
  for(const t of plants){
    const {r,d}=nearRoad(t.x,t.z,r=>r.c<=8);
    assert.ok(d>r.w/2+(r.s?2.1:0)+radius(t),JSON.stringify([t,r.i,d]));
    for(const l of lamps)assert.ok(Math.hypot(l.x-t.x,l.z-t.z)>1.2);
    for(const c of cars){
      const x=t.x-c.x,z=t.z-c.z,a=Math.sin(c.s),b=Math.cos(c.s);
      assert.ok(Math.abs(a*x+b*z)>2.6+radius(t)||Math.abs(b*x-a*z)>1.2+radius(t));
    }
  }
});

test('the street tree forks avoid the facades',()=>{
  assert.ok(trees.length>=9);
  for(const t of trees){
    const {x,z,s,azimuth,crown}=t,seed=[[17,38],[29,58]][crown][companionTree(t)];
    const tree=streetTree(seed,crown,W.rng);
    for(const [a,b] of tree.W)for(const f of [0,.5,1]){
      const p=a.clone().lerp(b,f);
      const X=x+s*(Math.cos(azimuth)*p.x+Math.sin(azimuth)*p.z);
      const Z=z+s*(Math.cos(azimuth)*p.z-Math.sin(azimuth)*p.x);
      for(const v of hujingNorth)
        assert.ok(Math.hypot(Math.max(0,Math.abs(X-v.x)-5.1),Math.max(0,v.z-Z-4.35))>.4,[x,z,X,Z]);
    }
  }
});
