import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {gardenPoint} from '../kangyi-site.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {fitHaiqing,haiqingModel,haiqingCars} from '../haiqing-site.js';
import {haiqingPools,haiqingBanks} from '../haiqing-park.js';

W.setData(data);
W.prepRoads();
const {haiqing,kangyi}=W.D;
const {sites}=haiqing;
const label=s=>s.row+' #'+s.index;
const zone=W.pts(data.zones[3][3]);
const pools=haiqingPools();

test('海晴居 replaces only the original 57 placeholders and retains the earlier overlays',()=>{
  const raw={...data,buildings:structuredClone(data.buildings)};
  const overlay=haiqingModel(raw);
  assert.equal(overlay.buildings,raw.buildings);
  assert.deepEqual(raw.buildings,data.buildings);
  assert.equal(overlay.roads,raw.roads);
  assert.equal(haiqingModel(W.D),W.D);
  const amended=structuredClone(raw.buildings[5429]);
  amended[4][2]++;
  const moved={...raw,buildings:raw.buildings.with(5429,amended)};
  assert.equal(haiqingModel(moved),moved);
  const missingLane={...raw,roads:raw.roads.slice(0,478)};
  assert.equal(haiqingModel(missingLane),missingLane);
  const scene=haiqing.buildings;
  assert.deepEqual(haiqing.removed,new Set(W.D.buildings.slice(5373,5430)));
  assert.equal(scene.length,kangyi.buildings.length+17);
  for(const [i,b] of kangyi.buildings.entries())
    if(!haiqing.removed.has(b))assert.equal(scene[i],b);
  for(const [i,s] of sites.entries()){
    const b=scene[i<57?5373+i:kangyi.buildings.length+i-57];
    assert.deepEqual(b,[1,6,1,'',s.p.flat().map(v=>v*10),2]);
  }
});

test('74 six-storey blocks occupy six rows with four distinct sizes',()=>{
  assert.equal(sites.length,74);
  assert.equal(sceneBuildings(W.D).filter(b=>W.pts(b[4]).some(p=>W.inside(zone,...p))).length,74);
  assert.deepEqual([...'ABCDEF'].map(r=>sites.filter(s=>s.row===r).length),[13,11,13,12,12,13]);
  for(const [type,n,w,d] of [['S',27,17.6,13.8],['M',25,22,16.1],['W',9,23.3,17.6],['L',13,28.1,18.4]]){
    const blocks=sites.filter(s=>s.type===type);
    assert.equal(blocks.length,n);
    for(const s of blocks)assert.deepEqual([s.width,s.depth],[w,d]);
  }
  for(const [i,s] of sites.entries()){
    assert.equal(s.index,i);
    assert.equal(s.p.length,20);
    assert.ok(s.p.every(p=>W.inside(zone,...p)),label(s));
    assert.ok(Math.abs(Math.hypot(s.fx,s.fz)-1)<1e-8);
    assert.equal(Math.sign(s.fz),s.dir);
    // Recess on both elevations, with the deeper notch facing the lane.
    const end=v=>W.inside(s.p,...gardenPoint(s,0,v));
    assert.ok(!end(s.depth/2-2.8)&&end(s.depth/2-3));
    assert.ok(!end(1.6-s.depth/2)&&end(1.7-s.depth/2));
  }
});

const edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
function distance([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b;
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-t*u,z-b-t*v);
}
const side=([x,z],[a,b],[c,d])=>(a-x)*(d-z)-(b-z)*(c-x);
function gap(a,b,c,d){
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0;
  return Math.min(distance(a,c,d),distance(b,c,d),distance(c,a,b),distance(d,a,b));
}
function clear(p,q){
  if(W.inside(p,...q[0])||W.inside(q,...p[0]))return false;
  const segments=edges(q);
  return edges(p).every(([a,b])=>segments.every(([c,d])=>gap(a,b,c,d)>.05));
}

test('block and water outlines clear each other and the full widths of roads and paths',()=>{
  assert.equal(pools.length,10);
  const polygons=[...sites.map(s=>s.p),...pools];
  const streets=[];
  for(const r of W.roads)for(let j=1;j<r.p.length;j++){
    const a=r.p[j-1],b=r.p[j];
    if(Math.min(a[0],b[0])<-480&&Math.max(a[0],b[0])>-960&&
       Math.min(a[1],b[1])<390&&Math.max(a[1],b[1])>40)streets.push([r,a,b]);
  }
  for(const [i,p] of polygons.entries()){
    assert.ok(p.length>=3&&p.flat().every(Number.isFinite));
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    for(let j=0;j<i;j++){
      const q=polygons[j];
      if(q.every(a=>a[0]<l)||q.every(a=>a[0]>r)||q.every(a=>a[1]<t)||q.every(a=>a[1]>b))continue;
      assert.ok(clear(p,q),'overlap between outlines '+i+' and '+j);
    }
    for(const [road,a,c] of streets){
      const h=road.w/2;
      if(Math.max(a[0],c[0])<l-h||Math.min(a[0],c[0])>r+h||
         Math.max(a[1],c[1])<t-h||Math.min(a[1],c[1])>b+h)continue;
      assert.ok(!W.inside(p,...a)&&edges(p).every(([u,v])=>gap(u,v,a,c)>h),
        'outline '+i+' intersects road '+road.i);
    }
  }
});

test('foundations enclose the terrain and the full width of every entrance walk reaches its kerb',()=>{
  assert.equal(sites.filter(s=>s.lane.c===10).length,0);
  assert.deepEqual(sites.filter(s=>s.lane.i===466&&s.lane.c===8).map(s=>s.index),[8,9,10,11,12,21,22,23]);
  assert.deepEqual(sites.filter(s=>s.lane.i===464&&s.lane.c===8).map(s=>s.index),[33,34,35,36,46,47,48]);
  assert.deepEqual(sites.filter(s=>s.lane.i===462&&s.lane.c===8).map(s=>s.index),[57,58,59,60,70,71,72,73]);
  assert.deepEqual(sites.filter(s=>s.lane.i===460&&s.lane.c===8).map(s=>s.index),[61,62,63]);
  for(const s of sites){
    const {lane,reach,depth,base,foundation}=fitHaiqing(s,W.ground);
    const road=W.roads[lane.i];
    assert.equal(road.c,lane.c);
    for(const [[x,z],[X,Z]] of edges(s.p))for(let j=0;j<=8;j++){
      const y=W.ground(x+(X-x)*j/8,z+(Z-z)*j/8);
      assert.ok(y<base-.1&&y>base+foundation+.2,label(s)+' wall grade');
    }
    const point=(u,v)=>gardenPoint(s,u,v);
    const kerb=u=>reach+lane.slope*u;
    for(const u of [-1.27,0,1.27]){
      const end=kerb(u),p=point(u,end);
      assert.ok(end>depth/2+1&&end<depth/2+25,label(s)+' approach length');
      const d=Math.min(...road.p.slice(1).map((q,i)=>distance(p,road.p[i],q)));
      // At one corner the outer edge of the walk meets a bend.
      assert.ok(Math.abs(d-road.w/2)<(u===0?1e-6:.04),label(s)+' misses road '+lane.i);
      const step=(end-depth/2)/20;
      let y=W.ground(...point(u,depth/2));
      for(let i=1;i<=20;i++){
        const h=W.ground(...point(u,depth/2+step*i));
        assert.ok(Math.abs(h-y)<.16*step,label(s)+' approach grade');
        y=h;
      }
    }
    const walk=[point(-1.27,depth/2),point(-1.27,kerb(-1.27)),point(1.27,kerb(1.27)),point(1.27,depth/2)];
    for(const other of sites)if(other!==s&&Math.hypot(s.x-other.x,s.z-other.z)<55)
      assert.ok(clear(walk,other.p),label(s)+' walk hits '+label(other));
    for(const p of pools)assert.ok(clear(walk,p),label(s)+' walk hits water');
  }
});

test('radial cars clear the island, adjacent cars and the centre of the drive',()=>{
  const drive=W.roads[455],cars=haiqingCars();
  const corners=cars.map(({x,z,s})=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>
    [x+u*1.2*Math.cos(s)+v*2.6*Math.sin(s),z-u*1.2*Math.sin(s)+v*2.6*Math.cos(s)]));
  assert.equal(cars.length,17);
  for(const [i,p] of corners.entries()){
    for(const [a,b] of edges(p)){
      assert.ok(distance([-706,148.3],a,b)>6.86);
      for(let j=1;j<drive.p.length;j++)assert.ok(gap(a,b,drive.p[j-1],drive.p[j])>.85);
    }
    for(let j=0;j<i;j++)assert.ok(clear(p,corners[j]),'overlap '+i+' and '+j);
  }
});

test('new garden planting clears the balcony wings, pools and sloping paths',()=>{
  const plants=haiqingGardens(sites,W.roads,data.items);
  assert.deepEqual(plants,haiqingGardens(sites,W.roads,data.items));
  assert.ok(plants.length>300&&plants.length<800);
  assert.ok(plants.some(t=>t.k===1)&&plants.some(t=>t.k===0));
  for(const {x,z,k,s} of plants){
    const radius=s*[6.25,3.11,.85][k];
    assert.ok(radius>0&&!pools.some(p=>W.inside(p,x,z)));
    for(const t of sites){
      const dx=x-t.x,dz=z-t.z;
      const u=Math.abs(dx*t.fz-dz*t.fx),v=dx*t.fx+dz*t.fz;
      assert.ok(Math.hypot(Math.max(0,u-t.width/2),Math.max(0,Math.abs(v)-t.depth/2-.67))>radius);
      assert.ok(Math.hypot(Math.max(0,u-1.27),Math.max(0,t.depth/2-v,v-t.reach))>radius);
    }
  }
});

test('palm clusters, clipped median and flower beds stay off roads and out of basins',()=>{
  const bank=haiqingBanks();
  assert.ok(bank.filter(t=>t.k===1).length>=40);
  for(const {x,z,k,s} of bank){
    const radius=k===2?s*.85:.45;
    assert.ok(W.roadGap(x,z)>radius);
    for(const p of pools){
      assert.ok(!W.inside(p,x,z));
      for(const [a,b] of edges(p))assert.ok(distance([x,z],a,b)>radius+.3);
    }
    for(const {p} of sites){
      assert.ok(!W.inside(p,x,z));
      for(const [a,b] of edges(p))assert.ok(distance([x,z],a,b)>s*[6.25,3.11,.85][k]+.5);
    }
  }
});
