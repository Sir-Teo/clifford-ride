// North-up cycling with the same widths, heights and metre coordinates
// as the ride. The lightweight snapshot has no car or pedestrian meshes.
import {rideable} from './navigation.js';
import {ground,clamp} from './road-surface.js';
import {ridePoint} from './explore-position.js';

export function mapBike({roads,box},nearRoad,start){
  let {x,z,h}=start;
  let on=nearRoad(x,z,rideable);
  if(!on||on.e>0){
    // A special 3D viewpoint may be on a plaza absent from the 2D roads.
    const lane=ridePoint(roads,x,z);
    if(!lane)return;
    ({x,z,h}=lane);
    on=nearRoad(x,z,rideable);
  }
  if(!on)return;
  const bike={x,z,h,v:0,dist:0,road:on.r};
  function advance(dt,throttle,turn,heading){
    if(heading!=null){
      const a=heading-bike.h;
      const diff=Math.atan2(Math.sin(a),Math.cos(a));
      turn=clamp(diff*4,-3.6,3.6);
      throttle*=Math.max(0,Math.cos(diff));
    }else turn*=2.25;
    bike.h+=turn*dt;
    const tx=Math.sin(bike.h),tz=-Math.cos(bike.h);
    const slope=ground(x+tx*.5,z+tz*.5)-ground(x-tx*.5,z-tz*.5);
    if(throttle>0){
      bike.v=clamp(bike.v+(3.7*throttle-.4*bike.v-9.8*clamp(slope,-.35,.35))*dt,0,11.5);
    }else bike.v=Math.max(0,bike.v-(throttle<0?10:5)*dt);
    if(!bike.v)return;
    let X=clamp(x+tx*bike.v*dt,box[0],box[1]);
    let Z=clamp(z+tz*bike.v*dt,box[2],box[3]);
    const next=nearRoad(X,Z,rideable);
    if(!next){bike.v=0;return}
    // Slide along a kerb on a glancing approach. A head-on approach
    // stops the bike and lets the rider turn at rest.
    if(next.e>0){
      const scale=next.e/next.d;
      X-=(X-next.x)*scale;
      Z-=(Z-next.z)*scale;
    }
    const moved=Math.hypot(X-x,Z-z);
    if(moved<1e-6){bike.v=0;return}
    bike.v=Math.min(bike.v,moved/dt);
    bike.x=x=X;bike.z=z=Z;
    bike.dist+=moved;
    bike.road=next.r;
  }
  bike.step=(dt,throttle,turn,heading)=>{
    const n=Math.ceil(dt/.025);
    for(let i=0;i<n;i++)advance(dt/n,throttle,turn,heading);
  };
  return bike;
}
