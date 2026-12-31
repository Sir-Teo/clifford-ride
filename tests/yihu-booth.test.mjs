import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {kiosk,linkLift} from '../yihu-link-plan.js';
import {yihuLink} from '../yihu-link.js';

W.setData(raw);W.prepRoads();
const [X,Z]=kiosk,base=W.ground(X,Z)+.119;
const faces=[],noop=()=>{};
yihuLink({...W,walls:[],box:noop,beam:noop,ball:noop,cyl:noop,solid:noop,sign:noop,V:(...p)=>p,
  buf:(m,x,z)=>m==='metal'?new W.Buf(false):({quad(a,b,c,d,n){
    if(m==='plain'&&x===X&&z===Z&&n[1]>.8)faces.push([a,b,c,d]);
  }})},false);

test('two separate paving slabs follow the grade at booth 56',()=>{
  const slabs=faces.filter(([a])=>a[1]<base);
  assert.equal(slabs.length,2);
  assert.ok(Math.abs(slabs[1][0][0]-slabs[0][2][0]-.02)<1e-6);
  for(const q of slabs)for(const [x,y,z] of q){
    assert.equal(linkLift(x,z),.12);
    assert.ok(Math.abs(y-W.ground(x,z)-linkLift(x,z)-.02)<1e-6);
    assert.ok(z>Z+.84&&z<Z+1.7);
  }
});

test('the shallow roof meets all four hips without an open seam',()=>{
  const top=faces.filter(([a])=>a[1]>base+2.7);
  assert.equal(top.length,5);
  for(const q of top)for(let i=0;i<4;i++){
    const a=q[i],b=q[(i+1)%4];
    assert.ok(faces.some(r=>r.some((p,j)=>p.every((v,k)=>v===b[k]&&r[(j+1)%4][k]===a[k]))));
  }
});
