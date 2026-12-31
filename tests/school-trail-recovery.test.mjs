import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../lib/three.module.min.js';
import {internationalWalk} from '../school-international.js';
import {showcaseStops,floors} from '../international-plan.js';
import {trailGuide} from '../school-trail.js';

// Keep one set of collision masks per floor so trying every destination
// does not rebuild the rooms on each change of storey.
for(const compact of [true,false])test('return to the route from every classroom and landing, compact='+compact,t=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
  const levels=floors.map((_,i)=>{
    const w=internationalWalk(new Scene(),()=>33,compact);
    const p={x:304.5,z:-329.26,y:w.height(i)};
    w.update(p.x,p.z,0,0,p.y+1.62,p);
    t.after(()=>w.update(100,100,0,0));
    return w;
  });

  function follow(start,target){
    const b={...start,h:0,y:levels[0].height(start.storey)};
    const trip=start.id+' to '+target.id;
    for(let n=0;n<2000;n++){
      const i=levels[0].storey(b),w=levels[i];
      const guide=trailGuide(target,b,w,compact?'zh':'en');
      if(!guide){
        assert.equal(i,target.storey,trip);
        assert.equal(String(w.lessonAt(b.x,i)?.no),target.id,trip);
        assert.ok(!w.onSteps(b.x,b.z)&&b.z< -332.14,trip);
        return;
      }
      const [x,z]=guide.line[1],dx=x-b.x,dz=z-b.z;
      const step=Math.min(1,(compact?.11:.27)/Math.hypot(dx,dz));
      const X=b.x+dx*step,Z=b.z+dz*step;
      if(!w.pass(X,Z,null,b.y))assert.fail(trip+' blocked at '+[X,Z,i,guide.text]);
      b.h=Math.atan2(dx,-dz);b.x=X;b.z=Z;
      b.y=w.level(X,Z,b.y)??b.y;
    }
    assert.fail(trip+' loop at '+[b.x,b.z]);
  }
  const starts=[...showcaseStops,{storey:0,x:333.43,z:-339.35,id:'east stair'}];
  for(let storey=0;storey<levels.length;storey++){
    for(const x of [291,304.5,320.9,330.1])starts.push({storey,x,z:-329.26,id:'hall '+[storey,x]});
    const x=storey?331.74:332,z=-327.61;
    assert.ok(levels[storey].pass(x,z,null,levels[storey].height(storey)));
    starts.push({storey,x,z,id:'recess '+storey});
  }
  for(const start of starts)for(const target of showcaseStops)follow(start,target);
});
