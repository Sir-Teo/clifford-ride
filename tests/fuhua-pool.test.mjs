import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {fuhuaPool} from '../fuhua-pool.js';
import {atFork,coverCut,forkLift,slipCut} from '../fuhua-fork.js';

W.setData(D);
W.prepRoads();
const boxes=[],cylinders=[],waters=[],quads=[],walls=[];
const items=fuhuaPool({ground:W.ground,lin:W.lin,walls,
  solid(){},box:(...a)=>boxes.push(a),cyl:(...a)=>cylinders.push(a),
  water:(...a)=>waters.push(a),buf:m=>({nv:0,v(){},tri(){},quad:(...a)=>quads.push([m,...a])})});
const loops=waters.map(([g,x,,z])=>{
  const p=g.attributes.position;
  return Array.from({length:p.count},(_,i)=>[x+p.getX(i),z+p.getZ(i)]);
});

test('both water sheets lie above grade and the upper basin stays inside the lower wall',()=>{
  assert.equal(waters.length,2);
  assert.ok(Math.abs(waters[1][2]-waters[0][2]-.48)<1e-6);
  for(const [j,[g,,y]] of waters.entries()){
    assert.equal(g.index.count,3*(loops[j].length-2));
    for(const [i,[x,z]] of loops[j].entries()){
      assert.ok(g.attributes.normal.getY(i)>.99);
      assert.ok(y-W.ground(x,z)>.1);
      assert.ok(W.roadGap(x,z)>2.5);
      if(j)assert.ok(W.inside(loops[0],x,z));
    }
  }
});

test('closed kerbs around the pool and palm wedge clear both roads',()=>{
  assert.equal(walls.length,loops[0].length+8);
  for(const path of [walls.slice(0,-8),walls.slice(-8)]){
    for(const [i,[x,z,a,b]] of path.entries()){
      assert.deepEqual([a,b],path[(i+1)%path.length].slice(0,2));
      // The cover reaches the kerbs. The pool keeps its apron.
      const gap=W.roadGap(x,z);assert.ok(gap>(path.length===8?.15:2.5),[x,z,gap]);
    }
  }
  for(const [, ...points] of quads){
    assert.ok(points.flat(2).every(Number.isFinite));
    for(const [x,,z] of points.slice(0,4))assert.ok(W.roadGap(x,z)>-.45,[x,z,W.roadGap(x,z)]);
  }
  for(const [,,,,w,h,d] of boxes)assert.ok(Math.min(w,h,d)>0);
});

test('each gold cap meets its support and every palm pier has planting',()=>{
  const bosses=cylinders.filter(c=>c[6]==='#c6872a');
  assert.equal(bosses.length,5);
  for(const [,x,y,z] of bosses){
    assert.ok(W.inside(loops[1],x,z));
    const stem=cylinders.find(c=>c[1]===x&&c[3]===z&&c[6]==='#dfa645');
    assert.ok(stem[2]+stem[5]>y);
  }
  const palms=items.filter(t=>t.k===1);
  // Five in the basin, one fan palm on the island and the dates behind.
  assert.deepEqual([0,1,2].map(k=>palms.filter(t=>(t.species??0)===k).length),[0,16,1]);
  const piers=palms.filter(({x,z})=>W.inside(loops[0],x,z));
  assert.equal(piers.length,5);
  for(const {x,z} of piers)assert.ok(items.some(t=>t.k===2&&t.y>waters[1][2]&&Math.hypot(t.x-x,t.z-z)<1));
  const wedge=walls.slice(-8).map(w=>w.slice(0,2));
  assert.equal(palms.filter(({x,z})=>W.inside(wedge,x,z)).length,1);
});

test('the slip lane runs level from one road to the other between the island and the pool',()=>{
  let n=0;
  for(let x=605.6;x<620;x+=.3){
    const open=[];
    for(let z=-532;z<-519;z+=.1)if(forkLift(x,z)===.155){
      open.push(z);
      assert.ok(atFork(x,z)&&!W.inside(loops[0],x,z));
    }
    if(W.roadGap(x,(open[0]+open.at(-1))/2)<0)continue;
    assert.ok(open.at(-1)-open[0]>3.3,x);n++;
  }
  assert.ok(n>35);
  assert.ok(slipCut(230,1,605.4,-523)&&!slipCut(230,-1,596,-523)&&!slipCut(230,1,605.4,-530)&&coverCut(230,1,605.4,-530));
});
