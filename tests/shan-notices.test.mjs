import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex,blocksTravelLane} from '../navigation.js';
import {mapFootprints} from '../ride-charts.js';
import {makeNotices,noticeRing,noticeLift} from '../shan-notices.js';
import {curveCars,makeCurve} from '../shan-curve.js';
import {gateCars} from '../shan-gates.js';
import {shanLift,shanBlocked} from '../shan-gardens.js';

W.setData(data);
W.prepRoads();
const {D,ground,roads}=W,estate=W.pts(D.estate[0]),{roadH}=roadIndex(roads);
const walls=[],parts=[],tops=[],signs=[],path=new W.Buf(),pavement={};
const trees=makeNotices({...W,buf:()=>path,box:(...args)=>parts.push(args),
  tops,walls,sign:(...args)=>signs.push(args)});
const cars=makeCurve({...W,buf:m=>pavement[m]??=new W.Buf()});
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),x+','+z);
const clear=(x,z,k)=>assert.ok(shanBlocked({x,z,k,s:1},D.shan.sites));

test('one new single-storey outline matches the notice-board building in the map and world',()=>{
  assert.equal(tops.length,1);
  assert.equal(D.shan.sites.length,44);
  assert.equal(tops[0].floors,1);
  assert.deepEqual(W.pts(D.shan.notice[4]),noticeRing);
  assert.equal(mapFootprints(W).filter(p=>p.flat().join()===noticeRing.flat().join()).length,1);
  assert.equal(signs.length,3);
  for(const [text,x,y,z,yaw] of signs){
    assert.equal(text,'山泉居公告栏');
    inside(x,z);clear(x,z,0);
    assert.ok(W.roadGap(x,z)>3&&Math.sin(yaw)>.94&&y-ground(x,z)>1.8);
  }
  for(const [m,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    const r=Math.hypot(w,d)/2;
    for(const a of [-r,r])for(const b of [-r,r])inside(x+a,z+b);
  }
  for(const [x,z] of noticeRing){
    clear(x,z,0);
    assert.ok(ground(x,z)<tops[0].lo&&W.roadGap(x,z)>6);
    assert.ok(trees.every(t=>!W.inside(noticeRing,t.x,t.z)));
  }
});

test('the approach is continuous between both edges of the turn and the two low steps',()=>{
  for(let i=0;i<26;i++){
    const at=j=>Array.from(path.P.slice((12*i+j)*3,(12*i+j+1)*3));
    const strip=[0,1,2,3].map(at);
    for(const [x,y,z] of strip){
      assert.ok(ground(x,z)+.12<y);
      inside(x,z);
    }
    for(const t of [.1,.5,.9]){
      const mix=([x,y,z],[u,v,w])=>[x+(u-x)*t,y+(v-y)*t,z+(w-z)*t];
      const a=mix(strip[0],strip[3]),b=mix(strip[1],strip[2]),[x,y,z]=mix(a,b);
      assert.ok(Math.abs(ground(x,z)+noticeLift(x,z,ground)-y)<.009);
      assert.ok(Math.abs(a[1]-b[1])<.024);
      assert.ok(walls.every(([u,v,c,d])=>seg(x,z,[u,v],[c,d])[0]>.36));
    }
    if(i===25)for(const [x,,z] of strip.slice(1,3))assert.ok(Math.abs(W.roadGap(x,z))<.04);
  }
});

test('the curved aprons carry 17 cars without obstructing the street, notices or Seventh Street walk',()=>{
  assert.equal(cars.length,17);
  assert.deepEqual(cars,curveCars());
  for(const b of Object.values(pavement))for(let i=0;i<b.nv;i++)inside(b.P[3*i],b.P[3*i+2]);
  const all=[...cars,...gateCars()];
  for(const q of cars){
    const {x,z,s}=q,c=Math.cos(s),n=Math.sin(s);
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const a of [-1.125,0,1.125])for(const b of [-2.55,0,2.55]){
      const X=x+a*c+b*n,Z=z-a*n+b*c;
      assert.ok(W.roadGap(X,Z)>.28);
      assert.ok(Math.abs(shanLift(X,Z,D.shan.sites,ground)-.144)<1e-6,[X,Z].join());
      assert.ok(walls.every(([u,v,w,h])=>seg(X,Z,[u,v],[w,h])[0]>.38));
      assert.ok(all.every(p=>p===q||Math.hypot(X-p.x,Z-p.z)>3.2));
      assert.ok(X> -1175.4||Z<160.5||Z>165.5);
    }
  }
  for(const [x,z] of [[-1166.4,151.3],[-1170.3,163.4],[-1166.2,185.4],[-1154.4,198.4]])clear(x,z,4);
});
