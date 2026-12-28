import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane,seg} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {paveBay} from '../parking-grade.js';
import {diewuParking} from '../diewu-parking.js';
import {courtPath,tenthCourt} from '../diewu-court.js';

W.setData(data);
W.prepRoads();
const {D,ground,inside,pts}=W,walk=W.roads[480];
const estate=pts(D.estate[0]),zone=pts(D.zones[7][3]);
const insideBoth=(x,z)=>inside(estate,x,z)&&inside(zone,x,z);
const {row,diagonal}=D.tenthCourt;
const distance=(r,x,z)=>Math.min(...r.p.slice(1).map((b,i)=>seg(x,z,r.p[i],b)[0]));
function body([a,b,A],x,z){
  const s=Math.sin(A/100),c=Math.cos(A/100),u=x-a/10,v=z-b/10;
  return Math.hypot(Math.max(0,Math.abs(u*s+v*c)-2.6),Math.max(0,Math.abs(u*c-v*s)-1.2));
}

test('The four original car pairs and planting move together only on the matching court',()=>{
  const graded=new Set(),before=diewuParking(data,graded),prior=new Set(graded);
  const absent=before.items.find(([x,z,k])=>x===-3161&&z===1208&&k===4);
  for(const altered of [{...before,items:before.items.filter(t=>t!==absent)},
    {...before,roads:before.roads.with(480,before.roads[482])}]){
    assert.equal(tenthCourt(altered,graded),altered);
    assert.deepEqual(graded,prior);
  }
  const after=tenthCourt(before,graded);
  assert.equal(tenthCourt(after,graded),after);
  assert.equal(after.bays.length,before.bays.length);
  assert.equal(after.items.length,before.items.length);
  assert.deepEqual(after.items.filter((q,i)=>before.items[i]!==q).map(q=>q[2]).sort(),[0,2,4,4,4,4]);
  assert.equal(graded.size,prior.size+3);
  assert.equal(row.size,3);
  assert.ok(D.diewuBays.has(diagonal));
  assert.deepEqual(D.parkingMouth.get(diagonal),[-3232,1394,262]);
  for(const [i,b] of after.bays.entries())if(b!==before.bays[i]){
    assert.ok(graded.has(b)&&!graded.has(before.bays[i]));
    assert.ok(after.items.some(t=>t[0]===b[0]&&t[1]===b[1]&&t[2]===4&&Math.abs(Math.cos((t[3]-b[2])/100))>.9999));
  }
  for(const [i,[X,Z,k]] of after.items.entries())if(after.items[i]!==before.items[i]){
    const [x,z]=before.items[i];
    assert.ok(insideBoth(X/10,Z/10)&&insideBoth(x/10,z/10));
    if(k<3)assert.ok(Math.hypot(X-x,Z-z)<30);
  }
});

test('Path 480 follows the old entrance through the junction and clears the garden corner and parked row',()=>{
  const [start,end]=pts(data.roads[480][5]);
  assert.deepEqual(walk.p,[start,...courtPath,end]);
  assert.equal(walk.w,1.5);
  assert.deepEqual(D.roads[480],data.roads[480]);
  assert.ok(walk.len>56&&walk.len<57);
  const rails=[[-323.11,123.8],[-323.1,122.1]];
  for(let s=0;s<walk.len;s+=.041){
    const [x,z,dx,dz]=W.at(walk,s);
    if(z<=115.4||z>=141.33){
      assert.ok(seg(x,z,start,end)[0]<1e-7);
      continue;
    }
    assert.ok(rails.every(([a,b])=>Math.hypot(a-x,b-z)>1.245));
    for(const u of [-.75,-.65,0,.65,.75]){
      const a=x-dz*u,b=z+dx*u;
      assert.ok(insideBoth(a,b));
      for(const bay of [...row,diagonal])assert.ok(body(bay,a,b)>.6);
      assert.ok(Math.abs(ground(a+dx*.2,b+dz*.2)-ground(a,b))<.011);
    }
  }
});

test('The graded pads meet the road but stay off the path, and every car corner clears both roads',()=>{
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(W.roads);
  for(const bay of [...row,diagonal]){
    const [X,Z,A]=bay,s=Math.sin(A/100),c=Math.cos(A/100);
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    const pad=paveBay(bay,true,ground,()=>new W.Buf(),row.has(bay)?1.346:1.75);
    for(const [i,[x,y,z]] of pad.entries()){
      const [a,,b]=pad[(i+1)%4];
      assert.ok(y>ground(x,z)+.06&&y<ground(x,z)+.17);
      for(let j=0;j<=50;j++){
        const u=x+(a-x)*j/50,v=z+(b-z)*j/50;
        assert.ok(insideBoth(u,v)&&distance(walk,u,v)>1.04);
      }
    }
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const x=X/10+u*s+v*c,z=Z/10+u*c-v*s;
      assert.ok(insideBoth(x,z)&&distance(walk,x,z)>1.36);
      for(const i of [85,481]){
        const r=W.roads[i];
        assert.ok(distance(r,x,z)>r.w/2+.05);
      }
    }
  }
});
