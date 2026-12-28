import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {segmentDistance} from '../navigation.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {cutRamps} from '../hongfu-cut.js';
import {compactTerrain} from '../static-vertices.js';
import {garagePoint as yihu,garageRing} from '../yihu-garage-plan.js';
import {westPoint,parkLift} from '../horizon-parking.js';
import {westCourt,arbourFloor,centre} from '../horizon-court.js';
import {drivePoint as p,driveCut,driveFloor,rail,onDrive,L} from '../horizon-drive.js';

W.setData(raw);W.prepRoads();
const {D,ground}=W,estate=W.pts(D.estate[0]),zone=W.pts(D.zones[14][3]);
const roofs=[1148,1150].map(i=>W.pts(D.buildings[i][4]));
const y=(u,d)=>driveFloor(...p(u,d),ground);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&!roofs.some(r=>W.inside(r,x,z)),[x,z].join());
}
function probe(mesh){
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  return (x,z)=>{
    ray.ray.origin.set(x,65,z);
    return ray.intersectObject(mesh)[0];
  };
}

test('both garages are cut once alongside Hongfu and retain the surrounding surface in both modes',()=>{
  const terrain=W.terrainGeometry(W.terr,W.box);
  cutMingwang(terrain,W.terr.step,W.box);
  const {count}=terrain.attributes.position,old=W.terr.H.slice();
  const hit=probe(new T.Mesh(terrain,new T.MeshBasicMaterial({side:T.DoubleSide})));
  const points=[p(-3.58,.49),p(3.58,9.382),p(-3.58,17.616),p(0,-.335),p(0,L+.531),centre];
  const before=points.map(v=>hit(...v));
  cutRamps(terrain,W.tunnel,garageRing,driveCut);
  assert.deepEqual(W.terr.H,old);
  const a=terrain.attributes.position;
  let added=0;
  for(let i=count;i<a.count;i++)if(a.getX(i)>1200&&a.getZ(i)>220){
    const x=a.getX(i),z=a.getZ(i);
    assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
    assert.ok(Math.abs(a.getY(i)-ground(x,z))<.001);
    ++added;
  }
  assert.ok(added>14&&added<145,added);
  for(const compact of [false,true]){
    if(compact)compactTerrain(terrain);
    for(const u of [-3.18,0,3.18])for(const d of [.02,4,12,L-.02]){
      assert.equal(hit(...p(u,d)),undefined);
      assert.equal(hit(...yihu(u,d)),undefined);
    }
    for(const d of [35,924]){
      const {x,z}=W.tunnel.sample(d);
      assert.equal(hit(x,z),undefined);
    }
    for(const [i,v] of points.entries()){
      const after=hit(...v);
      assert.ok(after.point.distanceTo(before[i].point)<.001&&after.uv.distanceTo(before[i].uv)<.0001);
    }
  }
});

test('the sloping apron, ramp floor and closed lintel stay clear of towers 1 and 2',()=>{
  for(const u of [-rail+.05,-1.67,0,1.67,rail-.05]){
    assert.ok(Math.abs(y(u,-3.32)-ground(...p(u,-3.32))-.133)<.001);
    assert.ok(Math.abs(y(u,L-.001)-21.911)<.002);
    for(let d=-3.4;d<L;d+=.08){
      const [x,z]=p(u,d);
      inside(x,z);
      assert.ok(!parkLift(x,z));
      assert.ok(!W.inWater(x,z)&&W.roadGap(x,z)>-.13);
      if(d>-3.31)assert.ok(Math.abs(y(u,d)-y(u,d-.08))/.08<.197);
    }
    assert.equal(y(u,-3.51),undefined);
    assert.equal(y(u,L+.01),undefined);
  }
  for(const [X,Z,k] of D.items)if(onDrive(X/10,Z/10,.64))assert.equal(k,2);
});

test('all ramp wheel tracks agree with the mesh and the circular pavilion opens to the footway',()=>{
  const deck=[],walls=[];
  function corners(x,z,w,l,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    return [-1,1].flatMap(i=>[-1,1].map(j=>[x+(w*i*c+l*j*s)/2,z+(l*j*c-w*i*s)/2]));
  }
  let domes=0;
  const items=westCourt({ground,walls,V:(...q)=>new T.Vector3(...q),
    buf:m=>({quad(a,b,c,d,n){
      for(const [x,y,z] of [a,b,c,d]){
        inside(x,z);
        assert.ok(Number.isFinite(y)&&n.every(Number.isFinite));
      }
      if(m==='lane')deck.push(...a,...b,...c,...a,...c,...d);
      if(m==='foyer')++domes;
    }}),
    cyl(m,x,y,z,r,h,c,n,R=r){for(const q of corners(x,z,Math.max(r,R)*2,Math.max(r,R)*2))inside(...q)},
    box(m,x,y,z,w,h,l,c,a){for(const q of corners(x,z,w,l,a))inside(...q)},
    beam(m,a,b){inside(a.x,a.z);inside(b.x,b.z)},
    solid(x,z,w,l,a){
      const [p,q,r,s]=corners(x,z,w,l,a);
      walls.push([...p,...q],[...q,...s],[...s,...r],[...r,...p]);
    }
  });
  assert.equal(domes,80);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  const hit=probe(new T.Mesh(geom));
  for(let d=-3.401;d<L;d+=.143)for(const u of [-2.858,-1.05,.65,2.858])
    assert.ok(Math.abs(hit(...p(u,d))?.point.y-y(u,d))<.013,[u,d].join());
  const gap=(x,z)=>Math.min(...walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));
  for(const k of [-1,1])for(let d=.02;d<L;d+=.247){
    assert.ok(gap(...p(k*rail,d))<.001);
    if(d<L-.74)assert.ok(gap(...p(k*2.5,d))>.692);
  }
  for(let u=-3;u<=3;u+=.1)assert.ok(gap(...p(u,L))<.001);
  for(const {x,z}of items)inside(x,z);
  const [a,b]=westPoint(90,-3.547),[X,Z]=centre;
  const r=5.221/Math.hypot(a-X,b-Z);
  assert.ok(gap(X+(X-a)*r,Z+(Z-b)*r)<.01);
  let prev,steps=0;
  for(let i=0;i<=160;i++){
    const x=a+(X-a)*i/160,z=b+(Z-b)*i/160,h=arbourFloor(x,z,ground);
    inside(x,z);
    assert.ok(gap(x,z)>.648);
    if(i){
      assert.ok(h>=prev&&h<=prev+.147);
      if(h-prev>.08)steps++;
    }
    prev=h;
  }
  assert.equal(steps,5);
  assert.ok(Math.abs(arbourFloor(a,b,ground)-ground(a,b)-parkLift(a,b))<.007);
});
