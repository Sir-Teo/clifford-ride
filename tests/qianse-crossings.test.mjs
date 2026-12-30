import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {humpField,speedHumps,wheelResponse} from '../speed-humps.js';
import {gardenWall} from '../qianse-edge.js';
import {gardenCrossings,gardenSteps} from '../qianse-crossings.js';
import {luyiStripe} from '../luyi-crossings.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);W.prepRoads();
const {roadH,nearRoad}=roadIndex(W.roads),road=W.roads[580],cross=zebraCrossings(W.roads);
const centres=[...cross].flatMap(([r,ds])=>ds.map(d=>[...W.at(r,d).slice(0,2),r.w/2]));
const walls=[],signs=[],boxes=[],solids=[],cells={},noop=()=>{};
const site={...W,walls,box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
  V:(...p)=>p,cyl:noop,beam:noop,ball:noop,buf:m=>cells[m]??=new W.Buf(),
  sign:(...p)=>signs.push(p),mats:{parkTiles:true,parkRubble:true}};
const plants=gardenCrossings(site);
gardenWall(site);
const clearance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]),
  ...solids.map(([u,v,w,h])=>Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-h/2))));
const close=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

test('three short crossings stay clear of the parked templates and the residential roof corner',()=>{
  const estate=W.pts(W.D.estate[0]);
  for(const d of [254.56,329.58,502.14]){
    assert.ok(cross.get(road).includes(d));
    assert.equal(luyiStripe(road,d),1.8);
    assert.equal(luyiStripe({...road,p:[]},d),0);
    const [x,z]=W.at(road,d);
    for(const u of [-4.5,4.5])assert.ok(estate.every((a,i)=>
      seg(x+u,z,a,estate[(i+1)%estate.length])[0]>370)&&W.inside(estate,x+u,z));
    for(const [u,v,k] of W.D.items)if(k===4)assert.ok(Math.hypot(u/10-x,v/10-z)>9.1);
  }
  const roofs=data.buildings.map(b=>W.pts(b[4]));
  const blocked=(x,z)=>roofs.some(p=>W.inside(p,x,z));
  const cut=W.kerbCuts(data.bays);
  const covered=warningStrip(road,254.56,-1,cut,()=>false);
  assert.ok(covered.every(([x,,z])=>!blocked(x,z)));
  assert.deepEqual(warningStrip(road,254.56,-1,cut,blocked),covered);
  assert.ok(warningStrip(road,254.56,1,cut,blocked));
});

test('the two painted rows sit south of the lattice zebra and both wheels cross them in each direction',()=>{
  const strips=speedHumps(W.roads,roadH,centres),lift=humpField(strips);
  const table=strips.find(t=>t.r===road&&t.d===250.2);
  assert.ok(table.table&&table.centred);
  close(table.z,-159.4,.01);
  assert.ok(254.56-.90-table.d-.94>2.51);
  close(lift(...W.at(road,254.56)),0);
  for(const dir of [-1,1]){
    let s=-3;
    const hits=[],ride=wheelResponse(lift,()=>hits.push(s));
    for(;s<4;s+=.125){
      const [x,z]=table.point(dir*s,1.67*dir);
      ride({x,z,h:Math.atan2(dir*table.tx,-dir*table.tz)},.025);
    }
    assert.equal(hits.length,2);
    close(hits[1]-hits[0],1.49,.14);
  }
});

test('the lattice, second ring and small bike leave the entry and both seats accessible',()=>{
  assert.equal(plants.filter(t=>t.k===0&&t.x===118.5&&t.z===-162.9).length,1);
  assert.equal(signs[0].at(-1).draw.name,'family');
  assert.equal(signs[0][3],-226.95+Math.cos(-1.34)*.045);
  const [u,v,w,d]=solids.find(p=>p[0]===106.02);
  assert.ok(nearRoad(u-w/2,v+d/2).e>.8);
  for(const dz of [-.69,0,.69])for(let x=98;x<109.38;x+=.1)
    assert.ok(clearance(x,-163.76+dz)>.5,[x,dz].join());
  for(const s of [-1,1])for(let x=109.55;x<=121.7;x+=.1){
    const z=-162.9+s*3;
    close(gardenSteps(x,z,W.ground),W.ground(x,z)+.104);
    assert.ok(clearance(x,z)>.8);
  }
});

test('the short stair returns south behind the wall with matching tyre and tread heights',()=>{
  const steps=boxes.filter(([m,x])=>m==='pave'&&Math.abs(x-106.0855)<.001);
  assert.equal(steps.length,5);
  let h=24.96;
  for(const [i,[,x,b,z,w,H]] of steps.entries()){
    if(i!==4)h+=.168;
    close(b+H,h);
    close(w,1.657);
    for(const d of [-.23,0,.23]){
      close(gardenSteps(x+d,z,W.ground),h);
      assert.ok(clearance(x+d,z)>.5);
    }
  }
  for(let z=-415.82;z< -407.77;z+=.042){
    const y=gardenSteps(105.98,z,W.ground);
    assert.ok(y>W.ground(105.98,z)+.24);
    for(const x of [105.75,105.98,106.21])assert.ok(clearance(x,z)>.451);
  }
  assert.equal(gardenSteps(107,-413,W.ground),undefined);
});

test('the cover sits on the garden paving and both striped posts have raked bands',()=>{
  const {laneIron,metal}=cells;
  let cover=0,sloping=0;
  for(let i=0;i<laneIron.nv;i++){
    const [x,y,z]=laneIron.P.subarray(3*i,3*i+3);
    if(z< -165||z> -163||x<107||x>108.4)continue;
    close(y,gardenSteps(x,z,W.ground)+.009);
    cover++;
  }
  for(let i=0;i<metal.nv;i+=4){
    const [x,y,z]=metal.P.subarray(3*i,3*i+3);
    if(x>107.25&&x<107.74&&Math.abs(z+161.139)<.08&&
       Math.abs(metal.P[i*3+4]-y)>.05)sloping++;
  }
  assert.equal(cover,4);
  assert.equal(sloping,20);
});
