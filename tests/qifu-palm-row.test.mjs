import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {avenuePalms,palmRow,palmRowLift} from '../qifu-palm-row.js';
import {obstructedParking} from '../parking-clearance.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {carLow} from '../models.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads),ring=W.pts(data.estate[0]);
const check=(x,z)=>assert.ok(W.inside(ring,x,z),[x,z].join());
const local=([x,z])=>x>=-1710&&x<=-1340&&z>=-3422&&z< -2782;
const items=W.D.items.filter(local);
const cars=items.filter(t=>t[2]===4);
const bs={},solid=[];
palmRow({...W,buf:k=>bs[k]??=new W.Buf(),solid:(...t)=>solid.push(t),
  box:(m,x,y,z)=>check(x,z),cyl:(m,x,y,z)=>check(x,z)});

test('only the palm stretch of the internal avenue changes and the hidden cars stay absent',()=>{
  const raw={...data,qifuTurn:true},d=avenuePalms(raw);
  assert.equal(avenuePalms(d),d);
  for(const i of [8,595]){
    const other={...raw,roads:raw.roads.with(i,raw.roads[2])};
    assert.equal(avenuePalms(other),other);
  }
  const blocked=obstructedParking(raw.items);
  const excluded=raw.items.filter(t=>local(t)&&t[2]===4&&blocked(t[0],t[1]));
  assert.deepEqual(excluded.map(t=>t.slice(0,2)).sort(),[[-1372,-2942],[-1476,-3029]]);
  assert.equal(d.items.length,raw.items.length-excluded.length);
  const original=new Set(raw.items);
  for(const t of d.items)if(!original.has(t))check(t[0]/10,t[1]/10);
  assert.equal(cars.length,46);
  assert.deepEqual([-1625,-1470,-1381].map(a=>cars.filter(([x])=>x===a).length),[15,15,16]);
  const cover=cars.filter(t=>W.D.qiBays.paint.get(t)?.silverCover);
  assert.deepEqual(cover,[[-1625,-2797,4,-122]]);
  assert.equal(W.D.qiBays.paint.get(cover[0]).parkModel,2);
});

test('46 angled positions clear both traffic lanes, all lamp posts, the fence and the hedge',()=>{
  const blocked=obstructedParking(W.D.items);
  for(const [X,Z,,s] of cars){
    const x=X/10,z=Z/10,a=Math.sin(s/100),b=Math.cos(s/100);
    assert.equal(blocked(X,Z),false);
    assert.equal(blocksTravelLane(x,z,roadH,s/100),false);
    for(const [u,v,k] of items){
      if(k===4&&X===u&&Z===v)continue;
      const dx=x-u/10,dz=z-v/10;
      const edge=Math.max(Math.abs(dx*b-dz*a)-1.14,0);
      const end=Math.max(Math.abs(dx*a+dz*b)-2.55,0);
      assert.ok(Math.hypot(edge,end)>(k===4?1.17:.39),[x,z,u,v].join());
    }
    for(const i of [-2.55,2.55])for(const j of [-1.14,1.14]){
      const u=x+a*i+b*j,v=z+b*i-a*j;
      check(u,v);
      assert.ok(W.roadGap(u,v)>.29);
      assert.ok(Math.abs(u+142.55)>1.62&&u> -165.45);
    }
  }
  const humps=speedHumps(W.roads,roadH,[]).filter(s=>[7,8].includes(s.r.i)&&s.z> -342&&s.z< -278);
  assert.deepEqual(humps.map(s=>[s.r.i,s.d,s.table]),[[7,289.5,true],[8,377,true]]);
});

test('six visible lids, a clear western walk and a continuous fence at 七街',()=>{
  assert.equal(bs.laneIron.nv,16);
  assert.equal(bs.iron.nv,8);
  for(const b of Object.values(bs))for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    check(x,z);
    assert.ok(Number.isFinite(y));
  }
  for(const b of [bs.iron,bs.laneIron])for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    const h=b===bs.iron?W.roadY(W.roads[8].c):palmRowLift(x,z);
    assert.ok(Math.abs(y-W.ground(x,z)-h-.012)<1e-5);
  }
  for(let z=-342;z< -278.3;z+=.1){
    const x=-167.725;
    assert.equal(palmRowLift(x,z),.089);
    assert.equal(palmRowLift(W.at(W.roads[7],280)[0],z),0);
    for(const [u,v,w,d] of solid)
      assert.ok(Math.max(Math.abs(u-x)-w/2,Math.abs(v-z)-d/2)>.93);
    if(z< -293.2)assert.ok(solid.some(([u,v,w,d])=>Math.abs(u+170.62)<w/2&&Math.abs(v-z)<=d/2+1e-7));
  }
});

for(const compact of [true,false])test('all 184 tyre contacts on the fitted parking aprons, compact='+compact,()=>{
  const scene=new T.Scene(),all=W.roads.slice();
  for(const k of ['road','lane','kerb','pave','plain','paint'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,all[7],all[8]);
    W.makeRoads([],compact);
    palmRow({...W,box(){},cyl(){},solid(){},buf:(k,x,z)=>W.mats[k]?W.buf(k,x,z):new W.Buf()});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...all)}
  const a=cars.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const m=new Float32Array(a.length*16),tyres=[];
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,i*16);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  assert.equal(tyres.length,184);
  for(const [i,t] of tyres.entries()){
    assert.ok(Math.abs(t.y-y[i])<.006);
    assert.ok(Math.abs(y[i]-W.ground(t.x,t.z)-.124)<.006);
  }
});
