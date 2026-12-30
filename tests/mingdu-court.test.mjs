import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeMingduCourt,mingduCars,mingduPlants,mingduLift,mingduMap,mingduBlocked} from '../mingdu-court.js';

W.setData(data);
W.prepRoads();
const tower=data.buildings.slice(1154,1165).map(b=>W.pts(b[4]));
const outside=(x,z)=>tower.every(p=>!W.inside(p,x,z));
const parts=[],mesh={},walls=[];
const plants=makeMingduCourt({ground:W.ground,walls,lin:W.lin,
  buf:k=>mesh[k]??=new W.Buf(),box:(k,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  cyl:(k,x,y,z,r,h)=>parts.push([x,y,z,r,h,r])});
const h=(x,z)=>W.ground(x,z)+mingduLift(x,z,W.ground);

test('Mingdu courts and approaches stay above grade and outside all eleven towers',()=>{
  assert.ok(parts.length>100);
  for(const p of parts){
    assert.ok(p.every(Number.isFinite)&&p.slice(3).every(t=>t>0));
    assert.ok(outside(p[0],p[2]));
  }
  for(const b of Object.values(mesh)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(3*i,3*i+3);
      assert.ok([x,y,z].every(Number.isFinite)&&outside(x,z));
      assert.ok(z<=-192);
      if(b.N[4*i+1]>110)assert.ok(y>W.ground(x,z)+.045);
    }
  }
  for(const ring of tower)for(const p of ring)assert.equal(mingduLift(...p,W.ground),0);
  for(const [a,b,c,d] of walls)assert.ok(Math.hypot(a-c,b-d)>.06&&W.roadGap(a,b)>5);
});

test('The gate apron meets the incoming lane, and the terrace steps climb continuously',()=>{
  for(let x=-619.5;x< -605.2;x+=.25){
    assert.equal(mingduLift(x,-192,W.ground),.115);
    assert.equal(mingduLift(x,-191.9,W.ground),0);
  }
  const {moon,stars,courts:[,deck,stair]}=mingduMap;
  const y=h(-683.9,-236.9);
  for(const p of [moon,...stars])for(const q of p){
    assert.ok(W.inside(deck,...q));
    assert.equal(h(...q),y);
  }
  let last=y;
  for(let j=0;j<=120;j++){
    const [x,z]=stair[0].map((_,i)=>(stair[0][i]+stair[1][i])*.5+(stair[3][i]-stair[0][i])*j/120);
    const Y=h(x,z);
    assert.ok(Math.abs(Y-last)<.19);
    last=Y;
  }
  assert.ok(y-last>2);
});

test('Interior parking faces the diagonal drive and leaves the garden planting clear',()=>{
  const cars=mingduCars();
  assert.deepEqual(plants,mingduPlants());
  assert.ok(cars.length>=15&&plants.length>=150);
  for(const t of plants)assert.ok(outside(t.x,t.z));
  for(const [i,{x,z,k,s}] of cars.entries()){
    assert.equal(k,4);
    assert.ok(W.roadGap(x,z)>5);
    assert.ok(mingduBlocked({x,z,k:0}));
    const c=Math.cos(s),d=Math.sin(s);
    for(const a of [-1.2,1.2])for(const b of [-2.6,2.6]){
      const p=[x+a*c+b*d,z-a*d+b*c];
      assert.ok(mingduMap.courts.slice(3).some(q=>W.inside(q,...p)));
      assert.ok(outside(...p));
    }
    for(const t of cars.slice(i+1))assert.ok(Math.hypot(x-t.x,z-t.z)>2.5);
    for(const t of plants)assert.ok(Math.hypot(x-t.x,z-t.z)>3);
  }
});

test('six tapered planter lips stay on grass and leave the striped drive clear',()=>{
  const pots=parts.filter(([, , ,w,h,d])=>w===.66&&h===.066&&d===.66);
  assert.equal(pots.length,6);
  for(const [x,y,z] of pots){
    assert.ok(Math.abs(y-W.ground(x,z)-.95)<.001);
    assert.ok(Math.abs(x+612.4)>7.2+.33);
    assert.ok(plants.some(p=>p.k===2&&p.x===x&&p.z===z&&p.lift>=1));
    assert.ok(walls.some(([a,b,c,d])=>a<x&&c>x&&b===z&&d===z));
  }
});

test('the two striped humps meet the drive and match wheel support across all 16 modules',()=>{
  for(const [x,z,a,b] of [[-566,-211,0,1],[-663,-196,1,0]]){
    const at=(u,v)=>[x+a*u-b*v,z+b*u+a*v];
    for(let j=0;j<16;j++){
      const v=(j-7.5)*.316;
      for(const [u,lift] of [[-.22,.102],[-.13,.127],[0,.152],[.13,.127],[.22,.102]])
        assert.ok(Math.abs(mingduLift(...at(u,v),W.ground)-lift)<1e-6);
    }
    assert.equal(mingduLift(...at(0,2.55),W.ground),.102);
    const {P,nv}=mesh.white;
    let vertices=0;
    for(let i=0;i<nv;i++){
      const [X,Y,Z]=P.subarray(i*3,i*3+3);
      if(Math.hypot(X-x,Z-z)>2.6)continue;
      assert.ok(Math.abs(Y-h(X,Z))<.0001,String([X,Y,Z,h(X,Z)]));
      vertices++;
    }
    assert.equal(vertices,16*3*4);
  }
});
