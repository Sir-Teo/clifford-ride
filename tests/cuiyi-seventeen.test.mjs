import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {hedgeWalk,hedgeBlocked} from '../hedge-walk.js';
import {courtStair} from '../cuiyi-stairs.js';
import {street599,cuiyiSeventeen,compactSeventeen,seventeenLift,seventeenCut} from '../cuiyi-seventeen.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),street=W.roads[599];
function site(){
  const mesh={},shapes=[],solids=[];
  return {...W,mesh,shapes,solids,tops:[],walls:[],fits:[],mats:{},night:[],
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>shapes.push(p),cyl:(...p)=>shapes.push(p),
    solid:(...p)=>solids.push(p)};
}
const court=site(),extra=cuiyiSeventeen(court);
const walk=site(),photo=hedgeWalk(walk);
const cars=[...photo,...extra].filter(t=>t.k===4);
const buildings=site();
compactSeventeen(buildings,roofs);

test('The west court lies fully inside the first 祈福新邨 polygon and keeps both street ends',()=>{
  assert.deepEqual([street.p[0],street.p.at(-1)],W.pts(data.roads[599][5]));
  assert.ok(W.roads[580].p.some(([x,z])=>x===99.7&&z===-554.6));
  assert.equal(street.n,'绿怡十七街');
  for(let d=0;d<street.len;d+=.5)assert.ok(W.inside(estate,...W.at(street,d)));
  const unrelated=[-844,-5553,997,-5546];
  assert.equal(street599(unrelated),unrelated);
  const changed=site();
  changed.roads=W.roads.with(599,{...street,w:4});
  assert.deepEqual(cuiyiSeventeen(changed),[]);
  compactSeventeen(changed,roofs);
  assert.equal(changed.tops.length,0);
  for(const s of [court,buildings]){
    for(const m of Object.values(s.mesh))for(let i=0;i<m.nv*3;i+=3){
      assert.ok(Number.isFinite(m.P[i+1])&&W.inside(estate,m.P[i],m.P[i+2]));
    }
    for(const [,x,y,z] of [...s.shapes,...s.fits])assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
});

test('Six paired walkups share the tiled entrances, iron landings and original roof IDs',()=>{
  assert.deepEqual(buildings.tops.map(t=>t.bi),[41,42,898,902,905,910]);
  assert.ok(buildings.mesh.white.nv>=3*6*8);
  assert.deepEqual(buildings.tops.map(t=>t.p),[35,36,828,831,833,834].map(i=>roofs[i].p));
  assert.ok(buildings.mesh.tile.nv>=24&&buildings.mesh.crossRail.nv>=96);
  assert.ok(!buildings.mesh.qingyiNumber);
  for(const t of buildings.tops){
    const e=t.walkup;
    assert.ok(courtStair(t.cuiyi,e));
    assert.equal(t.cuiyi.roadIndex,599);
    for(const {x,z,k} of [...photo,...extra]){
      const lateral=Math.abs((x-e.x)*e.dx+(z-e.z)*e.dz),out=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(out<0||out>e.depth+1)continue;
      assert.ok(lateral>(k===4?3.3:1.24),[t.bi,x,z]);
    }
    for(const [x,z] of buildings.walls){
      const across=(x-e.x)*e.dx+(z-e.z)*e.dz,depth=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(depth>.01&&depth<e.depth)assert.ok(Math.abs(across)>1.4);
    }
  }
  // The compact fence must end at the existing beds in the supplied view.
  for(const [x,z] of buildings.walls)if(x>=-71.45&&x< -30)assert.ok(z< -554||z> -550.3);
});

test('All eight cars clear both ride lines at a 65 cm offset through the bend and angled bays',()=>{
  assert.equal(cars.length,8);
  const poles=[...extra,...photo].filter(t=>t.k<2);
  for(const [X,Z,k] of W.D.items){
    const x=X/10,z=Z/10;
    if(x>=-84&&x<=12&&k<2&&z> -566&&z< -548&&!hedgeBlocked({x,z,k}))poles.push({x,z});
  }
  for(const side of [-1,1])for(let d=0;d<96;d+=.05){
    const [a,b,u,v]=W.at(street,d),x=a-v*side*.65,z=b+u*side*.65;
    for(const car of cars){
      const c=Math.cos(car.s),s=Math.sin(car.s),dx=x-car.x,dz=z-car.z;
      assert.ok(Math.abs(dx*c-dz*s)>1.21||Math.abs(dx*s+dz*c)>2.62,[side,d,car.x]);
    }
    for(const tree of poles)assert.ok(Math.hypot(x-tree.x,z-tree.z)>.83,[side,d,tree.x]);
  }
});

test('Both wheel tracks of each angled car land on concrete and the bins leave the path open',()=>{
  const angled=extra.filter(t=>t.k===4);
  assert.equal(angled.length,3);
  for(const car of angled){
    const c=Math.cos(car.s),s=Math.sin(car.s);
    for(const a of [-.82,.82])for(const l of [-1.4,1.4])
      assert.equal(seventeenLift(car.x+c*a+s*l,car.z-s*a+c*l),.119);
    assert.ok(seventeenCut(car.x,-556.1,599)&&!seventeenCut(car.x,-560.7,599));
  }
  for(const [x,z,w] of court.solids){
    assert.ok(x+w*.5< -3.96);
    assert.ok(W.roadGap(x,z)>.42);
  }
  assert.equal(seventeenLift(-45.5,-551.8),.154);
  assert.equal(seventeenLift(-46.2,-559.2),.14);
});
