import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {lobbyIndex,clearLobbyApproaches} from '../tower-entry.js';
import {shoreEntries} from '../shore-towers.js';
import {oneTower} from '../yihu-one.js';
import {yihuOnePlan} from '../yihu-one-plan.js';
import {segmentDistance} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,estate=W.pts(D.estate[0]);
const entries=shoreEntries({...W,compact:true,towerTops:structuredClone(roofs)});
const [one]=entries.filter(t=>t.lobby.yihuOne);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());
const cars=D.yihuOne.cars;
const palms=D.items.filter(([x,z,k])=>k===1&&x>1390&&x<1640&&z>9090&&z<9170);

test('only 倚湖湾 1座 uses the south drop-off instead of the solid west end',()=>{
  assert.equal(entries.filter(t=>t.lobby.yihuOne).length,1);
  assert.equal(one.name,'1座');
  assert.equal(one.floors,30);
  const entry=lobbyIndex(D,roads,W)(1124,one.p,one.lo);
  for(const e of [entry,one.lobby]){
    assert.equal(e.edge,0);
    assert.ok(Math.hypot(e.x-151.35,e.z-909.85)<.001);
    assert.ok(e.dx>.99);
  }
  assert.equal(yihuOnePlan(D),D);
  assert.ok(!yihuOnePlan({...D,yihuOne:null}).yihuOne);
  assert.equal(cars.length,2);
  assert.equal(palms.length,2);
  assert.ok(!D.bays.some(([x,z])=>x>1390&&x<1640&&z>9090&&z<9170));
  const items=[...cars,...palms].map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  clearLobbyApproaches(entries,items);
  assert.equal(items.length,4);
});

for(const compact of [true,false])test('paired balconies, railings, clear ramp and tyre support, compact='+compact,()=>{
  const walls=[],pads=[],plants=[];
  const box=(m,x,y,z,w,h,d,c,a=0)=>{
    assert.ok(Number.isFinite(x+y+z+w+h+d)&&w*h*d>0);
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(a)+j*Math.sin(a),z-i*Math.sin(a)+j*Math.cos(a));
  };
  let quads=0;
  const rails=[new Set(),new Set()];
  const buf=m=>({quad(a,b,c,d,n,uv){
    quads++;
    for(const [x,y,z] of [a,b,c,d]){
      inside(x,z);
      assert.ok(y<one.top+.001);
    }
    assert.ok(uv.flat().every(Number.isFinite));
    if(m==='lane')pads.push([a,b,c,d].map(([x,,z])=>[x,z]));
    if((m==='rail'||m==='foyer')&&a[2]>911&&a[1]>one.lo+6&&b[0]-a[0]>.75)
      rails[+(a[0]>151.35)].add(Math.floor((a[1]-one.lo)/3.1));
  }});
  oneTower({...W,compact,buf,box,cyl:(_,x,y,z)=>inside(x,z),walls},one,plants);
  assert.deepEqual(rails.map(q=>q.size),[28,28]);
  assert.ok(quads<6000);
  for(const [x,z,X,Z] of walls){
    inside(x,z);inside(X,Z);
    assert.ok(W.roadGap(x,z)>.1,[x,z].join());
  }
  const cut=W.kerbCuts(D.bays);
  for(const [x,z] of [[135,911.17],[141.2,914.78],[145.25,916.23],[157.51,917],[161,917]])
    assert.ok(cut(x,z,roads[19],.1));
  // Leave a clear way to the steps at both ends of the island.
  for(const x of [145.25,157.51])for(let z=913;z<917.4;z+=.1){
    for(const [a,b,c,d] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,d])>.71);
    for(const [X,Z,,s] of cars){
      const u=Math.cos(s/100),v=Math.sin(s/100),a=x-X/10,b=z-Z/10;
      assert.ok(Math.hypot(Math.max(0,Math.abs(a*u-b*v)-1.2),
        Math.max(0,Math.abs(a*v+b*u)-2.6))>.71);
    }
  }
  for(const [x,z,,s] of cars){
    const [u,v]=[Math.sin(s/100),Math.cos(s/100)];
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x/10+1.548*i*u+.895*j*v,Z=z/10+1.548*i*v-.895*j*u;
      inside(X,Z);
      assert.ok(pads.some(p=>W.inside(p,X,Z)),[X,Z].join());
      assert.ok(!W.inside(one.p,X,Z));
    }
    for(const [a,b] of palms)assert.ok(Math.hypot(a-x,b-z)>31);
  }
  for(let d=0;d<6.15;d+=.1){
    const x=134.975-.207*d,z=909.669-.978*d;
    assert.ok(pads.some(p=>W.inside(p,x,z)));
    for(const [a,b,c,f] of walls)assert.ok(segmentDistance(x,z,[a,b],[c,f])>.85);
  }
});

test('the 1座 passage grate follows grade and the lid stays inside the mouth',async()=>{
  const {oneGarden}=await import('../yihu-one-garden.js');
  const metal=[],lane=[],walls=[];
  let samples=0;
  oneGarden({...W,walls,cyl(){},box(){},ground(...p){samples++;return W.ground(...p)},
    buf:m=>({quad(a,b,c,d){
      if(a[0]>137)return;
      if(m==='metal')metal.push([a,b,c,d]);
      if(m==='lane')lane.push([a,b,c,d]);
    }})},[]);
  assert.ok(samples<1300);
  assert.equal(metal.length,34);
  const footprint=face=>face.map(([x,,z])=>[x,z]);
  const rise=([x,y,z])=>y-W.ground(x,z);
  const [back,...grate]=metal;
  for(const [i,strip] of grate.entries()){
    for(const p of strip)assert.ok(rise(p)>.11&&rise(p)<.119);
    const [a,b,c]=strip;
    assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
    if(i)assert.ok(a[0]>grate[i-1][1][0]);
  }
  assert.deepEqual(footprint(grate[0])[0],footprint(back)[0]);
  assert.deepEqual(footprint(grate.at(-1))[2],footprint(back)[2]);
  const covers=lane.filter(q=>rise(q[0])>.125);
  assert.equal(covers.length,2);
  for(const face of covers)for(const [x,z] of footprint(face))
    assert.ok(W.inside(footprint(lane[0]),x,z));
});
