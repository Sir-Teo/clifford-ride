import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {gardenCanopy,gardenFenceX,gardenTrees,gardenSpaces} from '../garden-lane.js';
import {schoolLaneX,blocksSchoolCanopy,schoolCanopy,garageOpenings} from '../school-garage.js';

W.setData(data);
W.prepRoads();
const street=W.roads.find(r=>r.n==='学院路'&&r.p.some(([x,z])=>z< -520));
const parts=[],walls=[];
schoolCanopy({ground:W.ground,walls,box:(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
  // Bound the tilted roof sheets and the short braces conservatively.
  assert.ok([x,y,z,w,h,d,rx,ry,rz].every(Number.isFinite)&&w>0&&h>0&&d>0);
  assert.equal(ry,0);
  const X=(w+Math.abs(h*Math.sin(rz)))/2;
  const Z=(d+Math.abs(h*Math.sin(rx)))/2;
  const Y=(h+Math.abs(w*Math.sin(rz))+Math.abs(d*Math.sin(rx)))/2;
  parts.push({m,x,z,l:x-X,r:x+X,b:y+h/2-Y,t:y+h/2+Y,n:z-Z,s:z+Z});
}});

test('the open roof covers the aerial outline with clear height above both lanes and footways',()=>{
  const overhead=parts.filter(p=>p.l<240&&p.r>240);
  assert.ok(overhead.length>4);
  assert.ok(Math.abs(Math.min(...overhead.map(p=>p.l))-228.5)<.2);
  assert.ok(Math.abs(Math.max(...overhead.map(p=>p.r))-250)<.2);
  assert.ok(Math.abs(Math.min(...overhead.map(p=>p.n))+526.6)<.25);
  assert.ok(Math.abs(Math.max(...overhead.map(p=>p.s))+520.3)<.25);
  const roadHalf=street.w/2;
  let checked=0;
  for(let d=0;d<street.len;d+=.25){
    const [x,z]=W.at(street,d);
    if(z< -526.55||z> -520.35)continue;
    checked++;
    for(let u=-roadHalf-2.1;u<=roadHalf+2.101;u+=.1){
      // Allow a central island only inside the swept bus mirror gap.
      // The nearest mirror sits at |u| = 11*.23 - 1.50 = 1.03 metres.
      if(Math.abs(u)<.9)continue;
      const X=x+u,walk=Math.abs(u)>roadHalf;
      const ground=W.ground(X,z)+W.roadY(street.c)+(walk?.11:0);
      // The two bus types in models.js reach 3.26 m at the roof equipment.
      // Keep a margin for road slopes and taller vans, including on turns.
      const above=parts.filter(p=>p.n<=z&&p.s>=z&&p.l<=X&&p.r>=X);
      assert.ok(above.length);
      assert.ok(above.every(p=>p.b-ground>=(walk?2.8:4.6)),[X,z]);
    }
  }
  assert.ok(checked>20);
});

test('continuous soffit bays span six courses and the louvres fit inside each reflector',()=>{
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const bays=parts.filter(p=>near(p.s-p.n,6.06)&&near(p.t-p.b,.047));
  const joints=parts.filter(p=>near(p.r-p.l,21.26)&&near(p.t-p.b,.006));
  assert.equal(bays.length,20);
  assert.equal(joints.length,5);
  assert.ok(joints.every(p=>p.n>bays[0].n&&p.s<bays[0].s&&p.b<bays[0].b&&p.t>bays[0].b));
  const lights=parts.filter(p=>near(p.r-p.l,.621)&&near(p.s-p.n,.621));
  assert.equal(lights.length,8);
  for(const q of lights){
    const bars=parts.filter(p=>p.l>q.l&&p.r<q.r&&p.n>q.n&&p.s<q.s&&p.b<q.b&&p.t>q.b-.003);
    assert.equal(bars.filter(p=>near(p.r-p.l,.009)).length,7);
    assert.equal(bars.filter(p=>near(p.s-p.n,.026)).length,2);
    assert.ok(!joints.some(p=>p.n<q.s&&p.s>q.n));
  }
});

test('support collisions stay outside footways, parking, villa fence and garage openings',()=>{
  const posts=parts.filter(p=>p.b<W.ground(p.x,p.z)&&p.r-p.l>.77&&p.r-p.l<.79);
  assert.equal(posts.length,4);
  for(const p of posts){
    for(const [x,z] of [[p.l,p.n],[p.l,p.s],[p.r,p.s],[p.r,p.n]])
      assert.ok(walls.some(([a,b])=>Math.hypot(a-x,b-z)<1e-5));
  }
  for(const [x,z,X,Z] of walls){
    assert.ok([x,z,X,Z].every(Number.isFinite));
    assert.ok((Math.abs(x-240.26)<.9||W.roadGap(x,z)>2.1)&&x>gardenFenceX(z)+.45&&x<250.75);
    assert.ok(garageOpenings.every(([a,b])=>Math.max(z,Z)<a||Math.min(z,Z)>b));
    assert.ok(gardenSpaces.every(car=>Math.hypot(car.x-x,car.z-z)>3.15));
  }
});

test('only trees reaching the roof and shrubs around the supports are cleared',()=>{
  const filtered=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(blocksSchoolCanopy);
  assert.ok(filtered.some(t=>t.k===0&&t.x>248));
  assert.ok(filtered.every(t=>t.k<3&&t.x>225&&t.x<254&&t.z> -532&&t.z< -515));
  for(const k of [3,4,5])assert.ok(!blocksSchoolCanopy({x:249.16,z:-525.55,k}));
  assert.ok(!blocksSchoolCanopy({x:235,z:-523,k:2}));
  assert.ok(!gardenTrees.some(blocksSchoolCanopy));
});

test('the booth and both raised barrier arms stay clear of vegetation and have collisions',()=>{
  const booth=parts.find(p=>Math.abs(p.x-240.26)<.01&&p.r-p.l>1.67&&p.b<W.ground(p.x,p.z));
  assert.ok(booth&&walls.some(([x,z])=>Math.hypot(x-booth.l,z-booth.n)<.02));
  const arms=parts.filter(p=>p.t-p.b>2.9&&p.t-p.b<3&&p.r-p.l<.1);
  assert.equal(arms.length,2);
  for(const p of arms)assert.ok(p.l>booth.l&&p.r<booth.r&&p.n>booth.n&&p.s<booth.s);
  const shrubs=data.items.filter(([X,Z,k])=>k===2&&X>=2270&&X<=2510&&Z>=-5280&&Z<=-5190);
  for(const [X,Z,k,S] of shrubs){
    const x=X/10,z=Z/10,s=S/100;
    if(blocksSchoolCanopy({x,z,k,s}))continue;
    for(const p of parts)if(p.b<W.ground(x,z)+1.4){
      const gap=Math.hypot(Math.max(p.l-x,0,x-p.r),Math.max(p.n-z,0,z-p.s));
      assert.ok(gap>.78*s);
    }
  }
});

test('a bus including mirrors and a cruising bicycle clear both sides of the median',()=>{
  const [[a,b],[c,d]]=street.p;
  for(const side of [-1,1])for(let z=-526.8;z<=-520.1;z+=.05){
    const mid=a+(c-a)*(z-b)/(d-b);
    const lane=mid+side*street.w*.23;
    const bike=mid+side*street.w*.2;
    const low=parts.filter(p=>p.n<=z&&p.s>=z&&p.b<W.ground(lane,z)+3.5);
    assert.ok(low.every(p=>p.l>=lane+1.5+.14||p.r<=lane-1.5-.14));
    assert.ok(low.every(p=>p.l>=bike+.6||p.r<=bike-.6));
  }
});

test('a centreline start or recovery clears the island and keeps right',()=>{
  for(const z of [-527,-524,-523,-520]){
    assert.ok(schoolLaneX(240.26,z,Math.PI)<238.2);
    assert.ok(schoolLaneX(240.26,z,0)>242.4);
    for(const x of [237.9,242.6])assert.equal(schoolLaneX(x,z,Math.PI),x);
  }
  assert.equal(schoolLaneX(240.26,-510,0),240.26);
});

test('the paired tree rows retain the mapped footway and break before the roof',()=>{
  const items=data.items.filter(([x,z])=>x>2200&&x<2430&&z>=-5700&&z< -5100)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const before=structuredClone(items);
  gardenCanopy(items);
  const raised=items.filter(t=>t.crown===1);
  assert.equal(raised.length,5);
  for(const [i,t] of items.entries()){
    if(t.crown===undefined){assert.deepEqual(t,before[i]);continue}
    assert.equal(t.k,0);
    assert.equal(t.x,before[i].x);
    assert.equal(t.z,before[i].z);
    assert.ok(t.x>gardenFenceX(t.z)&&t.z< -532);
    assert.ok(!blocksSchoolCanopy(t));
    assert.ok(t.s>1&&t.s<1.6);
  }
  const inside=gardenTrees.filter(t=>t.crown===0&&t.x===(t.z===-543?227.05:226.34));
  assert.equal(inside.length,3);
  for(const t of inside)assert.ok(t.x<gardenFenceX(t.z)&&!blocksSchoolCanopy(t));
});

test('the shrubs seen through the balcony fence sit north of the canopy and outside the pavement',()=>{
  const shrubs=gardenTrees.filter(t=>t.k===2&&t.x>gardenFenceX(t.z)&&t.z< -528);
  assert.ok(shrubs.length>30);
  for(const t of shrubs){
    assert.ok(t.x-gardenFenceX(t.z)>.6&&t.x-gardenFenceX(t.z)<1.1);
    assert.ok(W.roadGap(t.x,t.z)>2.75);
    assert.ok(!blocksSchoolCanopy(t));
  }
});
