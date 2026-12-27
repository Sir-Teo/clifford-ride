import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {fulinVerge,fulinPosts} from '../bqu-corner.js';
import {lensPosition} from '../street-lighting.js';
import {roadIndex,seg} from '../navigation.js';
import {bquSites,bquDoor,bquRoads,fitBqu} from '../bqu-site.js';
import {bquLift} from '../bqu-gardens.js';
import {bquCars,bquTrees,bquBlocked} from '../bqu-parking.js';

W.setData(data);
W.prepRoads();
const sites=fitBqu(bquSites,W.ground);
const {nearRoad}=roadIndex(W.roads);
const street=(x,z)=>nearRoad(x,z,r=>bquRoads.includes(r.i)).r.i;
const cars=bquCars(),trees=bquTrees();
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const bays=data.bays.map(([x,z,s])=>({x:x/10,z:z/10,k:4,s:s/100}));

test('filter the old numbered streets while preserving park, lamps and the eastern bend',()=>{
  assert.deepEqual(bays.filter(bquBlocked),bays.slice(1701,1726));
  const removed=props.filter(bquBlocked);
  assert.ok(removed.filter(t=>t.k===4).length>=180);
  assert.ok(removed.every(t=>t.k!==3));
  assert.ok(!bquBlocked(bays[342]));
  for(const t of props.filter(t=>t.k===4&&t.x>609&&t.x<851&&t.z> -378&&t.z<95)){
    const r=nearRoad(t.x,t.z,r=>r.c<=8).r;
    assert.equal(bquBlocked(t),bquRoads.includes(r.i)&&r.i!==4&&(r.i!==174||t.x<824),JSON.stringify(t));
  }
});

// The pavement extends across short gaps between individual houses.
// Check every door on the same frontage, including both mirrored paths.
function clear(x,z,margin){
  const {r,d,e}=nearRoad(x,z,r=>r.c<=8);
  assert.ok(d>2.1&&(!r.s||e>2.1),JSON.stringify({x,z,id:r.i,d,e}));
  assert.ok(x<610.25||x>620.65||z< -204.8||z> -200.4);
  const id=street(x,z);
  for(const s of sites){
    if(s.road!==id||Math.abs(s.x-x)>12)continue;
    const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(v<0||v>s.kerb(u)+.65)continue;
    assert.ok(v>=13.15);
    assert.ok(Math.abs(u-bquDoor(s))>margin,JSON.stringify({x,z,id,s:s.index}));
  }
}

test('parking follows the alternating street angles and preserves a clear route past every gate',()=>{
  const byRoad=new Map();
  for(const {x,z,s,k,parkModel} of cars){
    const id=street(x,z);
    byRoad.set(id,1+(byRoad.get(id)??0));
    assert.ok(k===4&&Number.isInteger(parkModel)&&parkModel>=0&&parkModel<8);
    if(id===4)assert.ok(Math.abs(Math.sin(s))<.05);
    else if(id===174)assert.ok(Math.abs(Math.cos(s))<.05);
    else assert.equal(Math.sin(s)*Math.cos(s)>0,bquRoads.indexOf(id)%2===1);
    for(const l of [-2.6,2.6])for(const w of [-1.2,1.2]){
      const X=x+l*Math.sin(s)+w*Math.cos(s),Z=z+l*Math.cos(s)-w*Math.sin(s);
      clear(X,Z,1);
      // Check the tire positions as well as the larger collision envelope.
      const tx=x+l*.6*Math.sin(s)+w*.75*Math.cos(s),tz=z+l*.6*Math.cos(s)-w*.75*Math.sin(s);
      const road=nearRoad(tx,tz,r=>r.i===id);
      assert.ok(road.e<=0||Math.abs(bquLift(tx,tz,sites,W.ground)-.07)<1e-6,JSON.stringify({tx,tz,id}));
    }
  }
  assert.equal(byRoad.size,bquRoads.length);
  assert.ok(byRoad.get(702)>byRoad.get(703));
  assert.ok(byRoad.get(700)>byRoad.get(701));
  assert.ok(cars.length>135);
});

test('trees and hedge runs fit the aprons and keep clear of gates, lamps and parked cars',()=>{
  assert.ok(trees.filter(t=>t.k===0).length>250);
  for(const {x,z,k} of trees){
    clear(x,z,1.32);
    assert.ok(nearRoad(x,z,r=>r.c<=8).e>.45);
    assert.equal(bquLift(x,z,sites,W.ground),.07,JSON.stringify({x,z,k}));
  }
  const solids=[...trees,...props.filter(t=>t.k<=3&&t.x>600&&t.x<860&&t.z> -380&&t.z<90&&!bquBlocked(t))];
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


test('the sign trees, street lamp and 4x4 leave the sight lines and paired doors clear',()=>{
  const verge=fulinVerge(W.ground);
  const entrances=sites.filter(s=>s.road===261&&s.x<624);
  const suv=cars.find(c=>c.x>620&&c.x<626&&Math.abs(c.z+204)<1);
  assert.equal(suv.parkModel,6);
  assert.ok(Math.sin(suv.s)<-.95&&Math.max(...suv.c)<.03);
  const post=verge.find(t=>t.k===3);
  assert.ok(W.roadGap(post.x,post.z)>.45);
  const lens=lensPosition(post);
  assert.ok(W.roadGap(lens.x,lens.z)<-.65);
  const trees=verge.filter(t=>t.k===0);
  assert.equal(trees.length,2);
  for(const {x,z} of [post,...trees]){
    for(const [X,Z] of fulinPosts)assert.ok(Math.hypot(X-x,Z-z)>.65);
    for(const [X,Z] of [[613.81,-203.21],[615.63,-203.21],[612.53,-203.1],[613.42,-203.1]])
      assert.ok(seg(x,z,[613.5,-207.7],[X,Z])[0]>.42);
    for(const s of entrances)assert.ok(Math.abs(x-s.x-bquDoor(s))>1.1);
    assert.ok(Math.hypot(suv.x-x,suv.z-z)>3.3);
  }
  assert.ok(trees.every(t=>W.roadGap(t.x,t.z)>.58));
});
