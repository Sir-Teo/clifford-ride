import assert from 'node:assert/strict';
import test from 'node:test';
import {MeshStandardMaterial,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {egretHome} from '../finds.js';
import {onLakePlaza} from '../lake-plaza.js';
import {rideStart} from '../ride-starts.js';
import {bankLimits,lakeFloor,lakePaving,lakePlants,lakeRoute,lakeWalk,westApproach,westLookout} from '../lake-walk.js';

W.setData(data);
W.prepRoads();
const [height,ring]=data.water.find(w=>w[3]==='祈福湖');
const level=height/100,o=W.pts(ring),bank=bankLimits({o},W.roads[718]);
const {nearRoad}=roadIndex(W.roads);
const floor=(x,z)=>lakeFloor(x,z,W.ground,level);

test('west dome has a continuous tiled skin, sixteen raised ribs and supported seats',()=>{
  const tile=new W.Buf(),plain=new W.Buf(),boards=[],feet=[];
  westLookout({V:(...v)=>new Vector3(...v),buf:m=>({tile,plain})[m],
    cyl:(m,x,y,z,r)=>{if(r===.31)feet.push([x,z])},
    solid(){},beam:(m,a,b,w,h)=>boards.push({a,b,w,h})},level);
  for(const B of [tile,plain]){
    const p=i=>new Vector3().fromArray(B.P,3*i);
    for(let i=0;i<B.ni;i+=3){
      const [a,b,c]=B.I.subarray(i,i+3);
      const normal=p(b).sub(p(a)).cross(p(c).sub(p(a)));
      assert.ok(normal.dot(new Vector3().fromArray(B.N,4*a))>0);
    }
  }
  assert.equal(tile.ni/3,960);
  assert.equal(plain.ni/3,16*40);
  for(let j=0;j<=10;j++){
    const i=j*49,k=i+48;
    assert.deepEqual(tile.P.subarray(3*i,3*i+3),tile.P.subarray(3*k,3*k+3));
    assert.equal(tile.U[2*k]-tile.U[2*i],6);
  }
  const bearers=boards.filter(q=>q.h>.1),slats=boards.filter(q=>q.h<.1);
  assert.equal(bearers.length,4);
  assert.equal(slats.length,10);
  for(const {a,b,h} of bearers){
    assert.ok(feet.some(([x,z])=>Math.hypot(a.x-x,(a.z+b.z)/2-z)<.31));
    for(const slat of slats.filter(q=>Math.sign(q.a.z-768)===Math.sign(a.z-768))){
      assert.ok([slat.a,slat.b].some(p=>p.x===a.x&&p.z>a.z&&p.z<b.z));
      assert.ok(Math.abs(a.y+h/2-slat.a.y+slat.h/2)<.001);
    }
  }
});

test('west walk connects the kerb at 环湖西路 with two surveyed footpaths',()=>{
  const a=lakeRoute[0],b=lakeRoute.at(-1);
  for(const [p,id,offset] of [[a,621,.26],[b,714,.09]]){
    assert.equal(nearRoad(...p).r.i,id);
    assert.ok(Math.abs(floor(...p)-W.ground(...p)-offset)<.01);
  }
  assert.ok(lakeRoute.some(p=>nearRoad(...p).r.i===718&&nearRoad(...p).e<0));
  const start=rideStart('#lakewalk');
  assert.ok(lakePaving(start.x,start.z));
  assert.ok(Math.hypot(start.x-280,start.z-739.6)<6);
  let length=0;
  for(let i=1;i<lakeRoute.length;i++){
    const [x,z]=lakeRoute[i],[u,v]=lakeRoute[i-1];
    const d=Math.hypot(x-u,z-v);
    length+=d;
    assert.ok(lakePaving(x,z)&&!W.inside(o,x,z));
    assert.ok(d>0&&d<.9);
    assert.ok(Math.abs(floor(x,z)-floor(u,v))<d*.14);
  }
  assert.ok(length>163&&length<165);
});

test('walk and circular lookout are clear of trunks, signposts and water',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>228&&t.x<310&&t.z>675&&t.z<849);
  lakePlants(items,W.ground,level,bank);
  for(const t of items){
    assert.ok(!lakePaving(t.x,t.z));
    if(t.azimuth!=null)assert.ok(!W.inside(o,t.x,t.z));
    if(t.k===2)continue;
    for(let i=1;i<lakeRoute.length;i++)
      assert.ok(seg(t.x,t.z,lakeRoute[i-1],lakeRoute[i])[0]>1.8);
  }
  assert.ok(Math.abs(floor(283,768)-(level+.611))<.001);
  assert.equal(lakePaving(291,768),false);
});

test('western bank stays landward and both paving surfaces follow bike height',()=>{
  const batches={};
  lakeWalk({...W,buf:key=>batches[key]??=new W.Buf()},level,bank);
  for(const [k,b] of Object.entries(batches)){
    assert.ok(b.ni>0&&b.ni%3===0);
    assert.ok(b.I.subarray(0,b.ni).every(n=>n<b.nv));
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
    for(let i=0;i<b.nv*3;i+=3){
      const [x,y,z]=b.P.subarray(i,i+3);
      assert.ok(!W.inside(o,x,z),k+' is in the water at '+[x,z]);
      if(k==='lakePave')assert.ok(Math.abs(y-floor(x,z))<.02);
    }
  }
});

test('flush markers follow the outer strips, clear the lookout and share the evening light cycle',()=>{
  const batches={},night=[],mats={kerb:new MeshStandardMaterial(),pave:new MeshStandardMaterial()};
  lakeWalk({...W,mats,night,buf:key=>batches[key]??=new W.Buf()},level,bank);
  assert.deepEqual(night.map(([m])=>m),[mats.lakeKerb,mats.lakePave,mats.lakeLens]);
  for(const [m,strength] of night){
    assert.equal(m.emissiveIntensity,0);
    assert.ok(strength>0);
  }
  for(const [key,name] of [['kerb','lakeKerb'],['pave','lakePave']]){
    assert.notEqual(mats[key],mats[name]);
    const b=batches[name];
    for(let i=0;i<b.nv;i++){
      const x=b.P[i*3],z=b.P[i*3+2],value=b.C[i*4+3];
      assert.ok(value>=4);
      if(Math.hypot(x-283,z-768)<4)assert.ok(value>2000);
    }
  }
  const {P,nv}=batches.lakeLens;
  assert.equal(nv,(47+11)*4);
  let fan=0;
  for(let i=0;i<nv*3;i+=3){
    const [x,y,z]=P.subarray(i,i+3);
    const gap=y-floor(x,z);
    if(x<275&&z>754&&z<776){
      assert.ok(gap>.016&&gap<.03);
      assert.ok(lakePaving(x,z));
      fan++;
      continue;
    }
    assert.ok(gap>0&&gap<.015);
    assert.ok(Math.hypot(x-283,z-768)>7);
    let d=Infinity;
    for(let j=1;j<lakeRoute.length;j++)
      d=Math.min(d,seg(x,z,lakeRoute[j-1],lakeRoute[j])[0]);
    assert.ok(d>1.2&&d<1.34);
  }
  assert.equal(fan,11*4);
});

test('the fan meets the dropped east kerb, both footpaths and the west lookout',()=>{
  const road=W.roads[621],ramp=westApproach[0];
  assert.ok(W.kerbCuts([[2424,7626]])(...ramp,road,0));
  assert.ok(Math.abs(floor(...ramp)-W.ground(...ramp)-W.roadY(road.c))<.01);
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>220&&t.x<305&&t.z>730&&t.z<800);
  lakePlants(items,W.ground,level,bank);
  const start=rideStart('#westbank');
  const straight=Array.from({length:196},(_,i)=>[start.x+.2*i*Math.sin(start.h),start.z-.2*i*Math.cos(start.h)]);
  for(const points of [westApproach,straight]){
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j],[a,b]=points[j-1],d=Math.hypot(a-x,b-z);
      assert.ok(d<.65&&Math.abs(floor(x,z)-floor(a,b))<.1*d);
      assert.ok(lakePaving(x,z)&&!W.inside(o,x,z));
      for(const t of items)if(t.k!==2)assert.ok(Math.hypot(t.x-x,t.z-z)>1.6);
    }
    const [x,z]=points.at(-1);
    assert.ok(Math.hypot(x-283,z-768)<1.5);
  }
  // Crossing 718 used to sit well below the lookout. Sample both
  // ramps in the original road coordinates, including the two bends.
  let last;
  for(let z=751;z<=789;z+=.1){
    const road=W.roads[718].p,i=road.findIndex(p=>p[1]<z);
    const [a,b]=road[i-1],[u,v]=road[i],x=a+(u-a)*(z-b)/(v-b);
    assert.ok(lakePaving(x,z));
    if(last)assert.ok(Math.abs(floor(x,z)-last.y)<.14*Math.hypot(x-last.x,z-last.z));
    last={x,z,y:floor(x,z)};
  }
});

test('both egrets stand on grass near their former discovery locations',()=>{
  for(const [x,z] of [[246.9,762],[586.36,823.13]]){
    const [a,b]=egretHome(x,z);
    assert.ok(Math.hypot(a-x,b-z)<8);
    assert.ok(!lakePaving(a,b)&&!onLakePlaza(a,b,.65)&&!W.inside(o,a,b));
    assert.ok(W.roadGap(a,b)>2);
    assert.ok(!data.items.some(([u,v])=>Math.hypot(u/10-a,v/10-b)<1));
  }
  assert.deepEqual(egretHome(425.5,350.3),[425.5,350.3]);
});
