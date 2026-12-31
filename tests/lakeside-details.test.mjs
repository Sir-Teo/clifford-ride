import test from 'node:test';
import assert from 'node:assert/strict';
import {RedFormat} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {Buf} from '../world.js';
import {makeLakeside} from '../lakeside-school.js';
import {campusFloor,gatePoint,angle} from '../lakeside-site.js';
import {chutePoint,climbingFrame} from '../lakeside-play.js';
import {courtMap} from '../lakeside-light.js';
import {shoreViews,landmarkGroups,landmarkViews,landmarkLook,photoNames,gardenNames} from '../photo-views.js';
import {rideStart} from '../ride-starts.js';

W.setData(data);
W.prepRoads();
const batches={},signs=[],obstacles=[],mats={},night=[];
const noop=()=>{};
makeLakeside({...W,mats,night,buf:k=>batches[k]??=new Buf(),box:noop,patch:noop,
  cyl:noop,solid:(...q)=>obstacles.push(q),fence:noop,walls:[],tops:[],
  sign:(...args)=>signs.push(args)});

test('gate letters stand above the narrow white band, the English name below',()=>{
  const [,,Y,,h]=signs.find(([label])=>label==='祈福倚湖湾幼儿园');
  const [,,y]=signs.find(([label])=>label==='CLIFFORD INTERNATIONAL KINDERGARTEN');
  assert.equal(h,angle);
  assert.ok(Y>y+.7&&Y<W.ground(...gatePoint(0,0))+5);
  for(let u=-1.35;u<=1.35;u+=.15){
    const [x,z]=gatePoint(u,0);
    for(const [a,b,w,d,t=0] of obstacles){
      const du=(x-a)*Math.cos(t)-(z-b)*Math.sin(t);
      const dv=(x-a)*Math.sin(t)+(z-b)*Math.cos(t);
      assert.ok(Math.abs(du)>w/2+.6||Math.abs(dv)>d/2+.6);
    }
  }
  assert.notEqual(mats.schoolBrick.map,mats.schoolTile.map);
});

test('slide descends continuously with raised edges, and the lobby glass spans the doorway',()=>{
  let y=Infinity;
  for(let j=0;j<=54;j++){
    const t=j/54,[x,h,z]=chutePoint(t);
    assert.ok(h<y&&h>campusFloor+.09);
    y=h;
    assert.ok(Math.abs(Math.hypot(x-710.87,z-706.44)-1.105)<1e-6);
    for(const side of [-1,1])assert.ok(chutePoint(t,.48*side,.54)[1]>y+.22);
  }
  assert.ok(batches.schoolChute.ni>6000);
  assert.equal(batches.schoolDoor.ni,6);
  assert.ok(mats.schoolDoor.transparent&&!mats.schoolDoor.depthWrite);
  assert.ok(night.some(([m])=>m===mats.schoolInside));
});

test('paving light follows the actual patch coordinates and fades beyond the lantern',()=>{
  const map=courtMap([[700,34,703]],()=>31.32);
  const {width,height,data}=map.image;
  assert.equal(width,192);
  assert.equal(height,216);
  const glow=(x,z)=>data[(743-z)*4*width+(x-683)*4];
  assert.ok(glow(700,703)>glow(702,703)&&glow(702,703)>0);
  assert.equal(glow(708,703),0);
  assert.equal(glow(700,729),0);
  map.dispose();
});

test('one brightness byte per texel keeps edge falloff and overlapping lamps',()=>{
  const lamps=[[683,34,743],[713.26,32,715.24],[713.61,34,715.05],[731,34,689]];
  const map=courtMap(lamps,()=>31);
  const {width,height,data}=map.image;
  assert.equal(map.format,RedFormat);
  assert.equal(data.byteLength,width*height);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    let level=0;
    for(const [x,y,z] of lamps){
      const r2=(683+(i+.5)/4-x)**2+(743-(j+.5)/4-z)**2,h=Math.max(1.6,y-31);
      if(r2<44)level+=Math.round(1152*h*(1-r2/44)**2/(h*h+r2)**1.5);
    }
    assert.equal(data[j*width+i],Math.min(255,level));
  }
  map.dispose();
});

test('all six courtyard globes have smooth outward normals and a clear crown',()=>{
  const {P,N,nv,ni}=batches.schoolLamp;
  assert.equal(ni,6*120*3);
  for(let k=0;k<nv;k+=nv/6){
    const x=P[3*k],y=P[3*k+1]-.178,z=P[3*k+2];
    for(let i=k;i<k+nv/6;i++){
      const dx=P[3*i]-x,dy=P[3*i+1]-y,dz=P[3*i+2]-z;
      assert.ok(Math.abs(Math.hypot(dx,dy,dz)-.178)<.0001);
      assert.ok(dx*N[4*i]+dy*N[4*i+1]+dz*N[4*i+2]>22.4);
    }
  }
});

test('each shore bookmark opens its own view with a route back to dry ground',()=>{
  const hashes=landmarkGroups.flatMap(([,,views])=>Object.keys(views));
  assert.deepEqual(Object.keys(landmarkViews),hashes);
  for(const [hash,[en,zh,start]] of Object.entries(shoreViews)){
    assert.ok(!photoNames[hash]&&!gardenNames[hash]&&!rideStart(hash));
    const bike=rideStart(start);
    assert.ok(en&&zh&&bike&&!W.inWater(bike.x,bike.z),hash);
    const {x,z,p,yaw,d,fov,focus}=landmarkLook(hash,W.ground);
    const a=x+Math.sin(yaw)*d*Math.cos(p),b=z+Math.cos(yaw)*d*Math.cos(p);
    const height=W.ground(x,z)+focus+Math.sin(p)*d;
    assert.ok(fov>=40&&fov<72&&height>W.ground(a,b)+1,hash);
    assert.ok(Math.hypot(a-bike.x,b-bike.z)<75,hash+' to '+start);
  }
});

test('pool strips span the water with the same shadow falloff at both ends',()=>{
  const {nv,ni,P,C}=batches.schoolPool;
  assert.equal(nv,24);
  assert.equal(ni,36);
  for(let i=0;i<nv;i++){
    const row=Math.floor(i/4)+(i%4<2?1:0);
    assert.equal(P[i*3],[708,721,721,708][i%4]);
    assert.ok(Math.abs(P[i*3+2]-693.3-row*4.4/6)<.0001);
    assert.equal(C[i*4],Math.floor(32768*(.97-.31*Math.exp(-row))));
  }
});

test('twenty nine-sided posts retain the deck and cap heights in their own detail ranges',()=>{
  const close=new Buf(false),high=new Buf(false),caps=[];
  climbingFrame({...W,mats:{},details:{batch:()=>close},buf:m=>m==='white'?high:new Buf(),
    box:noop,solid:noop,cyl:(m,x,y,z,r)=>{if(r===.073)caps.push([x,y,z])}});
  assert.equal(caps.length,20);
  for(const [b,group] of [[close,caps.slice(0,16)],[high,caps.slice(16)]]){
    assert.equal(b.ni,group.length*54);
    assert.equal(b.nv,group.length*18);
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=group[Math.floor(i/18)];
      assert.ok(Math.abs(Math.hypot(b.P[i*3]-x,b.P[i*3+2]-z)-.069)<.0001);
      assert.ok(Math.abs(b.P[i*3+1]-(i%2?campusFloor-.06:y))<.0001);
    }
  }
});

test('porcelain uses a single channel with staggered brick and straight tile joints',()=>{
  for(const [m,w,offset] of [[mats.schoolBrick,32,16],[mats.schoolTile,12,0]]){
    const {data,width,height}=m.map.image;
    assert.equal(m.map.format,RedFormat);
    assert.equal(data.length,width*height);
    const grout=data[0];
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const stagger=Math.floor(y/12)%2*offset;
      assert.equal(data[y*width+x]===grout,y%12===0||(x+stagger)%w===0);
    }
    const shader={fragmentShader:'#include <map_fragment>\n#include <emissivemap_fragment>'};
    m.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/texture2D\(map,vMapUv\).r/);
    assert.match(shader.fragmentShader,/vColor.a\*diffuseColor.rgb/);
  }
});

test('the portico has an uninterrupted lit surface from the piers to the doormat',()=>{
  const {P,N,C,nv}=batches.schoolBrick,points=[];
  for(let i=0;i<nv;i++){
    if(Math.abs(P[3*i+1]-campusFloor-.056)>.0001||P[3*i]<720)continue;
    assert.equal(N[4*i+1],127);
    assert.ok(C[4*i+3]>0&&C[4*i+3]<65535);
    if(Math.abs(P[3*i+2]-717)<.001)points.push([P[3*i],C[4*i+3]]);
  }
  assert.equal(points.length,7);
  assert.ok(points[0][0]>727.9&&points[6][0]<720.7);
  assert.ok(points[0][1]>points[6][1]);
});
