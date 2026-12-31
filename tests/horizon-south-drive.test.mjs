import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {kerbFrame} from '../kerb-frame.js';
import {cutRamps} from '../hongfu-cut.js';
import {compactTerrain} from '../static-vertices.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {garageRing} from '../yihu-garage-plan.js';
import {northCuts} from '../horizon-north.js';
import {driveCut,driveFloor,onDrive} from '../horizon-drive.js';
import {southParking,parkCut,parkLift} from '../horizon-parking.js';
import {southCut,exitPlan,walk,mouth,strip,exitFit} from '../horizon-south-drive.js';
import {southGarage} from '../horizon-south-ramp.js';
import {vergePoint} from '../horizon-pergola-plan.js';

W.setData(raw);W.prepRoads();
const {D,ground}=W,{p,rail,L}=exitPlan,r=W.roads[241],frame=kerbFrame(r.p);
const estate=W.pts(D.estate[0]),district=W.pts(D.zones[14][3]),homes=[1143,1152].map(i=>W.pts(D.buildings[i][4]));
const near=(pt,poly)=>Math.min(...poly.map((a,i)=>segmentDistance(...pt,a,poly[(i+1)%poly.length])));
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
  assert.ok(!homes.some(a=>W.inside(a,x,z)),[x,z].join());
  assert.ok(W.roadGap(x,z)>-.09,[x,z].join());
}
function ray(g){
  const mesh=new T.Mesh(g),r=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  return (x,z)=>{
    r.ray.origin.set(x,61,z);
    return r.intersectObject(mesh)[0]?.point.y;
  };
}
function surface(deck){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  return ray(g);
}

test('only the three photographed bend segments and brick walk open on the inner edge of 241',()=>{
  const roads=D.roads.slice(),cut=W.kerbCuts([]);
  assert.ok(exitFit(roads[241][5]));
  roads[241]=structuredClone(roads[241]);roads[241][5][50]++;
  const changed={...D,tianhuPark:null,roads};
  assert.equal(southParking(changed),changed);
  for(let s=369.14;s<397.4;s+=.117){
    const q=frame.point(s,2.381);
    assert.ok(cut(...q,r,0)&&parkCut(...q,241)&&!parkCut(...q,240));
    assert.ok(!parkCut(...frame.point(s,-2.32),241));
  }
  for(const [X,Z,k] of D.items)if(k!==2)assert.ok(!onDrive(X/10,Z/10,.649),[X,Z,k].join());
  for(const [i,t] of walk.at(-1).entries()){
    const q=vergePoint(397.25,[2.256,2.426,3.566][i]);
    assert.ok(Math.hypot(t[0]-q[0],t[1]-q[1])<.001);
  }
});

test('the ramp stays inside both boundaries, clear of both towers and cut through the terrain in both graphics modes',()=>{
  for(let i=0;i<4;i++)for(let j=0;j<=100;j++){
    const q=southCut[i].map((a,k)=>a+(southCut[(i+1)%4][k]-a)*j/100);
    inside(...q);
    assert.ok(near(q,estate)>23&&near(q,district)>9.8);
    assert.ok(near(q,homes[0])>11.2&&near(q,homes[1])>3.11);
  }
  const terrain=W.terrainGeometry(W.terr,W.box);
  cutMingwang(terrain,W.terr.step,W.box);
  const H=W.terr.H.slice(),out=[p(0,-.416),p(-4.065,11),p(3.915,7),p(.281,L+.451)];
  cutRamps(terrain,W.tunnel,garageRing,driveCut,southCut,...northCuts);
  assert.deepEqual(W.terr.H,H);
  for(const compact of [false,true]){
    if(compact)compactTerrain(terrain);
    const probe=ray(terrain);
    for(const q of out)assert.ok(Math.abs(probe(...q)-ground(...q))<.001);
    for(const u of [-3.357,0,3.357])for(const d of [.04,7.8,16,L-.03])assert.equal(probe(...p(u,d)),undefined);
    for(const poly of [garageRing,driveCut,...northCuts]){
      assert.equal(probe(...poly[0].map((v,i)=>(v+poly[2][i])/2)),undefined);
    }
  }
});

const walls=[],items=[],deck=[],tiles=[];
let triangles=0,rumble=0,queries=0;
const batches={},slots=[],plates=[];
class Surface extends W.Buf{
  constructor(name){super();this.name=name}
  quad(a,b,c,d,n,uv,rgb,...args){
    super.quad(a,b,c,d,n,uv,rgb,...args);
    if(this.name==='lane'&&rgb[0]===.673)rumble++;
    if(this.name==='plain'){
      if(rgb[0]===.042&&Math.hypot(a[0]-d[0],a[2]-d[2])<.05)slots.push([a,b,c,d]);
      if(rgb[0]===.238||rgb[0]===.202)plates.push([a,b,c,d]);
    }
  }
}
southGarage({ground:(x,z)=>{queries++;return ground(x,z)},walls,V:(...u)=>new T.Vector3(...u),
  buf:m=>batches[m]??=new Surface(m),
  box(m,x,y,z,w,h,l,c,a){
    for(const i of [-1,1])for(const j of [-1,1])inside(x+i*w*.5*Math.cos(a)+j*l*.5*Math.sin(a),
      z+j*l*.5*Math.cos(a)-i*w*.5*Math.sin(a));
    triangles+=12;
  },
  beam(m,a,b){inside(a.x,a.z);inside(b.x,b.z);triangles+=12},
  cyl(m,x,y,z,r,h,c,n){inside(x,z);triangles+=4*n}
},items);
for(const [m,{P,N,I,nv,ni}] of Object.entries(batches)){
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    inside(x,z);assert.ok(Number.isFinite(y));
  }
  triangles+=ni/3;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    assert.ok(a<nv&&b<nv&&c<nv);
    const point=k=>new T.Vector3().fromArray(P,3*k);
    const A=point(a),B=point(b),C=point(c),normal=new T.Vector3().fromArray(N,4*a);
    const dot=B.clone().sub(A).cross(C.clone().sub(A)).dot(normal);
    assert.ok(dot>1e-8,[m,i,dot].join());
    if(m==='lane')deck.push(...A,...B,...C);
    if(m==='yihuBond')tiles.push(...A,...B,...C);
  }
}
test('the drain has six dark slots per plate across the crossfall',()=>{
  assert.equal(plates.length,12);
  assert.equal(slots.length,72);
  const plate=surface(plates.flatMap(([a,b,c,d])=>[...a,...b,...c,...a,...c,...d]));
  for(const slot of slots)for(const [x,y,z] of slot)
    assert.ok(Math.abs(y-plate(x,z)-.005)<.0001);
  assert.ok(queries<=4150,queries);
});
const gap=(x,z)=>Math.min(...walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));
const trees=items.filter(t=>t.k<2).concat(D.items.filter(([x,z,k])=>k<2&&x>13840&&x<14130&&z>4160&&z<4500)
    .map(([x,z])=>({x:x/10,z:z/10})));
test('four tyre lines meet the drain, the six yellow pairs and the ramp with a closed end',()=>{
  assert.ok(triangles<=2707,triangles.toString());
  assert.equal(rumble,36);
  const hit=surface(deck);
  for(const {x,z} of items)inside(x,z);
  for(const u of [-2.23,-1.176,0,1.61]){
    for(let d=mouth(u)+.023;d<L-.628;d+=.0561){
      const q=p(u,d),h=driveFloor(...q,ground);
      assert.ok(onDrive(...q)&&!parkLift(...q,ground));
      assert.ok(gap(...q)>.603&&trees.every(t=>Math.hypot(t.x-q[0],t.z-q[1])>.701));
      assert.ok(Math.abs(hit(...q)-h)<.012,[u,d,hit(...q),h].join());
      if(d>0)assert.ok(Math.abs(h-driveFloor(...p(u,d+.047),ground))/.047<.197);
    }
    for(const d of [strip[1]+.02,strip[2]-.02]){
      const q=p(u,d);
      assert.ok(Math.abs(driveFloor(...q,ground)-ground(...q)-.164)<1e-6);
    }
    assert.ok(gap(...p(u,L))<.001);
    assert.equal(driveFloor(...p(u,L+.01),ground),undefined);
  }
  for(const k of [-1,1])for(const d of [0,2,11,L])assert.ok(gap(...p(k*rail,d))<.001);
});

test('the pavement stays clear around the rounded tip and continues to the 8座 parking taper',()=>{
  const hit=surface(tiles);
  for(let i=7;i<walk.length-1;i++)for(const t of [.36,.55,.79]){
    const point=i=>walk[i][1].map((v,j)=>v*(1-t)+walk[i][2][j]*t);
    const q=point(i).map((v,j)=>(v+point(i+1)[j])*.5);
    assert.equal(parkLift(...q,ground),.191);
    assert.ok(Math.abs(hit(...q)-ground(...q)-.191)<.009);
    assert.ok(gap(...q)>.603&&trees.every(o=>Math.hypot(o.x-q[0],o.z-q[1])>.651),[i,t,q].join());
  }
});
