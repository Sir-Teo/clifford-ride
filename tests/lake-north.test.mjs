import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rideStart} from '../ride-starts.js';
import {northShore,northFloor,northPaving,shadeRadius,shades} from '../lake-north.js';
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
test('the three independent silver roofs survive distance trimming with clear pads below',()=>{
  class DistantMetal extends W.Buf{
    quad(...args){if(!trimPanel(...args))super.quad(...args)}
  }
  const {batches,pillars}=render(false,DistantMetal);
  const {P,nv}=batches.metal;
  assert.equal(nv,3*(48*4+32*3));
  assert.equal(batches.metal.ni/3,3*(48*2+32*2+30));
  for(const [u,v] of pillars){
    const y=floor(u,v)+2.93,inside=new Set(),outside=new Set();
    for(let i=0;i<nv*3;i+=3){
      const x=P[i]-u,z=P[i+2]-v,r=Math.hypot(x,z),h=P[i+1]-y;
      const sector=Math.round(Math.atan2(z,x)*16/Math.PI);
      if(r<.38&&h>.6)inside.add(sector);
      if(Math.abs(r-shadeRadius)<.001&&Math.abs(h-.021)<.001)outside.add(sector);
    }
    assert.ok(inside.size>=32&&outside.size>=32);
    for(const [a,b] of pillars)if(a!==u)assert.ok(Math.hypot(a-u,b-v)>6.02);
    for(let i=0;i<32;i++)assert.ok(northPaving(u+2.87*Math.cos(i*Math.PI/16),v+2.87*Math.sin(i*Math.PI/16)));
  }
});

test('each silver rim closes against the roof and the underside faces down',()=>{
  const {batches:{metal:B}}=render(false);
  for(const [j,[x,z]] of shades.entries()){
    const base=j*(48*4+32*3),start=j*(48*2+32*2+30)*3;
    const y=floor(x,z)+2.93;
    let underside=0;
    for(let i=start;i<start+94*3;i+=3){
      const [a,b,c]=B.I.subarray(i,i+3);
      assert.ok([a,b,c].every(k=>k>=base&&k<base+96));
      if(B.N[a*4+1]!==-127)continue;
      for(const k of [a,b,c])assert.ok(Math.abs(B.P[3*k+1]-y+.13)<.001);
      const dx=k=>B.P[k*3]-B.P[a*3],dz=k=>B.P[k*3+2]-B.P[a*3+2];
      assert.ok(dx(b)*dz(c)-dz(b)*dx(c)>0);
      underside++;
    }
    assert.equal(underside,30);
    for(let i=0;i<32;i++){
      const top=base+3*i+1,k=3*top;
      // The narrow rim should catch sky light at the top and turn down
      // before the flat underside, without adding a second rim strip.
      assert.ok(B.N[(top-1)*4+1]<0&&B.N[top*4+1]>0);
      assert.ok(Math.abs(Math.hypot(B.P[k]-x,B.P[k+2]-z)-shadeRadius)<.001);
      assert.ok(Math.abs(B.P[k+1]-y-.021)<.001);
      // A raised rib follows every even panel.
      const skin=3*(base+96+4*(i+Math.ceil(i/2))+3);
      assert.deepEqual(B.P.subarray(k,k+3),B.P.subarray(skin,skin+3));
    }
  }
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

test('each tiled drum seats on a closed ledge and meets the shade collar without internal caps',()=>{
  const {batches:{plain:B}}=render(true);
  const profile=[[.63,-.09],[.63,.13],[.565,.13],[.565,2.46],[.84,2.89]];
  for(const [x,z] of shades){
    const y=floor(x,z);
    const match=(i,[r,h])=>Math.abs(Math.hypot(B.P[3*i]-x,B.P[3*i+2]-z)-r)<.0001&&
      Math.abs(B.P[3*i+1]-y-h)<.0001;
    const start=Array.from({length:B.nv},(_,i)=>i).find(i=>match(i,profile[0]));
    assert.notEqual(start,undefined);
    for(let k=0;k<4;k++)for(let i=0;i<16;i++){
      const j=start+32*k+2*i;
      assert.ok(match(j,profile[k])&&match(j+1,profile[k+1]));
      if(k<3)assert.deepEqual(B.P.subarray(3*(j+1),3*(j+2)),B.P.subarray(3*(j+32),3*(j+33)));
      if(k===3)assert.ok(B.C[4*j]>B.C[4*j+4]&&B.N[4*j+1]<0);
    }
    let count=0;
    for(let i=0;i<B.ni;i++)if(B.I[i]>=start&&B.I[i]<start+128)count++;
    assert.equal(count/3,128);
  }
});
