import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {towerStackIndex} from '../tower-stacks.js';
import {setData,ground,pts,D} from '../world.js';

const ring=(x,z,w,d)=>[[x,z],[x,z+d],[x+w,z+d],[x+w,z]];
const tower=(p,levels=20)=>[2,levels,1,'',p.flat().map(x=>x*10),0];
const block=ring(0,0,12,12);
const flat=()=>0;

// The south wall runs east, so three bays are centred at x=2, 6, 10.
test('detect a thin wall crossing the slab away from the centre and corners',()=>{
  const obstacle=ring(.6,11.8,.1,2);
  const index=towerStackIndex([tower(block),tower(obstacle)],flat);
  const stacks=index(0,block,.25);
  assert.deepEqual(stacks.bays(1,3,2,0),[Infinity,0,Infinity]);
  assert.equal(stacks.balcony(1,3,0,true),Infinity);
  assert.equal(stacks.balcony(1,3,2,true),1);
});

test('the underside clears a lower neighbour even with a different terrain base',()=>{
  const low=ring(0,12.5,12,5);
  const index=towerStackIndex([tower(block),tower(low,3)],(x,z)=>z>12?1.6:0);
  const stacks=index(0,block,.25);
  // Roof: .25 + 1.6 + 3*3.1 + 1.4 = 12.55. Fourth slab bottom is 12.43.
  assert.equal(stacks.podiumHeight,null);
  assert.equal(stacks.balcony(1,3,0,false),5);
  assert.deepEqual(stacks.bays(1,3,2,0),[Infinity,5,Infinity]);
});

test('slabs on opposing towers cannot intersect across the gap',()=>{
  const other=ring(0,14,12,12);
  const index=towerStackIndex([tower(block),tower(other)],flat);
  assert.equal(index(0,block,.25).balcony(1,3,0,false),1);
  const second=index(1,other,.25);
  assert.equal(second.balcony(3,3,2,true),Infinity);
  assert.equal(second.balcony(3,3,1,true),1);
});

function clockwise(ring){
  const p=pts(ring);
  return p.reduce((sum,[x,z],i)=>{
    const [u,v]=p[(i+1)%p.length];
    return sum+x*v-z*u;
  },0)>0?p.reverse():p;
}

setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));

test('天湖居 9座 loses a bay at the shared wall and one at the balcony return',()=>{
  const p=clockwise(D.buildings[1142][4]);
  const stacks=towerStackIndex(D.buildings,ground)(1142,p,Math.max(...p.map(([x,z])=>ground(x,z)))+.25);
  assert.deepEqual(stacks.bays(1,2,3,0),[Infinity,Infinity]);
  assert.equal(stacks.balcony(6,2,1,true),1);
  assert.deepEqual(stacks.bays(7,2,2,0),[Infinity,Infinity]);
});

test('all 24 mall towers can project above the roof and no unrelated tower inherits it',()=>{
  const index=towerStackIndex(D.buildings,ground);
  const matched=[],floors=new Set();
  let count=0;
  for(const [i,b] of D.buildings.entries()){
    if(b[0]!==2)continue;
    count++;
    const p=clockwise(b[4]);
    const hi=Math.max(...p.map(([x,z])=>ground(x,z)))+.25;
    const stacks=index(i,p,hi);
    if(stacks.podiumHeight===null)continue;
    matched.push(i);
    const {podiumFloor,podiumHeight,base}=stacks;
    floors.add(podiumFloor);
    assert.ok(Math.abs(podiumHeight-42.07934)<.001);
    assert.equal(stacks.floors,31);
    assert.ok(Math.abs(base-41.24934)<.001);
    assert.ok(base+podiumFloor*3.1-.22>podiumHeight);
    assert.ok(base+(podiumFloor-1)*3.1-.22<=podiumHeight);
    let clear=0;
    for(let edge=0;edge<p.length;edge++){
      const [x,z]=p[edge],[u,v]=p[(edge+1)%p.length],length=Math.hypot(u-x,v-z);
      if(length<=5.5)continue;
      const n=Math.round(length/3.4);
      for(let q=0;q<n;q++)if(stacks.balcony(edge,n,q,false)===podiumFloor)clear++;
    }
    assert.ok(clear>0);
  }
  assert.equal(count,100); // 98 mapped towers plus two estimated at 活力花园二期
  assert.deepEqual(matched,Array.from({length:24},(_,k)=>926+k));
  assert.deepEqual([...floors].sort(),[1]);
});
