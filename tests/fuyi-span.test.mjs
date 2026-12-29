import * as T from '../lib/three.module.min.js';
import {parkingHeights} from '../parking-pose.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {exitFurniture} from '../fuyi-span.js';
import {lastTower} from '../fuyi-verge.js';
import {atFuyiBed} from '../fuyi-median.js';
import {courtFurniture} from '../fuyi-mast.js';
import {exitStripes} from '../fuyi-crossings.js';
import {courtPlan,courtLift,courtTower,exitTower,villaTower} from '../fuyi-court.js';
import {roadIndex,seg} from '../navigation.js';
import {roadFollower} from '../follower.js';
import {laneTarget} from '../junction-path.js';
import {turnSpeed,travel} from '../traffic-turns.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {laneMarks} from '../road-markings.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W;
const props=[],plates=[],walls=[],batches={};
const site={...W,box(){},cyl(){},walls,mats:{},buf:k=>batches[k]??=new W.Buf(),
  sign:(_,x,y,z,ry,w,h,opt)=>plates.push([x,z,ry,w,h,opt]),solid:(...q)=>props.push(q)};
exitFurniture(site);

test('the kiosk, stop and no-parking board are on the inside approach, with no poles across the zebra',()=>{
  const estate=W.pts(data.estate[0]);
  for(const x of [-545,-433])for(const z of [332,415]){
    assert.ok(W.inside(estate,x,z));
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>480);
  }
  assert.equal(props.length,14);
  assert.equal(plates.length,2);
  const words=[];
  const g=new Proxy({fillText:t=>words.push(t)},{get:(g,k)=>g[k]??(()=>{})});
  for(const [x,z,a,w,h,opt] of plates)opt.draw(g,w*100,h*100);
  assert.deepEqual(words,['交通要道','禁止停车','NO PARKING','5号站']);
  for(const [x,z,w,h] of props)for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*w/2,b=z+j*h/2;
    assert.ok(W.inside(estate,a,b));
    if(a> -497&&a< -471)assert.ok(Math.abs(b-358.6)>1.6);
  }
  assert.ok(props.some(([x,z,w])=>x< -502&&z<350&&w>1.8));
  const stale={...D,fuyiCourt:null,roads:D.roads.with(461,[5,7.6,1,1,'',D.roads[461][5].with(-1,3546)])};
  assert.equal(courtPlan(stale),stale);
});

test('four towers meet the same twelve wires over the crest and clear every lamp',()=>{
  courtFurniture(site);
  const {fuyiWire:b}=batches;
  assert.equal(b.nv,3*12*24*4);
  for(let i=0;i<b.nv;i+=96){
    const [x,y,z]=b.P.subarray(i*3,i*3+3),[X,Y,Z]=b.P.subarray((i+95)*3,(i+96)*3);
    const [a,c]=i<12*96?[courtTower,exitTower]:i<24*96?[exitTower,villaTower]:[villaTower,lastTower];
    assert.equal(z,a[1]);
    assert.equal(Z,c[1]);
    assert.ok(Math.abs((X-x)-(c[0]-a[0]))<.0001);
    assert.ok(Math.abs((Y-y)-(W.ground(...c)-W.ground(...a)))<.0001);
    if(i>=12*96)assert.deepEqual(b.P.slice(i*3,i*3+3),b.P.slice((i-12*96+95)*3,(i-12*96+96)*3));
    assert.ok(Math.abs((y+Y)*.5-b.P[(i+48)*3+1]-3.38)<.0001);
    for(let j=i;j<i+96;j+=4){
      if(j>i)assert.deepEqual(b.P.slice(3*j,3*j+3),b.P.slice(3*j-3,3*j));
      for(let step=0;step<=10;step++)for(const side of [0,1]){
        const at=k=>b.P[3*(j+side)+k]*(1-step/10)+b.P[3*(j+3-side)+k]*step/10;
        assert.ok(at(0)>-490&&at(0)<-478&&at(1)-W.ground(at(0),at(2))>9.95);
      }
    }
  }
});

test('the corrected zebra meets both carriageways south of the exit and the next table spans both lanes',()=>{
  const marks=zebraCrossings(roads),cross=[];
  for(const [r,ds]of marks)for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
  assert.ok(!marks.has(roads[461]));
  const cut=W.kerbCuts(D.bays);
  for(let x=-487;x< -481;x+=.25){
    assert.equal(courtLift(x,358.6),.148);
    assert.ok(cut(x,358.6,roads[461],.35));
  }
  for(const [i,d] of exitStripes){
    assert.ok(marks.get(roads[i]).includes(d));
    assert.ok(Math.abs(W.at(roads[i],d)[1]-358.6)<.001);
    assert.ok(!laneMarks(roads[i],marks.get(roads[i])).some(([a,b])=>a<d+1.6&&b>d-1.6));
  }
  const all=speedHumps(roads,roadIndex(roads).roadH,cross);
  const rows=all.filter(t=>t.r.i===649&&t.z>390&&t.z<425);
  assert.equal(rows.length,1);
  const [t]=rows,lift=humpField(all);
  assert.ok(t.table&&t.centred&&t.count===12&&Math.abs(t.z-403.46)<.01);
  for(const v of [-3.8,-2,0,2,3.8]){
    assert.equal(lift(...t.point(0,v)),.05);
    assert.equal(lift(...t.point(-2,v)),0);
  }
});

test('the real turn planner clears the booth and boarding area even for an 11.1 m coach',()=>{
  const advance=roadFollower(roads);
  for(const bus of [false,true]){
    const paths=new Set();
    for(const [start,d] of [[461,255],[649,1213],[224,498]])for(const roll of [0,.4,.999]){
      const f={r:roads[start],d,dir:1,sp:6,bus},random=()=>roll,sequence=[start];
      for(let j=0;j<400;j++){
        turnSpeed(f,advance,random);
        const [x,z,c,s]=laneTarget(f),w=bus?1.27:1.02,L=bus?5.55:2.7;
        for(const [X,Z,A,B] of props){
          const dx=X-x,dz=Z-z;
          const u=Math.abs(dx*c+dz*s)-L-(Math.abs(c)*A+Math.abs(s)*B)/2;
          const v=Math.abs(dz*c-dx*s)-w-(Math.abs(s)*A+Math.abs(c)*B)/2;
          assert.ok(Math.max(u,v)>.15,[bus,j,start,x,z,X,Z].join());
        }
        assert.ok(travel(f,.125,advance,random));
        if(sequence.at(-1)!==f.r.i)sequence.push(f.r.i);
      }
      paths.add(sequence.join('-'));
    }
    assert.deepEqual(paths,new Set(['461-649','461-224','649-461-224','649','224']));
  }
});

for(const compact of [true,false])test('the crossover remains continuously supported without a duplicate side-road surface in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  for(let i=0;i<=120;i++)for(let j=0;j<=26;j++){
    X.push(-498+.2*i);
    Z.push(351.12+.2*j);
  }
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  // The 9.4 m compact span bridges a small crest. Check the
  // actual height above the crest and deviations from grade every
  // 20 cm to catch a hole or a sudden step between the ribbons.
  const height=Y.map((y,i)=>y-W.ground(X[i],Z[i]));
  for(const [i,h] of height.entries()){
    assert.ok(h>.1&&h<.16,[X[i],Z[i],h].join());
    if(i%27)assert.ok(Math.abs(h-height[i-1])<.007);
    if(i>=27)assert.ok(Math.abs(h-height[i-27])<.007);
  }
});

test('the roundabout frame sits between the two kerbs, clear of parked vehicles and trunks',()=>{
  const [x,z]=lastTower;
  assert.ok(atFuyiBed(x,z)&&atFuyiBed(x-2.16,z+.52));
  assert.ok(!atFuyiBed(x-3,z)&&!atFuyiBed(x,z+3.3));
  for(const [X,Z,k] of D.items){
    const dx=Math.abs(X/10-x),dz=Math.abs(Z/10-z);
    if(k===4)assert.ok(dx>2.895+1.08||dz>3.23+2.63);
    if(k<3)assert.ok(dx>2.895+.52||dz>3.23+.52,[X,Z,k].join());
  }
  for(const road of [roads[649],roads[224]]){
    const i=road.i===649?road.p.length-1:1;
    assert.ok(seg(x,z,road.p[i-1],road.p[i])[0]>road.w/2+2.895);
  }
});
