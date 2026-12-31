import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {yueLoop,yueParking,yueStopClear,yueStop,yueStopCars,yueCrossing,yueThroat} from '../yue-stop.js';
import {boardingLift,boardingTrees} from '../yue-boarding.js';
import {zebraCrossings} from '../tactile.js';
import {crossingSites} from '../crossing-sites.js';
import {spatialHash,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const r=W.roads[20],estate=W.pts(W.D.estate[0]),cars=yueStopCars(),{roadH}=roadIndex(W.roads);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());

test('the bus bay leaves both ends of the 月明轩 crossing open',()=>{
  assert.ok(yueLoop(r)&&!yueLoop({...r,w:6}));
  assert.ok(zebraCrossings(W.roads).get(r).includes(yueCrossing));
  const things=spatialHash(8),[x,z]=W.at(r,yueCrossing);
  for(const t of cars){
    assert.ok(!blocksTravelLane(t.x,t.z,roadH,t.s));
    things.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
    for(const q of cars)if(t!==q)assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>2.84);
  }
  assert.ok(crossingSites(W.roads,()=>false,things,roadH).get(r).includes(yueCrossing));
  assert.equal(W.D.items.filter(([x,z,k])=>k===4&&yueStopClear({x:x/10,z:z/10,k})).length,6);
  assert.ok(!yueParking(x,z));
  assert.equal(cars.filter(t=>t.x< -950).length,20);
  assert.equal(cars.filter(t=>t.x> -850).length,13);
  for(let d=-2;d<=2;d+=.125){
    const [a,b,u,v]=W.at(r,yueCrossing+d);
    for(const t of [-5.05,5.05])assert.ok(!yueParking(a-v*t,b+u*t,.3));
  }
});

test('the shelter, poster cases, edging, bumpers and priority signs stay inside Qifu',()=>{
  const walls=[],signs=[],parts=[],batches={};
  yueStop({...W,box:(m,x,y,z,w,h,d,c,angle=0)=>{
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    parts.push(c);
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(angle)+j*Math.sin(angle),z-i*Math.sin(angle)+j*Math.cos(angle));
  },buf:m=>batches[m]??=new W.Buf(),solid:(...p)=>walls.push(p),
    cyl:(_,x,y,z)=>inside(x,z),sign:(...args)=>signs.push(args)});
  assert.equal(batches.metal.ni/3,48+4*(12*8+4));
  assert.equal(parts.filter(c=>c==='#235489').length,2);
  // All four poster faces and two bin stamps use single-sided quads.
  const {C,N,nv}=batches.plain;
  const counts=[0,0,0],ink=['#e5d9ad','#c4d4d5'].map(c=>Math.floor(W.lin(c)[0]*32768));
  const [,,du,dv]=W.at(r,r.L[15]-20.65);
  for(let i=0;i<nv;i+=4){
    const k=4*i,index=ink.indexOf(C[k]);
    if(index<0)continue;
    const dot=(N[k]*du+N[k+2]*dv)/127;
    if(index===0){
      assert.ok(Math.abs(dot)>.99);
      counts[dot>0?1:0]++;
    }else{
      assert.ok((N[k]*dv-N[k+2]*du)/127>.99);
      counts[2]++;
    }
  }
  assert.deepEqual(counts,[10,10,26]);
  // The lid stays on the approach slab and clear of the planted kerb.
  const lid=batches.laneIron;
  assert.equal(lid.nv,4);
  for(let i=0;i<4;i++){
    const [x,y,z]=lid.P.subarray(i*3,i*3+3);
    assert.ok(yueThroat(x,z));
    assert.ok(Math.abs(y-W.ground(x,z)-.138)<.002);
  }
  // Each of the seven exposed planting faces meets the following
  // section at both heights. Test all fifteen seams around the nose.
  const leaves=batches.hedge;
  assert.equal(leaves.ni,16*7*6);
  for(let i=0;i<15*7;i++){
    const p=k=>leaves.P.subarray(k*3,k*3+3);
    assert.deepEqual(p(4*i+1),p(4*i+28));
    assert.deepEqual(p(4*i+2),p(4*i+31));
  }
  assert.equal(signs.length,3);
  const [label,x,,z,angle]=signs.shift();
  assert.deepEqual(label,['邨巴通道','请勿泊车']);
  const [a,b,u,v]=W.at(r,r.L[15]-25);
  assert.ok(u*Math.sin(angle)+v*Math.cos(angle)>.999);
  assert.ok(Math.abs((z-b)*u-(x-a)*v-3.34)<.01);
  assert.ok(Math.abs(signs[0][4]+Math.PI-signs[1][4])<.001);
  for(const {P,nv} of Object.values(batches))
    for(let i=0;i<nv;i++)inside(P[3*i],P[3*i+2]);
  const [X,Z,tx,tz]=W.at(r,511.5);
  for(const [x,z] of walls){
    inside(x,z);
    if(W.roadGap(x,z)<0){
      assert.ok(Math.abs((x-X)*tx+(z-Z)*tz)<2.5);
      assert.ok((z-Z)*tx-(x-X)*tz>3);
    }
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' paved bays support four tyre positions and stay clear of the travel lane',()=>{
  const scene=new T.Scene(),materials={};
  for(const m of ['road','lane','kerb','pave','paint','plain','laneIron','metal','hedge'])materials[m]=W.mats[m]=new T.MeshBasicMaterial();
  const others=W.roads.slice();
  try{
    W.roads.splice(0,W.roads.length,r);
    W.makeRoads([],compact);
    for(const [s,t] of [[507.26,1.57],[514.39,-2.37]]){
      const [a,b,u,v]=W.at(r,s),x=a-v*t,z=b+u*t;
      const {P,nv}=W.buf('laneIron',x,z);
      let corners=0;
      for(let i=0;i<nv;i++){
        const X=P[i*3]-x,Z=P[i*3+2]-z;
        if(Math.hypot(X,Z)>.72)continue;
        inside(X+x,Z+z);
        assert.ok(Math.abs(X*u+Z*v)<.55&&Math.abs(Z*u-X*v)<.47);
        corners++;
      }
      assert.ok(corners>=4&&corners<=48);
    }
    yueStop({...W,roads:others,cyl(){},solid(){},sign(){},box(){}});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...others)}
  const X=[],Z=[];
  for(const {x,z,s} of cars)for(const i of [-1.42,1.42])for(const j of [-.84,.84]){
    const a=x+Math.sin(s)*i+Math.cos(s)*j,b=z+Math.cos(s)*i-Math.sin(s)*j;
    assert.ok(yueParking(a,b));
    assert.ok(W.roadGap(a,b)>.9);
    X.push(a);Z.push(b);
  }
  const heights=parkingHeights(X,Z,scene,materials,W.ground);
  for(let i=0;i<X.length;i++){
    const err=heights[i]-W.ground(X[i],Z[i])-.126;
    assert.ok(Math.abs(err)<.054,[X[i],Z[i],err].join());
  }
});

test('the lamp, boarding path, clipped shrubs and fence leave the stop open',()=>{
  const walls=[],shrubs=[],canopyLamps=[],batches={};
  yueStop({...W,box(){},cyl(){},sign(){},canopyLamps,ball:(...p)=>shrubs.push(p),
    solid:(...p)=>walls.push(p),buf:m=>batches[m]??=new W.Buf()});
  assert.equal(shrubs.length,2);
  assert.equal(canopyLamps.length,1);
  const [a,b,u,v]=W.at(r,r.L[15]-20);
  const point=(s,t)=>[a+(s+20)*u-v*t,b+(s+20)*v+u*t];
  for(const {x,z} of boardingTrees()){
    inside(x,z);
    assert.ok(W.roadGap(x,z)>4&&!boardingLift(x,z));
  }
  for(const [,x,,z] of shrubs)inside(x,z);
  const lamp=canopyLamps[0];
  assert.ok(lamp.h>7&&lamp.h<8);
  inside(lamp.x,lamp.z);
  for(const [s,t] of [[-34.44,7],[-8.76,7],[-20,3.8],[-20,7.97]])assert.equal(boardingLift(...point(s,t)),0);
  for(let s=-31;s< -12;s+=.125)for(const t of [6.48,7,7.4]){
    const [x,z]=point(s,t);
    assert.ok(boardingLift(x,z)>.24);
    for(const [X,Z,w,d,yaw=0] of walls){
      const U=(x-X)*Math.cos(yaw)-(z-Z)*Math.sin(yaw);
      const V=(x-X)*Math.sin(yaw)+(z-Z)*Math.cos(yaw);
      assert.ok(Math.abs(U)>w/2+.32||Math.abs(V)>d/2+.32);
    }
  }
  const {P,nv}=batches.pave;
  assert.ok(nv>=4*138);
  for(let i=0;i<nv;i++){
    // Nudge off the outer rectangle to sidestep single-precision storage.
    const x=P[i*3],z=P[i*3+2],s=(x-a)*u+(z-b)*v-20,t=(z-b)*u-(x-a)*v;
    const p=point(s+.0001*Math.sign(-20-s),t+.0001*Math.sign(5.3-t));
    assert.ok(Math.abs(P[i*3+1]-W.ground(x,z)-boardingLift(...p))<.00006);
  }
});

test('both frames meet the arch and the timetable ink faces the waiting area',()=>{
  const parts=[],batches={};
  yueStop({...W,box:(...b)=>parts.push(b),buf:m=>batches[m]??=new W.Buf(),solid(){},cyl(){},sign(){}});
  const poles=parts.filter(b=>b[4]===.067&&b[6]===.079);
  const {P,I}=batches.metal;
  const vertex=i=>new T.Vector3().fromArray(P,3*I[i]);
  assert.equal(poles.length,4);
  for(const [,x,y,z,,height] of poles){
    const ray=new T.Ray(new T.Vector3(x,y,z),new T.Vector3(0,1,0));
    const hits=[];
    for(let i=0;i<48*3;i+=3){
      const hit=ray.intersectTriangle(vertex(i),vertex(i+1),vertex(i+2),false,new T.Vector3());
      if(hit)hits.push(hit.y);
    }
    assert.equal(hits.length,2);
    assert.ok(y+height<=hits[0]&&y+height>=hits[1],String(y+height-hits[1]));
  }
  const {C,N,nv}=batches.plain;
  let lines=0;
  const [,,u,v]=W.at(r,r.L[15]-20.65);
  for(let i=0;i<nv;i+=4)if(C[4*i]===Math.floor(W.lin('#758679')[0]*32768)){
    assert.ok((N[4*i]*v-N[4*i+2]*u)/127>.99);
    lines++;
  }
  assert.equal(lines,15);
});

test('the four continuous hoops have only end caps and the planted pocket stays beside the frame',()=>{
  const batches={},walls=[],parts=[];
  yueStop({...W,box:(...p)=>parts.push(p),buf:m=>batches[m]??=new W.Buf(),
    solid:(...p)=>walls.push(p),cyl(){},sign(){}});
  const {nv,P,N}=batches.metal;
  const sheet=2*2*13;
  assert.equal(nv,sheet+4*4*(12*4+2));
  for(let i=0;i<48*3;i+=3){
    const {I}=batches.metal;
    const read=j=>new T.Vector3().fromArray(P,3*I[i+j]);
    const normal=read(1).sub(read(0)).cross(read(2).sub(read(0))).normalize();
    for(let j=0;j<3;j++)assert.ok(normal.dot(new T.Vector3().fromArray(N,4*I[i+j]).normalize())>.99);
  }
  for(let i=sheet;i<nv;i+=4){
    const read=j=>new T.Vector3().fromArray(P,(i+j)*3);
    const normal=read(1).sub(read(0)).cross(read(3).sub(read(0))).normalize();
    assert.ok(normal.dot(new T.Vector3().fromArray(N,i*4).normalize())>.999);
  }
  const [,x,,z,w,,d,,yaw]=parts.find(p=>p[7]==='#726c5b');
  assert.ok(walls.some(([X,Z,W,D])=>X===x&&Z===z&&W===w&&D===d));
  const [a,b,u,v]=W.at(r,r.L[15]-20.65);
  for(const i of [-w/2,w/2])for(const j of [-d/2,d/2]){
    const X=x+i*Math.cos(yaw)+j*Math.sin(yaw),Z=z-i*Math.sin(yaw)+j*Math.cos(yaw);
    assert.ok(boardingLift(X,Z)>.26);
    assert.ok((X-a)*u+(Z-b)*v>1.58);
    assert.ok((Z-b)*u-(X-a)*v<5.86);
  }
});

test('the uphill verge chain joins both striped posts and leaves the footway clear',()=>{
  const links=[],posts=[],walls=[];
  yueStop({...W,box:(m,x,y,z,w,h,d,c,angle,rx)=>{
    if(w===.086&&h===.157)posts.push([x,z]);
    if(w!==.033||h!==.034)return;
    links.push([-1,1].map(i=>[x+i*d/2*Math.sin(angle)*Math.cos(rx),
      y+h/2-i*d/2*Math.sin(rx),z+i*d/2*Math.cos(angle)*Math.cos(rx)]));
  },buf:()=>new W.Buf(),solid:(...v)=>walls.push(v),cyl(){},sign(){}});
  assert.equal(posts.length,10);
  assert.equal(links.length,8);
  for(let i=0;i<7;i++){
    const a=links[i][1],b=links[i+1][0];
    assert.ok(Math.hypot(...a.map((v,k)=>v-b[k]))<.007);
  }
  for(const [[x,,z],[X,Z]] of [[links[0][0],posts[0]],[links[7][1],posts[9]]])
    assert.ok(Math.hypot(x-X,z-Z)<.005);
  assert.ok(links[3][1][1]<links[7][1][1]-.12);
  const [x,z,w,d,yaw]=walls.find(v=>v[2]===.335);
  const [a,b,u,v]=W.at(r,r.L[15]+9.58);
  assert.ok(Math.abs(u-Math.cos(yaw))<1e-6);
  assert.ok((z-b)*u-(x-a)*v-d/2-r.w/2>1.45);
});
