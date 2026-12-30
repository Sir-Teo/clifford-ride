import {shanPeople} from '../shan-people.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {makeSideGate} from '../shan-side-gate.js';
import {apronY,left,right,walk,sideLift} from '../shan-side-plan.js';
import {shanBlocked,shanLift} from '../shan-gardens.js';

W.setData(raw);
W.prepRoads();
const {ground}=W,sites=W.D.shan.sites,buffers={},walls=[],parts=[],slabs=[];
const items=makeSideGate({ground,wall:(a,b)=>walls.push([a,b]),
  box:(...q)=>parts.push(q),surface:(m,p,c)=>slabs.push(p),lin:W.lin,
  buf:m=>buffers[m]??=new W.Buf()});
const bounds=[raw.estate[0],raw.zones[4][3]].map(W.pts);
function check(x,z){
  for(const p of bounds)assert.ok(W.inside(p,x,z),[x,z].join());
  assert.ok(sites.every(t=>!W.inside(t.p,x,z)));
}
const actual=(x,z)=>shanLift(x,z,sites,ground);

test('every tiled pier, rail, post and fabric panel stays inside both 山泉居 and 祈福新邨',()=>{
  for(const [,x,y,z,w,h,d,,a=0,,b=0] of parts){
    assert.ok([x,y,z,w,h,d,a,b].every(Number.isFinite)&&Math.min(w,h,d)>0);
    const span=Math.abs(w*Math.cos(b))+Math.abs(h*Math.sin(b));
    for(const u of [-span/2,span/2])for(const v of [-d/2,d/2])
      check(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
  }
  for(const {P,nv,ni,I} of Object.values(buffers)){
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)check(P[i*3],P[i*3+2]);
  }
  for(const q of slabs)for(const [x,y,z] of q)check(x,z);
  for(const {x,z} of items)check(x,z);
});

test('the two closed leaves share a level threshold with six wave medallions and a solid stop',()=>{
  assert.ok(ground(...right)-ground(...left)>.3);
  const [a,b]=walls.find(([p,q])=>p===left&&q===right);
  assert.equal(parts.filter(t=>t[7]==='#c39f55').length,6*(4+6));
  assert.equal(buffers.laneIron.nv,3*4);
  for(let i=0;i<=80;i++){
    const x=a[0]+i*(b[0]-a[0])/80,z=a[1]+i*(b[1]-a[1])/80;
    assert.ok(Math.abs(apronY(x,z,ground)-apronY(...a,ground))<1e-6);
    assert.ok(Math.abs(ground(x,z+1e-4)+actual(x,z+1e-4)-14.084)<.001);
    assert.equal(sideLift(x,z-.001,ground),0);
  }
  assert.equal(sideLift(-1184,-50,ground),0);
});

test('the winding path meets the apron with no step and no obstructions in either direction',()=>{
  for(const q of slabs){
    if(q[0][0]===q[3][0]&&q[0][2]===q[3][2])continue;
    const avg=k=>q.reduce((t,p)=>t+p[k],0)/4;
    const x=avg(0),z=avg(2);
    assert.ok(Math.abs(avg(1)-ground(x,z)-actual(x,z))<.022,[x,z].join());
  }
  const checkPath=(x,z)=>{
    assert.ok(actual(x,z)>.148);
    for(const [a,b] of walls)assert.ok(seg(x,z,a,b)[0]>.65);
    for(const t of items)assert.ok(Math.hypot(t.x-x,t.z-z)>(t.k<3?.5*t.s+.39:1.5));
  };
  for(const q of walk)for(const t of [.22,.5,.78]){
    const [x,z]=q[0].map((v,i)=>v+t*(q[5][i]-v));
    checkPath(x,z);
  }
  for(let x=-1187.52;x<-1181.31;x+=.1)checkPath(x,-37.76);
});

test('the white SUV, covered scooter and green two-wheeler fit behind the kerb on road 13',()=>{
  assert.equal(items.filter(t=>t.k===5).length,2);
  assert.ok(shanBlocked({x:-1184.3,z:-39.3,k:0,s:1.11},sites));
  for(const {x,z,s,k} of items.filter(t=>t.k>=4)){
    const w=k===4?1.1:.41,l=k===4?2.78:1.01;
    for(const u of [-w,0,w])for(const v of [-l,0,l]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      check(X,Z);
      assert.ok(actual(X,Z)>.14);
      assert.ok(W.roadGap(X,Z)>.7);
      for(const [a,b] of walls)assert.ok(seg(X,Z,a,b)[0]>.12);
    }
  }
  const r=W.roads[13],cuts=W.kerbCuts([]);
  for(const [x,z] of [[-1187.4,-36.46],[-1187.45,-37.56],[-1194,-40.63]])assert.ok(cuts(x,z,r,0));
  for(let d=127;d<=158;d+=.1){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-1.89,0,1.89]){
      const X=x-v*t,Z=z+u*t;
      assert.equal(sideLift(X,Z,ground),0);
      for(const [a,b] of walls)assert.ok(seg(X,Z,a,b)[0]>2.7);
    }
  }
});

test('the daytime attendant stands on the apron clear of the booth, shade and garden path',()=>{
  shanPeople({},()=>assert.fail('No garden'));
  const people=[];
  shanPeople(W.D,(area,path)=>people.push({area,...path}));
  assert.equal(people.length,1);
  const {x,z,area,day,speed}=people[0];
  assert.equal(area,'shanGate');
  assert.ok(day&&speed===0);
  check(x,z);
  assert.ok(Math.abs(ground(x,z)+actual(x,z)-apronY(x,z,ground))<.01);
  for(const [a,b] of walls)assert.ok(seg(x,z,a,b)[0]>.45);
  for(const q of walk)for(const [X,Z] of q)assert.ok(Math.hypot(x-X,z-Z)>1.5);
  const lids=buffers.laneIron;
  for(const [i,width] of [.82,.98,.98].entries())
    assert.ok(Math.abs(lids.P[i*12+6]-lids.P[i*12]-width)<.001);
  assert.equal(buffers.plain.ni/3,6*(12*4+1)*2);
});
