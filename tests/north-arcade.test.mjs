import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {wonderCourt} from '../wonderland-court.js';

test('遇见湘 projects over its own plinth, clear of the planters and parking turn',()=>{
  W.setData(data);W.prepRoads();
  const walls=[],signs=[],pleats=[],foliage=[];
  wonderCourt({box(){},solid:(...a)=>walls.push(a),ground:W.ground,lin:W.lin,
    buf:(m,x,z)=>({quad:(a,b,c,d,n)=>{
      if(m==='plain'&&a[1]===26.5&&a[2]>-650.24&&c[1]===30.05&&n[0]>0&&a[0]>470.7)pleats.push([a,b]);
      if(m==='plain'&&x===471&&z===-651)foliage.push(a,b,c,d);
    }}),plants:[],sign:(...a)=>signs.push(a),cyl(){}},38);
  const [x,z,w,d]=walls.find(([x])=>x===470.82);
  for(const s of ['遇见湘','Yu   Jian   Xiang    地道湖南']){
    const [,X,,Z,h,width]=signs.find(([s0])=>s===s0);
    assert.ok(h===Math.PI/2&&X>x+w/2&&Math.abs(Z-z)+width/2<d/2);
  }
  assert.equal(pleats.length,20);
  assert.ok(foliage.length>100);
  for(const [X,Y,Z] of foliage)assert.ok(Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2&&Y>=26.5&&Y<30.05);
  for(const [X,Z] of [[472,-648],[472.42,-650],[471.34,-652.58],[471.34,-656]])
    for(const [u,v,a,b] of walls)assert.ok(Math.abs(X-u)>a/2+.4||Math.abs(Z-v)>b/2+.4);
});
