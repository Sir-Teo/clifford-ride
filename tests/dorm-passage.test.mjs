import test from 'node:test';
import assert from 'node:assert/strict';
import {courtPassage} from '../dorm-passage.js';
import {linkX,linkHalf,linkLift} from '../school-south-plan.js';

test('both door banks face the passage and their kick plates stay outside the walk',()=>{
  let triangles=0;
  const counts=[0,0];
  const ground=(x,z)=>33+.004*z;
  courtPassage({ground,lin:c=>c,box(){triangles+=12},buf:()=>({
    quad(a,b,c,d,n){
      triangles+=2;
      const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
      const dot=n.reduce((sum,t,i)=>sum+t*(u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),0);
      assert.ok(dot>0,'winding agrees with the light-facing normal');
      if(!n[0])return;
      assert.ok(n[0]*(linkX-a[0])>1.1);
      if(Math.abs(d[1]-a[1]-.176)>.001)return;
      counts[Number(n[0]>0)]++;
      for(const [x,y,z] of [a,b]){
        assert.ok(Math.abs(linkX-x)>linkHalf-.05);
        assert.ok(Math.abs(y-ground(x,z)-linkLift(z)-.022)<.001);
      }
    }
  })});
  assert.deepEqual(counts,[4,4]);
  assert.ok(triangles<=434);
});
