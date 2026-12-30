import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {entryPlan,entryApron,entryBay,entryRoof,entryLane,entryTable} from '../qingyi-entry.js';
import {entryBooth} from '../qingyi-booth.js';
import {qiParking} from '../qingyi-south.js';
import {seg,cruiseRoad,roadIndex,blocksTravelLane} from '../navigation.js';
import {roadFollower} from '../follower.js';
import {motorRoad} from '../traffic-turns.js';
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[479],estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' against '+b);

test('the open gate and relocated parking stay on the green side of the estate',()=>{
  for(const x of [-375,-296])for(const z of [36,95]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>400);
  }
  const old=qiParking(data),now=entryPlan(old);
  assert.equal(entryPlan(now),now);
  const stale={...old,bays:old.bays.filter(([x])=>x!==-3103)};
  assert.equal(entryPlan(stale),stale);
  const incompatible={...old,roads:old.roads.with(479,old.roads[479].with(1,7.4))};
  assert.equal(entryPlan(incompatible),incompatible);
  assert.equal(now.items.length,old.items.length);
  assert.equal(now.bays.length,old.bays.length-5);
  for(const [i,t] of now.items.entries())if(t!==old.items[i])for(const [x,z] of [old.items[i],t]){
    assert.ok(x>=-3750&&x<=-2960&&z>=360&&z<=950);
  }
  const cars=D.qiEntry.cars;
  assert.equal(cars.length,8);
  for(const [X,Z,,a] of cars){
    assert.ok(D.items.some(([x,z,k])=>x===X&&z===Z&&k===4));
    assert.ok(!blocksTravelLane(X/10,Z/10,roadH,a/100));
    for(const [x,z,k] of D.items)if(k<4)assert.ok(Math.abs(x-X)>14||Math.abs(z-Z)>28);
    for(const s of [-1,1])for(const t of [-1,1])
      assert.ok(entryBay(X/10+s*1.13,Z/10+t*2.58));
  }
  for(const [x,z,k] of D.items)if(k<=4)assert.ok(!entryApron(x/10,z/10),[x,z,k].join());
});

test('the moving bikes split around the island and walkers keep outside both raised arms',()=>{
  const walls=[],boxes=[],batch=new W.Buf();
  const site={...W,walls,box:(...row)=>boxes.push(row),V:(...p)=>new Vector3(...p),
    cyl(){},beam(){},buf:()=>batch,solid:(x,z,w,d)=>walls.push([x-w/2,z,x+w/2,z],[x,z-d/2,x,z+d/2])};
  entryBooth({...site,D:{}});
  assert.equal(boxes.length,0);
  entryBooth(site);
  assert.ok(boxes.length>130&&walls.length>20);
  const arms=boxes.filter(([m,,,,w])=>m==='white'&&w===.091);
  assert.equal(arms.length,2);
  const red=W.lin('#a74537').map(v=>Math.floor(v*32768));
  for(const [,x,y,z,w,h,d] of arms){
    const faces=[0,0];
    for(let i=0;i<batch.nv;i++){
      if(!red.every((v,j)=>batch.C[4*i+j]===v))continue;
      const [u,b,t]=batch.P.subarray(3*i,3*i+3);
      if(Math.abs(u-x)>.1)continue;
      assert.ok(Math.abs(u-x)<w/2&&b>y&&b<y+h);
      assert.ok(Math.abs(t-z)>d/2&&Math.abs(t-z)<d/2+.003);
      faces[+(t>z)]++;
    }
    assert.deepEqual(faces,[16,16]);
  }
  for(const [,x,y,z] of boxes)assert.ok(W.inside(estate,x,z)&&Number.isFinite(y));
  for(let i=0;i<batch.nv;i++){
    const [x,y,z]=batch.P.subarray(i*3,i*3+3);
    assert.ok(x> -325&&x< -302&&z>=60&&z<77&&Number.isFinite(y)&&W.inside(estate,x,z));
  }
  assert.equal(motorRoad(r),false);
  for(const dir of [-1,1])for(const side of [dir,-dir])for(const walk of [false,true]){
    if(!walk&&side!==dir)continue;
    let last;
    for(let d=0;d<r.len;d+=.15){
      const [x,z,tx,tz]=entryLane(r,d,dir,side,walk);
      close(Math.hypot(tx,tz),1);
      assert.ok(-tz*dir>.94);
      if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.21);
      if(z<84.5)assert.ok(entryApron(x,z));
      for(const [a,b,c,e] of walls)
        assert.ok(seg(x,z,[a,b],[c,e])[0]>(walk?.84:1.38),[x,z,a,b].join());
      last=[x,z];
    }
  }
  const table=entryTable(r,[]),lift=humpField([table]);
  assert.equal(entryTable(r,[[table.x,table.z,4]]),undefined);
  for(let x=-319;x< -308;x+=.25)close(lift(x,52.1),.05);
});

test('the fitted route joins 青怡路 and its circle. The map walker reaches both ends beside the booth',()=>{
  const map=restoreMap(structuredClone(baked));
  assert.ok(map.D.sitePlans.some(([k,p])=>k==='gate'&&p.join()===entryRoof.join()));
  assert.deepEqual(map.roads[479],r);
  const {nearRoad}=roadIndex(map.mapRoads);
  const advance=roadFollower(roads);
  for(const dir of [1,-1]){
    const start=dir>0?0:r.len,from=dir>0?85:574,to=dir>0?574:85;
    assert.deepEqual(r.p[dir>0?0:r.p.length-1],roads[from].p.at(-1));
    const f={r,dir,d:start};
    assert.ok(advance(f,r.len+.02,q=>cruiseRoad(q)&&q.i===to,()=>.2));
    assert.equal(f.r.i,to);
    const [x,z,dx,dz]=W.at(r,start+dir);
    const bike=mapBike(map,nearRoad,{x,z,h:Math.atan2(dx*dir,-dz*dir)});
    for(let j=0;j<Math.ceil(r.len/(.05*1.8))&&dir*(bike.z-(dir>0?40.55:88.1))>0;j++){
      const [a,b]=W.at(r,start+dir*(bike.dist+3));
      bike.step(.05,1,0,Math.atan2(a-bike.x,bike.z-b));
      if(bike.z<75&&bike.z>65)assert.ok(bike.x< -316);
    }
    assert.ok(bike.dist>47&&bike.dist<53);
  }
});

test('the clipped booth hedge has a continuous graded curb at the apron',()=>{
  const faces=[],buf=m=>({quad(...args){if(m==='plain'&&args[0][2]>70.8)faces.push(args)}});
  entryBooth({...W,buf,walls:[],V:(...p)=>new Vector3(...p),
    box(){},beam(){},cyl(){},solid(){}});
  const rim=faces.filter(([p])=>p[1]-W.ground(p[0],p[2])<.26);
  assert.equal(rim.length,26);
  for(let j=0;j<rim.length;j+=2){
    const [a,b,c,d,n]=rim[j],[e,f,g,h]=rim[j+1];
    const next=rim[(j+2)%rim.length],cap=rim[(j+3)%rim.length];
    assert.deepEqual([d,c,f],[next[0],next[1],cap[0]]);
    assert.deepEqual([g,h],[c,b]);
    close(Math.hypot(...n),1);
    for(const [i,[x,y,z]] of [a,b,c,d,e,f].entries()){
      assert.ok(entryApron(x,z));
      close(y-W.ground(x,z),i===0||i===3 ? .09 : .255);
    }
  }
});
