import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as tours from '../shore-ride.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
for(const [name,ids,metres] of [['yihu',[19],638.5],['tianhu',[241,240],746]]){
  test(name+' stays on the mapped bends and enters the loop in the direction of traffic',()=>{
    const trip=tours[name+'Trip'](W.roads),view=tours[name+'View'],v=tours[name+'Speed'];
    assert.ok(Math.abs(trip.length-metres)<1,trip.length);
    assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],ids);
    assert.equal(trip.reversals?.length??0,0);
    assert.equal(tours[name+'Trip'](W.roads.with(ids[0],null)),null);
    for(const s of trip.segments){
      assert.equal(s.dir,1);
      assert.ok(s.to>s.from);
      const d=(s.from+s.to)/2;
      assert.ok(seg(...trip.point(d).slice(0,2),s.a,s.b)[0]<.0001);
    }
    for(let d=0;d<trip.length-.25;d+=.25){
      const [x,z]=trip.point(d),[X,Z]=trip.point(d+.25);
      assert.ok(Math.hypot(X-x,Z-z)<=.25001);
      const a=view(d,trip.length-d),b=view(d+.25,trip.length-d-.25);
      assert.ok(Math.abs(a.pan-b.pan)*v*4<.2);
      assert.ok(Math.abs(a.tilt-b.tilt)*v*4<.12);
    }
  });
}
