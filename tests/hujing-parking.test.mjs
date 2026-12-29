import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {hujingRoads,hujingSites} from '../hujing-site.js';
import {hujingCars,hujingTrees,hujingBays,hujingBlocked,hujingMedian} from '../hujing-parking.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),near=(x,z)=>nearRoad(x,z,r=>r.c<=8);
const cars=hujingCars(),trees=hujingTrees();
const unpack=([x,z,s])=>({x:x/10,z:z/10,s:s/100,k:4});
const bays=hujingBays().map(unpack);
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const local=(s,x,z)=>[x-s.x,(z-s.z-(x-s.x)*s.slope)*s.side];
const corners=({x,z,s},l=2.6,w=1.2)=>{
  const a=Math.sin(s),b=Math.cos(s);
  return [-l,l].flatMap(t=>[-w,w].map(r=>[x+t*a+r*b,z+t*b-r*a]));
};

test('remove the original obstructions without touching the villas, roundabout or avenue median',()=>{
  for(const t of [...props.filter(t=>t.k===4),...data.bays.map(unpack)]){
    const id=near(t.x,t.z)?.r.i;
    const old=(hujingRoads.includes(id)&&t.x> -120)||(id===622&&t.z>99&&t.z<849);
    assert.equal(hujingBlocked(t),old,JSON.stringify(t));
  }
  for(const x of [-134,130])for(const k of [0,1,2,3])assert.ok(!hujingBlocked({x,z:580,k}));
  assert.ok(!hujingBlocked({x:-99,z:117,k:0}));
});

test('unmarked cars hug one side and leave every gate, end path and 4.2 m of lane unobstructed',()=>{
  const faces=hujingSites.filter(s=>s.side<0),used=new Set();
  assert.ok(cars.length>200);
  for(const t of cars){
    assert.ok(t.k===4&&Number.isInteger(t.parkModel)&&t.parkModel>=0&&t.parkModel<8);
    const hit=near(t.x,t.z);
    if(hit.r.i===17)continue;
    used.add(hit.r.i);
    const site=faces.find(s=>s.road===hit.r.i&&Math.abs(t.x-s.x)<s.width/2);
    assert.ok(site);
    for(const [x,z] of corners(t)){
      const [u,v]=local(site,x,z);
      assert.ok(Math.abs(u)>1.6&&Math.abs(u)<site.width/2-.15);
      assert.ok(v>9.7&&v<site.kerb(u)+1.3);
      const {r,d}=near(x,z);
      assert.equal(r.i,site.road);
      assert.ok(d+r.w/2>4.2);
    }
  }
  assert.equal(used.size,22);
});

test('west bays fit the curb between intersections, clearing lamps and leaving a central service gap',()=>{
  assert.equal(bays.length,68);
  const parked=cars.filter(t=>near(t.x,t.z).r.i===17);
  assert.ok(parked.length>35&&parked.length<bays.length);
  for(const t of parked)assert.equal(bays.filter(b=>gap(t,b)<.001).length,1);
  const lamps=props.filter(t=>t.k===3&&!hujingBlocked(t));
  for(const [i,b] of bays.entries()){
    const {r,tx,tz}=near(b.x,b.z);
    assert.equal(r.i,17);
    assert.ok(Math.abs(tx*Math.sin(b.s)+tz*Math.cos(b.s))<1e-6);
    assert.ok(bays.slice(i+1).every(t=>gap(b,t)>3.49));
    for(const lamp of lamps){
      const x=lamp.x-b.x,z=lamp.z-b.z,sn=Math.sin(b.s),cs=Math.cos(b.s);
      assert.ok(Math.abs(x*sn+z*cs)>3.3||Math.abs(x*cs-z*sn)>2.15);
    }
    for(const [x,z] of corners(b,2.9,1.75)){
      const {r,d}=near(x,z);
      assert.ok(d-r.w/2>-.02);
    }
    const row=hujingSites.find(s=>s.first&&s.x< -88&&s.side===1&&Math.abs(s.z-1.75-b.z)<10);
    assert.ok(row&&Math.abs(row.z-1.75-b.z)>3.6);
  }
});

test('shade trees and low hedges clear roads, car boxes and entrance paths',()=>{
  assert.ok(trees.filter(t=>t.k===0).length>500);
  for(const t of trees){
    const {r,d}=near(t.x,t.z);
    assert.ok(d>r.w/2+.6);
    for(const s of hujingSites){
      if(Math.abs(t.x-s.x)>s.width/2||Math.abs(t.z-s.z)>16)continue;
      const [u,v]=local(s,t.x,t.z);
      if(v<0)continue;
      assert.ok(v>10&&Math.abs(u)>2.15);
    }
  }
  const solids=[...trees,...props.filter(t=>t.k<4&&!hujingBlocked(t)&&Math.abs(t.x)<126&&t.z>90&&t.z<860)];
  for(const [i,c] of cars.entries()){
    const sn=Math.sin(c.s),cs=Math.cos(c.s);
    for(const t of solids){
      const x=t.x-c.x,z=t.z-c.z;
      if(Math.abs(x)>5||Math.abs(z)>5)continue;
      const clearance=Math.max(Math.abs(x*sn+z*cs)-2.6,Math.abs(x*cs-z*sn)-1.2);
      assert.ok(clearance>(t.k===2?t.s*.85:.45));
    }
    for(const other of cars.slice(i+1))assert.ok(gap(other,c)>(c.x< -110?3.49:5.73));
  }
});

test('eastern end trees leave the full sidewalk clear and crowns outside the upper windows',()=>{
  const spine=W.roads[622],edge=roadIndex([spine]);
  assert.ok(spine.s);
  const ends=hujingSites.filter(s=>s.last&&s.x+s.width/2>106);
  assert.equal(ends.length,44);
  for(const s of ends){
    const a=s.width/2;
    const matches=trees.filter(t=>{
      const [u,v]=local(s,t.x,t.z);
      return t.k===0&&u>a&&v>0&&v<s.kerb(u);
    });
    assert.equal(matches.length,1,'end tree at strip '+s.n);
    const t=matches[0],[u,v]=local(s,t.x,t.z);
    // Include the half-metre trunk collision envelope on the walk.
    assert.ok(edge.nearRoad(t.x,t.z).d>spine.w/2+2.1+.5);
    assert.ok(Math.hypot(u-a,Math.max(v-9.55,0))>.6);
    // Bound every rotation of the near and mid detail tree meshes.
    const crown=6.4*t.s;
    assert.ok(Math.hypot(u-.88*a,v-7.43)>crown,'bedroom bay');
    assert.ok(Math.hypot(u-.92*a-.565,v-6.685)>crown,'AC shelf');
    assert.ok(Math.hypot(u-.62*a,v-8.22)>crown,'balcony');
  }
});

test('the two avenue palm rows and low understorey stay between the angled stalls',()=>{
  const items=props.map(t=>({...t})),order=items.slice();
  hujingMedian(items);
  const palms=items.filter(t=>t.growth!==undefined);
  assert.equal(items.length,props.length);
  assert.equal(palms.length,237);
  for(const [i,t] of items.entries()){
    assert.equal(t,order[i]);
    assert.equal(t.k,props[i].k);
    const {x,z,k}=props[i];
    if(k!==1||x< -146||x> -129||z<285||z>=844||z>469&&z<496){
      assert.deepEqual(t,props[i]);
    }
  }
  for(const side of [-1,1]){
    const strip=palms.filter(t=>Math.abs(t.x+140-side*1.23)<1e-5);
    assert.equal(strip.length,72);
    assert.ok(strip.every(t=>t.s>.8&&t.growth>=.69&&t.growth<.87));
  }
  const low=palms.filter(t=>Math.abs(t.x+140)<.4);
  assert.equal(low.length,93);
  assert.ok(low.every(t=>t.s>=.54&&t.s<.67&&t.growth>=.62&&t.growth<.74));
  const nearby=items.filter(t=>t.x>=-149&&t.x<=-126&&t.z>279&&t.z<850);
  for(const t of palms){
    const {r,d}=near(t.x,t.z);
    assert.ok(d>r.w/2+.6);
    for(const p of nearby){
      if(p===t||p.k===2)continue;
      if(p.k===4){
        const x=t.x-p.x,z=t.z-p.z,sn=Math.sin(p.s),cs=Math.cos(p.s);
        assert.ok(Math.abs(x*sn+z*cs)>3.2||Math.abs(x*cs-z*sn)>1.8);
      }else assert.ok(gap(t,p)>.88);
    }
  }
  const again=props.map(t=>({...t}));
  hujingMedian(again);
  assert.deepEqual(again,items);
  hujingMedian(items);
  assert.deepEqual(again,items);
});

test('the 21 / 619 crossover leaves both drives clear and retains every displaced car',()=>{
  const rows=W.D.items.filter(([x,,k])=>k===4&&(x===-1349||x===-1449));
  assert.equal(rows.filter(([,z])=>z>=4284&&z<=5299).length,
    data.items.filter(([x,z,k])=>k===4&&z>=4284&&z<=5299&&(x===-1349||x===-1449||x===-1410&&z===4854)).length);
  assert.ok(!W.D.bays.some(([x,z])=>x===-1410&&z===4854));
  for(const [x,z] of [[-1349,4284],[-1349,4690],[-1349,5212],[-1349,5299],[-1449,5009],[-1449,5038],[-1449,4313],[-1449,5154]]){
    const stall=rows.filter(t=>t[0]===x&&t[1]===z);
    assert.equal(stall.length,1);
    for(const t of rows)if(t[0]===x&&t!==stall[0])assert.ok(Math.abs(t[1]-z)>=29);
  }
  const {roadH}=roadIndex(W.roads);
  for(const [x,z,,a] of rows){
    if(z<4600||z>5100||blocksTravelLane(x/10,z/10,roadH,a/100))continue;
    const dz=2.6*Math.abs(Math.cos(a/100))+1.2*Math.abs(Math.sin(a/100));
    for(const id of [21,619]){
      const r=W.roads[id],Z=W.at(r,Math.abs(x/10-r.p[0][0]))[1];
      assert.ok(Math.abs(z/10-Z)>dz+r.w/2);
    }
  }
});
