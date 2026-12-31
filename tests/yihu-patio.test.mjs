import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shopCourt} from '../yihu-shops-court.js';

W.setData(data);W.prepRoads();
const slats=[],frames=[],walls=[],noop=()=>{};
const white=W.lin('#e6dfd3');
shopCourt({...W,walls,cyl:noop,solid:noop,
  box(m,x,y,z,w,h,d,c,a){
    if(c==='#e6dfd3'&&h===.036)frames.push({x,y,z,w,a});
  },
  buf:()=>({quad(a,b,c,d,n,uv,col){
    if(col.every((v,i)=>v===white[i]))slats.push({p:[a,b,c,d],n});
  }})
});

test('six lattice panels meet their posts and both rails without projecting onto the pavement',()=>{
  assert.equal(frames.length,6);
  assert.equal(slats.length,20+3*24+2*28);
  for(const {p,n} of slats){
    const [a,b,c]=p;
    assert.ok((b[0]-a[0])*n[2]-(b[2]-a[2])*n[0]>0&&c[1]>b[1]);
    assert.ok(frames.some(({x,y,z,w,a})=>{
      const s=Math.sin(a),t=Math.cos(a);
      return p.every(([X,Y,Z])=>{
        const u=(X-x)*t-(Z-z)*s,v=(X-x)*s+(Z-z)*t;
        if(Math.abs(u)>w/2+.01||v<.01||v>.026)return false;
        return Math.abs(u)>w/2-.03||Y>=y&&Y<=y+.036||Y>=y+.48&&Y<=y+.613;
      });
    }));
  }
});

test('the wine terrace faces west and the café opening stays clear',()=>{
  assert.equal(slats.filter(({n})=>n[0]<-.99).length,56);
  for(const [x,,X] of walls)assert.ok(Math.max(x,X)<572.37-.6);
});
