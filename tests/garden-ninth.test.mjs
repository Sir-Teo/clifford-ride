import test from 'node:test';
import assert from 'node:assert/strict';
import {frontage} from '../compact-frontages.js';
import {villas} from '../garden-lane.js';
import {onNinth,ninthPorch} from '../garden-ninth.js';
import {gardenRowGateX,gardenRowGateHalf} from '../garden-row-frontage.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
function entrances(compact){
  const homes=[];
  for(const v of villas)for(const g of v.quarters??[v]){
    const boxes=[],quads=[],base=Math.max(...v.p.map(p=>W.ground(...p)))+.19;
    const box=(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d});
    const buf=m=>({quad:(a,b,c,d,n,uv)=>quads.push({m,p:[a,b,c,d],n,uv})});
    ninthPorch({buf,box,ground:W.ground,lin:W.lin},g,base,compact);
    if(onNinth(g))homes.push({g,base,boxes,quads});
    else assert.equal(boxes.length+quads.length,0);
  }
  return homes;
}

test('only the six detached and eight paired entrances on 九街 receive porch details',()=>{
  for(const compact of [false,true]){
    const entries=entrances(compact);
    assert.equal(entries.length,14);
    assert.equal(entries.filter(({g})=>g.front>0).length,6);
    let arched=0,tiled=0;
    for(const {g,base,boxes,quads} of entries){
      const panes=quads.filter(q=>q.m==='gateGlobe');
      assert.equal(panes.length,g.rowPlan.service?0:8);
      for(const {p,n} of panes){
        const [a,b,c]=p,L=b.map((x,i)=>x-a[i]),R=c.map((x,i)=>x-a[i]);
        assert.ok(n[2]*(L[0]*R[1]-L[1]*R[0])+n[0]*(L[1]*R[2]-L[2]*R[1])>0);
      }
      if(g.partition){
        if(quads.some(q=>q.m==='white'&&q.n[1]<0))arched++;
        if(quads.some(q=>q.m==='white'&&q.p.some(p=>p[1]-base>3.2)))tiled++;
      }
      if(!g.partition&&!compact)continue;
      const piers=boxes.filter(b=>b.h>3&&b.w===.245);
      assert.equal(piers.length,2);
      const entry=(piers[0].x+piers[1].x)/2;
      assert.ok(Math.abs(entry-gardenRowGateX(g))<gardenRowGateHalf(g)-.61);
      for(const b of piers)assert.ok(b.y<W.ground(b.x,b.z));
    }
    assert.deepEqual([arched,tiled],[4,4]);
  }
});

test('compact returns, landings and flowering shrubs remain inside the garden line',()=>{
  let triangles=0;
  for(const {g,boxes,quads} of entrances(true)){
    triangles+=boxes.length*12+quads.length*2;
    const check=(x,y,z)=>{
      assert.ok([x,y,z].every(Number.isFinite));
      assert.ok((g.edge-z)*g.front>.08);
      assert.ok(Math.abs(x-g.x)<=g.width/2+.005);
    };
    for(const {x,y,z,w,h,d} of boxes){
      assert.ok(w>0&&h>0&&d>0);
      for(const s of [-1,1])check(x+s*w/2,y,z+s*d/2);
    }
    for(const q of quads)for(const p of q.p)check(...p);
  }
  assert.ok(triangles<9500,triangles);
});

test('compact garden paving tucks under each bottom tread without showing through',()=>{
  for(const {g,boxes} of entrances(true)){
    const path=new W.Buf();
    frontage({kind:'garden',s:g},{},new W.Buf(),path,W);
    const step=boxes.filter(b=>b.w===1.694).at(-1);
    for(const i of [12,15]){
      const [x,y,z]=path.P.slice(i,i+3);
      assert.ok(Math.abs(Math.abs(x-step.x)-step.w/2)<.0001);
      assert.ok(Math.abs(z-step.z)<step.d/2);
      assert.ok(y>step.y&&y<step.y+step.h-.003,String(g.seed));
    }
  }
});
