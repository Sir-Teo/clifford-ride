import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {qingluPlan} from '../qinglu-elevation.js';
import {compactLuyi} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {firstCourt,firstGardens,firstGardenPlant} from '../luyi-one.js';
import {firstPlant} from '../luyi-streets.js';
import {nineGarden,nineCut,nineLift} from '../luyi-nine.js';

W.setData(d);
W.prepRoads();
const estate=W.pts(d.estate[0]),district=W.pts(d.zones.find(t=>t[0]==='祈福新邨绿怡居')[3]);
const here=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const rows=luyiSiteIndex(W.D,W),compact=compactLuyi(roofs,W);
function survey(rows){
  const mesh={},boxes=[],solids=[],fits=[];
  const env={...W,mesh,mats:{},fits,buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),
    cyl:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q)};
  const plans=Array.from(rows.values());
  return {gates:plans.map(l=>firstCourt(l,W.ground)).filter(Boolean),boxes,solids,fits,mesh,
    items:firstGardens(env,plans)};
}
const full=survey(rows),low=survey(compact.houses);
const seams=[-51.4,-27.2,-5,17.2,52.3,80.8],portals=full.gates.filter(t=>!t.partner);
const plants=W.D.items.filter(t=>t[2]!==4).map(([X,Z,k])=>{
  const t=firstPlant({x:X/10,z:Z/10,k});
  firstGardenPlant(t);
  return t;
}).filter(t=>t.x>-72&&t.x<97&&t.z>42&&t.z<84);
const axis=x=>{
  const p=W.roads[585].p,j=p.findIndex(([a])=>x<=a);
  const [u,v]=p[j-1],[a,b]=p[j];
  return v+(x-u)*(b-v)/(a-u);
};
test('First and South retain 36 homes, six shared arches and 24 individual gates in both modes',()=>{
  assert.deepEqual(low.gates,full.gates);
  assert.deepEqual(low.fits,full.fits);
  assert.deepEqual(low.items,full.items);
  assert.deepEqual(low.solids,full.solids);
  assert.deepEqual(low.boxes,full.boxes);
  assert.equal(full.gates.length,36);
  assert.equal(portals.length,30);
  assert.equal(full.fits.length,41);
  for(const x of seams){
    const pair=full.gates.filter(t=>t.x===x);
    assert.equal(pair.length,2);
    assert.equal(pair[0].z,pair[1].z);
    assert.notEqual(pair[0].partner,pair[1].partner);
    assert.ok(pair.every(t=>t.north&&t.scale>1&&t.e.z<t.z-3));
    assert.ok(pair.some(t=>t.e.x<x)&&pair.some(t=>t.e.x>x));
  }
  for(const [b,t] of rows){
    if(!firstCourt(t,W.ground))continue;
    assert.equal(t.edges[t.door.edge].kind,'front');
    for(const [x,z] of W.pts(b[4])){
      here(x,z);
      assert.ok(W.inside(district,x,z));
    }
  }
  for(const [m,x,y,z,w,h] of full.boxes){
    here(x,z);
    assert.ok(Number.isFinite(y)&&w>0&&h>0,m);
  }
  for(const b of Object.values(full.mesh))for(let i=0;i<3*b.nv;i+=3)
    here(b.P[i],b.P[i+2]);
});

test('the upper balconies clear the central stair and condenser shelves',()=>{
  let count=0;
  for(const [b,luyi] of rows){
    const gate=firstCourt(luyi,W.ground);
    if(!gate?.scale)continue;
    const p=W.pts(b[4]);
    if(p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0)p.reverse();
    for(const [i,{cells}] of qingluPlan(p,{luyi}).entries()){
      if(luyi.edges[i].kind!=='front')continue;
      const x=p[i][0],w=(p[(i+1)%p.length][0]-x)/cells.length;
      for(const [j,cell] of cells.entries())if(cell==='balcony'){
        count++;
        assert.ok(Math.abs(x+w*(j+.5)-gate.x)>2.5+Math.abs(w)/2);
      }
    }
  }
  // All generic front railings are superseded on these twelve homes.
  // Check all 36 fitted handrails against the same stair clearance.
  assert.equal(count,0);
  const rails=full.boxes.filter(([m,x,y,z,w,h])=>m==='metal'&&w>3&&h===.089);
  assert.equal(rails.length,36);
  for(const [,x,,z,w] of rails){
    const gate=portals.filter(t=>t.scale).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    const half=gate.x===-51.4?1.595:2.5;
    assert.ok(Math.abs(x-gate.x)-w/2>half&&z<gate.z-1.6,[x,z,w].join());
  }
});

test('the fitted gardens give all entrances a clear opening to the kerb',()=>{
  const all=[...plants,...full.items.filter(t=>t.k<4)];
  for(const t of all){
    here(t.x,t.z);
    if(t.z>42&&t.z<55&&t.x<96)
      assert.ok(W.roadGap(t.x,t.z)>.37,[t.x,t.z,t.k].join());
  }
  for(const g of portals){
    const {x,z,e,north,scale}=g;
    assert.ok(nineGarden(x-1,e.z,x+1,e.z));
    assert.ok(nineCut(x,z,scale?4:585));
    assert.ok(W.roadGap(x,z)>.88);
    const end=scale?84.14:axis(x)+(north?-2.23:2.23);
    for(let v=Math.min(z,end);v<=Math.max(z,end);v+=.1){
      for(const t of all)if(Math.abs(t.z-v)<.91)assert.ok(Math.hypot(t.x-x,t.z-v)>.9,[x,v,t.x,t.z].join());
      for(const [X,Z,w,d] of full.solids)
        if(Math.abs(v-Z)<d/2+.05)assert.ok(Math.abs(x-X)-w/2>.67,[x,v,X,Z].join());
    }
  }
  assert.ok(!nineCut(-51.4,94,4)&&!nineCut(0,84,4));
});

test('tyres stay supported, with space between each parked car, the doorways and both riding lines',()=>{
  const cars=full.items.filter(t=>t.k===4);
  assert.equal(cars.length,26);
  assert.equal(cars.filter(t=>t.z<60).length,13);
  for(const a of cars){
    const {x,z,s}=a,S=Math.sin(s),C=Math.cos(s),first=z<60;
    for(const j of [-1,1])for(const k of [-1,1]){
      const X=x+j*C*1.2+k*S*2.6,Z=z-j*S*1.2+k*C*2.6;
      here(X,Z);
      assert.ok(first?Z-axis(X)>1.42:89-Z>2.2,[x,z,X,Z].join());
      for(const g of portals){
        if(first?g.north:!g.scale)continue;
        assert.ok(Math.abs(X-g.x)>1.21,[x,z,X,g.x].join());
      }
      const u=x+j*C*.87+k*S*1.59,v=z-j*S*.87+k*C*1.59;
      if(first&&v-axis(u)>2.29)assert.equal(nineLift(u,v),W.roadY(7),[x,u,v].join());
      if(!first)assert.ok(W.roadGap(u,v)<0);
    }
    const extent=(t,u,v)=>1.2*Math.abs(u*Math.cos(t.s)-v*Math.sin(t.s))+
      2.6*Math.abs(u*Math.sin(t.s)+v*Math.cos(t.s));
    for(const b of cars){
      if(b===a)break;
      assert.ok([[S,C],[C,-S],[Math.sin(b.s),Math.cos(b.s)],[Math.cos(b.s),-Math.sin(b.s)]]
        .some(([u,v])=>Math.abs((b.x-x)*u+(b.z-z)*v)>extent(a,u,v)+extent(b,u,v)),[x,b.x].join());
    }
  }
});
