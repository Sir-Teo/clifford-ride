import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {cquSites,cquRoads} from '../cqu-site.js';
import {cquCars,cquTrees,cquBlocked} from '../cqu-parking.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),near=(x,z)=>nearRoad(x,z,r=>r.c<=8);
const cars=cquCars(),trees=cquTrees();
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const bays=data.bays.map(([x,z])=>({x:x/10,z:z/10,k:4}));
const limits=(x,z,id)=>{
  const s=cquSites.find(s=>s.road===id&&Math.abs(x-s.x)<=s.width/2&&(z-s.z)*s.side>0&&Math.abs(z-s.z)<s.kerb(x-s.x)+1.95);
  assert.ok(s,JSON.stringify({x,z,id}));
  const u=x-s.x,v=(z-s.z-s.slope*u)*s.side;
  assert.ok(Math.abs(u)>1.25&&v>13,JSON.stringify({u,v,x,z,id}));
  return s;
};

test('legacy filters preserve avenue traffic, school grounds and the opposite kerb of 25th Street',()=>{
  for(const t of [...props.filter(t=>t.k===4),...bays]){
    const id=near(t.x,t.z)?.r.i;
    const replaced=t.x>416&&t.x<600&&cquRoads.includes(id)&&id!==683;
    assert.equal(cquBlocked(t),replaced,JSON.stringify(t));
  }
  for(const {x,z,k} of props.filter(t=>t.k===3)){
    const blocked=cquSites.some(s=>s.road===4&&Math.abs(s.x-x)<1.25&&Math.abs(z-s.z-s.side*s.kerb(0))<1);
    assert.equal(cquBlocked({x,z,k}),blocked);
  }
  for(const x of [412,606])for(const k of [0,1,2,3,4])assert.ok(!cquBlocked({x,z:-176,k}));
});

test('projected car corners clear gate paths, walls, open through lanes and full avenue sidewalks',()=>{
  const used=new Set();
  assert.ok(cars.length>140);
  for(const {x,z,s,parkModel,k} of cars){
    const id=near(x,z).r.i;
    used.add(id);
    assert.ok(k===4&&Number.isInteger(parkModel)&&parkModel>=0&&parkModel<8);
    if(id===4)assert.ok(Math.abs(Math.sin(s))<.1&&z<89);
    else if(id===709)assert.ok(Math.abs(Math.cos(s))>.75);
    for(const l of [-2.6,2.6])for(const w of [-1.2,1.2]){
      const X=x+l*Math.sin(s)+w*Math.cos(s),Z=z+l*Math.cos(s)-w*Math.sin(s);
      const site=limits(X,Z,id);
      assert.equal(site.side,id===4?1:-1);
      const {r,e,d}=near(X,Z);
      assert.ok(cquRoads.includes(id));
      // Cars stand at the verge kerb on their side only, which leaves 5.6 m.
      assert.ok(r.s?e>2.1:d>.99,JSON.stringify({X,Z,id,e,d}));
      if(id!==4)assert.ok((Z-site.z-site.slope*(X-site.x))*site.side>14.15);
    }
  }
  assert.equal(used.size,cquRoads.length-1);
});

test('kerb planting, lamps and parked vehicles give each other room',()=>{
  assert.ok(trees.filter(t=>t.k===0).length>440);
  for(const {x,z,k,s,lean} of trees){
    const {r,e}=near(x,z);
    assert.ok(e>(r.s?2.1:0)+.6,JSON.stringify([x,z,k,e]));
    const site=limits(x,z,nearRoad(x,z,q=>cquRoads.includes(q.i)).r.i);
    assert.ok(Math.abs(x-site.x)>(k===0?2:1.9));
    if(k===0&&!lean)assert.ok((z-site.z-site.slope*(x-site.x))*site.side-site.depth>6.3*s);
  }
  const solids=[...trees,...props.filter(t=>t.k<4&&t.x>412&&t.x<604&&!cquBlocked(t))];
  for(const [i,car] of cars.entries()){
    const sn=Math.sin(car.s),cs=Math.cos(car.s);
    for(const t of solids){
      const dx=t.x-car.x,dz=t.z-car.z;
      if(Math.abs(dx)>5||Math.abs(dz)>5)continue;
      const gap=Math.max(Math.abs(dx*sn+dz*cs)-2.6,Math.abs(dx*cs-dz*sn)-1.2);
      assert.ok(gap>(t.k===2?t.s*.84:.48),JSON.stringify([t,car,gap]));
    }
    for(const other of cars.slice(i+1)){
      const dx=other.x-car.x,dz=other.z-car.z;
      if(Math.hypot(dx,dz)>5.74)continue;
      const da=other.s-car.s;
      assert.ok(Math.abs(dx*cs-dz*sn)>1.2+1.2*Math.abs(Math.cos(da))+2.6*Math.abs(Math.sin(da)));
    }
  }
});
