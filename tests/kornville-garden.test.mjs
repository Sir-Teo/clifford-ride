import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {backGarden,inBlueGarden,shellGarden} from '../kornville-garden.js';
import {pearlFountain} from '../kangyi-fountain.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {innerApron,innerParked,innerPaving,innerPoint} from '../yue-inner-parking.js';
import {roadIndex,seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.kangyi;
const {nearRoad}=roadIndex(W.roads);
function scene(){
  const mesh=new W.Buf(),boxes=[];
  return {...W,mesh,boxes,box:(...args)=>boxes.push(args),buf:()=>mesh};
}

test('the ribbed lawn lights and clipped hedge stay inside the ring and the two bands stay on 453',()=>{
  const env=scene();
  shellGarden(env,[]);
  assert.equal(env.mesh.nv,0);
  const batches={};
  shellGarden({...env,buf:m=>batches[m]??=new W.Buf()},W.roads);
  assert.equal(batches.hedge.ni/3,256);
  assert.equal(batches.white.ni/3,8*64);
  const lamps=new Set();
  for(let i=0;i<batches.white.nv*3;i+=3){
    const [X,y,Z]=batches.white.P.subarray(i,i+3),x=X+593.35,z=Z-511;
    assert.ok(nearRoad(X,Z).e>.6);
    assert.ok(Math.abs(Math.hypot(x,z)-15.45)<.09);
    assert.ok(y-W.ground(X,Z)<.57);
    lamps.add(Math.round(Math.atan2(x,z)*8/Math.PI));
  }
  assert.equal(lamps.size,8);
  const marks=batches.kerb;
  assert.equal(marks.ni/3,24);
  for(let i=0;i<marks.nv*3;i+=3){
    const [x,y,z]=marks.P.subarray(i,i+3),q=nearRoad(x,z);
    assert.equal(q.r.i,453);
    assert.ok(q.e<-.29);
    assert.ok(x< -598.3&&z<496);
    assert.ok(Math.abs(y-W.ground(x,z)-W.roadY(q.r.c)-.017)<.001);
  }
});

test('the blue surface and planting are behind the fourth house, clear of the road and door',()=>{
  const env=scene();
  backGarden(env,[]);
  assert.equal(env.boxes.length,0);
  backGarden(env,sites);
  assert.equal(env.boxes.length,6);
  for(const [,x,,z,w,,d] of env.boxes)for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2]){
    assert.ok(inBlueGarden(u,v));
    assert.ok(nearRoad(u,v).e>3);
    assert.ok(!sites.some(t=>W.inside(t.p,u,v)));
  }
  assert.ok(!kangyiTrees(sites,W.roads).some(p=>inBlueGarden(p.x,p.z)));
});

test('the 1113 court connects to the upper drive twice with a continuous outer aisle',()=>{
  const env=scene(),cars=innerParked();
  innerPaving(env);
  assert.equal(cars.length,13);
  for(const [a,b] of [[[4,2.2],[4,16.45]],[[4,16.45],[37.2,16.45]],[[37.2,16.45],[37.2,2.2]]]){
    const p=innerPoint(...a),q=innerPoint(...b);
    for(const {x,z} of cars)assert.ok(seg(x,z,p,q)[0]>2.98);
    for(let i=0;i<=100;i++)assert.ok(innerApron(p[0]+(q[0]-p[0])*i/100,p[1]+(q[1]-p[1])*i/100));
  }
  for(const [x,z] of W.roads[1113].p)assert.ok(!innerApron(x,z));
  assert.ok(env.mesh.ni/3+12*env.boxes.length<380);
});

test('all pearl sprays start and end below the top water plane, inside the original barrier',()=>{
  const walls=[],pools=[],jets=[],lips=[];
  const x=-593.35,z=511,h=W.ground(x,z);
  let triangles=0;
  pearlFountain({...W,walls,at:(...a)=>a,ball(){},cyl(){},
    water:(g,x,y,z)=>pools.push([g.parameters.radius,x,y-h,z]),
    put:(m,g,at)=>{
      triangles+=(g.index?.count??g.attributes.position.count)/3;
      if(g.type==='TubeGeometry')jets.push([g,at]);
      if(g.type==='LatheGeometry')lips.push(g);
    }});
  // Explicit mesh submissions only. The engine supplies the same balls,
  // central cylinder and three water disks in both versions.
  assert.ok(triangles<15000, String(triangles));
  assert.equal(walls.length,36);
  for(const [X,Z,U,V] of walls)for(const [u,v] of [[X,Z],[U,V]])
    assert.ok(Math.abs(Math.hypot(u-x,v-z)-11)<1e-6);
  assert.equal(lips.length,3);
  assert.equal(pools.length,3);
  for(const [i,[r,u,y,v]] of pools.entries()){
    assert.deepEqual([u,v],[x,z]);
    assert.ok(Math.abs(y-[.42,.64,.93][i])<1e-5);
    const points=lips[i].parameters.points;
    assert.ok(points.some(p=>p.x<r&&p.y<-.07)&&points.some(p=>p.y>0));
  }
  assert.equal(jets.length,9);
  assert.equal(new Set(jets.map(([g])=>g)).size,3);
  for(const [g,[u,y,v]] of jets){
    assert.deepEqual([u,y,v],[x,h,z]);
    const path=g.parameters.path;
    assert.ok(path.getPoint(0).y<.93&&path.getPoint(1).y<.93);
    assert.ok(path.getPoint(.5).y>1.2&&path.getPoint(.5).y<1.57);
    for(const p of path.getPoints(10))assert.ok(Math.hypot(p.x,p.z)<pools[2][0]);
  }
});
