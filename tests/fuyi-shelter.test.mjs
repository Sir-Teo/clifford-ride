import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {atFuyiBed,fuyiSouthBeds} from '../fuyi-median.js';
import {fuyiShelter} from '../fuyi-shelter.js';
import {fuyiLift} from '../fuyi.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const walls=[],boxes=[],signs=[],meshes={};
const site={...W,walls,box:(...q)=>boxes.push(q),sign:(...q)=>signs.push(q),buf:m=>meshes[m]??=new W.Buf()};
fuyiSouthBeds(site);
fuyiShelter(site);

test('both white crossings meet a continuous clear landing on the central island',()=>{
  const marks=zebraCrossings(W.roads);
  for(const z of [-406,-274]){
    for(const i of [649,224]){
      const road=W.roads[i],ds=marks.get(road);
      assert.deepEqual([...ds].sort((a,b)=>a-b),ds);
      assert.equal(ds.filter(d=>Math.abs(W.at(road,d)[1]-z)<.01).length,1);
    }
    for(let x=-488;x< -484.5;x+=.25)for(const Z of [z-1.6,z,z+1.6]){
      assert.equal(atFuyiBed(x,Z),false);
      assert.equal(fuyiLift(x,Z),.23);
    }
    for(const [x,a,X,b] of walls)
      assert.ok(x> -474||Math.max(a,b)<z-1.6||Math.min(a,b)>z+1.6);
  }
  assert.ok(atFuyiBed(-486.2,-318.6)&&atFuyiBed(-486.2,-330));
  for(const [x,a,X,b] of walls)for(const f of [0,.5,1])
    assert.ok(W.roadGap(x+(X-x)*f,a+(b-a)*f)>.5);
});

test('the blue and green shelter panels straddle the bench and leave space for walking',()=>{
  const posts=boxes.filter(q=>q[4]===.079);
  assert.equal(posts.length,4);
  assert.equal(signs.length,2);
  const [a,b]=signs.map(q=>q[3]);
  assert.ok(b-a>4&&b-a<4.2);
  assert.equal(boxes.filter(q=>q[6]===3.32&&q[3]>a&&q[3]<b).length,3);
  for(const [,x,y,z] of posts){
    const r=W.roads[224];
    const X=r.p[5][0]+(r.p[6][0]-r.p[5][0])*(z-r.p[5][1])/(r.p[6][1]-r.p[5][1]);
    assert.ok(x-X>r.w/2+1.67);
    assert.ok(Math.abs(y-W.ground(x,z)-.23)<.025);
  }
  for(const [,x,y,z] of posts)if(x> -471)assert.equal(fuyiLift(x,z),.23);
  assert.equal(fuyiLift(-469,-406),.23);
  assert.equal(fuyiLift(-469,-399),0);
  assert.ok(meshes.hedge.ni/3<9800);
  assert.ok(meshes.metal.ni/3<280);
});

test('a changed carriageway removes both paired crossings and the related median and shelter',()=>{
  const roads=W.roads.with(224,{...W.roads[224],one:0});
  for(const [r,ds] of zebraCrossings(roads))if(r.i===224||r.i===649)
    for(const d of ds)assert.ok(![-406,-274].includes(Math.round(W.at(r,d)[1])));
  const probe={roads,buf:()=>assert.fail('orphaned street geometry')};
  fuyiSouthBeds(probe);
  fuyiShelter(probe);
});
