import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rideStart} from '../ride-starts.js';
import {northShore,northFloor,northPaving} from '../lake-north.js';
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
test('the three independent silver roofs survive distance trimming with clear pads below',()=>{
  class DistantMetal extends W.Buf{
    quad(...args){if(!trimPanel(...args))super.quad(...args)}
  }
  const {batches,pillars}=render(false,DistantMetal);
  const {P,nv}=batches.metal;
  assert.equal(nv,3*48*4);
  for(const [u,v] of pillars){
    const y=floor(u,v)+2.93,inside=new Set(),outside=new Set();
    for(let i=0;i<nv*3;i+=3){
      const x=P[i]-u,z=P[i+2]-v,r=Math.hypot(x,z),h=P[i+1]-y;
      const sector=Math.round(Math.atan2(z,x)*16/Math.PI);
      if(r<.38&&h>.6)inside.add(sector);
      if(r>2.98&&r<3&&h>.018)outside.add(sector);
    }
    assert.ok(inside.size>=32&&outside.size>=32);
    for(const [a,b] of pillars)if(a!==u)assert.ok(Math.hypot(a-u,b-v)>6.02);
    for(let i=0;i<32;i++)assert.ok(northPaving(u+2.87*Math.cos(i*Math.PI/16),v+2.87*Math.sin(i*Math.PI/16)));
  }
});

test('the park plan faces the road and keeps off the walk',()=>{
  const {batches,walls}=render(true);
  const {P,nv}=batches.white;
  assert.ok(nv>0&&nv<128);
  for(let i=0;i<3*nv;i+=3){
    assert.ok(P[i]>409.88&&P[i]<411.1&&P[i+2]<380.12);
    assert.ok(!northPaving(P[i],P[i+2],.56));
  }
  assert.ok(walls.some(([x,z,X,Z])=>z===380.18&&Z===z&&x<410&&X>411));
});

test('each flared collar has a seam per tile and the circular paving has no collapsed faces',()=>{
  const {pillars,batches:{plain,pave}}=render(false);
  for(const [x,z] of pillars){
    let fan=0;
    for(let i=0;i<plain.nv;i++){
      const j=i*3,r=Math.hypot(plain.P[j]-x,plain.P[j+2]-z);
      if(Math.abs(r-.798)<.001&&Math.abs(plain.P[j+1]-floor(x,z)-2.806)<.001)fan++;
    }
    assert.equal(fan,2*16);
  }
  for(let i=0;i<pave.ni;i+=3){
    const a=pave.I[i]*3,b=pave.I[i+1]*3,c=pave.I[i+2]*3,p=pave.P;
    const area=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]);
    assert.ok(Math.abs(area)>1e-6);
  }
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
