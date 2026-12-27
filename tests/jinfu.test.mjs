import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import original from '../data/world.json' with {type:'json'};
import {jinfuRoofs,jinfuModel,jinfuBlocked} from '../jinfu-plan.js';
import {makeJinfu} from '../jinfu.js';

const measuredArea=58668.93;
test('36 roofs beyond the boundary, only on the traced map',()=>{
  const d=jinfuModel(original);
  assert.strictEqual(jinfuModel(d),d);
  for(const field of ['buildings','roads','items','terrain','estate'])assert.strictEqual(d[field],original[field]);
  assert.equal(d.jinfu.plan.length,36);
  let area=0;
  for(const [i,{p}] of jinfuRoofs.entries()){
    assert.deepEqual(W.pts(d.jinfu.plan[i][4]),p);
    for(const [j,[a,b]] of p.entries()){
      const [x,z]=p[(j+1)%p.length];
      assert.ok(b< -83.7-(a+1505.5)*5.4/563.9-5);
      area+=(x*b-a*z)*.5;
      assert.ok(jinfuBlocked({x:a,z:b,k:2}));
    }
  }
  assert.ok(Math.abs(area-measuredArea)<.01,area);
  for(const [key,index] of [['roads',176],['roads',244],['buildings',1748]]){
    const changed={...original,[key]:original[key].with(index,[])};
    assert.strictEqual(jinfuModel(changed),changed);
  }
});

test('all native props inside the sheds are filtered and cars survive',()=>{
  let inside=0,blocked=0;
  for(const [a,b,k,s] of original.items){
    const x=a/10,z=b/10;
    if(x< -1400||x> -900||z< -450||z> -60)continue;
    const skip=jinfuBlocked({x,z,k,s:s/100});
    if(skip){blocked++;assert.notEqual(k,4)}
    if(jinfuRoofs.some(t=>W.inside(t.p,x,z))){inside++;assert.ok(skip)}
  }
  assert.equal(inside,41);
  assert.equal(blocked,75);
  assert.ok(!jinfuBlocked({x:-1200,z:-72,k:0}));
});

test('compact mesh follows each fold with consistent winding, no repeated or degenerate faces',()=>{
  W.setData(original);W.prepRoads();
  assert.ok(jinfuModel(W.D).jinfu);
  const groups={},walls=[],tops=[];
  const buf=k=>groups[k]??=new W.Buf();
  makeJinfu({buf,lin:W.lin,tops,walls,ground:W.ground,rng:W.rng,mats:{jinfuWall:{},jinfuRoof:{}}});
  assert.equal(walls.length,167);
  assert.equal(new Set(tops.map(t=>t.jinfu)).size,36);
  for(const {top,lo,p} of tops){
    assert.ok(top>lo+4&&top<lo+13);
    for(const [x,z] of p)assert.ok(W.ground(x,z)<lo);
  }
  const faces=new Set();
  let area=0;
  for(const [name,b] of Object.entries(groups)){
    for(let i=0;i<b.ni;i+=3){
      const points=Array.from(b.I.subarray(i,i+3),j=>Array.from(b.P.subarray(j*3,j*3+3)));
      const [a,p,c]=points,U=p.map((q,i)=>q-a[i]),V=c.map((q,i)=>q-a[i]);
      const cross=U.map((q,j)=>U[(j+1)%3]*V[(j+2)%3]-U[(j+2)%3]*V[(j+1)%3]);
      assert.ok(Math.hypot(...cross)>1e-6);
      assert.ok(cross.reduce((s,v,j)=>s+v*b.N[4*b.I[i]+j],0)>0);
      const code=points.map(p=>p.join(',')).sort().join('/');
      assert.ok(!faces.has(code));
      faces.add(code);
      if(name==='jinfuRoof'){
        area+=cross[1]*.5;
        const x=(a[0]+p[0]+c[0])/3,z=(a[2]+p[2]+c[2])/3;
        assert.ok(jinfuRoofs.some(t=>W.inside(t.p,x,z)));
      }
    }
  }
  // Four raised monitor caps cover part of the main ridges.
  assert.ok(area>measuredArea&&area<measuredArea*1.011);
  assert.ok(faces.size<6000);
});
