import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hupanSites,fitHupan,laneX} from '../hupan-site.js';
import {hupanPaths} from '../hupan-paths.js';

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground));
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,[a,b]);
const walls=[],quads=[],boxes=[],mats={};
const buf=(m,x,z)=>({quad(a,b,c,d,n,uv,color){quads.push({m,x,z,p:[a,b,c,d],n,uv,color})}});
const box=(m,x,y,z,w,h,d,c)=>boxes.push({m,x,y,z,w,h,d,c});
hupanPaths({buf,box,walls,mats,lin:W.lin,rng:W.rng,ground:W.ground,roads:W.roads},sites);
const gaps=[];
for(const f of [1,-1])for(let group=0;group<5;group++){
  const a=sites.find(t=>t.group===group&&t.front===f&&t.end);
  const b=sites.find(t=>t.group===group+1&&t.front===f&&t.start);
  const north=a.z+a.pitch/2,south=b.z-b.pitch/2;
  const material=group===0||group===3?'pave':'lane';
  const sections=quads.filter(q=>q.m===material&&q.n[1]===1&&q.z===(north+south)/2&&q.x===a.outer);
  gaps.push({a,b,north,south,sections,f});
}

test('five passages per side have paired collision walls, stone bases, piers and clipped hedges',()=>{
  assert.equal(walls.length,20+2*6+4*3+2); // long walls, arches, four piers and two raised beds
  assert.ok(mats.hupanStone.map.isDataTexture);
  for(const {a,b,north,south} of gaps){
    for(const [s,z] of [[a,north],[b,south]]){
      const end=s.facade+s.front*.15;
      assert.ok(walls.some(([x,Z,X,V])=>x===s.outer&&Z===z&&X===end&&V===z));
      const strip=quads.filter(q=>q.z===z&&q.x===s.outer);
      assert.ok(strip.some(q=>q.m==='hupanStone'));
      assert.ok(strip.some(q=>q.m==='plain'));
      const crowns=strip.filter(q=>q.m==='hedge'&&q.n[1]===1);
      const raised=a.front>0&&a.group===3;
      assert.ok(crowns.length>=(raised?17:20));
      if(raised){
        assert.equal(crowns.filter(q=>q.p[0][0]<s.back-.45).length,5);
        const face=z+(z===north?.72:-.72);
        assert.ok(walls.some(([x,v,X,V])=>x===s.outer+.74&&v===face&&V===face&&X>s.back-.45));
      }
      for(const q of crowns)for(const [x,y,Z] of q.p){
        const h=raised&&q.p[0][0]<s.back-.45?1.37:.55;
        assert.ok(Math.abs(y-W.ground(x,Z)-h)<.061,[x,y,Z,h]);
      }
    }
  }
  assert.ok(boxes.length*12+quads.length*2<17800);
});

test('the two western portals leave the full footway and its headroom open',()=>{
  for(const [group,z] of [[0,442.08],[3,697.39]]){
    const {a,sections}=gaps.find(g=>g.f>0&&g.a.group===group);
    const x=a.back-.45;
    const arch=quads.filter(q=>q.m==='plain'&&q.x===x&&q.z===z&&q.n[1]<0);
    assert.equal(arch.length,8);
    for(const {p} of arch)for(const [X,y,Z] of p)assert.ok(y>W.ground(X,Z)+2.32);
    const piers=walls.filter(([u,,v])=>u===x&&v>x);
    assert.equal(piers.length,2);
    for(const {p} of sections)for(const [X,,Z] of p)
      if(X>x&&X<x+3.64)assert.ok(Z>piers[0][1]+.15&&Z<piers[1][1]-.15);
  }
});

test('masonry, clipped hedges and footways stay outside villa plots, balconies and pool decks',()=>{
  const clear=(x,z)=>{
    const g=gaps.find(({f,north,south})=>(laneX(z)-x)*f>0&&z>=north-1e-6&&z<=south+1e-6);
    assert.ok(g,[x,z]);
    assert.ok((x-g.a.outer)*g.f>=-1e-5);
    for(const s of [g.a,g.b]){
      assert.ok(Math.abs(s.z-z)>s.width/2+.29);
      if(s.pool){
        const [l,n,r,h]=s.pool.bounds;
        assert.ok(x<l-1||x>r+1||z<n-1||z>h+1);
      }
    }
  };
  for(const {p,n,uv,color} of quads){
    assert.ok([...p.flat(),...n,...uv.flat(),...color].every(Number.isFinite));
    for(const [x,,z] of p)clear(x,z);
  }
  for(const {x,z,w,h,d} of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const a of [-1,1])for(const b of [-1,1])clear(x+a*w/2,z+b*d/2);
  }
});

test('ten continuous paved strips meet the lowered kerb and follow the four mapped path axes',()=>{
  const ids=new Set();
  for(const {a,b,north,south,sections,f} of gaps){
    assert.ok(sections.length>20);
    const stub=W.roads.find(r=>r.c===9&&r.p.some(([x,z])=>z>north&&z<south&&f*(x-a.outer)>0&&f*(a.apron-x)>0));
    let last;
    for(const {p:[p,q,r,s]} of sections){
      if(last)assert.deepEqual([p,q],last);
      else near(p[0],a.outer);
      last=[s,r];
      const [x,,z]=p;
      assert.ok(q[2]-z>=1.55&&z>north+1.05&&q[2]<south-1.05);
      for(const [X,Y,Z] of [p,q,r,s]){
        const rise=Y-W.ground(X,Z);
        assert.ok(rise>.07&&rise<.16);
      }
      if(!stub)continue;
      const [[u,v],[U,V]]=stub.p;
      if((x-u)*(x-U)<=0){
        ids.add(stub.i);
        near((q[2]+z)/2,v+(V-v)*(x-u)/(U-u));
        assert.ok(q[2]-z>stub.w);
        assert.ok(p[1]>W.ground(x,z)+W.roadY(stub.c)+.04);
      }
    }
    for(const [x,y,z] of last){
      const offset=(laneX(z)-x)*f;
      assert.ok(offset>2.74&&offset<2.75);
      near(y,W.ground(x,z)+.157);
    }
  }
  assert.deepEqual([...ids].sort(),[715,716,719,720]);
});

test('the saddle follows both faces of every cross path through its turns and approaches',async()=>{
  const {hupanPathFloor}=await import('../hupan-paths.js');
  const floor=hupanPathFloor(hupanSites,W.roads,W.ground);
  for(const {sections} of gaps){
    for(const {p:[A,B,C,D]} of sections){
      for(const [p,q,r] of [[A,B,C],[A,C,D]]){
        const [x,y,z]=p.map((a,i)=>(a+q[i]+r[i])/3);
        near(floor(x,z),y);
        assert.ok(y>W.ground(x,z)+.035);
      }
    }
  }
  assert.equal(floor(164.38,607.7),undefined);
  assert.equal(floor(145,641),undefined);
});

test('the four western gateposts have stepped caps clear of the tiled walk',()=>{
  const piers=boxes.filter(b=>b.w===.66&&b.d===.66);
  assert.equal(piers.length,4);
  for(const {a,north,south,sections} of gaps.filter(g=>g.f>0&&[0,3].includes(g.a.group))){
    for(const [edge,sign] of [[north,1],[south,-1]]){
      const p=piers.find(b=>b.z===edge+.41*sign);
      assert.ok(p&&p.x>a.outer&&p.h>4);
      const caps=boxes.filter(b=>b.x===p.x&&b.z===p.z&&b.m==='white');
      assert.equal(caps.length,2);
      near(caps[0].y,p.y+p.h);
      near(caps[1].y,caps[0].y+caps[0].h);
      assert.ok(p.w<caps[0].w&&caps[0].w<caps[1].w);
      for(const [,,z] of sections[0].p)assert.ok(sign*(z-p.z)>caps[1].d/2+.7);
      assert.ok(walls.some(([x,z,X,Z])=>x<p.x&&X>p.x&&z===Z&&z===p.z+.33*sign));
    }
  }
});

test('two inset covers trace the actual paving inside the west posts',async()=>{
  const {hupanPathFloor}=await import('../hupan-paths.js');
  const floor=hupanPathFloor(hupanSites,W.roads,W.ground);
  const trim=W.lin('#524b3d');
  const covers=quads.filter(q=>q.m==='plain'&&q.color.every((v,i)=>v===trim[i]));
  assert.equal(covers.length,8);
  for(const z of [442.7,697.8]){
    const rim=covers.filter(q=>Math.abs(q.p[0][2]-z)<.6);
    assert.equal(rim.length,4);
    for(const {p} of rim)for(const [x,y,Z] of p){
      assert.ok(x>125.4&&x<126.8);
      near(y,floor(x,Z)+.008);
    }
  }
});

test('only the inner face of the northern pier on 719 carries the dark fitting',()=>{
  const {a,north}=gaps.find(g=>g.f===1&&g.a.group===3);
  const colours=['#514438','#453e34','#8b6752'].map(W.lin);
  const marks=quads.filter(q=>q.m==='plain'&&colours.some(c=>c.every((v,i)=>v===q.color[i])));
  assert.equal(marks.length,5);
  for(const {p,n} of marks){
    assert.deepEqual(n,[0,0,1]);
    for(const [x,y,z] of p){
      assert.ok(Math.abs(x-a.outer-.41)<.33);
      assert.ok(z>north+.74&&z<north+.75);
      assert.ok(y>W.ground(x,z)+2.4);
    }
  }
});

test('both edges and centre of all ten walks reach the lane without a ground-level dip',async()=>{
  const {roadIndex,roadLift}=await import('../navigation.js');
  const {hupanPathFloor}=await import('../hupan-paths.js');
  const floor=hupanPathFloor(hupanSites,W.roads,W.ground);
  const {roadH}=roadIndex(W.roads);
  for(const {north,south,f} of gaps)for(const dz of [-.76,0,.76]){
    const z=(north+south)/2+dz;
    for(let i=0;i<=70;i++){
      const x=laneX(z)-f*(2.6+i*.01),g=W.ground(x,z);
      const lift=(floor(x,z)??g+roadLift(roadH,x,z,W.roadY))-g;
      assert.ok(lift>.12&&lift<.17,[x,z,lift]);
    }
  }
});
