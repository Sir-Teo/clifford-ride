import test from 'node:test';
import {turnLift} from '../hongfu-corner-plan.js';
import {hongfuClear} from '../hongfu-street.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {westCut,onSlab,centre,lowBeds,westTrees,wireGaps} from '../xueyuan-edges.js';
import {westVerge} from '../xueyuan-verge.js';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import {roadIndex,blocksTravelLane,spatialHash} from '../navigation.js';
import {frontLift} from '../college-front-plan.js';
import {dormGateLift} from '../college-road.js';
import {zebraCrossings} from '../tactile.js';
import {crossingSites} from '../crossing-sites.js';
import {clearMedianLamps} from '../gate-median.js';
import {clearSchoolRoofs} from '../landmarks.js';

function street(p){
  const L=[0];
  for(let i=1;i<p.length;i++)L.push(L.at(-1)+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return {p,L,len:L.at(-1),w:8,s:true,c:5};
}
const main=street([[0,0],[100,0]]),branch=street([[0,-20],[0,0],[0,20]]);
function things(items){
  const index=spatialHash(8);
  for(const t of items)if(t.k!==2)index.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
  return index;
}
const sites=(objects=[],blocked=()=>false,roads=[main,branch])=>crossingSites(roads,blocked,things(objects));

test('a clear T junction keeps its painted distance and both two-metre approaches',()=>{
  assert.deepEqual(sites().get(main),[9]);
  for(const side of [-1,1])for(const dir of [-1,1]){
    const x=9+dir*2,z=side*5.25;
    assert.equal(sites([],(X,Z)=>Math.hypot(x-X,z-Z)<.2).size,0);
    assert.equal(sites([{x,z,k:0}]).size,0);
    assert.equal(sites([{x:x+dir,z,k:0}]).size,1);
  }
  assert.equal(sites([],(x,z)=>Math.abs(x-9)<.5&&Math.abs(z)<.2).size,0);
});

test('check lamp bases, scooters and parked cars crossing an 8 m cell boundary',()=>{
  assert.equal(sites([{x:9.4,z:-2,k:3}]).size,0);
  assert.equal(sites([{x:10.1,z:1,k:5,s:Math.PI/2}]).size,0);
  const t={x:6.25,z:0,k:4,s:Math.PI/2};
  assert(!things([t]).get(9,0).includes(t));
  assert.equal(sites([t]).size,0);
  assert.equal(sites([{...t,s:0}]).size,1);
});

test('reject a missing pavement, a bend and an encroaching side road',()=>{
  const bend=street([[0,0],[10,0],[80,50]]);
  const side=street([[13,-12],[13,-4]]);
  for(const roads of [[{...main,s:false},branch],[{...main,c:2},branch],[bend,branch],[main,branch,side]]){
    assert.equal(sites([],()=>false,roads).size,0);
  }
});

test('mapped sites retain real road keys, clear pavement and three 学院路 crossings',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
  W.setData(data);
  W.prepRoads();
  const {roadH,nearRoad}=roadIndex(W.roads),buildings=spatialHash(16);
  for(const b of data.buildings)if(b!==W.metroSite.underground){
    const p=W.pts(b[4]),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
    buildings.put(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p);
  }
  const blocked=(x,z)=>buildings.get(x,z).some(p=>W.inside(p,x,z));
  const painted=zebraCrossings(W.roads),cross=[];
  for(const [r,ds] of painted)for(const d of ds){
    const [x,z]=W.at(r,d);
    cross.push([x,z,r.w/2]);
  }
  // Match the mapped objects before procedurally placed scooters.
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!hongfuClear(t)).filter(t=>
    t.k!==4||!cross.some(([x,z,h])=>Math.hypot(t.x-x,t.z-z)<h+4.6)&&!blocksTravelLane(t.x,t.z,roadH,t.s));
  clearSchoolRoofs(items);
  clearMedianLamps(items);
  const found=crossingSites(W.roads,blocked,things(items),roadH);
  // No stripes at the roundabout or the mouth of 福荫路 in the 2017 circles.
  assert.equal(cross.length,271);
  for(const [i,d] of [[224,210.702],[8,144.5],[580,36.85],[580,103.15],[580,254.56],[580,329.58],[580,502.14],[580,613.79]]){
    assert.ok(painted.get(W.roads[i]).includes(d));
    assert.ok(!found.get(W.roads[i])?.includes(d));
  }
  assert(!found.has(W.roads[761]));
  assert.equal([...found.values()].flat().length,142);
  assert.ok(found.get(W.roads[20]).includes(503.7));
  assert.ok(found.get(W.roads[20]).includes(724.5));
  assert.ok(found.get(W.roads[20]).includes(923.78));
  assert.ok(found.get(W.roads[20]).includes(1102.5));
  assert.ok(found.get(W.roads[4]).includes(343.6));
  assert.ok(!found.has(W.roads[461]));
  assert.equal(found.size,90);
  assert.ok(found.get(W.roads[341]).includes(31.5));
  assert.ok(found.get(W.roads[294]).includes(21.5));
  for(const r of [W.roads[333],W.roads[724]]){
    assert.ok(found.get(r)?.some(d=>Math.abs(W.at(r,d)[0]-656.85)<.001));
  }
  for(const d of [169.4,186.4])assert.ok(found.get(W.roads[620]).includes(d));
  assert.deepEqual(found.get(W.roads[621]),[68.4,166.2]);
  assert.deepEqual(found.get(W.roads[192]),[10.5,291.5,468.5]);
  const cut=W.kerbCuts(data.bays);
  for(const [r,ds] of found)for(const d of ds){
    assert(painted.get(r).includes(d));
    const h=r.w/2+1.25;
    for(let j=-20;j<=20;j++){
      const [x,z,tx,tz]=W.at(r,d+j/10);
      for(const side of [-1,1]){
        const X=x-tz*side*h,Z=z+tx*side*h;
        assert(!blocked(X,Z));
        // The corners of 鸿福路 and the villa side of 学院路 draw their own
        // kerbs. 绿怡南路 runs on over the slabs to the kerb of its verge.
        if(cut(X,Z,r,.35))assert.ok(r.i===4&&(frontLift(X,Z)||dormGateLift(X,Z))>0||r.i===192&&(westCut(X,Z)||d===10.5&&(X<238||turnLift(X,Z)>.2)));
        assert(nearRoad(X,Z,q=>q.c<=8).e>.35);
      }
    }
  }
});

test('the two zebras on 学院路 lead through the open bed and wire to the lane behind',()=>{
  const solids=[],quads=[],noop=()=>{};
  westVerge({...W,compact:true,mats:{},tx:null,V:(...p)=>new Vector3(...p),at:noop,cyl:noop,box:noop,beam:noop,sign:noop,ball:noop,put:noop,
    solid:(x,z,w,d)=>solids.push([x,z,w,d]),buf:m=>({nv:0,P:[],quad:(...q)=>quads.push([m,q])})});
  const road=W.roads[192],bodies=solids.filter(([x])=>x<234);
  assert.ok(bodies.length>6);
  const clear=(x,z,r=.34)=>{
    for(const [u,v,w,d] of bodies)
      assert.ok(Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>r,[x,z,u,v]);
  };
  for(const [i,d] of [291.5,468.5].entries()){
    const [a,b]=wireGaps[i],z=(a+b)/2,[,Z]=W.at(road,d);
    assert.ok(Math.abs(Z-z)<7.5,'the gap is a few steps from the zebra');
    // Across the stripes, along the kerb strip and out through the gap.
    for(let x=centre(Z)+5;x>centre(Z)-7.4;x-=.1)clear(x,Z);
    for(let v=Math.min(z,Z);v<=Math.max(z,Z);v+=.1){
      const x=centre(v)-7.2;
      assert.ok(onSlab(x,v));clear(x,v);
    }
    for(let o=7.2;o<11.5;o+=.1)clear(centre(z)-o,z);
    assert.ok(lowBeds.every(([p,q])=>z<p-.3||z>q+.3));
    assert.ok(westTrees.every(t=>Math.abs(t-z)>.6));
    // Pavement under every step between the kerb and the lane.
    for(let o=7.8;o<10.1;o+=.1)assert.ok(quads.some(([m,[p,,q]])=>m==='lane'&&p[2]===a&&q[2]===b&&
      centre(z)-o>p[0]-.1&&centre(z)-o<q[0]+.1));
  }
});
