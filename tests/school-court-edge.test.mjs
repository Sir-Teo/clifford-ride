import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {courtEdge} from '../school-court-edge.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const trees=W.D.items.filter(([x,z,k])=>k===0&&x>3960&&x<4100&&z> -3900&&z< -3200);
for(const compact of [false,true])test('east court gate, two-sided lookout and walk clearances, '+(compact?'compact':'full'),()=>{
  const boxes=[],hits=[],quads=[];
  courtEdge({compact,ground:W.ground,lin:W.lin,solid:(...b)=>hits.push(b),
    box:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),
    buf:m=>({quad(...q){
      assert.ok(m==='metal'||m==='foyer');
      assert.ok(q.flat(2).every(a=>a===undefined||Number.isFinite(a)));
      quads.push({m,points:q.slice(0,4),n:q[4]});
    }})});
  assert.ok(boxes.length*12+quads.length*2<972);
  for(const k of [0,2]){
    const front=quads.filter(q=>q.n[k]===-1&&q.points[0][0]<404);
    const glass=front.filter(q=>q.m==='foyer');
    assert.equal(glass.length,2);
    for(const {points:[a,b]} of glass){
      assert.ok(Math.abs(a[2-k]-b[2-k])>.78);
      const below=front.filter(({points:[p,q,r]})=>p[2-k]===a[2-k]&&q[2-k]===b[2-k]&&r[1]<a[1]);
      assert.equal(below.length,2);
    }
  }
  for(const {points:[a,b]} of quads){
    if(a[0]===405&&a[2]>-348&&b[2]<-342)
      assert.ok(a[2]>=-348+.296&&b[2]<=-342-.296);
  }
  assert.deepEqual(boxes.filter(o=>o.h>2.65).map(o=>o.z),[-348,-342]);
  assert.ok(quads.length>200);
  assert.ok(trees.some(([x,z])=>x===4015&&z===-3428));
  for(const {x,y,z,w,h,d} of boxes){
    assert.ok(w>0&&h>0&&d>0&&x-w/2>400.4);
    if(h>2.4)assert.ok(y<W.ground(x,z)&&y+h>W.ground(x,z)+2.2);
    for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2]){
      assert.ok(W.inside(estate,u,v));
      assert.ok(W.roadGap(u,v)>4);
    }
    for(const [a,b] of trees)
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-a/10)-w/2),Math.max(0,Math.abs(z-b/10)-d/2))>.8);
  }
  const blocked=(u,v)=>hits.some(([x,z,w,d])=>Math.abs(u-x)<w/2+.31&&Math.abs(v-z)<d/2+.31);
  for(let x=392;x<=400.3;x+=.1)assert.ok(!blocked(x,-339.35));
  for(let z=-388;z<=-341;z+=.1)assert.ok(!blocked(394,z));
  for(let z=-388;z<=-325.6;z+=.1)assert.ok(blocked(405,z));
  assert.ok(blocked(401.81,-336.94));
});
