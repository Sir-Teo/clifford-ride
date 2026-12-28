import {noticeRing} from '../shan-notices.js';
import {springGrade} from '../spring-grade.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {shanCars,shanBays} from '../shan-parking.js';
import {shanAncillary} from '../shan-ancillary.js';
import {sceneBuildings} from '../hupan-site.js';
import {seg} from '../navigation.js';
import {shanModel,shanWalks,shanWaterLevel} from '../shan-site.js';
import {shanBlocked,shanLift} from '../shan-gardens.js';
import {fitYue,yueApproach,yuePoint} from '../yue-site.js';
import {makeShanPark,shanPools} from '../shan-park.js';

W.setData(data);
W.prepRoads();
const {shan}=W.D,{sites}=shan;
const label=s=>s.row+' #'+s.index;
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const mapped=sceneBuildings({...W.D,equ:null,aqu:null,bqu:null,cqu:undefined,hujing:undefined,shan:undefined});

test('山泉居 protects source records, prior districts and unrecognised geometry',()=>{
  const raw={...data,buildings:structuredClone(data.buildings),roads:structuredClone(data.roads)};
  const overlay=shanModel(raw);
  assert.ok(overlay.shan);
  assert.equal(shanModel(overlay),overlay);
  assert.deepEqual(raw.buildings,data.buildings);
  assert.deepEqual(raw.roads,data.roads);
  for(const [key,i,field] of [['buildings',5430,4],['buildings',5469,4],
    ['roads',12,5],['roads',13,5],['roads',15,5],['roads',22,5]]){
    const record=structuredClone(raw[key][i]);
    record[field][2]++;
    const changed={...raw,[key]:raw[key].with(i,record)};
    assert.equal(shanModel(changed),changed,key+' '+i);
  }
  assert.deepEqual(shan.removed,new Set(W.D.buildings.slice(5430,5470)));
  const scene=shan.buildings;
  assert.equal(scene.length,mapped.length+4+shanAncillary.length+1);
  for(const [i,b] of mapped.entries())if(!shan.removed.has(b))assert.equal(scene[i],b);
  const old=sites.map(s=>s.source).filter(n=>n!==null);
  assert.deepEqual(old.toSorted((a,b)=>a-b),Array.from({length:40},(_,i)=>5430+i));
  let next=mapped.length;
  for(const s of sites)
    assert.deepEqual(scene[s.source??next++],[1,7,1,'',s.p.flat().map(v=>v*10),2]);
});

test('44 building centres match the two strips and the isolated western block',()=>{
  assert.equal(sites.length,44);
  const row=id=>sites.filter(s=>s.row===id);
  assert.deepEqual(Array.from({length:9},(_,i)=>row('w'+(i+1)).length),[2,3,4,3,3,4,4,2,2]);
  assert.equal(row('court').length,1);
  for(let i=1;i<=8;i++)assert.equal(row('e'+i).length,2);
  assert.deepEqual(sites.filter(s=>s.source===null).map(s=>s.row),['e1','w1','e5','e5']);
  for(const [type,n,width,depth] of [['S',15,18.1,8.7],['B',10,21.8,11],
    ['M',12,22.8,12.1],['L',7,28.4,13.7]]){
    const group=sites.filter(s=>s.type===type);
    assert.equal(group.length,n);
    assert.ok(group.every(s=>s.width===width&&s.depth===depth));
  }
  for(const [i,s] of sites.entries()){
    assert.equal(s.index,i);
    assert.equal(s.levels,6);
    assert.ok(W.inside(s.p,s.x,s.z),label(s));
    near(Math.hypot(s.fx,s.fz),1);
    assert.ok(s.fz>.99);
    assert.ok(s.outline.some(([u,v])=>u===0&&s.entry*v===s.sill),label(s));
    const [x,z]=yuePoint(s,0,0),east=s.row.startsWith('e');
    assert.equal(x>-1190,east);
    assert.ok(z>-40&&z<390);
  }
});

// Allow a zero-length query for a car centre. Check intersections first
// because a long lane can cross a footprint with both ends well outside.
const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
function clearance(a,b,p){
  if(W.inside(p,...a)||W.inside(p,...b))return 0;
  let d=Infinity;
  for(const [i,c] of p.entries()){
    const q=p[(i+1)%p.length];
    if(cross(a,b,c)*cross(a,b,q)<0&&cross(c,q,a)*cross(c,q,b)<0)return 0;
    d=Math.min(d,seg(...a,c,q)[0],seg(...b,c,q)[0],seg(...c,a,b)[0]);
  }
  return d;
}

test('each footprint clears other blocks, original lanes and the eight promenades',()=>{
  assert.equal(shanWalks.length,8);
  for(const s of sites){
    for(const other of sites.slice(0,s.index)){
      if(Math.hypot(s.x-other.x,s.z-other.z)>42)continue;
      for(const [i,p] of s.p.entries())
        assert.ok(clearance(p,s.p[(i+1)%s.p.length],other.p)>3.5,label(s)+' near '+label(other));
    }
    for(const road of W.roads)for(let j=1;j<road.p.length;j++){
      const a=road.p[j-1],b=road.p[j];
      if(seg(s.x,s.z,a,b)[0]>24+road.w/2)continue;
      assert.ok(clearance(a,b,s.p)>road.w/2+3,label(s)+' near road '+road.i);
    }
    for(const {p,width,up} of shanWalks)
      assert.ok(clearance(...p,s.p)>width/2,label(s)+' on '+up+' walk');
  }
});

test('entrances reach their promenade, the angled road kerb or the central garden',()=>{
  for(const w of shanWalks)for(const z of [w.z-w.width/2,w.z,w.z+w.width/2])
    near(W.roadGap(w.kerb(z),z),0,.03);
  for(const s of sites){
    const walk=shanWalks.find(w=>s.row===w.up||s.row===w.down);
    near(s.edge(0),s.reach);
    for(const u of [-1.37,0,1.37]){
      const v=s.edge(u),a=yuePoint(s,u,s.entry*s.sill),b=yuePoint(s,u,s.entry*v);
      assert.ok(v>s.sill+.65,label(s));
      if(s.source===5458){
        near(b[1],268.8);
        assert.ok(b[0]>=-1297.68&&b[0]<=-1288.08);
      }else if(walk)near(seg(...b,...walk.p)[0],walk.width/2);
      else if(s.row==='w3')near(W.roadGap(...b),0,.03);
      else near(b[1],s.row==='w5'?165.5:s.row==='court'?140:s.source===5446?151.5:160.5);
      for(const other of sites)if(s!==other&&Math.hypot(s.x-other.x,s.z-other.z)<v+23)
        assert.ok(clearance(a,b,other.p)>0,label(s)+' path crosses '+label(other));
    }
  }
});

const cars=[...W.D.items.filter(a=>a[2]===4),...W.D.bays.map(([x,z,s])=>[x,z,4,s])]
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
  .filter(({x,z})=>x> -1365&&x< -1108&&z> -65&&z<410);
const retained=cars.filter(c=>!shanBlocked(c,sites));
const parked=[...retained,...shanCars(),...shanBays().map(([x,z])=>({x:x/10,z:z/10}))];

test('retained cars clear the apartment fronts, approach strips and pedestrian lanes',()=>{
  assert.ok(retained.length>0&&retained.length<cars.length&&parked.length>100);
  for(const {x,z} of parked){
    for(const s of sites){
      if(Math.hypot(x-s.x,z-s.z)>s.reach+23)continue;
      assert.ok(clearance([x,z],[x,z],s.p)>2.7,label(s)+' parked car');
      const a=yuePoint(s,0,s.sill*s.entry),b=yuePoint(s,0,s.reach*s.entry);
      assert.ok(seg(x,z,a,b)[0]>2.7+1.37,label(s)+' entry');
    }
    for(const w of shanWalks)assert.ok(seg(x,z,...w.p)[0]>2.7+w.width/2,w.up+' walk');
  }
});

test('footings bracket the terrain and entrance flights meet the hillside',()=>{
  let stairs=0;
  for(const site of sites){
    const s=fitYue(site,W.ground);
    for(const [i,[x,z]] of s.p.entries()){
      const [u,v]=s.p[(i+1)%s.p.length];
      for(const t of [0,.25,.5,.75]){
        const y=W.ground(x+t*(u-x),z+t*(v-z));
        assert.ok(s.base+s.foundation<y&&y<s.base,label(s)+' wall '+i);
      }
    }
    const {width,grade,flights,h,end}=yueApproach(s,W.ground);
    for(const {run,dy,steps} of flights){
      assert.ok(run>0,label(s));
      if(steps){
        assert.ok(run/steps>=.27&&Math.abs(dy)/steps<=.17,label(s));
        stairs+=steps;
      }else assert.ok(Math.abs(dy)<=.106*run,label(s));
    }
    near(h,Math.max(grade(-width,end),grade(0,end),grade(width,end))+.014);
  }
  assert.ok(stairs>0);
});

test('three level basins fill the D inside the entrance drive and clear parked cars',()=>{
  const pools=shanPools();
  assert.equal(pools.length,3);
  let area=0;
  for(const p of pools){
    let signed=0;
    for(const [i,[x,z]] of p.entries()){
      const [u,v]=p[(i+1)%p.length];
      assert.ok(x<=-1134&&Math.hypot(x+1134,z-168.15)<=14.751);
      assert.ok(W.inside(W.roads[15].p,x,z));
      assert.ok(W.roadGap(x,z)>10);
      signed+=x*v-z*u;
    }
    area+=Math.abs(signed*.5);
  }
  near(area,Math.PI*14.75**2/2,.2);
  const walls=[],buffers={};
  const buf=k=>buffers[k]??=new W.Buf();
  makeShanPark({ground:W.ground,buf,lin:W.lin,box(){},walls,mats:{},night:[],
    cv:()=>[{},{fillText(){}}],tx:()=>null},sites);
  const water=buffers.shanWater;
  assert.equal(water.nv,pools.flat().length);
  const levels=new Set();
  for(let i=0;i<water.nv;i++){
    const [x,y,z]=water.P.subarray(i*3,i*3+3);
    assert.ok(y>W.ground(x,z));
    levels.add(y);
  }
  assert.equal(levels.size,3);
  assert.ok(walls.length>72);
  for(const edge of walls){
    assert.ok(edge.length===4&&edge.every(Number.isFinite));
    const a=edge.slice(0,2),b=edge.slice(2);
    assert.ok(W.roadGap(...a)>.4&&W.roadGap(...b)>.4);
    for(const {x,z} of parked)assert.ok(seg(x,z,a,b)[0]>2.7,'parked at '+x+', '+z);
  }
});

test('two rectangular roofs on the western slope remain separate from the apartment census',()=>{
  const scene=shan.buildings;
  assert.equal(shanAncillary.length,2);
  assert.deepEqual(scene.at(-1),[3,1,1,'',noticeRing.flat().map(n=>n*10),0]);
  for(const [j,s] of shanAncillary.entries()){
    assert.deepEqual(scene.at(j-3),[3,1,1,'',s.p.flat().map(n=>n*10),0]);
    for(let i=0;i<4;i++){
      const a=s.p[i],b=s.p[(i+1)%4];
      for(const other of sites)assert.ok(clearance(a,b,other.p)>5);
      for(const w of shanWalks)assert.ok(clearance(...w.p,s.p)>w.width/2);
    }
  }
});

test('the entrance pool clears the hillside without lowering either regraded road',()=>{
  const samples=[];
  for(const r of [W.roads[15],W.roads[20]]){
    for(let d=0;d<r.len;d+=.25){
      const [x,z,dx,dz]=W.at(r,d);
      if(z<110||z>225)continue;
      const outer=r.w/2+(r.s?2.1:0);
      for(const w of [-outer,-r.w/2,0,r.w/2,outer]){
        const X=x+w*dz,Z=z-w*dx;
        samples.push([X,Z,W.ground(X,Z)]);
      }
    }
  }
  const graded=W.terr.H;
  try{
    const grid={...W.terr,H:Float32Array.from(data.terrain.h,n=>n/20)};
    assert.ok(springGrade(W.D,grid,W.box));
    W.terr.H=grid.H;
    for(const [x,z,y] of samples)near(W.ground(x,z),y);
  }finally{W.terr.H=graded}
  const water=shanWaterLevel(W.ground);
  for(let x=-1148.75;x<=-1134;x+=.25)for(let z=153.5;z<183;z+=.25){
    if(Math.hypot(x+1134,z-168.15)<=14.75)assert.ok(W.ground(x,z)<water-.25);
  }
  // From the rider's eye on the western drive the northern water surface
  // must be visible past the coping and across the open central walkway.
  const eye=W.ground(-1173.65,168.15)+1.6;
  const sight=x=>eye+(water-eye)*(x+1173.65)/38.65;
  assert.ok(sight(-1148.75)>water+.26);
  for(let x=-1164;x< -1149;x+=.25){
    const z=168.15;
    const lift=shanLift(x,z,sites,W.ground);
    assert.ok(lift>=.154&&W.ground(x,z)+lift<sight(x));
  }
});
