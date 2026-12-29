import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import source from '../docs/footprint-sources.json' with {type:'json'};
import * as W from '../world.js';
import {louvredEnd,diewuSite} from '../diewu-site.js';
import {endRoof,diewuEnds} from '../diewu-ends.js';
import {westernLane,endVerge} from '../kangyi-ends.js';
import {seg} from '../navigation.js';
W.setData(data);
W.prepRoads();
const district=W.pts(data.zones[7][3]),estate=W.pts(data.estate[0]);
const within=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),x+','+z);
const ids=[966,993];
const entries=[[-439.788,608.409,616.672,489],[-177.188,647.279,655.772,490]];
const ends=ids.map(i=>endRoof(i,W.pts(data.buildings[i][4]),W.ground));
const here=roofs.filter(t=>ends.some(e=>e.p.join()===t.p.join()));
const lane=W.roads[498];
const xAt=z=>{
  const i=lane.p.findIndex(([,Z])=>Z>=z);
  const [x0,z0]=lane.p[i-1],[x1,z1]=lane.p[i];
  return x0+(x1-x0)*(z-z0)/(z1-z0);
};

test('The four-level exceptions use the original small rectangles at 康怡三街',()=>{
  assert.equal(here.length,2);
  for(const [j,id] of ids.entries()){
    const b=data.buildings[id],p=W.pts(b[4]),record=source.osm.find(t=>t[0]===id);
    assert.deepEqual(record.slice(2,9),[j?1427835460:1427835433,1,-7,false,7,6,'4']);
    assert.equal(louvredEnd(b),id);
    assert.equal(diewuSite(b),null);
    assert.equal(louvredEnd([...b.slice(0,4),b[4].map(n=>n+1),2]),null);
    assert.ok(!W.D.kangyi.removed.has(b));
    const roof=here.find(t=>t.p.join()===p.join());
    assert.equal(roof.floors,4);
    assert.ok(Math.abs(roof.lo-ends[j].lo)<.005&&Math.abs(roof.top-ends[j].top)<.005);
    assert.ok(Math.abs(roof.top-roof.lo-8.5)<1e-4);
    for(const v of p)within(...v);
  }
});

test('Both offsets leave every junction in place and clear the two western walls',()=>{
  assert.deepEqual(W.D.roads[498],data.roads[498]);
  const raw=W.pts(data.roads[498][5]);
  assert.deepEqual(lane.p,westernLane(raw));
  const changed=[raw[0],[-451,851]];
  assert.equal(westernLane(changed),changed);
  assert.equal(lane.w,4.6);
  assert.ok(lane.len>760.07&&lane.len<760.10);
  for(let j=481;j<=497;j++){
    const [x,z]=W.roads[j].p[0];
    const orig=-456.3+4.4*(z-90.2)/759.6;
    assert.ok(Math.abs(xAt(z)-orig)<.055&&Math.round(xAt(z)*10)===Math.round(x*10));
  }
  for(const [a,b] of [[608.5,649.2],[730.6,771.3]]){
    for(let z=a;z<b;z+=.125){
      const x=xAt(z);
      for(const d of [-2.75,-.65,.65,2.75]){
        within(x+d,z);
        const grade=Math.abs(W.ground(x+d,z)-W.ground(xAt(z+.1)+d,z+.1))/.1;
        assert.ok(grade<.065,grade);
      }
    }
  }
  for(const id of [966,1009]){
    const p=W.pts(data.buildings[id][4]);
    for(const [i,[x,z]] of p.entries()){
      const [a,b]=p[(i+1)%p.length];
      for(let j=0;j<=60;j++){
        const u=x+(a-x)*j/60,v=z+(b-z)*j/60;
        within(u,v);
        assert.ok(u-xAt(v)>lane.w/2+.7);
      }
    }
  }
});

test('Tree and hedge moves leave the travel, entrance and verge strips clear',()=>{
  const fitted=endVerge(data);
  assert.equal(endVerge(fitted),fitted);
  const miss={...data,items:data.items.filter(([x,z])=>x!==-4410||z!==6124)};
  assert.equal(endVerge(miss),miss);
  const plants=fitted.items.filter((q,i)=>q.join()!==data.items[i].join());
  assert.equal(plants.filter(t=>t[2]===0).length,4);
  assert.equal(plants.filter(t=>t[2]===2).length,29);
  for(const [X,Z,k] of plants){
    const x=X/10,z=Z/10;
    within(x,z);
    assert.ok(W.roadGap(x,z)>.8);
    assert.ok(!ends.some(t=>W.inside(t.p,x,z)));
    assert.equal(fitted.items.filter(t=>t[0]===X&&t[1]===Z).length,1);
    for(let i=0;i<8;i++)within(x+Math.cos(i*Math.PI/4)*(k?.6:1.6),z+Math.sin(i*Math.PI/4)*(k?.6:1.6));
  }
  const cut=W.kerbCuts([]);
  for(const [x,z,b,i] of entries){
    const road=W.roads[i];
    for(const u of [x-1.23,x,x+1.23]){
      assert.ok(cut(u,z+road.w/2+.1,road,-.1));
      for(let j=z;j<b;j+=.15)within(u,j);
    }
    for(const [X,Z,k] of W.D.items){
      if(Z/10>=z&&Z/10<=b)assert.ok(Math.abs(X/10-x)>(k===4?3.2:1.62));
    }
  }
});

for(const compact of [true,false])test('Piers, grilles, cornices and paving stay inside and off roads in '+(compact?'compact':'full'),()=>{
  const boxes=[],walls=[],mesh={},tops=compact?[]:[...ends];
  const env={...W,walls,tops,box:(...v)=>boxes.push(v),buf:m=>mesh[m]??=new W.Buf()};
  diewuEnds(env,compact?here:null);
  assert.deepEqual(tops.map(t=>t.p),ends.map(t=>t.p));
  assert.equal(walls.length,compact?10:2);
  let count=12*boxes.length;
  for(const [m,b] of Object.entries(mesh)){
    count+=b.ni/3;
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      within(x,z);
      assert.ok(W.roadGap(x,z)>.02&&Number.isFinite(y));
      if(m==='pave')assert.ok(Math.abs(W.ground(x,z)+.057-y)<.0001);
    }
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.slice(i,i+3).map(k=>k*3);
      const sub=k=>[0,1,2].map(j=>b.P[k+j]-b.P[a+j]);
      const [x,y,z]=sub(c),[u,v,w]=sub(d),n=a/3*4;
      assert.ok((y*w-z*v)*b.N[n]+(z*u-x*w)*b.N[n+1]+(x*v-y*u)*b.N[n+2]>0);
    }
  }
  assert.ok(count<9000,count);
  for(const [,x,y,z,w,h,d,,yaw=0,pitch=0] of boxes){
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])for(const dy of [-h/2,h/2]){
      const t=v*Math.cos(pitch)+dy*Math.sin(pitch);
      const X=x+u*Math.cos(yaw)+t*Math.sin(yaw),Z=z+t*Math.cos(yaw)-u*Math.sin(yaw);
      within(X,Z);
      assert.ok(W.roadGap(X,Z)>.55);
    }
  }
  for(const [a,b,c,d] of walls.filter(([x])=>x===-459.22||x===-168.94)){
    for(const [X,Z,k] of W.D.items)if(Math.abs(X/10-a)<2&&Z/10>b-1&&Z/10<d+1)
      assert.ok(seg(X/10,Z/10,[a,b],[c,d])[0]>(k<2?1:.7));
  }
});

test('the two mouths, 17 side streets and the 青怡路 connection allow turns in both maps',async()=>{
  const {roadFollower}=await import('../follower.js');
  const {key}=await import('../route-graph.js');
  const {restoreMap}=await import('../map-snapshot.js');
  const {default:map}=await import('../data/map.json',{with:{type:'json'}});
  const {cruiseRoad}=await import('../navigation.js');
  const turns=[[6,498,0],[647,498,-1],[494,85,0]];
  for(let i=481;i<=497;i++)turns.push([498,i,0]);
  for(const roads of [W.roads,restoreMap(structuredClone(map)).roads]){
    const advance=roadFollower(roads);
    for(const [j,i,tip] of turns){
      const main=roads[j],arm=roads[i],k=key(arm.p.at(tip));
      const n=main.p.findIndex(p=>key(p)===k);
      assert.ok(n>0&&n<main.p.length-1,'missing turn '+i+' at '+j);
      const d=main.L[n],end=tip===0?0:arm.len;
      for(const dir of [-1,1]){
        const rider={r:main,d:d-dir,dir};
        assert.ok(advance(rider,1.1,r=>r.i===i&&cruiseRoad(r),()=>0));
        assert.equal(rider.r.i,i);
        assert.equal(rider.d,end);
      }
      const back={r:arm,d:end,dir:tip===0?-1:1};
      assert.ok(advance(back,.1,r=>r.i===j&&cruiseRoad(r),()=>0));
      assert.equal(back.r.i,j);
      assert.equal(back.d,d);
    }
  }
});
