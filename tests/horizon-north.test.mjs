import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {segmentDistance} from '../navigation.js';
import {compactTerrain} from '../static-vertices.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {cutRamps} from '../hongfu-cut.js';
import {garageRing} from '../yihu-garage-plan.js';
import {northPoint as p,northStation,northCuts,parkingGround,stations} from '../horizon-north.js';
import {northBank} from '../horizon-bank.js';
import {parkLift,parkCut,parkSurface,southParking} from '../horizon-parking.js';
import {driveCut} from '../horizon-drive.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {carLow} from '../models.js';

W.setData(raw);
W.prepRoads();
const {D,ground}=W,r=W.roads[241],bed=parkingGround(ground);
const estate=W.pts(D.estate[0]),district=W.pts(D.zones[14][3]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
}
const start=stations[0],end=stations.at(-1);

test('the uphill row only applies to the surveyed 241 and stays inside both limits',()=>{
  const roads=raw.roads.slice();
  roads[241]=structuredClone(roads[241]);
  roads[241][5][78]--;
  const changed={...D,roads,tianhuPark:null};
  assert.equal(southParking(changed),changed);
  assert.equal(northCuts.length,6);
  const cut=W.kerbCuts([]);
  let drop=0;
  for(let d=start+.01;d<end;d+=.092){
    const [x,z]=W.at(r,d),[X,Z]=p(d,0);
    assert.ok(Math.hypot(X-x,Z-z)<1e-6);
    for(const t of [-2.3,0,2.3,2.32,3.61,4.87,5.89]){
      const [a,b]=p(d,t),[s,T]=northStation(a,b);
      inside(a,b);
      assert.ok(Math.hypot(s-d,T-t)<1e-6);
      if(t<=2.3||t>=5.89)assert.equal(bed(a,b),ground(a,b));
      if(t<0){
        assert.ok(parkCut(a,b,241));
        const h=parkLift(a,b,ground);
        assert.ok(h>.067&&h<=.211);
      }else if(t===0||t>=5.89)assert.equal(parkLift(a,b),0);
      else assert.equal(parkLift(a,b),.139);
      if(t===2.32)assert.ok(cut(a,b,r,.1)&&!parkCut(a,b,240));
      if(t===4.87)drop=Math.max(drop,ground(a,b)-bed(a,b));
    }
  }
  assert.ok(drop>1);
});

test('the six cuts leave lane level, hillside, and both other garage openings intact',()=>{
  const terrain=W.terrainGeometry(W.terr,W.box);
  cutMingwang(terrain,W.terr.step,W.box);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const mesh=new T.Mesh(terrain,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const hit=(x,z)=>{
    ray.ray.origin.set(x,77,z);
    return ray.intersectObject(mesh)[0]?.point.y;
  };
  const points=[p(start-.08,4.57),p(end+.08,4.57)];
  const open=[driveCut,garageRing].map(poly=>poly[0].map((v,i)=>(v+poly[2][i])*.5));
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1]*.6+stations[i]*.4;
    for(const t of [5.28,2.38,0])points.push(p(s,t));
    for(const t of [2.64,3.88,5.05])open.push(p(s,t));
  }
  const previous=points.map(q=>hit(...q));
  cutRamps(terrain,W.tunnel,garageRing,driveCut,...northCuts);
  for(const compact of [false,true]){
    if(compact)compactTerrain(terrain);
    for(const q of open)assert.equal(hit(...q),undefined);
    for(const [i,q] of points.entries())assert.ok(Math.abs(hit(...q)-previous[i])<.001);
  }
  terrain.dispose();
});

test('wheels on the uphill side meet the same triangles as the rider',()=>{
  const deck=[],scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  const buf=m=>({quad(a,b,c,d){
    if(m==='lane'&&a[0]>1338&&a[2]<325)deck.push(...a,...b,...c,...a,...c,...d);
  }});
  parkSurface({buf,ground});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  g.setIndex(Array.from({length:deck.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  const cars=D.tianhuPark.northCars.map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100}));
  const m=new Float32Array(cars.length*16);
  for(const [i,{x,z,s}] of cars.entries())
    new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z).toArray(m,i*16);
  const low=carLow().g;
  poseParkedCars({a:cars,m},Array(8).fill([low]),scene,mats,bed);
  const tyres=[];
  for(let i=0;i<cars.length;i++)for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
    const {x,z,y}=new T.Vector3(u,0,v).applyMatrix4(new T.Matrix4().fromArray(m,16*i));
    tyres.push([x,z,y]);
  }
  assert.equal(tyres.length,76);
  const samples=[...tyres];
  for(let d=start+.06;d<end;d+=.129)for(const t of [2.311,3.813,5.042])samples.push(p(d,t));
  const Y=parkingHeights(samples.map(q=>q[0]),samples.map(q=>q[1]),scene,mats,bed);
  for(const [i,[x,z,y]] of samples.entries()){
    if(y!=null)assert.ok(Math.abs(y-Y[i])<.013,[x,z,y-Y[i]].join());
    assert.ok(Math.abs(Y[i]-bed(x,z)-parkLift(x,z))<.006);
  }
});

test('the sign, bin pairs and returns fit between the traffic lane and the wall',()=>{
  const walls=[];
  function corners(x,z,w,l,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    for(const i of [-1,1])for(const j of [-1,1])inside(x+(w*i*c+l*j*s)/2,z+(l*j*c-w*i*s)/2);
  }
  let bins=0,discs=0;
  const items=northBank({ground,walls,lin:v=>v,V:(...p)=>new T.Vector3(...p),
    box(m,x,y,z,w,h,l,c,a){
      if(c==='#25548a')++bins;
      corners(x,z,w,l,a);
    },
    beam(m,a,b){inside(a.x,a.z);inside(b.x,b.z)},
    cyl(m,x,y,z,r){corners(x,z,r*2,r*2)},
    solid(x,z,w,l,a){
      corners(x,z,w,l,a);
      assert.ok(W.roadGap(x,z)>1.9);
    },
    buf:()=>({
      v(x,y,z){inside(x,z);return discs++},tri(){},
      quad(a,b,c,d){for(const [x,y,z] of [a,b,c,d])inside(x,z)}
    })
  });
  assert.equal(bins,4);
  assert.equal(discs,134);
  assert.equal(walls.length,8);
  for(const [x,z,,a] of D.tianhuPark.northCars){
    const gap=Math.min(...walls.map(w=>segmentDistance(x/10,z/10,w.slice(0,2),w.slice(2))));
    assert.ok(gap>1.23,[x,z,a,gap].join());
  }
  for(const {x,z,k} of items){
    inside(x,z);
    if(k===0)assert.ok(W.roadGap(x,z)>2.9);
    assert.ok(!parkLift(x,z));
  }
});
