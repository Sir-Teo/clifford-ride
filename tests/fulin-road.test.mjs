import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {northernSite} from '../north-landmarks.js';
import {fulinRoad} from '../fulin-road.js';
import {aquBlocked} from '../aqu-parking.js';
import {bquBlocked} from '../bqu-parking.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const trees=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}))
  .filter(t=>t.k<=1&&t.x>841&&t.x<869&&t.z>-330&&t.z<74&&!aquBlocked(t)&&!bquBlocked(t));
function build(compact){
  const mats={bquTile:{}},walls=[],bufs={},boxes=[],trunks=[];
  const site={roads:W.roads,ground:W.ground,mats,walls,lin:W.lin,
    cv:(w,h)=>[{w,h},{fillRect(){},scale(){}}],tx:c=>c,buf:m=>bufs[m]??=new W.Buf(),
    box:(...p)=>boxes.push(p),cyl:(...p)=>trunks.push(p)};
  const plants=fulinRoad(compact?northernSite(site):site);
  return {mats,walls,bufs,boxes,trunks,plants};
}

for(const compact of [true,false]){
  const mode=compact?'compact':'full';
  const {mats,walls,bufs,boxes,trunks,plants}=build(compact);
  test(mode+' · ten runs on each side leave the numbered street mouths clear',()=>{
    assert.equal(walls.filter(([x,z,X,Z])=>Math.abs(z-Z)>20).length,20);
    assert.equal(bufs.fulinRail.nv,4*6*4);
    assert.equal(bufs.bquGlass.nv,10*2*4);
    assert.equal(mats.fulinRail.map.w,compact?64:128);
    for(const [a,b,c,d] of walls){
      const n=Math.ceil(Math.hypot(c-a,d-b)/.25);
      for(let i=0;i<=n;i++){
        const x=a+(c-a)*i/n,z=b+(d-b)*i/n;
        assert.ok(nearRoad(x,z,r=>r.c<8).e>1.4,`wall at ${x},${z}`);
      }
    }
    for(const {x,z,k} of plants){
      assert.ok(nearRoad(x,z,r=>r.c<8).e>2);
      if(k===0)assert.ok(trees.every(t=>Math.hypot(t.x-x,t.z-z)>2.6));
    }
  });

  test(mode+' · two seated verges, three distinct crowns and an iron gate on the curve',()=>{
    assert.equal(trunks.length,3);
    assert.ok(trunks.every(([,x,y,z])=>Math.abs(y-W.ground(x,z)+.16)<.001));
    assert.equal(boxes.filter(([m,x,y,z,w])=>w===1.91).length,2);
    assert.equal(bufs.bquIron.nv,16);
    assert.equal(bufs.hedge.nv,3*17*(compact?9:13)*8);
    assert.equal(plants.filter(t=>t.k===0).length,59);
  });
}

test('a moved 福临路 disables the numbered-street fit',()=>{
  const roads=W.roads.with(698,{...W.roads[698],p:W.roads[698].p.slice(1)});
  assert.deepEqual(fulinRoad({roads}),[]);
});

import {fulinWalk,sixthLanding} from '../fulin-walk.js';

test('both walking lines pass through the gate opening and stay in Clifford',()=>{
  const ring=W.pts(W.D.estate[0]);
  for(const side of [-1,1]){
    assert.equal(fulinWalk(135,side).offset,3.78);
    let last=5.4;
    for(let i=130;i<=8950;i++){
      const d=i/10,[x,z,u,v]=W.at(W.roads[698],d),{offset}=fulinWalk(d,side);
      assert(Math.abs(last-offset)<.05);
      assert(W.inside(ring,x-v*side*offset,z+u*side*offset));
      last=offset;
    }
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' · Seventh Street bicycle and Sixth Street landing',()=>{
  const {walls,boxes}=build(compact);
  assert(walls.some(([x,z,X])=>z===-367.08&&Math.abs(X-x-1.75)<1e-5));
  assert(boxes.some(([,x,,z])=>x===815.63&&z===-367.08));
  const slabs=boxes.filter(([m,,,z])=>m==='pave'&&z===-415.955);
  assert.equal(slabs.length,6);
  for(const [,x,y,z,w,h] of slabs){
    assert(sixthLanding(x,z));
    assert.equal(w,.7);
    assert(Math.abs(y+h-W.ground(x,z)-.19)<1e-6);
  }
  assert(!sixthLanding(780,-415.4));
});

for(const compact of [true,false])test((compact?'compact':'full')+' · Seventh Street arched gate and diamond apron',()=>{
  const {bufs:{bquIron:iron,plain},boxes}=build(compact);
  const height=i=>iron.P[i*3+1];
  assert(Math.abs(height(6)-height(11))<.001);
  assert(Math.abs(height(3)-height(14))<.001);
  assert(Math.abs(height(6)-height(3)-.31)<.001);
  const [,,y,,,h]=boxes.find(([m,,,,w,,d])=>m==='plain'&&w===2.74&&d===1.52);
  let diamonds=0;
  for(let i=0;i<plain.nv;i+=4){
    if(plain.N[i*4+1]<=0)continue;
    for(let k=i;k<i+4;k++){
      const [x,t,z]=plain.P.subarray(k*3,k*3+3);
      assert(Math.abs(t-y-h-.006)<.001);
      assert(t>W.ground(x,z)&&t-W.ground(x,z)<.16);
      assert(nearRoad(x,z,r=>r.c<8).e>1.4);
    }
    diamonds++;
  }
  assert.equal(diamonds,36);
});

for(const compact of [true,false])test((compact?'compact':'full')+' · east bench cycle follows the slope outside the walking line',()=>{
  const {walls,boxes,bufs:{metal}}=build(compact);
  const [x,z,X,Z]=walls.find(([x,z,X,Z])=>x>855&&z< -348&&Math.abs(Math.hypot(X-x,Z-z)-1.75)<.001);
  const dx=(X-x)/1.75,dz=(Z-z)/1.75;
  const bench=boxes.find(([,x,,,w])=>w===1.91&&x>850);
  assert(Math.hypot(X-bench[1],Z-bench[3])>1.05);
  assert(boxes.some(([,x,,z,w])=>w===.616&&x>855&&z< -348));
  for(const d of [-.563,.563]){
    const a=(x+X)/2+dx*d,b=(z+Z)/2+dz*d;
    let gap=Infinity;
    for(let j=0;j<metal.nv*3;j+=3){
      const [u,y,v]=metal.P.subarray(j,j+3);
      gap=Math.min(gap,Math.hypot(a-u,b-v,y-W.ground(a,b)-.26));
    }
    assert(gap<.011,'tyre misses the raised pavement by '+gap);
  }
});
