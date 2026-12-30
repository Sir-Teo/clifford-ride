import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {southAvenue,southAvenueLift,southAvenueVerge} from '../south-avenue.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);W.prepRoads();

test('the southbound lamp and palm line moves behind the noses without reshuffling',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const order=items.slice(),moved=items.filter(t=>t.k===1&&t.x>=-157&&t.x< -154&&t.z>=148&&t.z<209);
  assert.ok(moved.length>=9);
  southAvenueVerge(items);
  assert.deepEqual(items,order);
  const covers=items.filter(t=>t.silverCover);
  assert.deepEqual(covers.map(t=>t.z),[164.5,245.7]);
  assert.ok(covers.every(t=>t.k===4&&t.parkModel===2&&t.x===-159.4));
  assert.ok(moved.every(t=>t.x< -163));
  const lights=items.filter(t=>t.k===3&&t.x===-162.89);
  assert.deepEqual(lights.map(t=>t.z).sort((a,b)=>a-b),[181,245,821.1]);
  for(const t of items.filter(t=>t.k===4&&t.x===-159.4)){
    for(const p of [...moved,...lights]){
      const u=t.x-p.x,v=t.z-p.z;
      assert.ok(Math.abs(u*Math.sin(t.s)+v*Math.cos(t.s))>3||Math.abs(u*Math.cos(t.s)-v*Math.sin(t.s))>1.4);
    }
  }
});

for(const compact of [false,true])test((compact?'compact':'full')+' · the west apron meets 18 and supports all fourteen vehicles',()=>{
  const scene=new T.Scene(),all=W.roads.slice(),road=all[18];
  const X=[],Z=[];
  let triangles=0;
  for(const k of ['lane','kerb','pave','road','paint','plain','hedge'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,road);
    W.makeRoads([],compact);
    southAvenue({...W,box(){triangles+=12},cyl(m,x,y,z,r,h,c,n){triangles+=4*n},
      solid(x,z,w,d){assert.ok(x-w/2> -142&&x+w/2< -138)}});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...all)}
  assert.ok(triangles<1600);
  for(const [x,z,k,a] of data.items){
    if(x!==-1594||z<1500||z>2400||k!==4)continue;
    for(const f of [-1.35,1.35])for(const side of [-.82,.82]){
      X.push(x/10+f*Math.sin(a/100)+side*Math.cos(a/100));
      Z.push(z/10+f*Math.cos(a/100)-side*Math.sin(a/100));
    }
  }
  assert.equal(X.length,56);
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,x] of X.entries()){
    assert.equal(southAvenueLift(x,Z[i]),.138);
    assert.ok(Math.abs(y[i]-W.ground(x,Z[i])-.138)<.009,[x,Z[i],y[i]-W.ground(x,Z[i])].join());
  }
  for(let d=18;d<106;d++){
    const [x,z,u,v]=W.at(road,d),edge=r=>southAvenueLift(x-r*v,z+r*u);
    assert.equal(edge(5.32),.138);
    assert.equal(edge(5.28),0);
    assert.equal(edge(-5.32),0);
  }
});

test('both outer walks remain inside Clifford and outside the through traffic line',async()=>{
  const {southAvenueWalk}=await import('../south-avenue-walk.js');
  const estate=W.pts(W.D.estate[0]);
  for(const i of [17,18]){
    const r=W.roads[i];
    let prev;
    for(let k=0;k<=r.len*10;k++){
      const d=k/10,[x,z,u,v]=W.at(r,d);
      const {offset,turn}=southAvenueWalk(i,d);
      if(prev)assert.ok(Math.abs(offset-prev)<.004);
      prev=offset;
      for(const side of [-1,1]){
        const t=offset+side*turn;
        assert.ok(t>r.w*.16+1.25+.32);
        assert.ok(W.inside(estate,x-v*t+side*.42*u,z+u*t+side*.42*v));
      }
    }
  }
});
