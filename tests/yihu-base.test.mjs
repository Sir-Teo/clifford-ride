import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import roofs from '../data/compact.json' with {type:'json'};
import {yihuBase} from '../yihu-base.js';
import {roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const towers=entries.filter(t=>t.floors===30);
const {nearRoad}=roadIndex(W.roads);
for(const compact of [false,true])test('ground-floor returns, doors and railing clearances, compact='+compact,()=>{
  assert.equal(towers.length,14);
  for(const t of entries){
    const counts={};
    const buf=k=>({quad(a,b,c,d,n,uv){
      counts[k]=(counts[k]||0)+1;
      const u=b.map((q,i)=>q-a[i]),v=d.map((q,i)=>q-a[i]);
      const dot=n.reduce((s,q,i)=>s+q*(u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),0);
      assert.ok(dot>0);
      assert.ok(uv.flat().every(Number.isFinite));
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(Number.isFinite(x+y+z)&&y<t.top);
        assert.ok(nearRoad(x,z).e>2);
        assert.ok(!entries.some(o=>o!==t&&W.inside(o.p,x,z)));
        assert.ok(Math.hypot(x-t.lobby.x,z-t.lobby.z,y-t.lo-1.5)>4);
      }
    }});
    yihuBase({...W,buf,compact},t);
    if(t.floors===30){
      assert.ok(counts.shoreStone>=26&&counts.dquPane>=16);
      assert.ok(counts.plain>180&&counts.plain<430);
    }else assert.deepEqual(counts,{});
  }
});
