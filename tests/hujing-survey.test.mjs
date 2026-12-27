import test from 'node:test';
import assert from 'node:assert/strict';
import {hujingPoint,hujingSites} from '../hujing-site.js';
import {hujingCover} from '../hujing-survey.js';

test('each Lake View roof half has one reading, including inconclusive views',()=>{
  const totals={open:0,unknown:0,pale:0,blue:0,dark:0};
  const counts=Array(22).fill(0);
  for(const s of hujingSites)for(const hand of [-1,1]){
    const c=hujingCover(s,hand);
    assert.ok(Object.hasOwn(totals,c.kind));
    totals[c.kind]++;
    if(c.kind==='unknown'||c.kind==='open'){
      assert.deepEqual(c,{kind:c.kind});
      continue;
    }
    counts[s.n-1]++;
    const {u,v,width,depth}=c;
    assert.equal(Math.sign(u),hand);
    assert.ok(width>=2&&depth>=1.75&&width*depth>=6);
    const edges=[Math.abs(u)-width/2,Math.abs(u)+width/2,v-depth/2,v+depth/2];
    assert.ok(edges.every(x=>Number.isInteger(x*4)));
    assert.ok(edges[0]>=1.75&&edges[1]<=.87*s.width/2);
    assert.ok(edges[2]>=1&&edges[3]<=5.25);
  }
  assert.deepEqual(totals,{open:224,unknown:433,pale:65,blue:5,dark:5});
  assert.deepEqual(counts,[5,5,4,5,5,2,1,2,2,5,2,7,6,2,1,3,5,5,2,3,2,1]);
});

test('east and west stay in map order on both sides of a service court',()=>{
  const at=(i,h)=>hujingCover(hujingSites[i],h);
  assert.deepEqual(at(11,-1),{kind:'pale',u:-5.625,v:3.125,width:7.75,depth:4.25});
  assert.deepEqual(at(11,1),{kind:'open'});
  assert.deepEqual(at(7,-1),{kind:'unknown'}); // bright only on the newest pass
  assert.deepEqual(at(178,1),{kind:'pale',u:11.125,v:3,width:2.75,depth:3});
  assert.deepEqual(at(200,1),{kind:'dark',u:11.25,v:2.75,width:2,depth:3.5});
  for(const [index,facing] of [[186,-1],[240,1]]){
    const s=hujingSites[index],c=at(index,1);
    assert.equal(c.kind,'blue');
    const [x,z]=hujingPoint(s,c.u,c.v);
    assert.ok(x>s.x);
    assert.equal(Math.sign(z-s.z),facing);
  }
});
