import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {showroomShell,showrooms} from '../showrooms.js';
import {serviceTree,showroomLift} from '../showroom-court.js';
import data from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const halls=compact.filter(t=>showroomShell(t,data));
function site(){
  const buffers={},night=[],signs=[],solids=[],mats={},boxes=[],poles=[];
  const cv=(width,height)=>[{width,height},new Proxy({createLinearGradient:()=>({addColorStop(){}})},
    {get:(o,k)=>o[k]??(()=>{})})];
  const courts=showrooms({...W,tops:compact,box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
    sign:(...p)=>signs.push(p),cyl:(...p)=>poles.push(p),mats,buf:k=>buffers[k]??=new W.Buf(),
    cv,tx:x=>x,night});
  return {buffers,night,signs,solids,mats,boxes,poles,courts};
}
test('only the original pair of showroom footprints gets a replacement shell',()=>{
  assert.deepEqual(halls.map(t=>t.st),[4,5]);
  assert.deepEqual(showrooms({tops:[{p:halls[0].p}],D:data}),[]);
  for(const [i,t] of halls.entries()){
    const entry=structuredClone(data.buildings[5354+i]);
    const buildings=[];
    buildings[5354+i]=entry;
    assert(showroomShell(t,{buildings}));
    entry[4][0]++;
    assert(!showroomShell(t,{buildings}));
    const moved=structuredClone(t);
    moved.p[0][0]+=.1;
    assert(!showroomShell(moved,data));
  }
});

test('the two facades share daytime and emissive glazing, with the central door clear of the canopy posts',()=>{
  const {buffers,night,signs,mats,poles,boxes,courts}=site();
  assert.deepEqual(mats.showroom.map,{width:512,height:128});
  assert.deepEqual(mats.showroom.emissiveMap,{width:256,height:64});
  assert.equal(night[0][0],mats.showroom);
  assert(night[0][1]>night[0][2]);
  const labels=signs.map(([s])=>[].concat(s).join('').replaceAll(' ',''));
  for(const s of ['售后服务','广州鸿粤','Mercedes-Benz','广州鸿粤星辉'])assert(labels.includes(s));
  assert.equal(signs.filter(a=>a[7].draw).length,2);
  for(const [,,,,yaw,w,h,o] of signs){
    assert(Math.cos(yaw)<-.88);
    assert(o.pixelsPerMetre*Math.max(w,h)<=500.01);
  }
  const {x,z,a,b}=courts[1];
  const posts=poles.filter(p=>p[5]>4);
  assert.equal(posts.length,8);
  for(const [,X,,Z] of posts)assert(Math.abs(a*(X-x)+b*(Z-z)-23)>5);
  let triangles=boxes.length*12+poles.length*40;
  for(const {P,nv,I,ni} of Object.values(buffers)){
    assert(P.subarray(0,nv*3).every(Number.isFinite));
    assert(I.subarray(0,ni).every(i=>i<nv));
    triangles+=ni/3;
  }
  assert(triangles<15000,triangles);
});

test('both forecourts follow the riding surface and stay off the road',()=>{
  const {buffers,courts}=site();
  const {P,I,ni}=buffers.lane;
  assert.ok(ni/3<=180,ni/3);
  let area=0;
  for(let i=0;i<ni;i+=3){
    const avg=j=>(P[I[i]*3+j]+P[I[i+1]*3+j]+P[I[i+2]*3+j])/3;
    const x=avg(0),z=avg(2),h=showroomLift(x,z,courts);
    assert(h>0);
    const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];
    area+=((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]))/2;
    assert(Math.abs(avg(1)-W.ground(x,z)-h)<.0001,[x,z,h]);
    assert(W.roadGap(x,z)>2,[x,z,W.roadGap(x,z)]);
  }
  assert.ok(Math.abs(area-(56*29+53.75*28))<.02,area);
  assert.equal(showroomLift(1200,-811,[]),0);
});

test('gatehouse, pylon and canopy supports leave parked cars clear',()=>{
  const {solids,courts}=site();
  for(const [x,z,w,d] of solids){
    assert(W.roadGap(x,z)>Math.hypot(w,d)/2);
    const {a,b}=courts.find(c=>c.west===(x<1230));
    for(const [X,Z,k] of data.items)if(k===4){
      const dx=X/10-x,dz=Z/10-z;
      assert(Math.abs(a*dx+b*dz)>w/2+1.2||Math.abs(a*dz-b*dx)>d/2+2.62,[x,z,dx,dz]);
    }
  }
  const t={x:1194.8,z:-799.9,k:0};
  serviceTree(t,[]);
  assert.equal(t.x,1194.8);
  serviceTree(t,courts);
  assert(W.roadGap(t.x,t.z)>6);
  assert(Math.hypot(t.x-1194.8,t.z+799.9)>20);
});

test('both showroom bodies end within the metal cap and clear its visible upper face',()=>{
  const {boxes}=site();
  const bodies=boxes.filter(([m,,,,w,,d])=>m==='plain'&&w>40&&d>40);
  assert.equal(bodies.length,2);
  for(const [,x,y,z,w,h,d] of bodies){
    const cap=boxes.find(([m,X,,Z,W,,D])=>m==='metal'&&x===X&&z===Z&&W>w&&D>d);
    assert.ok(cap);
    assert.ok(y+h>cap[2]&&y+h<cap[2]+cap[5]-.14);
  }
});
