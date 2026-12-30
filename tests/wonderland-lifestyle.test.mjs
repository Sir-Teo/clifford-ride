import test from 'node:test';
import assert from 'node:assert/strict';
import {lifestyleArch} from '../wonderland-south.js';

test('生活坊 arch clears the neighbouring striped shade and keeps the shop walk open',()=>{
  const faces=[],stripes=[],words=[];
  lifestyleArch({at:(...p)=>p,normal:[0,0,1],panel:(...p)=>stripes.push(p),word:(...p)=>words.push(p)},
    {buf:()=>({quad:(...q)=>faces.push(q)}),lin:c=>c});
  assert.equal(faces.length,32);
  assert.equal(stripes.length,5);
  assert.deepEqual(words[0][0],['生活坊','Lifestyle']);
  for(const [A,B,C,D,N] of faces){
    for(const [x,y,z] of [A,B,C,D]){
      assert.ok(x>320.6+4.31/2&&x<326);
      assert.ok(y>32&&z<=2.56);
    }
    const u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]);
    const dot=N.reduce((t,n,i)=>t+n*(u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),0);
    assert.ok(dot>0);
  }
});
