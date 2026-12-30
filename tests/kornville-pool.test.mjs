import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {kornvillePool,kornvillePoolRing as ring} from '../kornville-pool.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {southRail,kornvillePalms} from '../kangyi-stone.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const estate=W.pts(data.estate[0]);
const batches={},solids=[],walls=[],corners=[],hedges=[];
let surface;
kornvillePool({...W,walls,
  buf:k=>batches[k]??=new W.Buf(),
  solid:(...p)=>solids.push(p),
  water:(g,x,y,z)=>{surface={g,x,y,z};},
  cyl:(m,x,y,z,r)=>corners.push([x-r,z-r],[x+r,z+r]),
  box:(m,x,y,z,w,h,d,c,t=0)=>{
    if(m==='hedge')hedges.push({x,z,y,w,h,d,t});
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
      corners.push([x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t)]);
  }});

const verts=b=>Array.from({length:b.nv},(_,i)=>[b.P[3*i],b.P[3*i+2]]);
const deck=walls.map(([x,z])=>[x,z]);
function area(p){
  const [u,v]=p[0];
  let total=0;
  for(const [i,[x,z]] of p.entries()){
    const [a,b]=p[(i+1)%p.length];
    total+=(x-u)*(b-v)-(z-v)*(a-u);
  }
  return Math.abs(total)/2;
}

test('the rendered pool and the Pages waterline use the same outline, with dry coping on every side',()=>{
  assert.ok(W.D.kornvilleEntry);
  assert.equal(baked.D.sitePlans.filter(([type,r])=>type==='pool'&&r.flat().join()===ring.flat().join()).length,1);
  assert.equal(ring.length,60);
  assert.ok(area(ring)>50&&area(ring)<51);
  const {g,x,y,z}=surface,P=g.attributes.position;
  assert.equal(P.count,ring.length);
  for(const [a,b] of ring){
    assert.ok(Array.from({length:P.count},(_,i)=>Math.hypot(P.getX(i)+x-a,P.getZ(i)+z-b)).some(d=>d<.0001));
    assert.ok(y-W.ground(a,b)>.07);
    assert.ok(W.inside(deck,a,b));
  }
  for(let X=-517.2;X<=-506;X+=.2)for(let Z=527.8;Z<534.2;Z+=.2){
    if(W.inside(ring,X,Z))assert.ok(y-W.ground(X,Z)>.07);
  }
  const b=batches.pave,p=verts(b),rim=p.slice(deck.length);
  assert.equal(rim.length,ring.length);
  for(const [i,[a,c]] of rim.entries()){
    assert.ok(W.inside(deck,a,c)&&!W.inside(ring,a,c));
    assert.ok(Math.abs(Math.hypot(a-ring[i][0],c-ring[i][1])-.231)<.0001);
  }
  let dry=0;
  for(let i=0;i<b.ni;i+=3){
    const f=[p[b.I[i]],p[b.I[i+1]],p[b.I[i+2]]];
    dry+=area(f);
    const [u,v]=[0,1].map(j=>f.reduce((sum,q)=>sum+q[j],0)/3);
    assert.ok(!W.inside(rim,u,v));
  }
  assert.ok(Math.abs(dry+area(rim)-area(deck))<.002);
});

test('entry palms, the return rail, vent enclosure, bins, hydrant and deck leave the villa lanes open',()=>{
  function inside(x,z){
    assert.ok(x>=-533&&x<=-496&&z>=520&&z<=550&&W.inside(estate,x,z),[x,z].join());
  }
  for(const x of [-533,-496])for(const z of [520,550]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>357);
  }
  for(const p of corners)inside(...p);
  for(const b of Object.values(batches))for(const p of verts(b))inside(...p);
  assert.equal(solids.length,10);
  const cabinet=solids.find(([x,z])=>x===-511.14&&z<southRail);
  assert.ok(cabinet&&cabinet[1]+cabinet[3]/2<southRail-.14);
  assert.equal(walls.length,6);
  for(const [x,z,w,l,t=0] of solids){
    for(let i=-.5;i<=.5;i+=.02)for(const j of [-.5,.5]){
      const u=x+w*i*Math.cos(t)+l*j*Math.sin(t),v=z-w*i*Math.sin(t)+l*j*Math.cos(t);
      inside(u,v);
      const road=nearRoad(u,v);
      if(x===cabinet[0])assert.ok(road.r.i===477&&road.e>.015);
      else assert.ok(road.e>.49);
    }
  }
  for(const [x,z,X,Z] of walls){
    assert.ok(z>southRail+.7);
    for(let i=0;i<=120;i++)assert.ok(nearRoad(x+(X-x)*i/120,z+(Z-z)*i/120).e>.42);
  }
  for(const {x,z} of kornvillePalms())assert.ok(!W.inside(deck,x,z));
  for(const [x,z,k] of W.D.items){
    const p={x:x/10,z:z/10,k};
    if(!oldKangyiPlant(p))assert.ok(!W.inside(deck,p.x,p.z));
  }
  assert.deepEqual(W.roads[1102].p.at(-1),[-514.2,535.9]);
});

test('the two hedge tiers leave the hydrant, stop and public litter bin clear',()=>{
  const at=z=>hedges.filter(h=>h.z<537.5&&h.z>527&&
    Math.abs(h.z-z)<Math.abs(h.w*Math.sin(h.t)/2)+Math.abs(h.d*Math.cos(h.t)/2));
  for(const z of [531.38,534.58,536.26])assert.equal(at(z).length,0);
  for(const z of [528,530,533]){
    const row=at(z),outer=row.find(h=>h.x> -500.4);
    assert.ok(outer&&outer.x+outer.w/2< -500.17);
    assert.ok(row.some(h=>h.x<outer.x&&h.y+h.h>outer.y+outer.h+.09));
  }
});

test('west louvres stay between the backing and the light frame',()=>{
  const blades=verts(batches.metal).filter(([x])=>x< -519);
  assert.equal(blades.length,17*8);
  for(const [x,z] of blades){
    assert.ok(x>=-519.264&&x<=-519.203);
    assert.ok(Math.abs(z-531.21)<1.047);
  }
});
