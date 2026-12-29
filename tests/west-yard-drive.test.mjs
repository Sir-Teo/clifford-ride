import test from 'node:test';
import assert from 'node:assert/strict';
import {westYardCars,westYardLift} from '../west-yard.js';
import {westYardDrive,westYardMouth,westYardHeight,yardEntrance} from '../west-yard-drive.js';

test('all five yard cars connect to the entrance on existing paving, avoiding the side steps',()=>{
  for(const {x,z} of westYardCars()){
    assert.ok(westYardDrive(x,z));
    for(let Z=z;Z>=-51.85;Z-=.1){
      const X=Z> -35?-992:Z< -43?-998:-992+.75*(Z+35);
      assert.ok(westYardDrive(X,Z));
      assert.ok(westYardMouth(X,Z)||westYardLift(X,Z,()=>0)===.115);
    }
  }
  for(const [x,z] of [[-984,-16],[-988,-16],[-992,-47],[-1002,-49],[-998,-5]])
    assert.equal(westYardDrive(x,z),false);
});
test('entry slab meets the street and apron and the raised barrier leaves space to turn',()=>{
  const posts=[];
  let slab;
  yardEntrance({ground:()=>0,lin:x=>x,buf:()=>({quad:(...q)=>slab=q}),box(){},cyl(){},
    solid:(...args)=>posts.push(args)});
  assert.equal(posts.length,3);
  for(const [x,y,z] of slab.slice(0,4)){
    assert.equal(y,westYardHeight(x,z));
    assert.ok(Math.abs(y-(z< -50?.15:.115))<1e-8);
  }
  for(const [x,,w] of posts)assert.ok(Math.abs(x+998)-w/2>2);
});
