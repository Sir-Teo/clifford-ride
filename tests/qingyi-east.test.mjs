import {dutyBoard,dutyX,eastArmFind} from '../qingyi-east.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {eastArmDrive,eastArm,drums,eastArmDrums,eastArmLift,eastArmLane,eastArmPalms,eastArmPlan} from '../qingyi-east.js';
import {qingyiSixth} from '../qingyi-sixth.js';
import {seg,cruiseRoad,roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';
import {motorRoad} from '../traffic-turns.js';
import {roadFollower} from '../follower.js';
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {humpField} from '../speed-humps.js';
import {qiNorthTables} from '../qingyi-north.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[78],{cars}=D.eastArm;
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[6][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z),[x,z].join());
const trees=D.items.filter(([x,z,k])=>k<4&&x>=-2790&&x<=-1860&&z>=-2640&&z<=-2350);
const fronts=[370,371,372,409,419,420].map(i=>W.pts(data.buildings[i][4]));

test('the divided forecourt stays behind the 青怡居 gate, with all six entrances open',()=>{
  for(const x of [-283,-186])for(const z of [-266,-233]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>289);
  }
  assert.equal(eastArmPlan(D,new Set()),D);
  assert.equal(eastArmPlan(data,new Set()),data);
  assert.ok(eastArm(r)&&!eastArm({...r,w:6}));
  assert.equal(cars.length,26);
  assert.equal(cars.filter(t=>D.qiBays.paint.has(t)).length,20);
  const occupied=obstructedParking(D.items),{roadH}=roadIndex(roads);
  for(const [X,Z,,a] of cars){
    const x=X/10,z=Z/10;
    assert.equal(occupied(X,Z),false);
    assert.ok(!blocksTravelLane(x,z,roadH,a/100));
    for(const u of [-1.2,1.2])for(const v of [-2.6,2.6]){
      inside(x+u,z+v);
      assert.equal(eastArmLift(x+u,z+v),.143);
      assert.ok(W.roadGap(x+u,z+v)>.8);
    }
    for(const [a,b] of trees)assert.ok(Math.abs(a-X)>14||Math.abs(b-Z)>32);
    for(const u of [-253.35,-253.1,-226.05,-225.75,-202.6,-202.4])assert.ok(Math.abs(x-u)>3.25);
  }
  for(const x of [-253.25,-225.9,-202.5])for(const side of [-1,1])
    for(const dx of [-1.65,0,1.65])for(const dz of [1,3,5.55])
      assert.equal(eastArmLift(x+dx,(side>0?-243.78:-254.85)+side*dz),.116);
  const palms=eastArmPalms();
  assert.equal(palms.length,17);
  for(const {x,z} of [...palms,...trees.map(([X,Z])=>({x:X/10,z:Z/10}))]){
    inside(x,z);
    assert.equal(eastArmLift(x,z),0,[x,z].join());
    for(const p of fronts)assert.ok(!W.inside(p,x,z));
  }
});

test('both scooter and pedestrian lines pass the divider, gate motors and stationary cars',()=>{
  const walls=[],parts=[],laneCars=D.items.filter(([x,z,k])=>k===4&&x>=-2760&&x<=-1420&&z>=-2640&&z<=-2350);
  const site={...W,walls,box(){},buf:()=>new W.Buf(),sign(){},canopyLamps:[],
    cyl(){},ball(){},at:(...p)=>p,put:(...p)=>parts.push(p),
    solid:(x,z,w,d)=>walls.push([x-w/2,z,x+w/2,z],[x,z-d/2,x,z+d/2])};
  eastArmDrums(site);
  assert.equal(parts.length,drums.length*7);
  assert.equal(new Set(parts.map(p=>p[1])).size,7);
  assert.equal(parts.reduce((n,p)=>n+p[1].index.count/3,0),144*drums.length);
  for(const [i,x] of drums.entries()){
    let bottom=-.021,radius=.266;
    for(const [j,[m,g,[u,y,z],c,trim]] of parts.slice(i*7,i*7+7).entries()){
      assert.ok(m==='metal'&&x===u&&z===-249.5&&trim===(j>=3));
      inside(x+radius,z+radius);
      const h=y-W.ground(x,z)-.13;
      if(j===2||j===6){
        assert.ok(g instanceof T.CircleGeometry&&g.parameters.radius===radius);
        assert.ok(Math.abs(h-bottom)<1e-6&&g.attributes.normal.getY(0)>.999);
      }else{
        const p=g.parameters;
        assert.ok(p.openEnded&&p.radiusBottom===radius&&Math.abs(h-p.height/2-bottom)<1e-6);
        bottom+=p.height;
        radius=p.radiusTop;
      }
    }
    assert.ok(Math.abs(bottom-.611)<1e-6);
  }
  qingyiSixth(site);
  assert.equal(motorRoad(r),false);
  const table=qiNorthTables(roads,[]).find(t=>t.r===r),lift=humpField([table]);
  const flat=[...trees,...eastArmPalms().map(p=>[10*p.x,10*p.z,1])];
  for(const walk of [true,false])for(const side of [-1,1]){
    let last;
    for(let d=0;d<=r.len;d+=.125){
      const [x,z,u,v]=eastArmLane(r,d,side,side,walk);
      assert.ok(u*side>.54&&Math.abs(Math.hypot(u,v)-1)<1e-6);
      if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.216);
      last=[x,z];
      for(const [a,b,c,e] of walls)
        assert.ok(seg(x,z,[a,b],[c,e])[0]>(walk?.62:1.14),[x,z,a,b].join());
      for(const [X,Z,,angle] of laneCars){
        const c=Math.cos(angle/100),s=Math.sin(angle/100),A=x-X/10,B=z-Z/10;
        assert.ok(Math.abs(A*c-B*s)>1.57||Math.abs(B*c+A*s)>3.04,[x,z,X,Z].join());
      }
      for(const [X,Z] of flat)assert.ok(Math.hypot(x-X/10,z-Z/10)>.74);
      if(x> -276&&x< -186)assert.ok(eastArmLift(x,z)||W.roadGap(x,z)<0);
    }
    if(!walk){
      const [x,z]=eastArmLane(r,table.d,side,side,walk);
      assert.ok(lift(x,z)>.049);
    }
  }
});

test('the map walker and Cruise keep the existing junctions at both ends of 六街',()=>{
  const map=restoreMap(structuredClone(baked));
  assert.deepEqual(map.roads[78],r);
  assert.deepEqual([r.p[0],...r.p.slice(-2)],W.pts(data.roads[78][5]));
  const {nearRoad}=roadIndex(map.mapRoads),advance=roadFollower(roads);
  for(const dir of [1,-1]){
    const start=dir>0?0:r.len,f={r,d:start,dir},to=dir>0?594:68;
    assert.ok(advance(f,r.len+.02,q=>cruiseRoad(q)&&q.i===to,()=>.9));
    assert.equal(f.r.i,to);
    const [x,z,dx,dz]=W.at(r,start+dir);
    const bike=mapBike(map,nearRoad,{x,z,h:Math.atan2(dx*dir,-dz*dir)});
    for(let j=0;j<Math.ceil(r.len/(.05*1.8))&&bike.dist<r.len-3;j++){
      const [a,b]=W.at(r,start+dir*(bike.dist+3));
      bike.step(.05,1,0,Math.atan2(a-bike.x,bike.z-b));
      if(bike.x>=-260&&bike.x<=-200)assert.ok(bike.z> -248.5&&bike.z< -245);
    }
    assert.ok(bike.dist>r.len-3);
  }
});

for(const compact of [false,true])test('all 104 tyres and the kettle approach bar have paved support '+(compact?'in compact':'in full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z,,s] of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    X.push(.1*x+u*Math.cos(s/100)+v*Math.sin(s/100));
    Z.push(.1*z-u*Math.sin(s/100)+v*Math.cos(s/100));
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  // A transverse mark on the flared part of 78, clear of circular road 68.
  const ends=[];
  scene.traverse(({geometry:g,material:m})=>{
    if(m!==W.mats.paint)return;
    const points=g.attributes.position;
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),z=points.getZ(i);
      if(x< -277.5||x> -275||z< -246||z> -241)continue;
      assert.ok(Math.abs(points.getY(i)-W.ground(x,z)-.139)<.003);
      ends.push(z);
    }
  });
  assert.ok(ends.length>=4&&Math.max(...ends)-Math.min(...ends)>4);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.143)<.016,[i,X[i],Z[i],y]);
});

test('the folding notice stays on the divider and both carriageways pass its feet',()=>{
  const calls=[],walls=[],face={rotation:{}};
  dutyBoard({...W,box(){},sign:(...s)=>{calls.push(s);return face},solid:(...s)=>walls.push(s)});
  assert.equal(calls.length,1);
  assert.equal(calls[0][0],'执勤点');
  assert.ok(face.rotation.x<-.3&&face.rotation.x>-.4);
  const [[x,z,w,l]]=walls;
  assert.equal(x,dutyX);
  assert.ok(x+w/2<drums[0]-.28);
  for(const i of [-1,1])for(const j of [-1,1]){
    inside(x+i*w/2,z+j*l/2);
    assert.equal(eastArmLift(x+i*w/2,z+j*l/2),.13);
  }
  const d=r.L[4]+x-r.p[4][0];
  for(const dir of [-1,1]){
    const [u,v]=eastArmLane(r,d,dir,dir,false);
    assert.ok(Math.abs(u-x)<.01&&Math.abs(v-z)>2.3);
  }
  assert.equal(cars.filter(t=>D.qiBays.paint.get(t)?.samplePaint).length,5);
});

test('the two versions of the speed table discovery and the cat have dry off-road positions',()=>{
  for(const [k,x,z] of [['claypot',-259.286,-251.6],['erhu',-265.915,-251.6],['sit',-194.757,-250.659]]){
    const [u,v]=eastArmFind(k,x,z);
    inside(u,v);
    assert.ok(Math.hypot(x-u,z-v)<7.5);
    assert.equal(eastArmFind(k,u,v),undefined);
    for(const dx of [-.64,0,.64])for(const dz of [-.64,0,.64])assert.equal(eastArmLift(u+dx,v+dz),0);
    for(const [X,Z,t] of D.items)assert.ok(Math.hypot(X/10-u,Z/10-v)>(t===4?3.7:.94));
  }
  assert.equal(eastArmFind('erhu',0,0),undefined);
});

test('cars can follow the inbound channel beyond the starting apron without using garden paths',()=>{
  for(let x=-271;x<=-168;x+=.25){
    assert.ok(eastArmDrive(x,-252.1),'inbound lane at '+x);
    assert.equal(eastArmDrive(x,-257.6),false);
    assert.equal(eastArmDrive(x,-241.4),false);
  }
  for(const t of cars)assert.equal(eastArmDrive(t.x,t.z),false);
  assert.equal(eastArmDrive(-168,-255.1),false);
  assert.equal(eastArmDrive(-166,-252.1),false);
  assert.equal(eastArmDrive(-280,-246),false);
});
