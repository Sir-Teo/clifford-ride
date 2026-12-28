import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {signSites} from '../street-signs.js';
import {carLow} from '../models.js';
import {obstructedParking} from '../parking-clearance.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {qifuCrossingPlan,qifuCrossing,crossingLift} from '../qifu-crossing.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),ring=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const check=(x,z)=>assert.ok(W.inside(ring,x,z),[x,z].join());
const cars=W.D.items.filter(([x,z,k])=>x>=-1680&&x<=-1340&&z> -2782&&z< -2060&&k===4)
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));

test('the 青怡六街 crossing keeps every car and tree inside 祈福新邨',()=>{
  const graded=new Set(),d=qifuCrossingPlan(data,graded);
  assert.equal(qifuCrossingPlan(d,graded),d);
  for(const id of [7,8,78,594]){
    const bad={...data,roads:data.roads.with(id,data.roads[22])};
    assert.equal(qifuCrossingPlan(bad,graded),bad);
  }
  assert.deepEqual([...graded],[d.qifuTurn]);
  assert.deepEqual(d.bays[260],[-1673,-2579,0]);
  assert.deepEqual(d.items[323],[-1673,-2579,4,0]);
  const initial=new Set(data.items),fitted=new Set(d.items);
  assert.equal(initial.size-fitted.size,17);
  assert.deepEqual(d.items.filter(t=>t[2]!==4).map(t=>t[2]),
    data.items.filter(t=>t[2]!==4).map(t=>t[2]));
  for(const [group,other] of [[initial,fitted],[fitted,initial]]){
    for(const t of group)if(!other.has(t))check(t[0]/10,t[1]/10);
  }
  const blade=signSites(roads,roadH).find(t=>t.name==='青怡六街'&&t.x> -150);
  assert.ok(blade.z> -236&&blade.z< -232);
  check(blade.x,blade.z);
});

test('all 32 vehicles clear the through lanes, the entrance and the yellow crossing',()=>{
  assert.equal(cars.length,32);
  const blocked=obstructedParking(W.D.items);
  for(const {x,z,s} of cars){
    assert.equal(blocked(Math.round(10*x),Math.round(10*z)),false);
    assert.equal(blocksTravelLane(x,z,roadH,s),false);
    for(const [a,b,k] of W.D.items){
      if(k===4||Math.abs(x*10-a)>40||Math.abs(z*10-b)>40)continue;
      const dx=x-a/10,dz=z-b/10;
      const end=Math.abs(dx*Math.sin(s)+dz*Math.cos(s))-2.41;
      const side=Math.abs(dx*Math.cos(s)-dz*Math.sin(s))-1.04;
      assert.ok(Math.hypot(Math.max(0,end),Math.max(0,side))>.39,[x,z,a,b,k].join());
    }
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const a=x+u*Math.sin(s)+v*Math.cos(s),b=z+u*Math.cos(s)-v*Math.sin(s);
      check(a,b);
      assert.ok(W.roadGap(a,b)>.1,[x,z,a,b].join());
      assert.ok(b< -254||b> -240.5);
      for(const z of [-229.57,-269.35])assert.ok(Math.abs(b-z)>1.18);
    }
  }
  for(const x of [-164,-158,-149.5,-140,-134.8]){
    assert.equal(crossingLift(x,-248),.108);
    assert.equal(crossingLift(x,-243.9),0);
  }
});

for(const compact of [true,false])test('paint, planting and tyre support in '+(compact?'compact':'full'),()=>{
  const bs={},solid=[];
  const site={...W,buf:k=>bs[k]??=new W.Buf(),solid:(...p)=>solid.push(p),
    V:(x,y,z)=>new T.Vector3(x,y,z),beam(){},box:(m,x,y,z)=>check(x,z),cyl:(m,x,y,z)=>check(x,z)};
  qifuCrossing(site);
  for(const b of Object.values(bs))for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    check(x,z);
    assert.ok(Number.isFinite(y));
  }
  assert.equal(bs.laneIron.nv,20);
  assert.equal(bs.iron.nv,8);
  for(let i=0;i<8;i++){
    const [x,y,z]=bs.iron.P.subarray(3*i,3*i+3);
    assert.ok(W.roadGap(x,z)<-2.6&&Math.abs(y-W.ground(x,z)-W.roadY(roads[8].c)-.012)<1e-5);
  }
  // Sweep a 1 m wide bicycle along both edges of the walking line.
  const objects=W.D.items.filter(([x,z,k])=>k<4&&x>=-1680&&x<=-1200&&Math.abs(z+2693.5)<32);
  for(const z of [-270.07,-269.35,-268.63])for(let i=0;i<=434;i++){
    const x=-165.6+i/10;
    for(const [a,b,w,d] of solid)
      assert.ok(Math.hypot(Math.max(Math.abs(x-a)-w/2,0),Math.max(Math.abs(z-b)-d/2,0))>.5);
    for(const [a,b] of objects)assert.ok(Math.hypot(x-a/10,z-b/10)>.85);
  }
  for(const x of [-124.07,-123,-121.99]){
    assert.ok(Math.abs(crossingLift(x,-269.35)-(.156+(x+124.08)*.049))<.001);
    assert.equal(crossingLift(x,-272.21),.267);
  }
  for(const [x,z,w,d] of solid)for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2]){
    check(X,Z);
    assert.ok(W.roadGap(X,Z)>.1,[X,Z].join());
  }
  const scene=new T.Scene();
  for(const k of ['road','lane','kerb','pave','plain','paint'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,...[7,8,78,594].map(i=>roads[i]));
    W.makeRoads([W.D.qifuTurn],compact);
    qifuCrossing({...site,buf:(k,x,z)=>W.mats[k]?W.buf(k,x,z):bs[k]});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  // Count the distinct painted intervals on the actual rendered meshes.
  // Each bar spans several triangles, and only the road uses split fans.
  const colour=W.lin('#dca338').map(v=>Math.trunc(v*32768)),xs=[];
  scene.traverse(({material,geometry})=>{
    if(material!==W.mats.plain)return;
    const {position,color}=geometry.attributes;
    for(let i=0;i<position.count;i++){
      if(Math.abs(position.getZ(i)+269.35)>1.22)continue;
      if(colour.every((c,j)=>color.array[i*4+j]===c))xs.push(position.getX(i));
    }
  });
  xs.sort((a,b)=>a-b);
  const bands=[];
  for(const x of xs){
    if(!bands.length||x-bands.at(-1)[0]>.45)bands.push([x,x]);
    else bands.at(-1)[1]=x;
  }
  assert.equal(bands.length,51);
  for(const [i,[a,b]] of bands.entries()){
    assert.ok(b-a>.4&&b-a<.45);
    if(i)assert.ok(a-bands[i-1][1]>.25&&a-bands[i-1][1]<.56);
  }
  const tyres=[],m=new Float32Array(cars.length*16);
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a:cars,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(m,i*16);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  const gap=tyres.map((t,i)=>Math.abs(t.y-y[i]));
  const above=tyres.map((t,i)=>y[i]-W.ground(t.x,t.z));
  assert.equal(gap.length,128);
  assert.ok(Math.max(...gap)<.006,'worst gap '+Math.max(...gap));
  assert.ok(Math.min(...above)>.08&&Math.max(...above)<.15,[Math.min(...above),Math.max(...above)].join());
});
