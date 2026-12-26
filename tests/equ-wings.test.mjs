import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {layout} from '../equ-plan.js';
import {cuihuDoors,cuihuWings} from '../equ-wings.js';

W.setData(data);
W.prepRoads();
const sites=layout().map((s,index)=>({...s,index,seed:73913+193*index,
  base:W.ground(s.x,s.z)+.16,floors:6})).filter(s=>['H','J','Q'].includes(s.k));
const near=(x,y,t=.001)=>assert.ok(Math.abs(x-y)<t,x+' vs '+y);
const at=(s,u,v)=>[s.x+u*Math.cos(s.a)-v*Math.sin(s.a),s.z+v*Math.cos(s.a)+u*Math.sin(s.a)];
function build(s){
  const batches={},fits=[],boxes=[];
  const buf=k=>batches[k]??=new W.Buf();
  const box=(k,x,y,z,w,h,d,c,a)=>boxes.push({k,x,y,z,w,h,d,c,a});
  cuihuWings({buf,box,fits,lin:W.lin,ground:W.ground,rng:W.rng},s);
  return {batches,fits,boxes};
}

test('the 24 orthogonal wing plans have two clear approaches through the recesses',()=>{
  assert.deepEqual(['H','J','Q'].map(k=>sites.filter(s=>s.k===k).length),[12,4,8]);
  for(const s of sites){
    const doors=cuihuDoors(s);
    assert.deepEqual(doors.map(d=>d.side),[-1,1]);
    for(const {u,v,side,x,z,y,width} of doors){
      const [X,Z]=at(s,u,v);
      near(x,X);near(z,Z);near(s.base+.32,y);
      assert.ok(width>=1.62&&y>W.ground(x,z)+.12&&y<W.ground(x,z)+.9);
      for(const dv of [-width/2,0,width/2]){
        assert.ok(W.inside(s.p,...at(s,u-.03*side,v+dv)));
        for(let t=Math.abs(u)+.03;t<=s.w/2+.1;t+=.16)
          assert.ok(!W.inside(s.p,...at(s,side*t,v+dv)));
      }
    }
  }
});

test('Cuihu wing mesh follows the hillside and keeps the painted parapets open at the light courts',()=>{
  for(const s of sites){
    const {batches,boxes,fits}=build(s);
    let count=12*boxes.length,top=0;
    for(const b of Object.values(batches)){
      assert.equal(b.ni%6,0);
      count+=b.ni/3;
      for(let i=0;i<b.nv;i++){
        const [x,y,z]=b.P.subarray(3*i,3*i+3);
        assert.ok(Number.isFinite(x+y+z));
        near(Math.hypot(...b.N.subarray(4*i,4*i+3)),127,1);
        top=Math.max(top,y);
        if(b===batches.dquPane)assert.ok(y-W.ground(x,z)>.25);
      }
    }
    near(top,s.base+18.85);
    assert.ok(count<6000,'triangle budget at '+s.index);
    assert.ok(batches.dquPane.ni>=250*6&&batches.walkupIron.ni===80*6);
    assert.ok(fits.length&&fits.every(q=>q[0]===3&&q.slice(1,7).every(Number.isFinite)));
    for(const b of boxes){
      near(b.a,-s.a);
      assert.ok(b.w>0&&b.h>0&&b.d>0);
    }
    const foot=batches.pave,roof=batches.plain,ids=new Set();
    for(let i=0;i<batches.dquPane.nv;i+=4)ids.add(batches.dquPane.C[4*i+3]);
    assert.ok(ids.size>140);
    for(const [x,z] of s.p){
      let supported=false;
      for(let i=0;i<foot.nv;i++){
        const [X,Y,Z]=foot.P.subarray(i*3,i*3+3);
        if(Math.hypot(x-X,z-Z)<.001&&Y<W.ground(x,z)-.25)supported=true;
      }
      assert.ok(supported);
    }
    let area=0,expected=0;
    for(const [i,[x,z]] of s.p.entries()){
      const [X,Z]=s.p[(i+1)%s.p.length];
      expected+=x*Z-X*z;
    }
    for(let i=0;i<roof.nv;i+=4){
      const p=Array.from({length:4},(_,j)=>roof.P.subarray((i+j)*3,(i+j+1)*3));
      if(!p.every(v=>Math.abs(v[1]-s.base-17.88)<.001))continue;
      assert.ok(W.inside(s.p,(p[0][0]+p[2][0])/2,(p[0][2]+p[2][2])/2));
      for(let j=0;j<4;j++){
        const [x,,z]=p[j],[X,,Z]=p[(j+1)%4];
        area+=x*Z-X*z;
      }
    }
    near(Math.abs(area)/2,Math.abs(expected)/2,.003);
  }
});
