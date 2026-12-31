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
import {collegeCorner,collegePad,collegeVerge} from '../college-corner.js';
import {southRoad,collegeRoad,collegeStripe} from '../college-road.js';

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
  assert.deepEqual(marks.get(main).filter(d=>d>295&&d<359),[340.1]);
  assert.ok(!zebraCrossings(roads.with(192,{...north,w:10})).get(main).includes(collegeStripe));
  assert.equal(collegeCorner({roads:roads.with(635,null)}),false);
  for(const k of [-1,1])assert.ok(warningStrip(main,collegeStripe,k,W.kerbCuts(D.bays),()=>false));
});

test('the school-side walk turns on the pavement and meets the Gate 2 path at the zebra',()=>{
  const {roadH}=roadIndex(roads);
  const [cx,cz]=W.at(main,collegeStripe);
  const branch=map.walks.find(r=>r.campus==='luyisouth'&&r.p[0][0]<250);
  const path=map.walks.find(r=>r.campus==='xueyuan'&&r.p.some(([x,z])=>
    Math.abs(x-cx)<.01&&Math.abs(z-cz)<main.w));
  const start=path.p.findIndex(([x,z])=>x>244&&z>=56);
  const turn=path.p.findIndex(([x,z])=>x===branch.p[0][0]&&z===branch.p[0][1]);
  assert.ok(start>0&&turn>start);
  assert.ok(Math.abs(path.p[turn+1][0]-cx)<.01&&path.p[turn+1][1]>cz+main.w/2);
  const points=[...path.p.slice(start,turn+1),branch.p[1]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],len=Math.hypot(X-x,Z-z),n=Math.ceil(len/.05);
    for(let j=0;j<=n;j++)for(const offset of [-path.w/2,0,path.w/2]){
      const a=x+(X-x)*j/n+(Z-z)*offset/len,b=z+(Z-z)*j/n-(X-x)*offset/len;
      assert.equal(roadLift(roadH,a,b,W.roadY),W.roadY(5)+.11,[a,b].join());
    }
  }
});

test('the four table centres, both wheel tracks and the open centre are free of crossing paint',()=>{
  for(const [road,lo,hi] of [[main,307.5,349.5],[north,658.5,694.5]]){
    const near=tables.filter(t=>t.r===road&&t.d>lo-12&&t.d<hi+12);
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
  const domes=[],covers=[],rail=[],stops=new W.Buf(),lines=[],posts=[],labels=[],boxes=[],materials=new Map();
  const site={roads,ground,lin:W.lin,V:(...p)=>new T.Vector3(...p),at:(...p)=>p,
    put(m,g,p){
      boxes.push(p);
      if(g.type==='SphereGeometry')domes.push([g,p]);
    },beam(m,a,b,w,h,c){
      if(a.z===93.68)rail.push({a,b,c});
    },ball(){},cyl:(m,...p)=>boxes.push(p),box:(m,...p)=>boxes.push(p),
    solid:(...p)=>posts.push(p),sign:(...p)=>labels.push(p),buf(m,x,z){
      if(m==='iron')return {quad(...p){covers.push(p.slice(0,4))}};
      if(m==='plain'&&x===251&&z===93)return {quad(...p){lines.push(p.slice(0,4))}};
      if(m==='plain'&&x>245)return stops;
      if(!materials.has(m))materials.set(m,new W.Buf());
      return materials.get(m);
    }};
  assert.ok(collegeCorner(site));
  return {lines,posts,labels,boxes,rail,stops,covers,domes};
}
test('the gate, sign brackets and edge posts preserve the side drive and both walking approaches',()=>{
  const {posts,labels,boxes}=build();
  assert.equal(labels.length,5);
  for(const [x,y,z] of boxes)assert.ok(inside(x,z)&&Number.isFinite(y));
  for(const [x,z,w,d] of posts){
    const radius=Math.hypot(w,d)/2;
    assert.ok(inside(x,z)&&W.roadGap(x,z)>-.72);
    assert.ok(x+radius<246.45||x-radius>250.53);
    if(z<84)assert.ok(Math.abs(x-222.8)-radius>2.6);
  }
  assert.ok(collegePad(226.8,78.4)&&!collegePad(224.8,78.4));
  const words=[];
  for(const [,x,y,z,a,w,h,opts] of labels)
    opts.draw(new Proxy({fillText:t=>words.push(t)},{get:(g,k)=>g[k]??(()=>{})}),w*240,h*240);
  assert.equal(words.filter(s=>s==='COLLEGE ROAD').length,2);
  assert.equal(words.filter(s=>s==='学院路').length,2);
  assert.equal(words.filter(s=>s==='20').length,3);
  for(const row of [[231.4,81.6],[231.1,96.6]]){
    const tree={x:row[0],z:row[1],k:0};collegeVerge(tree);
    assert.ok(inside(tree.x,tree.z)&&W.roadGap(tree.x,tree.z)>2.2);
  }
});

test('the east-facing 20 and garden desk stay on the divider beside the side lane',()=>{
  const {posts,labels,boxes}=build();
  const [,x,y,z,yaw,w]=labels.find(([,x,y,z])=>x>226&&x<229&&z>81&&z<82);
  assert.ok(Math.sin(yaw)>.97&&Math.cos(yaw)>0&&w>.6);
  assert.ok(y-ground(x,z)>2.3&&y-ground(x,z)<2.6);
  const desk=posts.find(([x,z])=>collegePad(x,z)&&z>77&&z<78);
  assert.ok(desk&&desk[0]-desk[2]/2>226.3);
  assert.ok(boxes.some(([x,y,z,w])=>x>229&&x<231&&z<81&&w>.5&&y-ground(x,z)>6));
});

test('the camera dome fits the open underside of the white housing',()=>{
  const {domes,boxes}=build();
  assert.equal(domes.length,1);
  const [[g,[x,y,z,,,,scale]]]=domes;
  const housing=boxes.find(([a,,b,r])=>a===x&&b===z&&r===.141);
  assert.ok(housing&&y>housing[1]&&y-housing[1]<.01);
  assert.ok(g.index.count/3<=108);
  const pos=g.attributes.position;
  let min=0;
  for(let i=0;i<pos.count;i++){
    assert.ok(pos.getY(i)<1e-6&&Math.hypot(pos.getX(i),pos.getZ(i))<housing[3]);
    min=Math.min(min,pos.getY(i)*scale[1]);
  }
  assert.ok(Math.abs(min+.114)<.001);
});

test('yellow hatching remains above the sloping road and short of the zebra and table',()=>{
  const {lines,covers}=build();
  assert.equal(lines.length,32);
  assert.equal(covers.length,2);
  for(const rect of covers)for(const [x,,z] of rect)
    assert.ok(x>250.1&&x<256.9&&z>85&&z<89);
  for(const side of [-1,1]){
    const diagonals=lines.filter(([a,,c])=>(a[2]-89)*side>0&&Math.abs(c[2]-a[2])>.5);
    assert.equal(diagonals.length,8);
    for(let i=0;i<8;i+=2){
      const [a,,b]=diagonals[i],[c,,d]=diagonals[i+1];
      assert.ok((a[2]-b[2])*(c[2]-d[2])<0);
      assert.ok(Math.abs(a[0]+b[0]-c[0]-d[0])<.001);
    }
  }
  for(const [a,b,c] of [...lines,...covers]){
    const u=new T.Vector3(...b).sub(new T.Vector3(...a));
    assert.ok(u.cross(new T.Vector3(...c).sub(new T.Vector3(...a))).y>0);
  }
  W.makeRoads(D.bays);
  const {P,I,ni}=W.buf('lane',...main.p[0]),faces=[];
  for(let i=0;i<ni;i+=3){
    if(P[3*I[i]]<245||P[3*I[i]]>262)continue;
    faces.push([0,1,2].map(j=>new T.Vector3().fromArray(P,3*I[i+j])));
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),q=new T.Vector3();
  for(const rect of [...lines,...covers])for(const [x,y,z] of rect){
    assert.ok(x>250.1&&x<256.92&&inside(x,z));
    ray.origin.set(x,y,z);
    assert.ok(faces.some(t=>ray.intersectTriangle(...t,false,q)&&y-q.y<.034));
  }
});

test('the short rail enters the yellow caps and leaves the zebra clear',()=>{
  const {rail,stops,posts}=build();
  assert.equal(stops.ni,8*17*6); // four bands and one top per stop
  assert.equal(rail.length,7);
  for(const [i,{a,b,c}] of rail.entries()){
    assert.equal(c,i%2?'#272929':'#efb527');
    if(i)assert.ok(a.distanceTo(rail[i-1].b)<1e-8);
    assert.ok(a.x>250.53&&b.x>a.x);
  }
  for(const {x,y,z} of [rail[0].a,rail.at(-1).b]){
    const [u,v]=posts.find(([u,v])=>Math.hypot(x-u,z-v)<.1);
    const h=y-ground(u,v)-.15;
    assert.ok(h>.392&&h<.516);
  }
});
