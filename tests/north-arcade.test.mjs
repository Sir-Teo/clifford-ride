import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {wonderCourt} from '../wonderland-court.js';

test('遇见湘 projects over its own plinth, clear of the planters and parking turn',()=>{
  W.setData(data);W.prepRoads();
  const walls=[],signs=[],pleats=[],foliage=[],rocks=[],inset=[];
  wonderCourt({box(){},solid:(...a)=>walls.push(a),ground:W.ground,lin:W.lin,
    buf:(m,x,z)=>({quad:(a,b,c,d,n)=>{
      if(m==='plain'&&a[1]===26.5&&a[2]>-650.24&&c[1]===30.05&&n[0]>0&&a[0]>470.7)pleats.push([a,b]);
      if(m==='plain'&&x===471&&z===-651){
        foliage.push(a,b,c,d);
        if(n[1]===1&&a[1]<26.7)rocks.push(a);
      }
      if(m==='plain'&&a[0]===471.1&&b[0]===471.1&&a[1]===25.76)inset.push([a,b,c]);
    }}),plants:[],sign:(...a)=>signs.push(a),cyl(){}},38);
  const [x,z,w,d]=walls.find(([x])=>x===470.82);
  for(const s of ['遇见湘','Yu   Jian   Xiang    地道湖南']){
    const [,X,,Z,h,width]=signs.find(([s0])=>s===s0);
    assert.ok(h===Math.PI/2&&X>x+w/2&&Math.abs(Z-z)+width/2<d/2);
  }
  assert.equal(pleats.length,20);
  assert.ok(Math.abs(pleats[11][1][2]-pleats[12][0][2]-.36)<1e-6);
  assert.equal(rocks.length,2);
  assert.equal(inset.length,1);
  const [[a,b,c]]=inset;
  assert.ok(a[0]<x+w/2&&a[2]-b[2]>1.2&&c[1]<26.44);
  assert.ok(foliage.length>100&&foliage.length<=64*4);
  for(const [X,Y,Z] of foliage)assert.ok(Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2&&Y>=26.5&&Y<30.05);
  for(const [X,Z] of [[472,-648],[472.42,-650],[471.34,-652.58],[471.34,-656]])
    for(const [u,v,a,b,angle=0] of walls){
      const c=Math.cos(angle),s=Math.sin(angle),dx=X-u,dz=Z-v;
      assert.ok(Math.abs(dx*c-dz*s)>a/2+.4||Math.abs(dx*s+dz*c)>b/2+.4);
    }
  const posts=walls.filter(p=>p[2]===.42&&p[3]===.42);
  const rails=walls.filter(p=>p[2]===.045);
  assert.equal(posts.length,10);
  assert.equal(rails.length,9);
  for(const [i,[x,z,,length,angle]] of rails.entries()){
    for(const j of [0,1]){
      const [u,v]=posts[i+j],d=length*(j-.5);
      assert.ok(Math.hypot(u-x-d*Math.sin(angle),v-z-d*Math.cos(angle))<1e-6);
    }
  }
});
