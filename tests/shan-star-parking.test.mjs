import test from 'node:test';
import assert from 'node:assert/strict';
import {parkingHeights} from '../parking-pose.js';
import * as T from '../lib/three.module.min.js';
import {entryLift} from '../shan-star-entry.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {grid} from '../road-surface.js';
import {seg} from '../navigation.js';
import {courtLift} from '../shan-court.js';
import {schoolVerge,onWestCampus} from '../yuzheng-site.js';
import {climbShade} from '../shan-climb-parking.js';
import {starCars,starFence,starParking,westFence,parkingLift} from '../shan-star-parking.js';

W.setData(raw);
W.prepRoads();
const {ground,roads,terr}=W;
const estate=W.pts(raw.estate[0]),garden=W.pts(raw.zones[4][3]);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.000006,[a,b].join());
const check=(x,z)=>{
  assert.ok(W.inside(estate,x,z)&&W.inside(garden,x,z),[x,z].join());
  assert.ok(!onWestCampus({x,z}));
};

test('All 128 triangles match the cycle surface and map. The changed terrain stays inside 山泉居',()=>{
  const g=W.terrainGeometry(terr,W.box),p=g.attributes.position,indices=g.index.array;
  const {star,eighth,ninth,third,edge,nx,nz,step}=terr;
  const cols=nx+Number((nx-1)*step<W.box[1]-W.box[0]);
  const rows=nz+Number((nz-1)*step<W.box[3]-W.box[2]);
  const first=cols*rows+edge.rows.length*2+star.vertices+eighth.vertices+ninth.vertices+
    third.vertices+star.climb.reduce((s,g)=>s+g.vertices,0);
  const samples=[];
  for(let i=0;i<indices.length;i+=3){
    if(indices[i]<first||indices[i]>=first+star.parking.vertices)continue;
    const t=Array.from(indices.subarray(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]);
    const changed=t.some(([x,y,z])=>Math.abs(grid(x,z)-y)>.000006);
    for(const [x,y,z] of t){
      assert.ok(W.inside(estate,x,z));
      // The old 12 m square just grazes the district line. Even the
      // outermost vertices of each regraded triangle are in the garden.
      if(changed)check(x,z);
      close(y,ground(x,z));
    }
    const [x,y,z]=t[0].map((a,j)=>(a+t[1][j]+t[2][j])/3);
    close(y,ground(x,z));
    samples.push([x,y,z]);
  }
  g.dispose();
  assert.equal(samples.length,128);
  for(let d=0;d<=12;d+=.05){
    for(const z of [92,104])close(ground(-1330+d,z-.000001),ground(-1330+d,z+.000001));
    for(const x of [-1330,-1318])close(ground(x-.000001,92+d),ground(x+.000001,92+d));
  }
  try{
    restoreMap(structuredClone(map));
    for(const [x,y,z] of samples)close(y,ground(x,z));
  }finally{W.setData(raw);W.prepRoads()}
});

test('The entire concrete surface follows the clipped triangles under both parked cars',()=>{
  const lane=new W.Buf();
  starParking({ground,buf:()=>lane,lin:W.lin});
  let area=0;
  for(let i=0;i<lane.ni;i+=3){
    const t=Array.from(lane.I.subarray(i,i+3),j=>Array.from(lane.P.subarray(3*j,3*j+3)));
    if(t.some(([x,y,z])=>y<ground(x,z)))continue;
    const [[a,,b],[c,,d],[e,,f]]=t;
    const size=((c-a)*(f-b)-(d-b)*(e-a))/2;
    assert.ok(size<0);
    area-=size;
    const [x,y,z]=t[0].map((a,j)=>(a+t[1][j]+t[2][j])/3);
    check(x,z);
    assert.equal(parkingLift(x,z),.12);
    assert.equal(courtLift(x,z,ground),Math.max(.12,entryLift(x,z)));
    assert.ok(Math.abs(y-ground(x,z)-.12)<.00003);
  }
  assert.ok(area>100&&area<115,area);
  for(const {x,z,s} of starCars()){
    const at=(u,v)=>[x+u*Math.cos(s)+v*Math.sin(s),z-u*Math.sin(s)+v*Math.cos(s)];
    for(const v of [-2.41,2.41])for(const u of [-.96,.96]){
      const q=at(u,v);
      check(...q);
      assert.equal(parkingLift(...q),.12);
      for(let j=1;j<westFence.length;j++)assert.ok(seg(...q,westFence[j-1],westFence[j])[0]>.5);
    }
    for(const v of [-1.5,1.5]){
      const tilt=h=>Math.abs(h(...at(-.85,v))-h(...at(.85,v)))/1.7;
      assert.ok(tilt(grid)>.12&&tilt(ground)<.078);
    }
  }
});

test('The pale fence joins the two previous endpoints and stays behind the planting and ride line',()=>{
  const walls=[];
  starFence({ground,walls,bar(){},box(m,x,y,z){check(x,z)}});
  assert.deepEqual(walls[0].slice(0,2),schoolVerge.at(-2));
  assert.deepEqual(walls.at(-1).slice(2),[-1326.9,111.05]);
  for(const [i,w] of walls.entries()){
    const a=w.slice(0,2),b=w.slice(2);
    if(i)assert.deepEqual(walls[i-1].slice(2),a);
    for(const [x,z] of [a,b]){
      assert.ok(W.inside(estate,x,z)&&W.inside(garden,x,z));
      assert.ok(W.roadGap(x,z)>2);
    }
    for(const {x,z,k} of climbShade(roads[13]))if(k===0)assert.ok(seg(x,z,a,b)[0]>.55);
  }
});

for(const compact of [true,false])test('The west corner stays paved right up to the apron, compact='+compact,()=>{
  for(const key of ['lane','pave','paint','plain','kerb','laneIron','road'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene(),all=W.roads.splice(0,W.roads.length,W.roads[12],W.roads[13]);
  try{W.makeRoads([],compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...all)}
  const X=[],Z=[];
  for(let z=104.74;z<105.81;z+=.01)for(let x=-1315.6;x< -1315.2;x+=.01){
    X.push(x);Z.push(z);
  }
  const y=parkingHeights(X,Z,scene,W.mats,ground);
  for(const [i,h] of y.entries())assert.ok(h-ground(X[i],Z[i])>.08);
});
