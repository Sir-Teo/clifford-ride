import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {aquSites,aquDoor,aquRoads,fitAqu} from '../aqu-site.js';
import {aquLift} from '../aqu-gardens.js';
import {aquCars,aquTrees,aquBlocked} from '../aqu-parking.js';
import {bquCars,bquTrees} from '../bqu-parking.js';
import {aquSigns} from '../aqu-ride.js';

W.setData(data);
W.prepRoads();
const sites=fitAqu(aquSites,W.ground);
const {nearRoad}=roadIndex(W.roads);
const cars=aquCars(),plants=aquTrees();
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const bays=data.bays.map(([x,z,s])=>({x:x/10,z:z/10,k:4,s:s/100}));

test('A区 removes legacy lanes only, preserving existing B区 and through-road parking',()=>{
  assert.deepEqual(bays.filter(aquBlocked),[
    ...bays.slice(342,344),...bays.slice(1535,1539),...bays.slice(1554,1569)]);
  const removed=props.filter(aquBlocked);
  assert.equal(removed.filter(t=>t.k===4).length,207);
  assert.ok(!removed.some(t=>t.k===3));
  assert.ok(!bquCars().some(aquBlocked)&&!bquTrees().some(aquBlocked));
  for(const {x,z,k} of removed){
    const r=nearRoad(x,z,r=>r.c<=8).r;
    if(k===4)assert.ok(aquRoads.includes(r.i));
  }
  for(const t of props.filter(t=>t.k<3&&!aquBlocked(t)&&t.x>610&&t.x<1140&&t.z< -41&&t.z> -581)){
    for(const s of sites){
      const u=t.x-s.x;
      if(Math.abs(u)>s.width/2)continue;
      const v=(t.z-s.z-s.slope*u)*s.side;
      assert.ok(v<0||v>s.apron(u),JSON.stringify({t,site:s.index}));
    }
  }
});

function clear(x,z,margin){
  const {r,d,e}=nearRoad(x,z,r=>r.c<=8);
  assert.ok(d>2.1&&(!r.s||e>2.1),JSON.stringify({x,z,id:r.i,d,e}));
  for(const [,a,b] of aquSigns)assert.ok(Math.abs(x-a)>2.4||Math.abs(z-b)>3);
  for(const s of sites){
    if(Math.abs(s.x-x)>12)continue;
    const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(v<0||v>s.apron(u)+.65)continue;
    assert.ok(v>=13.15,JSON.stringify({x,z,id:r.i,s:s.index,v}));
    assert.ok(Math.abs(u-aquDoor(s))>margin,JSON.stringify({x,z,id:r.i,s:s.index}));
  }
}

test('the Eighth Street corner faces the rear of the white saloon',()=>{
  const bay=cars.filter(c=>c.x>870&&c.x<880&&c.z> -328&&c.z< -324);
  assert.equal(bay.length,1);
  assert.equal(bay[0].parkModel,0);
  assert.ok(Math.sin(bay[0].s)>0&&Math.cos(bay[0].s)>0);
  assert.ok(bay[0].c.every(v=>v>.8));
});

test('parking preserves gate and handrail clearances with tires on paving or asphalt',()=>{
  const byRoad=new Map();
  for(const {x,z,s,k,parkModel} of cars){
    const id=nearRoad(x,z,r=>r.c<=8).r.i;
    byRoad.set(id,1+(byRoad.get(id)??0));
    assert.ok(k===4&&Number.isInteger(parkModel)&&parkModel>=0&&parkModel<8);
    assert.ok(aquRoads.includes(id));
    assert.equal(Math.sin(s)*Math.cos(s)>0,aquRoads.indexOf(id)%2===0);
    for(const l of [-2.6,2.6])for(const w of [-1.2,1.2]){
      clear(x+l*Math.sin(s)+w*Math.cos(s),z+l*Math.cos(s)-w*Math.sin(s),1);
      const tx=x+l*.6*Math.sin(s)+w*.75*Math.cos(s),tz=z+l*.6*Math.cos(s)-w*.75*Math.sin(s);
      const road=nearRoad(tx,tz,r=>r.i===id);
      assert.ok(road.e<=0||aquLift(tx,tz,sites,W.ground)===.07,JSON.stringify({tx,tz,id}));
    }
  }
  assert.equal(byRoad.size,aquRoads.length);
  assert.ok(byRoad.get(700)>byRoad.get(702));
  assert.ok(cars.length>120);
});

test('planted verges clear walkways, signs, parked vehicles and lamps',()=>{
  assert.ok(plants.filter(t=>t.k===0).length>250);
  for(const {x,z,k,fuxiang} of plants){
    // The hand-placed corner beds wrap the sign posts. Their actual
    // footprints, wall heights and doorways are checked in aqu-verges.
    if(fuxiang){
      assert.ok(W.roadGap(x,z)>1);
      continue;
    }
    clear(x,z,1.32);
    assert.ok(nearRoad(x,z,r=>r.c<=8).e>.45);
    assert.equal(aquLift(x,z,sites,W.ground),.07,JSON.stringify({x,z,k}));
  }
  const solids=[...plants,...props.filter(t=>t.x>600&&t.x<1160&&t.z> -585&&t.z< -39&&!aquBlocked(t))];
  for(const [i,car] of cars.entries()){
    const sn=Math.sin(car.s),cs=Math.cos(car.s);
    for(const t of solids){
      const dx=t.x-car.x,dz=t.z-car.z;
      if(Math.abs(dx)>5||Math.abs(dz)>5)continue;
      const margin=Math.max(Math.abs(dx*sn+dz*cs)-2.6,Math.abs(dx*cs-dz*sn)-1.2);
      assert.ok(margin>(t.k===2 ? .8*t.s : .48),JSON.stringify({car,t,margin}));
    }
    for(const other of cars.slice(i+1)){
      const dx=other.x-car.x,dz=other.z-car.z;
      if(Math.hypot(dx,dz)>5.74)continue;
      const a=Math.abs(Math.sin(other.s-car.s)),b=Math.abs(Math.cos(other.s-car.s));
      assert.ok(Math.abs(dx*cs-dz*sn)>1.2+1.2*b+2.6*a||
        Math.abs(dx*sn+dz*cs)>2.6+2.6*b+1.2*a);
    }
  }
});
