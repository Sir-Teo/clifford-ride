import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {gates,makeGates,gateCars,gateLift} from '../shan-gates.js';
import {shanParkBlocked} from '../shan-park.js';
import {shanBlocked,shanLift} from '../shan-gardens.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]),lane=W.roads[15],walls=[],parts=[],slabs=[],items=[];
makeGates({ground:W.ground,wall:(a,b)=>walls.push([a,b]),
  box:(...p)=>parts.push(p),surface:(m,p)=>slabs.push(p)},items);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),x+','+z);

test('the north and south huts, open iron leaves and raised arms bracket the two mouths of road 15',()=>{
  assert.equal(gates.length,2);
  assert.deepEqual(lane.p[0],[-1118,128.6]);
  assert.deepEqual(lane.p.at(-1),[-1117.6,207.7]);
  for(const [m,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    const r=Math.hypot(w,h,d)/2;
    for(const a of [-r,r])for(const b of [-r,r])inside(x+a,z+b);
  }
  for(const {z,s} of gates){
    const local=parts.filter(p=>Math.abs(p[3]-z)<10);
    assert.equal(local.filter(p=>p[7]==='#355857'&&(p[3]-z)*s>4).length,1);
    assert.equal(local.filter(p=>p[7]==='#ad4134'&&(p[3]-z)*s>3).length,4);
    for(const side of [-1,1]){
      const gold=local.filter(p=>p[7]==='#b18b43'&&(p[3]-z)*side>0);
      assert.equal(gold.length,24);
      assert.ok(gold.every(p=>Math.abs(p[3]-z)>3.6));
    }
  }
  for(const [a,b] of walls)for(let i=0;i<=30;i++){
    const x=a[0]+(b[0]-a[0])*i/30,z=a[1]+(b[1]-a[1])*i/30;
    assert.ok(W.roadGap(x,z)>.4);
  }
});

test('the apron edge follows the turn and the collision surface keeps both traffic lanes free',()=>{
  assert.equal(slabs.length,2*2*47*6);
  for(const p of slabs)for(const [x,y,z] of p){
    inside(x,z);
    assert.ok(Math.abs(y-W.ground(x,z)-.144)<1e-5);
  }
  for(let d=0;d<=lane.len;d+=.125){
    const [x,z,u,v]=W.at(lane,d);
    for(const t of [-1.5,0,1.5]){
      const X=x-v*t,Z=z+u*t;
      for(const [a,b] of walls)assert.ok(seg(X,Z,a,b)[0]>1.6);
      assert.equal(gateLift(X,Z),0);
    }
  }
});

test('the seven parallel cars and six two-wheelers clear the gates and stand on the paved shoulders',()=>{
  assert.deepEqual(items.filter(t=>t.k===4),gateCars());
  assert.equal(items.length,13);
  for(const t of items){
    const {x,z,k,s}=t,c=Math.cos(s),n=Math.sin(s);
    const w=k===4?1.11:.36,l=k===4?2.52:1.08;
    for(const a of [-w,0,w])for(const b of [-l,0,l]){
      const X=x+a*c+b*n,Z=z-a*n+b*c;
      inside(X,Z);
      assert.ok(W.roadGap(X,Z)>.24,[X,Z].join());
      assert.equal(shanLift(X,Z,W.D.shan.sites,W.ground),.144);
      for(const [p,q] of walls)assert.ok(seg(X,Z,p,q)[0]>.23);
    }
    for(const q of items)if(q!==t){
      const X=q.x-x,Z=q.z-z;
      assert.ok(Math.abs(X*c-Z*n)>w+(q.k===4?1:.34)||
        Math.abs(X*n+Z*c)>l+(q.k===4?2.5:1));
    }
  }
  for(const [x,z] of [[-1127.5,131.6],[-1132.3,204.7],[-1142.6,203.6],[-1147.9,134.5]])
    assert.ok(shanBlocked({x,z,k:4},W.D.shan.sites));
  assert.ok(!shanParkBlocked({x:-1124.3,z:222.3,k:4}));
});
