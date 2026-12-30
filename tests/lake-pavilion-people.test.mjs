import test from 'node:test';
import assert from 'node:assert/strict';
import {lakePavilionPeople} from '../lake-pavilion-people.js';
import {sandCourt} from '../lake-south.js';
import data from '../data/world.json' with {type:'json'};

test('south shelter pair clear benches and the sand court crossing',()=>{
  const group=[],add=(area,p)=>group.push(p);
  lakePavilionPeople({},add);
  assert.equal(group.length,0);
  lakePavilionPeople(data,add);
  assert.equal(group.length,3);
  for(const p of group){
    assert.ok(p.day&&!p.speed&&p.z>836.73+.5);
    if(p.x<340){
      assert.ok(Math.abs(p.x-336.95)<2.18-.35-.5);
      assert.ok(p.z<839.74-.277-.5);
      assert.equal(p.lift,.114);
    }else{
      assert.ok(sandCourt(p.x,p.z)&&p.x<347.8-.5);
      assert.equal(p.lift,.06);
    }
  }
  const [a,b]=group;
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1);
  for(const [p,q] of [[a,b],[b,a]])
    assert.ok((q.x-p.x)*Math.sin(p.h)+(q.z-p.z)*Math.cos(p.h)>1);
});
