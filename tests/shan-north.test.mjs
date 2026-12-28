import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {siteBuildings} from '../hupan-site.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {makeShanUtility,bankLift} from '../shan-utility.js';
import {makeShanNorth,northRuns,northCut} from '../shan-north.js';
import {shanAncillary} from '../shan-ancillary.js';
import {shanSites} from '../shan-site.js';
import {shanLift,shanBlocked,shanGardens} from '../shan-gardens.js';
import {shanBays,shanCars} from '../shan-parking.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),garden=W.pts(data.zones[4][3]);
function check(x,z,max=65){
  assert.ok(W.inside(estate,x,z)&&W.inside(garden,x,z)&&z<max,[x,z].join());
}
const parts=[],walls=[],tops=[],mesh={};
const env={ground:W.ground,box:(...s)=>parts.push(s),mats:{shanWeave:1},
  buf:k=>mesh[k]??=new W.Buf(),lin:W.lin,walls,tops};
makeShanUtility(env,shanAncillary[0]);
const plants=makeShanNorth(env),stalls=shanBays(),cars=shanCars();
const source=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
  .filter(t=>t.x< -1190&&t.x> -1320&&t.z> -50&&t.z<65&&!shanBlocked(t,shanSites));
const roots=[...source,...shanGardens(shanSites,W.roads,data.items),...plants];

test('The raised service hall replaces precisely one shell and remains a single anonymous record',()=>{
  assert.equal(tops.length,1);
  const [{p,lo,top,floors}]=tops;
  assert.ok(siteBuildings(W.D).includes(W.D.shan.service));
  assert.deepEqual(W.pts(W.D.shan.service[4]),p);
  const rounded=p.map(a=>a.map(v=>+v.toFixed(2)));
  assert.deepEqual(roofs[2434],{p:rounded,lo,top:+top.toFixed(2),st:3,floors:1});
  assert.equal(floors,1);
  assert.equal(roofs.filter(b=>b.p.join()===rounded.join()).length,1);
  assert.equal(parts.filter(a=>a[7]==='#d79f23').length,2);
  assert.equal(parts.filter(a=>a[7]==='#71777a').length,4);
  assert.ok(mesh.metal.nv>=1200);
  assert.ok(12*parts.length+Object.values(mesh).reduce((n,b)=>n+b.ni/3,0)<8100);
});

test('The whole hall, paths, crowns, fittings and thirty-two grass bays stay in both polygons',()=>{
  for(const [,x,y,z,w,h,d,,ry=0,rx=0] of parts){
    assert.ok([x,y,z,w,h,d,ry,rx].every(Number.isFinite)&&Math.min(w,h,d)>0);
    for(const u of [-1,1])for(const v of [-1,1]){
      const a=u*w/2,b=v*(d*Math.abs(Math.cos(rx))/2+h*Math.abs(Math.sin(rx)));
      check(x+a*Math.cos(ry)+b*Math.sin(ry),z-a*Math.sin(ry)+b*Math.cos(ry));
    }
  }
  for(const {x,z,k,s} of plants){
    const r=k? s:6.25*s;
    for(const dx of [-r,r])for(const dz of [-r,r])check(x+dx,z+dz);
  }
  for(const [X,Z,a] of stalls.slice(19,51))for(const u of [-2.9,2.9])for(const v of [-1.75,1.75]){
    const x=X/10+u*Math.sin(a/100)+v*Math.cos(a/100),z=Z/10+u*Math.cos(a/100)-v*Math.sin(a/100);
    // The final car has moved onto the next tangent beyond 三街.
    check(x,z,Z/10>65?68:65);
    assert.equal(bankLift(x,z,W.ground),0);
  }
  for(const {P,N,I,nv,ni} of Object.values(mesh)){
    for(let i=0;i<3*nv;i+=3)check(P[i],P[i+2]);
    // Inspect the generated triangles before the automatic normal fix.
    for(let j=0;j<ni;j+=3){
      const a=3*I[j],b=3*I[j+1],c=3*I[j+2];
      const dx=k=>P[b+k]-P[a+k],dz=k=>P[c+k]-P[a+k];
      let dot=0;
      for(let k=0;k<3;k++){
        const i=(k+1)%3,t=(k+2)%3;
        dot+=N[4*I[j]+k]*(dx(i)*dz(t)-dx(t)*dz(i));
      }
      assert.ok(dot>0,[a,b,c,P[a],P[a+2],dot].join());
    }
  }
  assert.deepEqual([stalls.length,cars.length],[159,131]);
});

test('Kerb openings, inside corner and all three riding lines remain clear of obstructions',()=>{
  const cut=W.kerbCuts([]),road=W.roads[13];
  for(const [x,z] of [[-1193.01,-35.78],[-1192.93,-26.78],[-1237.86,-35.74],[-1278.97,2.45]]){
    assert.equal(cut(x,z,road,-.05),true);
    check(x,z);
  }
  for(const [x,z] of [[-1187.3,-26.78],[-1237.86,-41.48],[-1284.01,-.46]])
    assert.equal(northCut(x,z),false);
  for(const {edge} of northRuns){
    for(let i=1;i<edge.length;i++)for(const d of [-.65,0,.65]){
      const a=edge[i-1].at(d),b=edge[i].at(d);
      for(let j=0;j<=10;j++){
        const x=a[0]+(b[0]-a[0])*j/10,z=a[1]+(b[1]-a[1])*j/10;
        if(W.roadGap(x,z)>.02)assert.equal(shanLift(x,z,shanSites,W.ground),.16);
        assert.ok(walls.every(([X,Z,U,V])=>seg(x,z,[X,Z],[U,V])[0]>.51));
        assert.ok(cars.every(t=>Math.hypot(t.x-x,t.z-z)>4));
        assert.ok(roots.every(t=>Math.hypot(t.x-x,t.z-z)>(t.k===2?t.s:.51)),[x,z].join());
      }
    }
  }
});

test('The grass bank supports the trees and follows the same triangles as the bicycle',()=>{
  for(const {x,z,lift} of plants)assert.equal(lift,bankLift(x,z,W.ground));
  assert.ok(plants.some(t=>t.lift>1));
  const {P,I,ni}=mesh.hedge;
  for(let j=0;j<ni;j+=3){
    const mid=k=>(P[3*I[j]+k]+P[3*I[j+1]+k]+P[3*I[j+2]+k])/3;
    const x=mid(0),y=mid(1),z=mid(2),ground=W.ground(x,z);
    assert.ok(W.roadGap(x,z)>.12,[x,z,y,ground,W.roadGap(x,z)].join());
    assert.ok(Math.abs(Math.max(y,ground)-ground-bankLift(x,z,W.ground))<.00001);
  }
});
