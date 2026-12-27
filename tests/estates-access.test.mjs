import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {makeWest,westLift} from '../west.js';
import {makeEstatesWings} from '../estates-wings.js';

W.setData(data);
W.prepRoads();
const mesh={},boxes=[],mats={},night=[];
const env={D:W.D,lin:W.lin,ground:W.ground,mats,night,tops:[],walls:[],
  box:(...args)=>boxes.push(args),buf:m=>mesh[m]??=new W.Buf(),cyl(){},solid(){}};
makeWest(env);
makeEstatesWings(env,W.D.estatesSchool.wing);

test('street glazing covers all three school wings and both raised entrances without texture maps',()=>{
  const b=mesh.estatesPane,seeds=new Set(),entries=[];
  let school=0;
  assert.deepEqual(night,[[mats.estatesPane,.86]]);
  assert.ok(!Object.values(mats.estatesPane).some(v=>v?.isTexture));
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  for(let i=0;i<b.nv;i+=4){
    const seed=b.C[i*4+3];
    seeds.add(seed);
    for(let j=1;j<4;j++)assert.equal(b.C[(i+j)*4+3],seed);
    const u=b.U[2*i+2],v=b.U[2*i+5],x=b.P[3*i];
    if(v<0){
      school++;
      assert.equal(b.N[4*i],-127);
      assert.ok(Math.abs(x+792.35)<.001);
    }else assert.ok(x< -808);
    if(u<0)entries.push((b.P[3*i+2]+b.P[3*i+5])/2);
  }
  assert.equal(school,(10+7+7)*4);
  assert.deepEqual(entries,[-35.5,47]);
  assert.ok(seeds.size>270&&b.nv<1200);
});

test('the pair of rails on each side stays level with the raised treads at both ends',()=>{
  const rails=boxes.filter(([m,,,,w,h,d])=>m==='metal'&&w===.07&&h===.07&&d>1);
  assert.equal(rails.length,8);
  for(const [,x,y,z,,h,d,,yaw,angle] of rails){
    assert.equal(yaw,Math.PI/2);
    const mid=z<0?-35.5:47;
    assert.ok(Math.abs(z-mid)>1.7);
    for(const s of [-1,1]){
      const along=s*(d-.14)/2;
      const a=x+along*Math.cos(angle),b=y+h/2-along*Math.sin(angle);
      const above=b-W.ground(a,mid)-westLift(a,mid,W.ground);
      assert.ok(Math.abs(above-.475)<.001||Math.abs(above-.945)<.001,above);
      assert.ok(W.roadGap(a,z)>1);
    }
  }
});
