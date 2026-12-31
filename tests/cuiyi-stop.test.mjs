import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {stopSite,stopLift,stopTrees,cuiyiStop} from '../cuiyi-stop.js';
import {cuiyiWalkLift} from '../cuiyi-walk.js';
import {laneMarks} from '../road-markings.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]);
const boxes=[],frames=[],mesh={},binShell=new W.Buf(),notices=[];
const record=(...args)=>boxes.push(args);
cuiyiStop({...W,box:record,cyl:record,buf:(m,x,z)=>
  m==='metal'&&z> -291.4?binShell:(mesh[m]??=new W.Buf()),
  solid:(...args)=>frames.push(args),sign:(...args)=>notices.push(args)});

test('the shelter belongs to the avenue just south of 绿怡十二街 and stays inside Qifu',()=>{
  assert.equal(W.D.cuiyiStop,true);
  assert.equal(stopSite(W.D),W.D);
  const changed={...data,cuiyiWalk:true,roads:data.roads.with(595,data.roads[594])};
  assert.equal(stopSite(changed),changed);
  for(const [,x,y,z] of boxes){
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    assert.ok(x>=-124&&x< -121&&z> -297&&z< -288);
  }
  for(const b of [...Object.values(mesh),binShell])for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    assert.ok(W.inside(estate,x,z)&&Number.isFinite(y));
  }
  assert.equal(mesh.metal.nv,10*8*4); // ten sections, two skins, four ribs, two ends
  assert.equal(notices.length,2);
  assert.ok(notices.every(([t,x,y,z,angle])=>t===''&&z< -295&&angle===-Math.PI/2));
});

test('the bench sits south of the two open frames and 30 tiles meet the pavement grade',()=>{
  assert.equal(frames.length,5);
  const [north,south,board,bench,bin]=frames;
  assert.ok(board[1]<north[1]&&south[1]<bin[1]&&bin[1]<bench[1]);
  assert.ok(Math.abs(south[1]-north[1]-3.02)<1e-5);
  for(const [x,z,w,d] of frames){
    assert.ok(W.roadGap(x,z)>w/2+.64);
    for(const t of stopTrees()){
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-t.x)-w/2),Math.max(0,Math.abs(z-t.z)-d/2))>.4);
      assert.ok(W.roadGap(t.x,t.z)>1.4&&W.inside(estate,t.x,t.z));
    }
  }
  for(let i=0;i<30;i++){
    const k=3*(i*4+4),[x,y,z]=mesh.plain.P.subarray(k,k+3);
    assert.ok(Math.abs(y-W.ground(x,z)-cuiyiWalkLift(x,z,true))<1e-5);
    assert.equal(stopLift(x,z),.274);
    assert.equal(cuiyiWalkLift(x,z,false),0);
    for(const [u,v,t] of W.D.items)if(t<=2)
      assert.ok(Math.hypot(u/10-x,v/10-z)>.65);
  }
  assert.equal(stopLift(-124.4,-293),0);
  assert.equal(stopLift(-123,-291.5),0);
});

test('one continuous bedding surface under the sloping flags leaves shoots only in the south joints',()=>{
  const {P,ni}=mesh.plain;
  const point=i=>P.subarray(3*i,3*i+3);
  // One backing, 30 flags, 16 blades, three returns and four root strips.
  assert.equal(ni/3,92);
  const [x,y,z]=point(0),dx=(point(3)[1]-y)/2.46,dz=(point(1)[1]-y)/3.486;
  for(let i=4;i<124;i++){
    const [u,h,v]=point(i);
    assert.ok(Math.abs(h-y-dx*(u-x)-dz*(v-z)-.006)<.00001);
  }
  for(let i=124;i<172;i+=3){
    const [a,,b]=point(i),[c]=point(i+1),[u,h,v]=point(i+2);
    const joint=x+Math.round((a-x)/.492)*.492;
    assert.ok(a<joint&&c>joint&&b> -292.04&&b< -291.657);
    assert.ok(h-W.ground(u,v)>.3&&h-W.ground(u,v)<.34);
  }
});

test('the two photographed cover pairs sit on the road with the dashed paint clear on both sides',()=>{
  const r=W.roads[8],marks=laneMarks(r);
  assert.ok(!marks.some(([a,b])=>a<380&&b>296));
  assert.ok(marks.some(([a])=>a===286)&&marks.some(([a])=>a===386));
  assert.equal(mesh.iron.nv,16);
  for(let i=0;i<16;i++){
    const [x,y,z]=mesh.iron.P.subarray(i*3,i*3+3);
    assert.ok(W.roadGap(x,z)<(i<8?-2.8:-.35)&&Math.abs(y-W.ground(x,z)-W.roadY(r.c)-.012)<1e-5);
  }
});

test('four pale bands flank the south trunk, opposite the two smaller covers',()=>{
  const {P,nv}=mesh.plain;
  const trunk=stopTrees()[2];
  for(let i=nv-16;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    assert.ok(x>=-123.23&&x<=-122.43&&Math.abs(z-trunk.z)>.6);
    assert.ok(Math.abs(y-W.ground(x,z)-.268)<1e-5);
  }
  for(const i of [8,12]){
    const [x,,z]=mesh.iron.P.subarray(3*i,3*i+3);
    assert.ok(x> -126&&z> -290.1&&z< -286);
  }
});

test('both ends have legible fields from the waiting area and street, with no solid paper blocks',()=>{
  const {P,N,nv,ni}=mesh.white;
  const counts=[0,0,0,0];
  let bin=0,papers=0;
  assert.ok(ni/3<175);
  assert.equal(boxes.filter(([m])=>m==='white').length,0);
  for(let i=0;i<nv;i+=4){
    const [x,,z]=P.subarray(3*i,3*i+3),nx=N[4*i],nz=N[4*i+2];
    if(nx===-127){
      if(x< -123)papers++;
      else bin++;
      continue;
    }
    const s=z< -293.4?-1:1,d=z-(-293.4+1.51*s);
    assert.equal(Math.sign(d),Math.sign(nz));
    assert.ok(Math.abs(d)>.04&&Math.abs(d)<.061);
    counts[(s>0?2:0)+(nz>0?1:0)]++;
  }
  assert.deepEqual(counts,[18,18,18,18]);
  assert.equal(bin,5);
  assert.equal(papers,6);
});

test('the bin hood overhangs a recessed mouth with no internal caps',()=>{
  const [a,b,w,d]=frames.at(-1),h=W.ground(a,b),{P,I,ni}=binShell;
  assert.deepEqual([a,b,w,d],[-121.83,-290.98,.444,.444]);
  const section=new Map(),edges=new Set();
  const key=i=>{
    const [x,y,z]=P.subarray(i*3,i*3+3);
    const v=Math.round((y-h)*1000),r=Math.round(Math.hypot(x-a,z-b)*1000);
    if(!section.has(v))section.set(v,new Set());
    section.get(v).add(r);
    return [v,x,z].join(',');
  };
  assert.equal(ni/3,148);
  for(let i=0;i<ni;i+=3){
    const points=Array.from(I.subarray(i,i+3),key);
    for(let j=0;j<3;j++){
      const x=points[j],y=points[(j+1)%3];
      if(!edges.delete(y+'/'+x))edges.add(x+'/'+y);
    }
  }
  assert.deepEqual(section.get(700),new Set([231,154]));
  assert.deepEqual(section.get(806),new Set([154,226]));
  assert.deepEqual(section.get(915),new Set([106]));
  assert.equal(edges.size,10);
  for(const edge of edges)assert.match(edge,/^-40,.*\/-40,/);
});
