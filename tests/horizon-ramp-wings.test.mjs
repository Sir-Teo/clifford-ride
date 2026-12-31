import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {poseParkedCars} from '../parking-pose.js';
import {segmentDistance} from '../navigation.js';
import {onDrive} from '../horizon-drive.js';
import {westCourt} from '../horizon-court.js';
import {parkClears,parkLift,westStation} from '../horizon-parking.js';
import {rampFace,rampGarden} from '../horizon-ramp-wings.js';
import {walk,rampWalkLift} from '../horizon-ramp-walk.js';
import {returnFace} from '../horizon-returns.js';

W.setData(raw);W.prepRoads();
const {D,ground,pts}=W,estate=pts(D.estate[0]),district=pts(D.zones[14][3]);
const roofs=[1148,1150].map(i=>pts(D.buildings[i][4]));
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
const clear=(x,z)=>!onDrive(x,z)&&!roofs.some(p=>W.inside(p,x,z));

test('opposite returns follow all six garage-facing edges on the residential side of 241',()=>{
  for(const [j,p]of roofs.entries()){
    const name=j?'2座':'1座';
    for(const [i,[x,z]]of p.entries()){
      const [X,Z]=p[(i+1)%p.length];
      for(let k=0;k<=96;k++)inside(x+(X-x)*k/96,z+(Z-z)*k/96);
      const face=j?({6:'rampSlot',7:'rampScreen',8:'rampWing'})[i]:({0:'rampSlot',10:'rampWing',11:'rampScreen'})[i];
      assert.equal(rampFace(name,p,i),face);
      if(face)assert.equal(returnFace(name,p,i),face);
      assert.equal(rampFace(name,p.toReversed(),i),undefined);
      assert.equal(rampFace(name,p.with(j?6:1,[0,0]),i),undefined);
      assert.equal(rampFace(j?'1座':'2座',p,i),undefined);
    }
  }
  for(let s=112;s<=148;s+=.125){
    const [x,z,a,b]=W.at(W.roads[241],s);
    for(const v of [-2.3,2.3])inside(x-b*v,z+a*v);
  }
  rampGarden({D:{buildings:D.buildings.with(1148,null).with(1150,null)}});
});

const V=(...q)=>new T.Vector3(...q),paving=[],walls=[],items=[],fits=[],openings=[];
const blades=[],reveals=[];
let piers=0,louvres=0,triangles=0,samples=0;
const site={...W,walls,fits,ground(x,z){samples++;return ground(x,z)},
  box(m,x,y,z,w,h,d,c,r){
    if(m==='shoreStone')piers++;
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])inside(x+u*Math.cos(r)+v*Math.sin(r),z-u*Math.sin(r)+v*Math.cos(r));
    triangles+=12;
  },
  buf:m=>({quad(a,b,c,d,n,uv,tint){
    for(const [x,y,z]of [a,b,c,d]){
      inside(x,z);
      assert.ok(Number.isFinite(y)&&y>=20.9&&y<=74.1);
      assert.ok(!onDrive(x,z));
      if(m==='pave')assert.ok(clear(x,z)&&W.roadGap(x,z)>1.28);
    }
    for(const [q,r]of [[b,c],[c,d]])assert.ok(V(...q).sub(V(...a)).cross(V(...r).sub(V(...a))).dot(V(...n))>1e-8);
    if(n[1]>.5&&n[1]<.7)louvres++;
    if(n[1]===.505)blades.push([a,b,c,d]);
    if(n[1]===0&&Math.abs(V(...a).distanceTo(V(...b))-.124)<1e-6)reveals.push([a,b,c]);
    if(m==='pave')paving.push(...a,...b,...c,...a,...c,...d);
    if(Math.abs(d[1]-a[1]-2.196)<1e-5&&tint[0]<.02)openings.push([a,b]);
    triangles+=2;
  }})
};
rampGarden(site,items);
test('ground openings stay closed below the two louvre banks, with trays above both piers',()=>{
  assert.deepEqual([openings.length,fits.length,piers,louvres],[2,6,4,163]);
  assert.ok(triangles<3200,triangles);
  assert.equal(walls.length,1);
  assert.deepEqual(walls[0],[...walk.at(-1).left,...walk.at(-1).right]);
  for(const [a,b]of openings){
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
    assert.ok(Math.abs(a[1]-ground(x,z)-.108)<.004);
    assert.ok(!onDrive(x,z,.22));
  }
  for(const [k,x,y,z]of fits){
    inside(x,z);
    assert.ok(k===3&&y>ground(x,z)+6.8);
  }
  for(const {x,z,k}of items){
    inside(x,z);
    assert.ok(clear(x,z));
    if(k<3)assert.equal(rampWalkLift(x,z),0);
  }
});

test('the two low vents seat their blades against four side returns',()=>{
  assert.equal(reveals.length,4);
  assert.equal(blades.length,19);
  assert.equal(blades.filter(([a,b])=>V(...a).distanceTo(V(...b))>3).length,10);
  const plan=([x,,z])=>[x,z];
  for(const blade of blades)for(const v of blade)
    assert.ok(reveals.some(([a,b,c])=>v[1]>=a[1]&&v[1]<=c[1]&&
      segmentDistance(...plan(v),plan(a),plan(b))<1e-6));
  // Four corners per path section, plus the two doorway heights.
  assert.equal(samples,4*walk.length+2);
});

test('the footway clears the ramp wall, lamp, hydrant, scooter and garden on three riding lines',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(paving,3));
  g.setIndex(Array.from({length:paving.length/3},(_,i)=>i));
  const mats={pave:new T.MeshBasicMaterial()},mesh=new T.Mesh(g,mats.pave);
  const ray=new T.Raycaster(V(0,0,0),V(0,-1,0)),empty=()=>{},walls=[];
  const verge=westCourt({...W,buf:()=>({quad:empty}),walls,beam:empty,cyl:empty,box:empty,V,
    solid(x,z,w){walls.push([x-w/2,z,x+w/2,z])}});
  const garage=[...items,...verge];
  assert.equal(walk.length,44);
  assert.ok(Math.abs(walk.at(-1).s-17.418)<.001);
  for(const p of [walk[0].left,walk[0].p,walk[0].right]){
    const [s,d]=westStation(...p);
    assert.ok(Math.abs(d+3.586)<.0001&&Math.abs(s-125.99)<.75);
    assert.equal(parkLift(...p,ground),.191);
  }
  for(const off of [-.711,-.14,0,.14,.711]){
    let last;
    for(let i=1;i<walk.length;i++)for(let k=0;k<10;k++){
      const a=walk[i-1].at(off),b=walk[i].at(off);
      const [x,z]=a.map((q,j)=>q+(b[j]-q)*(k+.5)/10);
      assert.ok(parkClears({x,z,k:0})&&rampWalkLift(x,z)>.107);
      const y=ground(x,z)+parkLift(x,z,ground);
      ray.ray.origin.set(x,30,z);
      const h=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(y-h)<.003);
      if(last!=null)assert.ok(Math.abs(last-y)<.011);
      last=y;
      if(Math.abs(off)>.15)continue;
      assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.86));
      assert.ok(garage.every(t=>Math.hypot(x-t.x,z-t.z)>(t.k===5?1.25:.893)));
    }
  }
  const a=items.filter(t=>t.k===5),m=new Float64Array(16),scene=new T.Scene();
  assert.equal(a.length,1);
  const [{x,z,s}]=a;
  const r=new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z);
  for(const u of [-.38,.38])for(const d of [-.96,.96]){
    const q=V(u,0,d).applyMatrix4(r);
    assert.equal(rampWalkLift(q.x,q.z),.108);
    assert.ok(clear(q.x,q.z));
  }
  scene.add(mesh);r.toArray(m);
  poseParkedCars({a:[],m:[]},[],scene,mats,ground,{a,m});
  for(const [y,d]of [[0,.662],[.027075,-.57]]){
    const q=V(0,y,d).applyMatrix4(r.fromArray(m));
    assert.ok(Math.abs(q.y-ground(q.x,q.z)-.108)<.002);
  }
  g.dispose();mats.pave.dispose();
});
