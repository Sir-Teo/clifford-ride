import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeLakeside} from '../lakeside-school.js';
import {campusFloor} from '../lakeside-site.js';

test('four projecting classroom bays have low bars and outward-opening upper leaves',()=>{
  W.setData(data);
  W.prepRoads();
  const faces=[],batches={};
  const noop=()=>{};
  class Skin extends W.Buf{
    quad(a,b,c,d,n,...rest){
      faces.push({p:[a,b,c,d],n});
      super.quad(a,b,c,d,n,...rest);
    }
  }
  makeLakeside({...W,mats:{},night:[],walls:[],tops:[],box:noop,cyl:noop,solid:noop,
    fence:noop,sign:noop,patch:noop,buf:m=>batches[m]??=(m==='plain'?new Skin():new W.Buf())});
  for(const z of [706.5,727.5])for(const k of [1,2]){
    const y=campusFloor+k*3.68+.74;
    const bay=faces.filter(({p})=>p.every(([X,Y,Z])=>X<=719&&X>718.30&&
      Math.abs(Z-z)<1.06&&Y>y-.16&&Y<y+2.37));
    const bars=bay.filter(({p})=>p.every(([x])=>Math.abs(x-718.654)<1e-6));
    assert.equal(bars.length,12);
    assert.ok(bars.every(({p})=>p.every(([,h])=>h<=y+.816)));
    const open=bay.filter(({n})=>n[0]&&n[2]);
    assert.equal(open.length,8);
    assert.ok(open.every(({p})=>p.every(([,h])=>h>=y+.869)));
    assert.equal(open.filter(({n})=>n[0]>0).length,4);
    for(const {p:[a,b,c],n} of bay){
      const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
      const cross=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
      assert.ok(n.reduce((sum,x,i)=>sum+x*cross[i],0)>0);
    }
    assert.equal(bay.length,39);
  }
});
