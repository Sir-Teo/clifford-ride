import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector2,Vector3} from '../lib/three.module.min.js';
import {morningSun,sunInFrame} from '../morning-light.js';

test('the two December approaches face low morning light from the southeast',()=>{
  const school=morningSun('#xueyuan'),shops=morningSun('#fuyi');
  assert.deepEqual(morningSun('#xueyuannorth'),school);
  assert.ok(school.az>122&&school.az<125&&school.el>13&&school.el<15);
  assert.ok(shops.az>128&&shops.az<131&&shops.el>21&&shops.el<23);
  assert.equal(morningSun('#garden'),undefined);
});

test('sun visibility follows aspect and zoom, falling away at each edge',()=>{
  const origin=new Vector2();
  const sample=(x,y,z=-1,width=1)=>sunInFrame(new Vector3(x,y,z),new Vector2(width,1),origin);
  assert.equal(sample(0,0),1);
  assert.deepEqual(origin.toArray(),[.5,.5]);
  for(const side of [-1,1]){
    assert.equal(sample(0,side),0);
    assert.equal(sample(side,0),0);
    assert.equal(sample(side,0,-1,2),1);
    assert.equal(sample(side,0,-1,.5),0);
    const edge=sample(.9*side,0);
    assert.ok(edge>0&&edge<1);
  }
  assert.equal(sample(0,0,1),0);
  assert.equal(sample(0,0,0),0);
});
