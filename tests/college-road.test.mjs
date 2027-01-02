import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import map from '../data/map.json' with {type:'json'};
import {seg,roadIndex,roadLift} from '../navigation.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';
import {clearTableParking} from '../luyi-tables.js';
import {collegeCorner,collegePad} from '../college-corner.js';
import {collegeFront,frontItems} from '../college-front.js';
import {frontLift,frontCars,frontCut,frontWalk,pathEnd,onFront,frontCovers} from '../college-front-plan.js';
import {southRoad,collegeRoad,collegeStripe,dormGateLift} from '../college-road.js';

W.setData(data);W.prepRoads();
const {D,roads,ground}=W,main=roads[4],north=roads[192],estate=W.pts(D.estate[0]);
const marks=zebraCrossings(roads),points=[];
for(const [r,ds] of marks)for(const d of ds)points.push([...W.at(r,d).slice(0,2),r.w/2]);
const tables=speedHumps(roads,roadIndex(roads).roadH,points),bump=humpField(tables);
const inside=(x,z)=>W.inside(estate,x,z)&&Math.min(...estate.map((p,i)=>seg(x,z,p,estate[(i+1)%estate.length])[0]))>320;
test('both roads meet at the interior junction, with a single zebra on the east arm',()=>{
  assert.ok(southRoad(main)&&collegeRoad(north));
  assert.deepEqual(main.p[3],north.p[5]);
  assert.ok(inside(...main.p[3]));
  assert.deepEqual(marks.get(main).filter(d=>d>295&&d<359),[343.6]);
  assert.ok(!zebraCrossings(roads.with(192,{...north,w:10})).get(main).includes(collegeStripe));
  assert.equal(collegeCorner({roads:roads.with(635,null)}),false);
  // The pictures of 2017 show no tactile tiles at this crossing.
  for(const k of [-1,1])assert.ok(!warningStrip(main,collegeStripe,k,W.kerbCuts(D.bays),()=>false));
});

test('the school-side walk turns on the pavement and meets the Gate 2 path at the zebra',()=>{
  const {roadH}=roadIndex(roads);
  const [cx,cz]=W.at(main,collegeStripe);
  const branch=map.walks.find(r=>r.campus==='luyisouth'&&r.p[0][0]<254);
  const path=map.walks.find(r=>r.campus==='xueyuan'&&r.p.some(([x,z])=>
    Math.abs(x-cx)<.6&&Math.abs(z-cz)<main.w));
  const start=path.p.findIndex(([x,z])=>x>244&&z>=56);
  const turn=path.p.findIndex(([x,z])=>x===branch.p[0][0]&&z===branch.p[0][1]);
  assert.ok(start>0&&turn>start);
  assert.ok(Math.abs(path.p[turn+1][0]-cx)<.6&&path.p[turn+1][1]>cz+main.w/2);
  // The way behind the oval bed, over both shoulders and down 学院路.
  const points=path.p.slice(start,path.p.findIndex(([,z])=>z>126));
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],len=Math.hypot(X-x,Z-z),n=Math.ceil(len/.1);
    for(let j=0;j<=n;j++){
      const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
      if(b<66.2||b>84.03&&b<94.1)continue;
      assert.ok((frontLift(a,b)||dormGateLift(a,b))>.14,[a,b].join());
      assert.ok(solidGap(a,b)>.3,[a,b,solidGap(a,b)].join());
    }
  }
});

test('the four table centres, both wheel tracks and the open centre are free of crossing paint',()=>{
  for(const [road,lo,hi] of [[main,313.5,352.5],[north,655.5,694.5]]){
    const near=tables.filter(t=>t.r===road&&!t.slab&&t.d>lo-12&&t.d<hi+12);
    assert.ok(near.every(t=>t.teeth===-1));
    assert.deepEqual(near.map(t=>t.d),[lo,hi]);
    for(const t of near){
      assert.ok(t.table&&inside(t.x,t.z));
      for(const u of [-1.8,1.8])assert.ok(bump(...t.point(0,u))>.04);
    }
    for(const school of [true,false])for(const [a,b] of laneMarks(road,marks.get(road),school))
      assert.ok(b<lo-.94||a>hi+.94);
  }
  const cars=D.items.filter(t=>t[2]===4).map(([x,z,k])=>({x:x/10,z:z/10,k}));
  for(const t of cars)clearTableParking(t);
  assert.ok(cars.some(t=>t.x===271&&t.z===93)&&cars.some(t=>t.x===234.5&&t.z===57.5));
  assert.ok(!cars.some(t=>t.x>245&&t.x<260&&Math.abs(t.z-89)<5));
});

function build(){
  const posts=[],labels=[],boxes=[],materials=new Map();
  const site={roads,ground,lin:W.lin,V:(...p)=>new T.Vector3(...p),at:(...p)=>p,
    put(m,g,p){boxes.push(p)},beam(){},ball(){},cyl:(m,...p)=>boxes.push(p),box:(m,...p)=>boxes.push(p),
    solid:(...p)=>posts.push(p),sign:(...p)=>labels.push(p),buf(m,x,z){
      if(!materials.has(m))materials.set(m,new W.Buf());
      return materials.get(m);
    }};
  assert.ok(collegeCorner(site));
  return {posts,labels,boxes};
}
test('the gate, sign brackets and edge posts preserve the side drive and both walking approaches',()=>{
  const {posts,labels,boxes}=build();
  assert.equal(labels.length,7);
  for(const [x,y,z] of boxes)assert.ok(inside(x,z)&&Number.isFinite(y));
  for(const [x,z,w,d] of posts){
    const radius=Math.hypot(w,d)/2;
    assert.ok(inside(x,z));
    if(z<84)assert.ok(Math.abs(x-225.8)-radius>2.55,[x,z].join());
  }
  assert.ok(collegePad(229.3,74.4)&&!collegePad(224.8,78.4));
  const words=[];
  for(const [,x,y,z,a,w,h,opts] of labels)
    opts.draw(new Proxy({fillText:t=>words.push(t)},{get:(g,k)=>g[k]??(()=>{})}),w*240,h*240);
  assert.equal(words.filter(s=>s==='COLLEGE ROAD').length,3);
  assert.equal(words.filter(s=>s==='学院路').length,3);
  assert.equal(words.filter(s=>s==='20').length,4);
});

test('the east-facing 20, desk, lamp and mirror stand on the divider beside the side lane',()=>{
  const {posts,labels,boxes}=build();
  const [,x,y,z,yaw]=labels.find(([,x,y,z])=>x>229&&x<231&&z>78&&z<80);
  assert.ok(Math.sin(yaw)>.97&&y-ground(x,z)>2.3&&y-ground(x,z)<2.6);
  assert.ok(posts.some(([x,z])=>collegePad(x,z)&&z>72&&z<73));
  assert.ok(boxes.some(([x,y,z,w])=>x>230&&x<234&&z<81&&w>.5&&y-ground(x,z)>6));
});

const solids=[],walls=[],quads=[];
const front=collegeFront({...W,D,roads,walls,compact:true,mats:{bquTile:1,vergeSprays:1},cv:()=>[{},new Proxy({},{get:()=>()=>{},set:()=>true})],tx:()=>({}),V:(...p)=>new T.Vector3(...p),
  buf:m=>({nv:0,quad:(...q)=>quads.push([m,q]),v(){return this.nv++},tri(){}}),
  box(){},cyl(){},beam(){},ball(){},put(){},sign(){},at:(...p)=>p,
  solid:(...p)=>solids.push(p)});
function solidGap(x,z){
  let gap=9;
  for(const [u,v,w,d] of solids)gap=Math.min(gap,Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-d/2)));
  for(const [a,b,c,d] of walls)gap=Math.min(gap,seg(x,z,[a,b],[c,d])[0]);
  return gap;
}

test('slabs, beds and paint of the frontage lie flat, face up and stay inside the estate',()=>{
  const flat=quads.filter(([,q])=>q[4]?.[1]===1&&q.slice(0,4).every(([x,y,z])=>y-ground(x,z)<.26));
  assert.ok(flat.length>250);
  for(const [m,[a,b,c]] of flat){
    assert.ok(W.inside(estate,a[0],a[2]));
    const n=new T.Vector3(...b).sub(new T.Vector3(...a)).cross(new T.Vector3(...c).sub(new T.Vector3(...a)));
    assert.ok(n.y>-1e-9,[m,...a].join());
  }
});

test('cars of the frontage clear both lanes, the walks, the posts and each other',()=>{
  const cars=front.filter(t=>t.k===4);
  assert.equal(cars.length,frontCars().length);
  for(const t of cars){
    for(const u of [-1,0,1])for(const v of [-1,1]){
      const x=t.x+Math.sin(t.s)*u*2.2+Math.cos(t.s)*v*.85,z=t.z+Math.cos(t.s)*u*2.2-Math.sin(t.s)*v*.85;
      assert.ok(z<84.2||z>93.7,[t.x,x,z].join());
      assert.ok(solidGap(x,z)>.05,[t.x,t.z,x,z].join());
    }
    assert.ok(cars.every(q=>q===t||Math.hypot(q.x-t.x,q.z-t.z)>2.4));
  }
});

test('walkers keep to the strip behind the grass and outside the parked cars',()=>{
  for(let x=184;x<401;x+=.5){
    const s=frontWalk(x,1),n=frontWalk(x,-1),z=89.1+s;
    if(x<222||x>249&&x<400)assert.ok(frontLift(x,z)>=.1&&solidGap(x,z)>.3,[x,z,solidGap(x,z)].join());
    if(n)assert.ok(89.1-n>82.8&&89.1-n<84.2);
  }
  assert.equal(frontWalk(500,1),undefined);
  assert.ok(pathEnd(190)&&pathEnd(300)&&!pathEnd(235));
});

test('round covers lie on the slabs, clear of the planted beds',()=>{
  for(let i=0;i<frontCovers.length;i+=2){
    const x=frontCovers[i],z=frontCovers[i+1];
    assert.ok(onFront(x)&&frontLift(x,z)<.16,[x,z].join());
  }
});

test('old trees and cars leave the strip while later plants keep their variation',()=>{
  const items=D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})),n=[0,1,2].map(k=>items.filter(t=>t.k===k).length);
  frontItems(items,roads);
  for(const k of [0,1,2])assert.equal(items.filter(t=>t.k===k).length+items.filter(t=>t.k===k).reduce((a,t)=>a+(t.ghosts||0),0),n[k]);
  assert.ok(!items.some(t=>t.k<3&&t.x>245&&t.x<404&&t.z>94&&t.z<101));
  assert.ok(items.some(t=>t.k===4&&t.gone));
  assert.ok(items.some(t=>t.k===3&&t.x===227.8));
});
