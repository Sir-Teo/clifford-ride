import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {fuhuaPool} from '../fuhua-pool.js';

W.setData(D);
W.prepRoads();
const boxes=[],cylinders=[],waters=[],quads=[],walls=[];
const items=fuhuaPool({ground:W.ground,lin:W.lin,walls,
  box:(...a)=>boxes.push(a),cyl:(...a)=>cylinders.push(a),
  water:(...a)=>waters.push(a),buf:m=>({quad:(...a)=>quads.push([m,...a])})});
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
  assert.equal(walls.length,loops[0].length+3);
  for(const path of [walls.slice(0,-3),walls.slice(-3)]){
    for(const [i,[x,z,a,b]] of path.entries()){
      assert.deepEqual([a,b],path[(i+1)%path.length].slice(0,2));
      assert.ok(W.roadGap(x,z)>2.5);
    }
  }
  for(const [, ...points] of quads){
    assert.ok(points.flat(2).every(Number.isFinite));
    for(const [x,,z] of points.slice(0,4))assert.ok(W.roadGap(x,z)>1.8);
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
  assert.equal(palms.length,8);
  const piers=palms.filter(({x,z})=>W.inside(loops[0],x,z));
  assert.equal(piers.length,5);
  for(const {x,z} of piers)assert.ok(items.some(t=>t.k===2&&t.y>waters[1][2]&&Math.hypot(t.x-x,t.z-z)<1));
  const wedge=walls.slice(-3).map(w=>w.slice(0,2));
  assert.equal(palms.filter(({x,z})=>W.inside(wedge,x,z)).length,3);
});
