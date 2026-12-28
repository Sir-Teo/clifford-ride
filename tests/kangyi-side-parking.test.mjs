import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kangyiSideParking} from '../kangyi-side-parking.js';
import {diewuPools} from '../diewu-pools.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {carLow} from '../models.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),ring=W.pts(data.estate[0]);
const {roadH,nearRoad}=roadIndex(roads),bays=[...D.kangyiSideBays];
const cars=D.items.filter(t=>t[2]===4&&bays.some(([X,Z])=>t[0]===X&&t[1]===Z));

test('康怡居 keeps every car, reuses 36 pads and transplants only the low shrubs inside 祈福新邨',()=>{
  const graded=new Set(),fitted=kangyiSideParking(data,graded);
  assert.equal(kangyiSideParking(fitted,graded),fitted);
  assert.deepEqual([...graded],bays);
  assert.equal(fitted.items.length,data.items.length);
  assert.equal(fitted.bays.length,data.bays.length+35);
  assert.equal(cars.length,71);
  assert.equal(bays.length,71);
  let shrubs=0,moved=0;
  for(const [i,old] of data.items.entries()){
    const t=fitted.items[i];
    if(old===t)continue;
    for(const [x,z] of [old,t])assert.ok(W.inside(ring,x/10,z/10));
    assert.equal(t[2],old[2]);
    if(t[2]===4){moved++;continue}
    assert.equal(t[2],2);
    assert.equal(t[3],old[3]);
    assert.ok(W.roadGap(t[0]/10,t[1]/10)>t[3]/100+.18,t);
    shrubs++;
  }
  assert.equal(moved,71);
  assert.equal(shrubs,139);
  for(const changed of [{...data,roads:data.roads.with(491,data.roads[497])},
    {...data,items:data.items.filter(t=>t[0]!==-4389||t[1]!==5276)}]){
    const fresh=new Set();
    assert.equal(kangyiSideParking(changed,fresh),changed);
    assert.equal(fresh.size,0);
  }
});

test('the four shoulders clear the rider, carriageway, pool approach and tree trunks',()=>{
  const blocked=obstructedParking(D.items),counts={};
  const plants=D.items.filter(([x,z,k])=>x>-4670&&x< -1500&&z>3450&&z<7100&&k<4);
  for(const [X,Z,A] of bays){
    const car=cars.find(t=>t[0]===X&&t[1]===Z),x=X/10,z=Z/10,a=car[3]/100;
    assert.ok(D.bays.some(b=>b[0]===X&&b[1]===Z&&b[2]===A));
    assert.ok(Math.abs(Math.cos(a-A/100))>.999);
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,a));
    const {r}=nearRoad(x,z);
    counts[r.i]=(counts[r.i]||0)+1;
    const s=Math.sin(A/100),c=Math.cos(A/100);
    for(const [u,v,k,h] of plants){
      const dx=Math.max(0,Math.abs((X-u)*s+(Z-v)*c)-29),dz=Math.max(0,Math.abs((X-u)*c-(Z-v)*s)-17.5);
      assert.ok(Math.hypot(dx,dz)>(k===2?h/10:3.5));
    }
    for(const [L,B,yaw,gap] of [[2.6,1.2,a,.17],[2.9,1.75,A/100,-.14]]){
      const s=Math.sin(yaw),c=Math.cos(yaw);
      for(const u of [-L,L])for(const v of [-B,B]){
        const p=x+s*u+c*v,q=z+c*u-s*v;
        assert.ok(W.inside(ring,p,q)&&W.roadGap(p,q)>gap);
        assert.ok(p< -325||p> -301||q<384||q>399);
      }
    }
  }
  assert.deepEqual(counts,{85:17,253:24,491:24,497:6});
});

for(const compact of [true,false])test('all 284 side-street tyre contacts in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...[85,253,486,487,488,490,491,492,494,495,496,497,617,618].map(i=>roads[i]));
  try{W.makeRoads(bays,compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([X,Z,,A])=>({x:X/10,z:Z/10,s:A/100}));
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,ground);
  const tyres=[];
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  const errors=tyres.map((p,i)=>Math.abs(p.y-H[i]));
  assert.ok(Math.max(...errors)<.004,Math.max(...errors));
});

test('蝶舞轩 screens, globes and water stay in the same place on reduced geometry',()=>{
  const sample=compact=>{
    const walls=[],ponds=[];
    let triangles=0;
    diewuPools({ground,pond:p=>ponds.push(p),box(){},cyl(){},solid:(...w)=>walls.push(w),
      at:(...a)=>a,put:(mat,g)=>{triangles+=g.index.count/3}},compact);
    assert.equal(ponds.length,2);
    assert.equal(walls.length,8);
    for(const [x,z,w,d] of walls)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      assert.ok(W.inside(ring,x+u,z+v)&&W.roadGap(x+u,z+v)>.3);
    for(const [x,z] of ponds.flat())assert.ok(W.inside(ring,x,z)&&W.roadGap(x,z)>.3);
    return {walls,ponds,triangles};
  };
  const full=sample(false),compact=sample(true);
  assert.deepEqual(full.walls,compact.walls);
  assert.deepEqual(full.ponds,compact.ponds);
  assert.ok(compact.triangles<full.triangles*.4);
});
