import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {siteBuildings} from '../hupan-site.js';
import {remainingBlocks} from '../compact-grounds.js';
import {makeShanAncillary,shanAncillary} from '../shan-ancillary.js';
import {shanSites} from '../shan-site.js';
import {shanLift,shanBlocked,shanGardens} from '../shan-gardens.js';
import {landingRows,landingLift} from '../shan-landing.js';
import {ridgeRows,ridgePoint} from '../shan-ninth.js';
import {courtBanks} from '../shan-court.js';

W.setData(data);
W.prepRoads();
const {ground}=W;
const limits=[data.estate[0],data.zones[4][3]].map(W.pts);
const north=new W.Buf(),parts=[],walls=[],mesh={},tops=[];
const plants=makeShanAncillary({ground,tops,walls,mats:{},lin:W.lin,
  box:(...a)=>{if(a[3]>300)parts.push(a)},
  buf:(k,x,z)=>z>300?(mesh[k]??=new W.Buf()):north});
function close(a,b,d=1e-6){
  assert.ok(Math.abs(a-b)<d,[a,b].join());
}
const gap=(x,z)=>Math.min(...walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));
const checkInside=(x,z,r=0)=>{
  assert.ok(x+r< -1244);
  for(const [i,p] of limits.entries()){
    assert.ok(W.inside(p,x,z));
    const margin=(i?7.4:13.1)+r;
    assert.ok(p.every((a,j)=>seg(x,z,a,p[(j+1)%p.length])[0]>margin),[x,z,r].join());
  }
};

test('The two small western roofs share a renderer and keep their original map rings and levels',()=>{
  assert.equal(tops.length,2);
  const {p,lo,top,floors}=tops[1];
  assert.equal(p,shanAncillary[1].p);
  assert.ok(siteBuildings(W.D).includes(W.D.shan.low));
  assert.deepEqual(W.pts(W.D.shan.low[4]),p);
  assert.equal(W.D.shan.low[3],'');
  assert.equal(floors,1);
  assert.deepEqual(roofs[2435],{p,lo:+lo.toFixed(2),top:+top.toFixed(2),st:3,floors:1});
  const rest=remainingBlocks(roofs,tops);
  assert.equal(rest.length,roofs.length-2);
  assert.ok(!rest.includes(roofs[2435]));
  const hood=parts.find(q=>q[4]===3.923);
  close(hood[1],-1256.5);
  assert.ok(hood[3]>345.5&&hood[2]<lo+2.8);
  const square=parts.find(q=>q[4]===1.073);
  assert.ok(square[1]> -1254&&square[3]>340&&square[2]>top-.25);
  const plinth=parts.find(q=>q[0]==='pave'&&q[4]===12.9);
  close(plinth[2]+plinth[5],lo);
  for(let i=0;i<4;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%4];
    for(let j=0;j<=80;j++){
      const u=x+(X-x)*j/80,v=z+(Z-z)*j/80,y=ground(u,v);
      assert.ok(y>=plinth[2]+.41&&y<lo-.149);
      close(gap(u,v),0);
    }
  }
});

test('All four building faces, roof edges, railings and plant crowns are inside both boundaries',()=>{
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const X of [x-w/2,x+w/2])for(const Z of [z-d/2,z+d/2])checkInside(X,Z);
  }
  for(const {nv,ni,P,I} of Object.values(mesh)){
    for(let i=0;i<nv;i++){
      checkInside(P[3*i],P[3*i+2]);
      assert.ok(Number.isFinite(P[3*i+1]));
    }
    for(let i=0;i<ni;i++)assert.ok(I[i]<nv);
  }
  const existing=[...courtBanks(),...shanGardens(shanSites,W.roads,W.D.items),
    ...W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
      .filter(t=>t.k<=2&&!shanBlocked(t,shanSites))];
  assert.equal(plants.filter(t=>t.k===0).length,2);
  assert.equal(plants.filter(t=>t.k===2).length,13);
  for(const t of plants){
    const {x,z}=t,r=t.s*(t.k===0?6.25:1);
    checkInside(x,z,r);
    assert.ok(!shanBlocked(t,shanSites));
    assert.ok(gap(x,z)>r+.35);
    assert.ok(existing.every(q=>Math.hypot(q.x-x,q.z-z)>4.5));
  }
});

test('The level apron at z345.5 lands on four existing ridge edges and supports all 64 triangles',()=>{
  const rows=landingRows(ground),edge=rows.at(-1);
  assert.equal(rows.length,9);
  assert.equal(edge.length,5);
  const ridge=ridgeRows(ground);
  const first=ridge.findIndex(row=>row.xyz[0]===edge[0]);
  assert.ok(first>0);
  for(const [j,p] of edge.entries()){
    assert.equal(ridge[first+j].xyz[0],p);
    close(rows[0][j][2],345.5);
    close(rows[0][j][1],tops[1].lo);
    close(rows[1][j][1],tops[1].lo);
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    for(let j=1;j<b.length;j++){
      const p=a[j-1],r=b[j];
      for(const [o,q] of [[b[j-1],r],[r,a[j]]]){
        const [u,h,v]=o.map((n,k)=>n-p[k]),[U,H,V]=q.map((n,k)=>n-p[k]);
        assert.ok(v*U-u*V>.33);
        for(let s=0;s<=1;s+=.25)for(let t=0;t<=1-s;t+=.25){
          const x=p[0]+u*s+U*t,y=p[1]+h*s+H*t,z=p[2]+v*s+V*t;
          assert.ok(y-ground(x,z)>.74);
          close(y,ground(x,z)+landingLift(x,z,ground));
          close(y,ground(x,z)+shanLift(x,z,shanSites,ground));
        }
      }
      const [x,y,z]=b[j],[X,Y,Z]=a[j];
      assert.ok(Math.abs(y-Y)<.041*Math.hypot(X-x,Z-z));
    }
  }
  for(const [x,z] of [[-1259,347],[-1254.4,349],[-1256.6,345.49],[-1258,351.9]])
    assert.equal(landingLift(x,z,ground),0);
});

test('The two riding lines clear the near corner, guardrails and planted banks',()=>{
  for(const t of [-.65,0,.65]){
    for(let d=89;d<=115;d+=.04)assert.ok(gap(...ridgePoint(d,t/1.6))>.98);
    for(const row of landingRows(ground).slice(1)){
      const [x,,z]=row[2];
      assert.ok(gap(x+t,z)>.624);
      assert.ok(landingLift(x+t,z,ground)>0||row===landingRows(ground).at(-1));
    }
  }
});
