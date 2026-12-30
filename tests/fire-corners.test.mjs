import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {advanceBend} from '../bend-walk.js';
import {fireLane,onFireWalk} from '../fire-corners.js';
import {streetEdgeLift} from '../lakeview-verges.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

test('the island has no pedestrian spawns, including at the seam',()=>{
  for(let d=0;d<W.roads[648].len;d+=.1)assert.equal(onFireWalk(648,d),false);
  for(const [i,a,b] of [[645,6,31],[646,7,32]]){
    assert.ok(onFireWalk(i,a)&&onFireWalk(i,b));
    assert.ok(!onFireWalk(i,a-.01)&&!onFireWalk(i,b+.01));
  }
});

for(const [i,d,dir,arm] of [[20,6,-1,646],[647,581,1,645]]){
  test('pedestrians return on the outer pavement of '+arm+' without using the median',()=>{
    for(const step of [.019,.073,.125]){
      const o={r:W.roads[i],side:-1,d,dir},seen=[];
      for(let j=0;j<6000;j++){
        assert.ok(advanceBend(o,step,W.roads,()=>1));
        const id=o.r.i;
        if(seen.at(-1)!==id)seen.push(id);
        if(id===i)break;
        if(id===648){
          const [x,z,u,v]=fireLane(o.d,o.dir);
          assert.ok(W.inside(estate,x,z)&&Math.hypot(x+482.9,z-849.8)>17.9);
          assert.ok(Math.abs(Math.hypot(u,v)-1)<1e-8);
        }else assert.ok(onFireWalk(id,o.d));
      }
      assert.deepEqual(seen,[648,arm,648,i]);
      assert.deepEqual([o.side,o.dir],[-1,-dir]);
      assert.ok(Math.abs(o.d-d)<=step+1e-9,[o.d,d,step].join());
    }
  });
}

test('the station return lowers the pavement to the promenade at both edges',()=>{
  for(const [x,z,dx,dz] of [[-468,860.4,1,0],[-465,856.11,0,1]]){
    let h=streetEdgeLift(x,z);
    assert.ok(Math.abs(h-.26)<1e-6);
    for(let k=1;k<=20;k++){
      const next=streetEdgeLift(x+k*dx/10,z+k*dz/10);
      assert.ok(next<=h&&h-next<.012);
      h=next;
    }
    assert.ok(Math.abs(h-.094)<1e-6);
  }
});
