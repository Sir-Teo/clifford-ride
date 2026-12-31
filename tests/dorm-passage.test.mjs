import test from 'node:test';
import assert from 'node:assert/strict';
import {courtPassage} from '../dorm-passage.js';
import {linkX,linkHalf,linkLift} from '../school-south-plan.js';

test('both door banks face the passage and their kick plates stay outside the walk',()=>{
  let triangles=0,bevels=0;
  const counts=[0,0],panes=[0,0];
  const ground=(x,z)=>33+.004*z;
  courtPassage({ground,lin:c=>c,box(){triangles+=12},buf:()=>({
    quad(a,b,c,d,n,uv,col,seed,shade){
      triangles+=2;
      const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
      const dot=n.reduce((sum,t,i)=>sum+t*(u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]),0);
      assert.ok(dot>0,'winding agrees with the light-facing normal');
      if(n[1]<0&&n[1]>-1){
        const z=(a[2]+b[2]+c[2]+d[2])/4;
        assert.ok(Math.abs(a[1]-ground(linkX,z)-linkLift(z)-2.86)<.001);
        assert.ok(Math.abs(d[1]-a[1]-.052)<.001);
        bevels++;
        return;
      }
      if(!n[0])return;
      assert.ok(n[0]*(linkX-a[0])>1.1);
      if(Math.abs(d[1]-a[1]-.72)<.001){
        assert.ok(Math.abs(Math.abs(b[2]-a[2])-.166)<.001);
        assert.ok(shade[0]<shade[3]&&shade[1]<shade[2]);
        assert.ok(Math.abs(linkX-a[0])>linkHalf-.05);
        panes[Number(n[0]>0)]++;
      }
      if(Math.abs(d[1]-a[1]-.176)>.001)return;
      counts[Number(n[0]>0)]++;
      for(const [x,y,z] of [a,b]){
        assert.ok(Math.abs(linkX-x)>linkHalf-.05);
        assert.ok(Math.abs(y-ground(x,z)-linkLift(z)-.022)<.001);
      }
    }
  })});
  assert.deepEqual(counts,[4,4]);
  assert.deepEqual(panes,[4,4]);
  assert.equal(bevels,24);
  assert.ok(triangles<=426);
});
