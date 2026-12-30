import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {villaCourtPlan,villaCourtGarden,villaCourtLift,villaCourtDrive} from '../kornville-court.js';
import {southRail} from '../kangyi-stone.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH,nearRoad}=roadIndex(roads);
const {innerCars}=D.kornvilleEntry,estate=W.pts(data.estate[0]);
const blocks=[],solids=[],meshes={};
villaCourtGarden({...W,solid:(...p)=>solids.push(p),box:(...p)=>blocks.push(p),buf:k=>meshes[k]??=new W.Buf()});
const inside=(x,z)=>assert.ok(x>=-530&&x<=-480&&z>=535&&z<=615&&W.inside(estate,x,z),[x,z].join());

test('the iron gate closes the full interval and the rails continue from the pool',()=>{
  for(const x of [-530,-480])for(const z of [535,615]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>291);
  }
  for(const [,x,y,z,w,h,d,c,t=0] of blocks)
    for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])inside(x+a*Math.cos(t)+b*Math.sin(t),z+b*Math.cos(t)-a*Math.sin(t));
  for(const b of Object.values(meshes))for(let i=0;i<b.nv;i++)inside(b.P[i*3],b.P[i*3+2]);
  assert.deepEqual(roads[1097].p.at(-1),[-514.2,592]);
  assert.deepEqual(solids.find(q=>q[3]>4),[-502.74,592,.168,5.04]);
  const rails=solids.filter(q=>q[3]===.455);
  assert.equal(rails.length,16);
  let x=-500.91,z=southRail+5*4.081;
  for(const [a,b,w,d,t] of rails){
    if(b>592&&z<592){
      assert.ok(Math.hypot(x+502.74,z-589.48)<.001);
      z=594.52;
    }
    const u=w/2*Math.cos(t),v=-w/2*Math.sin(t);
    assert.ok(Math.hypot(a-u-x,b-v-z)<.001);
    x=a+u;z=b+v;
    assert.ok(nearRoad(x,z).e>4);
  }
  assert.ok(Math.hypot(x+502.74,z-610.91)<.001);
  assert.equal(villaCourtLift(-502.72,592),0);
  assert.equal(villaCourtLift(-502.75,592),.115);
});

test('four private cars stay inside the piers without obstructing the turning pad or the planted verge',()=>{
  assert.equal(villaCourtPlan(D),D);
  const occupied=obstructedParking(D.items);
  assert.deepEqual(innerCars.map(t=>D.qiBays.paint.get(t).parkModel),[2,0,1,0]);
  for(const car of innerCars){
    const [X,Z,,angle]=car;
    assert.equal(D.items.filter(t=>t===car).length,1);
    assert.ok(!occupied(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,angle/100));
    for(const u of [-1.25,1.25])for(const v of [-2.6,2.6]){
      const x=X/10+u,z=Z/10+v;
      inside(x,z);
      assert.ok(x< -504&&nearRoad(x,z).e>6);
      assert.equal(villaCourtLift(x,z),.115);
    }
  }
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads));
  for(const {x,z,k} of plants)if(x>=-516&&x<=-498&&z>=546&&z<612){
    assert.equal(villaCourtLift(x,z),0);
    if(k<2)for(const [a,b,w,d,t=0] of solids){
      const u=Math.abs((x-a)*Math.cos(t)-(z-b)*Math.sin(t));
      const v=Math.abs((x-a)*Math.sin(t)+(z-b)*Math.cos(t));
      assert.ok(Math.hypot(Math.max(0,u-w/2),Math.max(0,v-d/2))>.55,[x,z].join());
    }
  }
});

test('the K/L return beside 5号站 stays on the private side of the fence',()=>{
  const {stopCars}=D.kornvilleEntry;
  assert.equal(stopCars.length,2);
  assert.deepEqual(roads[1098].p.at(-1),[-514.2,657.6]);
  const blocked=obstructedParking(D.items);
  for(const car of stopCars){
    const [x,z,,heading]=car;
    assert.ok(D.items.includes(car)&&!blocked(x,z));
    assert.ok(!blocksTravelLane(x/10,z/10,roadH,heading/100));
    for(const dx of [-1.22,1.22])for(const dz of [-2.6,2.6]){
      const u=x/10+dx,v=z/10+dz;
      assert.ok(u< -504.56&&u> -507.6&&W.inside(estate,u,v));
      assert.equal(villaCourtLift(u,v),.115);
    }
  }
  for(let z=655;z<693;z+=.2)assert.equal(villaCourtLift(-503.6,z),0);
  const plants=D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  for(const {x,z} of plants.concat(kangyiTrees(D.kangyi.sites,roads)))
    if(z>650&&z<695)assert.equal(villaCourtLift(x,z),0,[x,z].join());
});

for(const compact of [true,false])test('I/J and K/L returns and all 24 tyre positions follow the '+(compact?'compact':'full')+' mesh',()=>{
  const X=[],Z=[],scene=new T.Scene();
  function probe(x,z){X.push(x);Z.push(z)}
  for(const s of [-.69,0,.69]){
    for(let z=551;z<592;z+=.2)probe(-509.18+s,z);
    for(let x=-514.2;x< -503;x+=.2)probe(x,592+s);
    for(let x=-514.2;x<=-509;x+=.2)probe(x,657.6+s);
    for(let z=657.6;z<=692;z+=.2)probe(-509.18+s,z);
  }
  for(const [x,z] of innerCars.concat(D.kornvilleEntry.stopCars))for(const a of [-.89,.89])for(const b of [-1.61,1.61])probe(x/10+a,z/10+b);
  for(const k of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const x=X[i],z=Z[i],h=villaCourtLift(x,z);
    assert.ok(h>.108&&Math.abs(y-W.ground(x,z)-h)<.021,[x,z,h,y-W.ground(x,z)].join());
  }
});

test('the internal driving strip joins both turns without crossing the rail or joining the pool',()=>{
  for(const [a,b] of [[551,592],[657.6,692]])for(let z=a;z<=b;z+=.2)
    assert.ok(villaCourtDrive(-509,z));
  for(const z of [592,657.6])for(let x=-514.2;x<=-509;x+=.2)
    assert.ok(villaCourtDrive(x,z));
  for(const [x,z] of [[-502,592],[-503.5,657.6],[-509,600],[-509,693],[-509,490],[-512,558]])
    assert.equal(villaCourtDrive(x,z),false);
});
