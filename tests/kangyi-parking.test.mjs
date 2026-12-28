import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {kangyiParking} from '../kangyi-parking.js';
import {acrossKangyiEntry} from '../kangyi-ride.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]);
const {roadH}=roadIndex(W.roads);

test('Fifth and Sixth retain paired cars, paving and trees on the same street',()=>{
  const graded=new Set(),d=kangyiParking(data,graded);
  assert.equal(kangyiParking(d,graded),d);
  assert.deepEqual(graded,d.kangyiBays);
  assert.equal(graded.size,31);
  assert.equal(d.items.length,data.items.length);
  assert.equal(d.bays.length,data.bays.length+25);
  const blocked=obstructedParking(d.items),cuts=W.kerbCuts([...graded]);
  let plants=0,cars=0;
  for(const [i,item] of d.items.entries()){
    const old=data.items[i];
    if(item===old)continue;
    const [X,Z,k,A]=item,x=X/10,z=Z/10;
    assert.ok(W.inside(ring,x,z));
    assert.ok(W.inside(ring,old[0]/10,old[1]/10));
    assert.deepEqual(item.slice(2),old.slice(2));
    if(k!==4){
      plants++;
      assert.ok(k<3&&Math.hypot(X-old[0],Z-old[1])<=60);
      assert.ok(W.roadGap(x,z)>.7);
      for(const [u,v,a] of graded){
        const p=(X-u)/10,q=(Z-v)/10,s=Math.sin(a/100),c=Math.cos(a/100);
        assert.ok(Math.abs(p*s+q*c)>2.9||Math.abs(p*c-q*s)>1.75);
      }
      continue;
    }
    cars++;
    const bay=d.bays.find(([a,b])=>X===a&&Z===b);
    assert.ok(graded.has(bay)&&!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,A/100));
    assert.ok(Math.abs(Math.cos((A-bay[2])/100))>.999);
    const [U,V]=d.parkingMouth.get(bay)??bay;
    const r=W.roads[bay[2]===262?496:488];
    if(r.i===496){
      const slide=old[0]===-4445?41:old[0]===-3978?40:0;
      assert.equal(data.bays.includes(d.parkingMouth.get(bay)),!slide);
      assert.deepEqual([U,V],[old[0]+slide,old[1]]);
      assert.deepEqual([X,Z],[U+15,V-27]);
    }
    const [a,b,u,v]=W.at(r,0);
    const t=(U/10-a)*u+(V/10-b)*v;
    assert.ok(cuts(a+t*u+v*r.w/2,b+t*v-u*r.w/2,r,0));
  }
  assert.equal(cars,31);
  assert.equal(plants,91);
  for(const id of [488,496]){
    const other=kangyiParking({...data,roads:data.roads.with(id,data.roads[490])},new Set());
    assert.equal(other.kangyiBays.size,id===488?6:25);
  }
});

test('padded cars leave both directions of all five streets clear',()=>{
  for(const id of [488,490,492,494,496]){
    const r=W.roads[id],[a,b,u,v]=W.at(r,0);
    let count=0;
    for(const [X,Z,k,A] of W.D.items){
      if(k!==4)continue;
      const x=X/10,z=Z/10,s=A/100;
      const along=(x-a)*u+(z-b)*v,across=(z-b)*u-(x-a)*v;
      if(along< -3||along>r.len+3||Math.abs(across)>7||acrossKangyiEntry({x,z,k,s},W.roads))continue;
      count++;
      for(const i of [-2.6,2.6])for(const j of [-1.2,1.2]){
        const p=x+i*Math.sin(s)+j*Math.cos(s),q=z+i*Math.cos(s)-j*Math.sin(s);
        assert.ok(W.inside(ring,p,q)&&W.roadGap(p,q)>.1,r.n);
      }
    }
    assert.equal(count,id===488?25:id===496?6:0);
  }
});
