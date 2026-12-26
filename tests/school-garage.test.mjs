import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {garageOpenings,blocksSchoolGarage,schoolGarage,schoolDeckHeight} from '../school-garage.js';

W.setData(data);
W.prepRoads();
const deck=schoolDeckHeight(W.ground);
const boxes=[],quads=[],walls=[],mats={},night=[],letters=[];
const env={ground:W.ground,lin:W.lin,box:(...args)=>boxes.push(args),
  buf:m=>({quad:(...args)=>quads.push([m,...args])}),walls,mats,night,
  cv:(w,h)=>[{width:w,height:h},{fillRect(){},strokeRect(){},fillText:s=>letters.push(s)}],
  tx:c=>c};
schoolGarage(env);

test('the Clifford School track is fully supported at a common height above 学院路',()=>{
  assert.ok(Math.abs(deck-W.ground(240.3,-530)-W.roadY(5)-4.7)<1e-6);
  const [,west,north,east,south]=data.sport.find(([k,x])=>k==='track'&&x===259);
  const support=boxes.filter(([,x,y,z,w,h,d])=>
    x-w/2<=west&&x+w/2>=east&&z-d/2<=north&&z+d/2>=south);
  assert.ok(support.some(([,x,y,z,w,h])=>Math.abs(y+h-deck+.035)<1e-7));
  for(let x=west;x<=east;x+=2)for(let z=north;z<=south;z+=2){
    const g=W.ground(x,z);
    assert.ok(g<deck-.45);
    assert.ok(support.some(([,X,y,Z,w,h])=>y<=g&&y+h>g));
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      assert.ok(W.roadGap(x+u,z+v)>.3);
    }
  }
  assert.ok(walls.every(w=>w.every(Number.isFinite)));
  for(const [north,south] of garageOpenings){
    assert.ok(walls.some(([a,b,c,d])=>a===254.3&&c===254.3&&b===south&&d===north));
    assert.ok(!walls.some(([x,z,u,v])=>x===251.3&&u===x&&Math.min(z,v)<south&&Math.max(z,v)>north));
  }
});

test('both ramps clear the terrain and slope down beyond the barriers',()=>{
  const drive=quads.filter(([m])=>m==='lane'),heights=new Map();
  assert.ok(drive.length>100);
  for(const [,a,b,c,d,n] of drive){
    assert.deepEqual(n,[0,1,0]);
    assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
    for(const [x,y,z] of [a,b,c,d]){
      const id=x.toFixed(5)+','+z.toFixed(5);
      if(heights.has(id))assert.ok(Math.abs(heights.get(id)-y)<1e-5);
      heights.set(id,y);
      assert.ok(y>W.ground(x,z)+.04);
      assert.ok(deck-.47-y>2.45);
      assert.ok(W.roadGap(x,z)>0);
    }
  }
  for(const [north,south] of garageOpenings){
    const ys=drive.filter(([,p])=>p[2]>=north&&p[2]<=south).map(([,p])=>p[1]);
    assert.ok(Math.max(...ys)>ys[0]+.15&&Math.max(...ys)>ys.at(-1)+.15);
  }
  const signs=quads.filter(([m])=>m==='schoolParking');
  assert.equal(signs.length,3);
  const centres=signs.map(([,a,b])=>(a[2]+b[2])/2);
  assert.ok(Math.abs((centres[1]+centres[2])/2-centres[0]-104)<.01);
  assert.deepEqual(signs.map(q=>q[6][0][1]>.5),[true,true,false]);
  assert.equal(night.length,1);
  assert.equal(night[0][0],mats.schoolParking);
  for(const label of ['出口','EXIT','入口','ENTRY'])assert.ok(letters.includes(label));
  for(const [,a,b,c,d,n,uv] of signs){
    assert.deepEqual(n,[-1,0,0]);
    assert.ok(uv.flat().every(v=>v>=0&&v<=1));
    assert.ok(a[2]<b[2]&&c[1]>a[1]&&d[1]===c[1]);
  }
});

test('only vegetation on the slab or in the driveway is filtered',()=>{
  const cleared=data.items.filter(([X,Z,k])=>blocksSchoolGarage({x:X/10,z:Z/10,k}));
  assert.ok(cleared.length>0);
  for(const [a,b] of garageOpenings){
    assert.ok(cleared.some(([x,z])=>x<2510&&z>10*a&&z<10*b));
    assert.ok(blocksSchoolGarage({x:249,z:(a+b)/2,k:1}));
  }
  assert.ok(cleared.every(([, ,k])=>k<3));
  for(const k of [3,4,5])assert.ok(!blocksSchoolGarage({x:249,z:-535,k}));
  assert.ok(!blocksSchoolGarage({x:248,z:-525,k:0}));
});
