import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {cquAvenue} from '../cqu-avenue.js';
import {cquTrees,cquCars,cquBlocked} from '../cqu-parking.js';
import {humpField,speedHumps} from '../speed-humps.js';
W.setData(data);
W.prepRoads();
const {nearRoad,roadH}=roadIndex(W.roads);
const humps=humpField(speedHumps(W.roads,roadH,[]));
const wells=new W.Buf(),items=cquAvenue({...W,buf:()=>wells});
const doors=W.D.cqu.sites.filter(s=>s.road===4);
const legacy=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!cquBlocked(t));
const poles=[...cquTrees(),...cquCars(),...legacy].filter(t=>t.k!==2&&t.x>413&&t.x<607&&t.z>70&&t.z<104);

test('Nineteenth Street trees keep the gates, driveways and trunk spacing',()=>{
  const trees=items.filter(t=>t.k===0);
  assert.equal(trees.length,33);
  assert.equal(wells.nv,33*8);
  for(const t of trees){
    const {x,z}=t;
    const n=nearRoad(x,z);
    assert.ok(n.r.i===4&&n.e>.63&&n.e<.71);
    assert.ok(trees.every(u=>u===t||Math.hypot(u.x-x,u.z-z)>3));
    assert.ok(poles.every(u=>Math.hypot(u.x-x,u.z-z)>(u.k===0?3:1.6)));
    const nearest=doors.filter(s=>(s.z-z)*s.side<0).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    assert.ok(Math.abs(nearest.x-x)>2);
    const gap=Math.abs(nearest.z+nearest.slope*(x-nearest.x)-z)-nearest.depth;
    assert.ok(gap>t.s*(t.crown?5.27:6));
  }
  for(let i=0;i<wells.nv;i++){
    const e=nearRoad(wells.P[3*i],wells.P[3*i+2]).e;
    assert.ok(e>.24&&e<1.12);
  }
});

test('the southern kerb row avoids every arched entrance and painted table',()=>{
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,9);
  for(const t of cars){
    const {x,z}=t;
    assert.ok(doors.filter(s=>s.side<0).every(s=>Math.abs(s.x-x)>3.86));
    assert.ok(cars.every(u=>u===t||Math.abs(u.x-x)>5.2));
    for(const u of [-2.6,0,2.6])for(const v of [-1.2,1.2]){
      const {r,d}=nearRoad(x+u,z+v);
      assert.ok(r.i===4&&d>2.55&&d<5);
      assert.equal(humps(x+u,z+v),0);
    }
  }
  assert.deepEqual(cquAvenue({roads:[]}),[]);
});

test('northern parking departures avoid the verge, bins and corner chain',()=>{
  const walls=[],solids=[],boxes=[],signs=[],corner=new W.Buf();
  cquAvenue({...W,buf:(_,x,z)=>x===595.01&&z===77.12?corner:new W.Buf(),walls,solid:(...a)=>solids.push(a),
    box:(...a)=>boxes.push(a),sign:(...a)=>signs.push(a)});
  assert.equal(signs[0][0],W.roads[4].n);
  assert.equal(solids.length,3);
  assert.equal(walls.length,1);
  const vertices=[];
  for(let j=0;j<corner.nv;j++)vertices.push([...corner.P.slice(j*3,j*3+3)]);
  const levels=(x,z,w)=>[...new Set(vertices.filter(([u,,v])=>Math.abs(u-x)<w&&Math.abs(v-z)<w)
    .map(([,y])=>Math.round((y-W.ground(x,z)-.07)*1000)))].sort((a,b)=>a-b);
  assert.deepEqual(levels(593.89,77.75,.33),[48,860,884,976]);
  assert.deepEqual(levels(594.61,77.75,.33),[48,716,860,884]);
  for(const [x,z] of [[593.94,81.07],[595.04,79.28]]){
    assert.deepEqual(levels(x,z,.05),[110,278,446,614,782]);
  }
  assert.ok(boxes.length*12+corner.ni/3<=332);
  for(const [x,z] of [...solids,walls[0],walls[0].slice(2)])assert.ok(nearRoad(x,z).e>2.38);
  const cars=cquCars().filter(t=>t.x>420&&t.x<598&&t.z>76&&t.z<80);
  assert.equal(cars.length,15);
  for(const {x,z} of cars){
    const blockers=[...poles,...items].filter(t=>t.k!==4&&t.z>=z&&t.z<85);
    for(const t of blockers)assert.ok(Math.abs(x-t.x)>1.25,JSON.stringify({x,t}));
  }
});
