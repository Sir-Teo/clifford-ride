// Check the outer edges of the two tyres on each axle. The body can
// overhang a kerb. The contact patches need to stay on the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkingLane} from '../parking-lanes.js';
import {laneTarget} from '../junction-path.js';
import {segmentDistance} from '../navigation.js';
import {turnSpeed} from '../traffic-turns.js';

W.setData(data);
W.prepRoads();
const offset=(r,z,o,x,dir,bus,d)=>parkingLane(r,d,dir,bus,o);
const k=1-Math.exp(-.25);
for(const [id,station] of [[67,26],[245,360],[437,156],[458,182],[48,212],[437,261],[687,97],[20,1275]]){
  test('coach wheel tracks through '+id+' at '+station,()=>{
    const r=W.roads[id];
    for(const dir of [-1,1])for(const speed of [3.78,4,4.5,5,5.88,6,7]){
      const plan={r,dir,exit:dir>0?r.len:0,side:0};
      const f={r,dir,d:Math.min(r.len-.01,station-dir*25),bus:true,plan};
      let v=speed,x,z,h,samples=0;
      // Follow the through line with the game position and yaw lag.
      // The browser test separately adds avoidance and live reactions.
      while((f.d-station)*dir<17){
        const limit=Math.min(speed,turnSpeed(f));
        v+=Math.max(-.35,Math.min(.12,limit-v));
        f.d+=v*.05*dir;
        const [X,Z,u,w]=laneTarget(f,offset),angle=Math.atan2(u,w);
        if(x==null){x=X;z=Z;h=angle;continue}
        x+=k*(X-x);z+=k*(Z-z);
        h+=k*Math.atan2(Math.sin(angle-h),Math.cos(angle-h));
        if(Math.abs(f.d-station)>17)continue;
        samples++;
        const c=Math.cos(h),s=Math.sin(h);
        // Axles in models.js and outer tyre edge in bus-detail.js.
        for(const a of [-3.1,3])for(const b of [-1.22,1.22]){
          const X=x+a*s+b*c,Z=z+a*c-b*s;
          let distance=Infinity;
          for(let j=1;j<r.p.length;j++)
            distance=Math.min(distance,segmentDistance(X,Z,r.p[j-1],r.p[j]));
          assert.ok(distance<=r.w/2,[dir,speed,f.d,a,b,distance].join(","));
        }
      }
      assert.ok(samples>=90);
    }
  });
}
