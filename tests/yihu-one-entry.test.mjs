import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreEntries} from '../shore-towers.js';
import {oneDoor,doorInset} from '../yihu-one-entry.js';

W.setData(data);
W.prepRoads();
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)})
  .map(t=>t.lobby).filter(e=>e.yihuOne||e.yihuDrive);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b]);

test('the three lobby treads meet the dark nosings and support the mat on every bearing',()=>{
  assert.equal(entries.length,14);
  for(const e of entries){
    const quads=[],boxes=[],base=e.yihuDrive?e.y+.104:e.base;
    const depth=([x,,z])=>doorInset(e)+(z-e.z)*e.dx-(x-e.x)*e.dz;
    oneDoor(e,(...args)=>boxes.push(args),m=>({quad(a,b,c,d,n,uv){
      if(m==='blockNumber')return;
      assert.ok(uv.flat().every(Number.isFinite));
      const [u,v,w]=b.map((q,i)=>q-a[i]),[U,V,W]=d.map((q,i)=>q-a[i]);
      assert.ok((v*W-w*V)*n[0]+(w*U-u*W)*n[1]+(u*V-v*U)*n[2]>0);
      quads.push({m,a,b,c,d,n});
    }}),new Map());
    assert.equal(quads.length,15);
    const tops=quads.filter(q=>q.n[1]===1);
    const edges=quads.filter(q=>q.m==='metal');
    assert.equal(tops.length,3);
    assert.equal(edges.length,3);
    for(const [i,{a,b,d}] of tops.entries()){
      near(Math.hypot(a[0]-b[0],a[2]-b[2]),6.56);
      near(a[1],base+i*.105);
      near(depth(a),1.98-i*.33);
      near(depth(d),i===2?0:depth(tops[i+1].a));
      assert.deepEqual(edges[i].d,a);
      assert.deepEqual(edges[i].c,b);
      const riser=quads.find(q=>q.m==='plain'&&q.d.every((x,j)=>x===edges[i].a[j]));
      assert.ok(riser);
      if(i)near(riser.a[1],tops[i-1].d[1]);
    }
    const mat=boxes.find(b=>b[7]==='#762e25');
    near(mat[2],tops[2].a[1]);
    near(depth(mat.slice(1,4)),.711);
  }
});
