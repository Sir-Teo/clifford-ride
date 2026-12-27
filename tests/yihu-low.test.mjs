import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lowBlocks} from '../yihu-plan.js';
import {yihuLow,yihuDoors} from '../yihu-low.js';

W.setData(data);
W.prepRoads();

const blocks=lowBlocks.map(s=>{
  const batches={},boxes=[],fits=[];
  const buf=k=>batches[k]??=new W.Buf();
  const box=(k,x,y,z,w,h,d,c,a)=>boxes.push({k,x,y,z,w,h,d,c,a});
  const site={...s,seed:505+s.index,base:W.ground(s.x,s.z)+.16};
  yihuLow({buf,box,fits,lin:W.lin,ground:W.ground},site);
  const c=Math.cos(s.a),t=Math.sin(s.a);
  const local=(x,z)=>[c*(x-s.x)+t*(z-s.z),c*(z-s.z)-t*(x-s.x)];
  return {site,doors:yihuDoors(site,W.ground),local,batches,boxes,fits};
});

test('Yihu low-rise stairs face the lane and step with the terrain',()=>{
  assert.equal(blocks.length,7);
  assert.equal(blocks.reduce((n,b)=>n+b.doors.length,0),15);
  for(const {site:s,doors,boxes,local} of blocks){
    for(const d of doors){
      const [u,v]=local(d.x,d.z);
      assert.ok(Math.abs(d.u-u)<.001&&Math.abs(v+s.d/2)<.001);
      const h=d.base-W.ground(d.x,d.z);
      assert.ok(h>=.159&&h<.33);
      for(const side of [-.97,.97]){
        const c=Math.cos(s.a),t=Math.sin(s.a);
        assert.ok(d.base-W.ground(d.x+c*side+t*1.43,d.z+t*side-c*1.43)>.13);
      }
      let floor=false,canopy=false;
      for(const b of boxes){
        const [x,z]=local(b.x,b.z);
        if(Math.abs(x-u)>=.9+b.w/2||z-b.d/2>=v-.23)continue;
        if(b.y+b.h<=d.base+.06)floor=true;
        else if(b.y>=d.base+2.4)canopy=true;
        else assert.fail('entry approach must allow two people under the canopy');
      }
      assert.ok(floor&&canopy);
    }
    for(const [x,z] of s.p){
      const [u,v]=local(x,z);
      assert.ok(boxes.some(b=>{
        const [a,c]=local(b.x,b.z);
        return Math.abs(u-a)<=b.w/2+.001&&Math.abs(v-c)<=b.d/2+.001&&
          b.y<W.ground(x,z)&&b.y+b.h>W.ground(x,z);
      }),'foot of each corner reaches the terrain');
    }
  }
});

test('Yihu front has three balcony rows, a recessed fifth storey and bounded detail',()=>{
  for(const {site:s,doors,local,batches,boxes,fits} of blocks){
    const ids=new Set(),levels=new Set(),balconies=new Set();
    const limit=Math.max(...doors.map(d=>d.base))+15.56;
    let triangles=12*boxes.length,peak=-Infinity;
    for(const b of boxes){
      const [u,v]=local(b.x,b.z);
      assert.ok(b.w>0&&b.h>0&&b.d>0&&Math.abs(b.a+s.a)<.0001);
      assert.ok(Math.abs(u)+b.w/2<=s.w/2+.28&&v-b.d/2>=-s.d/2-2&&v+b.d/2<=s.d/2+.8);
      peak=Math.max(peak,b.y+b.h);
    }
    assert.ok(Math.abs(peak-limit)<.001);
    assert.ok(fits.every(f=>f[0]===3&&f.slice(1,7).every(Number.isFinite)));
    for(const [key,b] of Object.entries(batches)){
      triangles+=b.ni/3;
      for(let i=0;i<b.ni;i++)assert.ok(b.I[i]<b.nv);
      for(let i=0;i<b.nv;i++){
        const [u,v]=local(b.P[3*i],b.P[3*i+2]),y=b.P[3*i+1];
        assert.ok(Math.abs(u)<s.w/2+.28&&v>=-s.d/2-2&&v<=s.d/2+.8&&y<=limit+.001);
        const d=doors.reduce((a,b)=>Math.abs(u-b.u)<Math.abs(u-a.u)?b:a);
        const level=Math.floor((y-d.base)/3.03);
        if(key==='dquPane'){
          ids.add(b.C[i*4+3]);
          levels.add(level);
          if(level===4)assert.ok(v>=-s.d/2+1.9,'top-floor glazing set back');
        }
        if(key==='yihuBalustrade'&&v<-s.d/2-1.65)balconies.add(level);
      }
    }
    assert.deepEqual(levels,new Set([0,1,2,3,4]));
    assert.deepEqual(balconies,new Set([1,2,3]));
    assert.ok(ids.size>50&&triangles<10000);
  }
});
