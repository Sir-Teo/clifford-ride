import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {pathEnd} from '../college-front-plan.js';
import {seg} from '../navigation.js';
import {equPaths,drawEquPaths} from '../equ-paths.js';
import {rowBoundary,equPoint} from '../equ-site.js';
import {rowDoors} from '../equ-row.js';
import {equGardens,terraceFences} from '../equ-gardens.js';
import {equCars} from '../equ-parking.js';
import {raised} from '../lake-drive-plan.js';
W.setData(data);
W.prepRoads();
const {sites}=W.D.equ;
// The two lake rows stand on gardens above the natural ground.
const ground=raised(W.ground);
const paths=equPaths(sites,ground,W.roads);

test('every door reaches a street or a shared walk through the blocks',()=>{
  assert.equal(paths.walks.filter(t=>t.n).length,158+20+48);
  const corridors=paths.walks.filter(w=>!w.n);
  for(const w of paths.walks){
    if(w.road){
      const r=W.roads[w.road];
      const d=Math.min(...r.p.slice(1).map((q,i)=>seg(...w.b,r.p[i],q)[0]));
      const end=w.road===4&&pathEnd(w.b[0]);
      if(end)assert.ok(Math.abs(w.b[1]-end)<.01);
      else assert.ok(Math.abs(d-r.w/2-(r.s?2.1:.12))<.01,w.road+' gap '+d);
    }else if(w.n){
      assert.ok(corridors.some(c=>seg(...w.b,c.a,c.b)[0]<c.half+.001),w.site+' detached path');
    }
    if(w.n){
      assert.ok(w.rise>=-.04&&w.rise<.185);
      assert.ok((w.end-w.start)/w.n>.24);
      assert.ok(Math.abs(paths.lift(...w.a)+ground(...w.a)-w.y)<.025);
    }
    for(let u=.5;u<w.length;u+=.25){
      const [x,z]=w.point(u);
      assert.ok(!paths.clear(x,z,.05));
      assert.ok(paths.lift(x,z)>.01,w.site+' sunk walk '+[u,x,z]);
      for(const s of sites){
        if(Math.abs(s.x-x)>s.w*.6+7||Math.abs(s.z-z)>s.d*.6+7)continue;
        if(s.index===w.site&&u<.75)continue;
        assert.ok(!W.inside(s.p,x,z),w.site+' through building '+s.index+' at '+[u,x,z]);
      }
    }
  }
});
test('approach paving and stair risers have valid geometry',()=>{
  const B=new W.Buf();
  drawEquPaths({buf:()=>B,ground:ground,lin:W.lin},paths);
  assert.ok(B.ni>50000&&B.ni<300000);
  assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
});


test('the collision ring allows a rider between the jambs of all 158 recessed entrances',()=>{
  let n=0;
  for(const s of sites)if(s.side){
    const doors=rowDoors(s,ground),ring=rowBoundary(s,doors);
    const fences=terraceFences(s,doors);
    for(const {u,v} of doors){
      for(const {l,r,d} of fences){
        const gap=Math.max(l-u,u-r);
        assert.ok(gap>(s.k==='V'?.8:1.1));
        assert.ok(Math.abs(d)<s.d/2+.25);
      }
      const p=equPoint(s,u,v+s.side*.6);
      assert.ok(!W.inside(ring,...p));
      assert.ok(W.inside(ring,...equPoint(s,u,v-s.side*.1)));
      for(const [i,a] of ring.entries())assert.ok(seg(...p,a,ring[(i+1)%ring.length])[0]>.57);
      n++;
    }
  }
  assert.equal(n,158);
});

test('trees and clipped hedges keep the steps, kerbs and parking clear',()=>{
  const cars=equCars(sites,ground,W.roads,paths);
  const planted=()=>equGardens(sites,ground,W.roads,cars,paths,W.ground),plants=planted();
  assert.deepEqual(plants,planted());
  const counts=[0,0,0];
  for(const {x,z,k,s} of plants){
    counts[k]++;
    assert.ok(paths.clear(x,z,k===2?s*.77:.68));
    assert.ok(W.roadGap(x,z)>.42);
    assert.ok(sites.every(t=>!W.inside(t.p,x,z)));
    for(const c of cars){
      const X=x-c.x,Z=z-c.z,sn=Math.sin(c.s),cs=Math.cos(c.s);
      assert.ok(Math.abs(sn*X+cs*Z)>2.9||Math.abs(cs*X-sn*Z)>1.5);
    }
  }
  assert.ok(counts[0]>75&&counts[1]>50&&counts[2]>800,counts.join('/'));
});

test('adjacent wings share one strip of paving and keep both entrance spurs',()=>{
  const alleys=paths.walks.filter(w=>!w.n&&!w.road);
  // 31 passages, and the walk round each of the 15 blocks over the lake.
  assert.equal(alleys.length,46);
  for(const [i,w] of alleys.entries()){
    const mid=w.point(w.length/2);
    for(const other of alleys.slice(i+1))
      assert.ok(seg(...mid,other.a,other.b)[0]>w.half+other.half);
  }
  // Opposing door calculations straddle a centimetre rounding boundary.
  for(const [west,east,x] of [[42,43,359.925],[45,46,482.725]]){
    const [shared]=alleys.filter(w=>Math.abs(w.a[0]-x)<.1);
    assert.equal(shared.site,west);
    for(const site of [west,east]){
      const spur=paths.walks.find(w=>w.n&&w.site===site&&Math.abs(w.b[0]-x)<1);
      assert.ok(seg(...spur.b,shared.a,shared.b)[0]<shared.half);
    }
  }
});
