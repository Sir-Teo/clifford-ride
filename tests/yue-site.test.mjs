import {beforeLaneFit} from './yue-surface.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {seg,rideable} from '../navigation.js';
import {buildGraph,distances,key} from '../route-graph.js';
import {fitYue,yueModel,yuePoint,yueApproach,yueTerraces} from '../yue-site.js';
import {yueDrives,yueFountain,yueTour,yueTourStart,yueTourEnd,yueWidths,yueAnchor} from '../yue-roads.js';

const earlier=beforeLaneFit(W,data);
W.setData(data);
W.prepRoads();
const {yue}=W.D,{sites}=yue;
const lanes=W.roads.slice(yue.start),publicRoad=W.roads[20];
const label=s=>s.row+' #'+s.index;

test('月明轩 replaces only the pinned crescent records in the layered scene',()=>{
  const raw={...data,buildings:structuredClone(data.buildings),roads:structuredClone(data.roads)};
  const applied=yueModel(raw);
  assert.ok(applied.yue);
  assert.equal(yueModel(applied),applied);
  assert.deepEqual(raw.buildings,data.buildings);
  assert.deepEqual(raw.roads,data.roads);
  const altered=structuredClone(raw.buildings[5470]);
  altered[4][5]++;
  const changed={...raw,buildings:raw.buildings.with(5470,altered)};
  assert.equal(yueModel(changed),changed);
  const road=structuredClone(raw.roads[20]);
  road[5][2*yueAnchor]++;
  const detached={...raw,roads:raw.roads.with(20,road)};
  assert.equal(yueModel(detached),detached);

  const previous=sceneBuildings({...W.D,equ:null,aqu:null,bqu:null,cqu:undefined,hujing:undefined,shan:undefined,yue:undefined}),scene=yue.buildings;
  assert.deepEqual(yue.removed,new Set(W.D.buildings.slice(5470,5519)));
  assert.equal(scene.length,previous.length+3);
  for(const [i,b] of previous.entries())if(!yue.removed.has(b))assert.equal(scene[i],b);
  for(const s of sites){
    const index=s.index<49?5470+s.index:previous.length+s.index-49;
    assert.deepEqual(scene[index],[1,7,1,'',s.p.flat().map(x=>10*x),2]);
  }
});

test('52 footprints form nine arcs with three building widths',()=>{
  const rows=['pool','garden','middleWest','middleEast','centre','southWest','southEast','boundaryWest','boundaryEast'];
  assert.equal(sites.length,52);
  assert.deepEqual(rows.map(row=>sites.filter(s=>s.row===row).length),[6,4,5,5,4,6,8,10,4]);
  for(const [type,count,width,depth] of [['S',18,18.1,8.7],['M',25,22.8,12.1],['L',9,28.4,13.7]]){
    const group=sites.filter(s=>s.type===type);
    assert.equal(group.length,count);
    assert.ok(group.every(s=>s.width===width&&s.depth===depth));
  }
  for(const [i,s] of sites.entries()){
    assert.equal(s.index,i);
    assert.ok(Math.abs(Math.hypot(s.fx,s.fz)-1)<1e-8);
    assert.ok(W.inside(s.p,s.x,s.z),label(s));
    assert.ok(s.outline.some(([u,v])=>u===0&&s.entry*v===s.sill),label(s));
  }
});

// A narrow bend can cross a long wall even if all its corners clear
// the centreline. Test crossing, containment and endpoint distances.
const cross=([x,z],[X,Z],[u,v])=>(X-x)*(v-z)-(Z-z)*(u-x);
function gap(a,b,{p}){
  if(W.inside(p,...a)||W.inside(p,...b))return 0;
  let d=Infinity;
  for(const [i,c] of p.entries()){
    const e=p[(i+1)%p.length];
    if(cross(a,b,c)*cross(a,b,e)<0&&cross(c,e,a)*cross(c,e,b)<0)return 0;
    d=Math.min(d,seg(...a,c,e)[0],seg(...b,c,e)[0],seg(...c,a,b)[0]);
  }
  return d;
}

test('the curved fronts clear adjacent buildings and the full width of every road',()=>{
  for(const s of sites){
    for(const other of sites.slice(0,s.index)){
      if(Math.hypot(s.x-other.x,s.z-other.z)>40)continue;
      for(const [i,p] of s.p.entries())
        assert.ok(gap(p,s.p[(i+1)%s.p.length],other)>0,label(s)+' touches '+label(other));
    }
    for(const road of W.roads)for(let i=1;i<road.p.length;i++){
      const a=road.p[i-1],b=road.p[i];
      if(seg(s.x,s.z,a,b)[0]>20+road.w/2)continue;
      assert.ok(gap(a,b,s)>road.w/2,label(s)+' touches road '+road.i);
    }
  }
});

test('entrance strips reach their assigned kerbs without crossing other façades',()=>{
  for(const s of sites){
    const lane=lanes[s.drive];
    assert.equal(s.edge(0),s.reach);
    for(const u of [-1.48,0,1.48]){
      const edge=s.edge(u);
      assert.ok(Number.isFinite(edge)&&edge>s.sill,label(s));
      const start=yuePoint(s,u,s.entry*s.sill),end=yuePoint(s,u,s.entry*edge);
      const d=Math.min(...lane.p.slice(1).map((p,i)=>seg(...end,lane.p[i],p)[0]));
      assert.ok(Math.abs(d-lane.w/2)<.01,label(s)+' misses kerb');
      for(const other of sites)if(s!==other&&Math.hypot(s.x-other.x,s.z-other.z)<edge+21)
        assert.ok(gap(start,end,other)>0,label(s)+' approach crosses '+label(other));
    }
  }
});

test('the fountain stays inside the one-way ring and both gate lanes meet the public road',()=>{
  const [drive,ring,enter,walk,south,north,spur,exit]=lanes;
  assert.equal(lanes.length,yueDrives.length);
  assert.deepEqual(lanes.map(r=>r.w),yueWidths);
  assert.ok(ring.one&&enter.one&&exit.one);
  const {x,z,r}=yueFountain;
  assert.deepEqual(ring.p.at(-1),ring.p[0]);
  assert.ok(W.inside(ring.p,x,z));
  for(const road of lanes)for(let i=1;i<road.p.length;i++)
    assert.ok(seg(x,z,road.p[i-1],road.p[i])[0]>r+road.w/2);
  assert.deepEqual(publicRoad.p[yueAnchor],enter.p[0]);
  assert.deepEqual(publicRoad.p[yueAnchor],exit.p.at(-1));
  const joins=[enter.p.at(-1),exit.p[0],walk.p[0],drive.p[0],south.p[0]].map(key);
  assert.equal(new Set(joins).size,5);
  assert.ok(joins.every(k=>ring.p.map(key).includes(k)));
  assert.ok(south.p.map(key).includes(key(drive.p.at(-1))));
  assert.ok(drive.p.map(key).includes(key(north.p[0])));
  assert.ok(north.p.map(key).includes(key(spur.p[0])));
});

test('the public road can reach the ride and return via the directed network',()=>{
  const route=lanes[yueTour],roads=[publicRoad,...lanes].filter(rideable);
  assert.ok(roads.includes(route)&&route.len>yueTourStart+yueTourEnd);
  const start=key(publicRoad.p[yueAnchor]),graph=buildGraph(roads,[],true);
  const outward=distances(graph,start);
  for(const r of roads.slice(1)){
    for(const p of r.p)assert.ok(outward.has(key(p)),'disconnected '+key(p));
    assert.ok(distances(graph,key(r.p.at(-1))).has(start),'no return from '+r.i);
  }
});

test('foundations bracket the terrain along every façade and terraces spare the public road',()=>{
  for(const s of sites){
    const {base,foundation}=fitYue(s,W.ground);
    for(const [i,[x,z]] of s.p.entries()){
      const [X,Z]=s.p[(i+1)%s.p.length];
      for(const t of [0,.25,.5,.75]){
        const y=W.ground(x+(X-x)*t,z+(Z-z)*t);
        assert.ok(y>base+foundation&&y<base,label(s)+' wall '+i);
      }
    }
  }
  // Isolate the Yue terrace pass. The Spring Garden pool also modifies
  // the terrain on the far side of this road, well north of these rows.
  const {h,nx,step}=W.terr;
  const H=Float32Array.from(h,n=>n/20);
  const fitted=W.terr.H;
  try{
    W.terr.H=H;
    yueTerraces(W.terr,W.box,W.ground,sites,data.roads[20]);
  }finally{W.terr.H=fitted}
  let changed=0;
  for(let i=0;i<H.length;i++){
    if(H[i]===Math.fround(h[i]/20))continue;
    changed++;
    assert.equal(earlier[i],H[i]);
    const x=W.box[0]+(i%nx)*step,z=W.box[2]+Math.floor(i/nx)*step;
    for(let j=1;j<publicRoad.p.length;j++){
      const d=seg(x,z,publicRoad.p[j-1],publicRoad.p[j])[0];
      assert.ok(d>publicRoad.w/2+(publicRoad.s?2.1:0)+Math.SQRT2*step);
    }
  }
  assert.ok(changed>0);
});

test('hillside entrance steps have room for a foot and end at the kerb',()=>{
  let stairs=0;
  for(const s of sites){
    const {width,grade,flights,h,end}=yueApproach(fitYue(s,W.ground),W.ground);
    for(const {run,dy,steps} of flights){
      assert.ok(run>0,label(s));
      if(!steps){
        assert.ok(Math.abs(dy)/run<=.106,label(s));
        continue;
      }
      assert.ok(run/steps>=.27,label(s));
      assert.ok(Math.abs(dy)/steps<=.17,label(s));
      stairs+=steps;
    }
    const kerb=Math.max(grade(-width,end),grade(0,end),grade(width,end));
    assert.ok(h>=kerb&&h-kerb<.015,label(s));
  }
  assert.ok(stairs>0);
});

test('stone closes the two sides and road edge of each flared entrance',async()=>{
  const {yueWalk}=await import('../yue.js');
  for(const site of sites){
    const s=fitYue(site,W.ground);
    const {width,edge,end}=yueApproach(s,W.ground);
    const faces=[];
    yueWalk({ground:W.ground,block(){},windowBay(){},quad:(m,p)=>{
      if(m==='plain')faces.push(p);
    }},s);
    const corners=[[-width,end],...[-width,-1.06,0,1.06,width].map(u=>[u,edge(u)]),[width,end]];
    const at=([x,,z],[u,v])=>x===u*s.entry&&z===v*s.entry;
    for(let i=1;i<corners.length;i++){
      const wall=faces.find(p=>at(p[3],corners[i-1])&&at(p[2],corners[i]));
      assert.ok(wall,label(s)+' return '+i);
      for(const [u,y,v] of wall.slice(0,2))
        assert.ok(y+s.base<W.ground(...yuePoint(s,u,v)),label(s));
    }
  }
});
