import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hujingAprons,hujingPaths} from '../hujing-gardens.js';

W.setData(data);
W.prepRoads();

test('both compact returns meet the sill, ramp and kerb without inverted faces',()=>{
  const {sites}=W.D.hujing;
  let tight=0;
  for(const {s,start,end,surface} of hujingPaths(sites,W.ground).entries){
    const sides=[],top=[];
    const buf=m=>({quad(a,b,c,d,n){
      const p=[a,b,c,d];
      if(m==='pave')top.push(p);
      if(m==='plain'&&p.every(q=>Math.abs(q[0]-a[0])<1e-6)&&Math.abs(Math.abs(a[0]-s.x)-.93)<1e-6)
        sides.push({p,n});
    }});
    hujingAprons({...W,buf},[s]);
    assert.equal(top.length,3);
    assert.equal(sides.length,4);
    if(s.road===647)tight++;
    for(const {p:[a,b,c,d],n} of sides){
      assert.ok((a[0]-s.x)*n[0]>.92);
      for(const [x,y,z] of [a,b,c,d]){
        if(!top.flat().some(q=>q[0]===x&&q[1]===y&&q[2]===z))
          assert.ok(y<W.ground(x,z)-.2);
      }
      for(const [l,r] of [[b,c],[c,d]]){
        const cross=(l[1]-a[1])*(r[2]-a[2])-(l[2]-a[2])*(r[1]-a[1]);
        assert.ok(cross*n[0]>0,'fold at '+s.index);
      }
    }
    for(const [x,y,z] of top.flat()){
      const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
      assert.ok(Math.abs(y-surface(u,v))<1e-6);
      assert.ok(sides.some(({p})=>p.some(q=>q[0]===x&&q[1]===y&&q[2]===z)));
    }
    assert.ok(start>8.22&&end>start);
  }
  assert.equal(tight,9);
});
