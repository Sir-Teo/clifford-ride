import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rideStart} from '../ride-starts.js';
import {northShore,northFloor,northPaving,shadeRadius,shades} from '../lake-north.js';
import {canopies,eaveHeight} from '../lake-canopies.js';
import {directoryAt,picketRuns} from '../lake-directory.js';
import {tileShade} from '../lake-north-trail.js';
import map from '../data/map.json' with {type:'json'};
import {seg} from '../navigation.js';
import {trimPanel} from '../detail.js';

W.setData(data);W.prepRoads();
const [height,ring]=data.water.find(w=>w[3]==='祈福湖');
const level=height/100,water=W.pts(ring);
const floor=(x,z)=>northFloor(x,z,W.ground,level);
function render(compact,Metal=W.Buf){
  const batches={},walls=[],items=[],pillars=[];
  northShore({...W,compact,walls,items,buf:m=>batches[m]??=(m==='metal'?new Metal():new W.Buf()),
    V:(...a)=>new Vector3(...a),solid:(x,z)=>pillars.push([x,z]),
    box:()=>{},cyl:(m,x,y,z,r,h)=>assert.ok(r>0&&h>0),
    beam:(m,a,b,w,h)=>assert.ok(a.distanceTo(b)>0&&w>0&&h>0)},level);
  return {batches,walls,items,pillars};
}
test('the north entrance reaches the western ring and waterside rail through a clear bay',()=>{
  const start=rideStart('#northbank'),{pillars,walls,items}=render(true);
  const route=[[413.55,374.8],[start.x,start.z],[414.56,391],[409,392.7],[397,395],
    [385.65,395.5],[387.8,402.7],[389.1,407],[393.9,412.7]];
  assert.equal(pillars.length,3);
  assert.ok(items.length>30&&items.every(p=>!northPaving(p.x,p.z)));
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i],len=Math.hypot(c-a,d-b);
    let last=floor(a,b);
    for(let j=0;j<=100;j++){
      const x=a+(c-a)*j/100,z=b+(d-b)*j/100,y=floor(x,z);
      assert.ok(northPaving(x,z)&&!W.inside(water,x,z),[x,z].join());
      assert.ok(Math.abs(y-last)<len*.0016);
      last=y;
      assert.ok(pillars.every(([u,v])=>Math.hypot(x-u,z-v)>1.03));
      for(const [u,v,U,V] of walls)assert.ok(seg(x,z,[u,v],[U,V])[0]>.83);
    }
  }
  assert.ok(walls.some(([a,b,c,d])=>b>414&&d>414&&Math.abs(a-c)>10));
  assert.ok(!northPaving(394,416));
});
test('both modes retain the same graded deck, columns, shades and edges above the lake',()=>{
  const a=render(true),b=render(false);
  for(const key of ['walls','items','pillars'])assert.deepEqual(a[key],b[key]);
  for(const {batches} of [a,b])for(const [key,q] of Object.entries(batches)){
    assert.ok(q.nv>0&&q.nv<19000);
    assert.ok(q.P.subarray(0,q.nv*3).every(Number.isFinite));
    assert.ok(q.I.subarray(0,q.ni).every(i=>i<q.nv));
    if(key==='pave')for(let i=0;i<q.nv*3;i+=3){
      const [x,y,z]=q.P.subarray(i,i+3);
      assert.ok(Math.abs(y-floor(x,z))<.021&&y>level+1);
      assert.ok(!W.inside(water,x,z));
    }
  }
});
test('three separate glass roofs keep their steel rims at a distance, over clear pads',()=>{
  class DistantMetal extends W.Buf{
    quad(...args){if(!trimPanel(...args))super.quad(...args)}
  }
  const {batches,pillars}=render(false,DistantMetal);
  const {P,nv}=batches.metal;
  for(const [u,v] of pillars){
    const y=floor(u,v)+eaveHeight,rim=new Set();
    for(let i=0;i<nv*3;i+=3){
      const x=P[i]-u,z=P[i+2]-v,r=Math.hypot(x,z),h=P[i+1]-y;
      if(Math.abs(r-shadeRadius)<.001&&Math.abs(h-.085)<.001)rim.add(Math.round(Math.atan2(z,x)*100));
    }
    assert.ok(rim.size>=12,rim.size+' rim corners');
    for(const [a,b] of pillars)if(a!==u)assert.ok(Math.hypot(a-u,b-v)>6.02);
    for(let i=0;i<32;i++)assert.ok(northPaving(u+2.87*Math.cos(i*Math.PI/16),v+2.87*Math.sin(i*Math.PI/16)));
  }
});

test('glass covers the whole roof between the head of the column and the rim',()=>{
  const glass=[],mats={white:new MeshStandardMaterial()};
  canopies({mats,lin:W.lin,V:(...a)=>new Vector3(...a),solid(){},beam(){},
    buf:m=>m==='lakeGlass'?{quad:(a,b,c,d)=>glass.push([a,b,c,d])}:new W.Buf()},()=>0);
  assert.equal(glass.length,3*24);
  assert.ok(mats.lakeGlass.transparent&&!mats.lakeGlass.depthWrite);
  let area=0;
  for(const q of glass)area+=Math.abs(q.reduce((n,[x,,z],i)=>{const [X,,Z]=q[(i+1)%4];return n+x*Z-X*z},0))/2;
  const disc=3*(shadeRadius**2-.5**2);
  assert.ok(Math.abs(area/3-disc)<.02*disc+.3);
});

test('the street map follows the three canopy rims and both pitches of the red shelter',()=>{
  const plans=kind=>map.D.sitePlans.filter(([k])=>k===kind).map(([,p])=>p);
  const rims=plans('silver');
  assert.equal(rims.length,3);
  for(const [i,[x,z]] of shades.entries()){
    assert.ok(rims[i].every(([u,v])=>Math.abs(Math.hypot(u-x,v-z)-shadeRadius)<.008));
    assert.ok(plans('mast').some(p=>W.inside(p,x,z)));
    assert.ok(plans('court').some(p=>W.inside(p,x,z)));
  }
  const [x,z,a,b]=tileShade;
  for(const [i,k] of ['tileSun','tileShade'].entries()){
    const v=z+(i-1)*b;
    const corners=[[x-a,v],[x+a,v],[x+a,v+b],[x-a,v+b]];
    assert.deepEqual(plans(k),[corners.map(pair=>pair.map(n=>Math.round(n*100)/100))]);
  }
});

test('the directory and its fence face the road and stay off the walk',()=>{
  const {walls}=render(true),[x,z]=directoryAt;
  assert.ok(walls.some(([a,b,c,d])=>b===z&&d===z&&a<x-.8&&c>x+.8));
  for(const [a,b] of picketRuns)for(let i=0;i<=40;i++){
    const u=a[0]+(b[0]-a[0])*i/40,v=a[1]+(b[1]-a[1])*i/40;
    assert.ok(!northPaving(u,v,.3),[u,v].join());
  }
  for(let i=-10;i<=10;i++)assert.ok(!northPaving(x+i*.105,z,.28));
});

test('the circular paving has no collapsed faces',()=>{
  const {batches:{pave}}=render(false);
  for(let i=0;i<pave.ni;i+=3){
    const a=pave.I[i]*3,b=pave.I[i+1]*3,c=pave.I[i+2]*3,p=pave.P;
    const area=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]);
    assert.ok(Math.abs(area)>1e-6);
  }
});

test('the western clearing carries the through walk without a second buried surface',()=>{
  const {batches:{pave:B}}=render(true);
  const {I,P}=B;
  for(let x=381.1;x<389.8;x+=.29)for(let z=394.2;z<=396.2;z+=.47){
    let covered=false;
    const side=(a,b)=>(P[b]-P[a])*(z-P[a+2])-(P[b+2]-P[a+2])*(x-P[a]);
    for(let i=0;i<B.ni;i+=3){
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      const u=side(a,b),v=side(b,c),w=side(c,a);
      if(Math.min(u,v,w)<0&&Math.max(u,v,w)>0)continue;
      for(const j of [a,b,c])assert.ok(P[j+1]>=floor(P[j],P[j+2])-.001);
      covered=true;
    }
    assert.ok(covered,[x,z].join());
  }
  assert.ok(B.nv<B.ni*.55);
});

test('the 92 slim rail inserts meet the straight beams above the sloping terrace',()=>{
  for(const compact of [false,true]){
    const {batches:{metal},walls}=render(compact);
    const rail=walls.filter(([x,z,X,Z])=>Math.min(z,Z)>406);
    let faces=0;
    for(let i=0;i<metal.nv;i+=4){
      const j=i*3,p=metal.P;
      if(Math.abs(p[j+4]-p[j+1]-.55)>.001)continue;
      const x=(p[j]+p[j+6])/2,z=(p[j+2]+p[j+8])/2;
      assert.ok(rail.some(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]<.02));
      faces++;
    }
    assert.equal(faces,4*92);
  }
});

test('each tiled column widens towards the ground and stands inside its solid',()=>{
  const {batches:{plain:B}}=render(true);
  for(const [x,z] of shades){
    const y=floor(x,z),radius=[];
    for(let i=0;i<B.nv*3;i+=3){
      const r=Math.hypot(B.P[i]-x,B.P[i+2]-z);
      if(r<1)radius.push([B.P[i+1]-y,r]);
    }
    const at=(l,h)=>Math.max(...radius.filter(([k])=>k>=l&&k<h).map(q=>q[1]));
    assert.ok(at(0,.4)>at(.8,1.2)&&at(.8,1.2)>at(2.6,2.9));
    assert.ok(Math.min(...radius.map(q=>q[0]))<0&&Math.max(...radius.map(q=>q[0]))>eaveHeight);
  }
});
