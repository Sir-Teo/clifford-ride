import assert from 'node:assert/strict';
import test from 'node:test';
import {lakeviewSouthPeople} from '../lakeview-south-people.js';
import {southBayDrive,southBayLift} from '../lakeview-south.js';
import {positionOnPath} from '../campus-life.js';

test('daytime walks stay inside the three paths between parking rows',()=>{
  const paths=[],add=(area,p)=>{assert.equal(area,'southBayWalk');paths.push(p)};
  lakeviewSouthPeople({},add);
  assert.equal(paths.length,0);
  lakeviewSouthPeople({hujing:true},add);
  assert.equal(paths.length,3);
  for(const [i,p] of paths.entries()){
    const [l,r]=[[-82,-14],[-3.4,30.2],[35.6,75.4]][i];
    const period=2*p.half/p.speed,dt=period/Math.ceil(period/.05);
    assert.ok(p.day&&p.speed>0);
    let prev=positionOnPath(p,period-dt,{});
    for(let t=0;t<period;t+=dt){
      const next=positionOnPath(p,t,{}),{x,z,h}=next;
      const step=Math.hypot(x-prev.x,z-prev.z);
      assert.ok(Math.abs(step-dt*p.speed)<.001);
      for(const distance of [-p.dodge,0,p.dodge]){
        const X=x+distance*Math.cos(h),Z=z-distance*Math.sin(h);
        assert.ok(X>l+1&&X<r-1);
        assert.ok(Math.abs(Z-(849.3+(117.3-X)*.2/238.9)-11.94)<.69);
        assert.equal(southBayLift(X,Z),p.lift);
        assert.ok(!southBayDrive(X,Z));
      }
      prev=next;
    }
  }
});
