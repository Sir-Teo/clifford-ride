import assert from 'node:assert/strict';
import test from 'node:test';
import {makeSchoolRoom} from '../school-room.js';
import {classroomBuilder} from '../school-international.js';
import {floors,doorZ} from '../international-plan.js';
import {lessonExit} from '../school-lesson-exit.js';
import {entranceX,frontZ} from '../international-axis.js';

for(const compact of [true,false])test('every classroom and facility exit clears desk banks and door jambs, compact='+compact,t=>{
  const gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  const old=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
  for(const [i,rooms] of floors.entries())for(const r of rooms){
    const room=makeSchoolRoom(classroomBuilder(i,r),compact),floor=room.floors[0];
    const door=entranceX+(r.z-frontZ);
    const {w,h,x0,z0,cell}=floor.grid;
    assert.ok(w*h<65536);
    assert.deepEqual(lessonExit(floor,door+3,-336.45,door),
      [[door+3,-336.45],[door,-336.45],[door,-329.26]]);
    assert.equal(floor.exitRoutes,undefined);
    // Independently explore from the middle of the main aisle. Check
    // every reachable cell, excluding isolated gaps between furnishings.
    const seen=new Set([Math.floor(-x0/cell)+w*Math.floor((doorZ-z0)/cell)]);
    let starts=0;
    for(const k of seen){
      const x=door+z0+(Math.floor(k/w)+.5)*cell-doorZ,z=-336.45-x0-(k%w+.5)*cell;
      if(z>=-331.97||!floor.safe(-336.45-z,x-door+doorZ))continue;
      for(const d of [1,-1,w,-w])seen.add(k+d);
      const line=lessonExit(floor,x,z,door);
      assert.ok(line,r.no+' missing route at '+[x,z]);
      if(k%23)continue;
      starts++;
      assert.deepEqual(line.at(-1),[door,-329.26]);
      for(let n=1;n<line.length;n++){
        const [a,b]=line[n-1],[u,v]=line[n],count=Math.ceil(Math.hypot(u-a,v-b)/.03);
        for(let j=1;j<=count;j++){
          const X=a+(u-a)*j/count,Z=b+(v-b)*j/count;
          const clear=Z< -331.97?floor.safe(-336.45-Z,X-door+doorZ):Math.abs(X-door)<.346;
          if(!clear)assert.fail(r.no+' blocked at '+[X,Z]);
        }
      }
    }
    // The office is less than half the depth of a classroom.
    assert.ok(starts>(r.depth<5?120:260),r.no+' checked '+starts);
    assert.ok(floor.exitRoutes.back.byteLength<27000);
    room.dispose();
  }
});
