// The old export and #bike links remain valid for saved map positions.
import {rideable} from './navigation.js';
import {clamp} from './road-surface.js';
import {ridePoint} from './explore-position.js';

export function mapBike({roads,box},nearRoad,start){
  let {x,z,h}=start;
  let on=nearRoad(x,z,rideable);
  if(!on||on.e>0){
    // Some photographs start on plazas absent from the 2D roads.
    const lane=ridePoint(roads,x,z);
    if(!lane)return;
    ({x,z,h}=lane);
    on=nearRoad(x,z,rideable);
  }
  if(!on)return;
  const walker={x,z,h,v:0,dist:0,road:on.r};
  walker.step=(dt,forward,side,heading=h,run=false)=>{
    const length=Math.hypot(side,forward);
    walker.v=0;
    if(!length||!(dt>0)||!Number.isFinite(dt+length))return;
    // North-up input uses heading 0. Direct calls can also follow a
    // bookmarked bearing. A diagonal step has the same speed as a straight one.
    const angle=heading+Math.atan2(side,forward);
    const distance=dt*(run?4.2:1.8)*Math.min(1,length);
    const count=Math.ceil(distance/.09);
    const dx=Math.sin(angle)*distance/count,dz=-Math.cos(angle)*distance/count;
    walker.h=angle;
    let travel=0;
    for(let i=0;i<count;i++){
      let X=clamp(x+dx,box[0],box[1]),Z=clamp(z+dz,box[2],box[3]);
      const next=nearRoad(X,Z,rideable);
      if(!next)break;
      // Keep the component of a step parallel to the edge of the path.
      if(next.e>0){
        const scale=next.e/next.d;
        X-=(X-next.x)*scale;
        Z-=(Z-next.z)*scale;
      }
      const moved=Math.hypot(X-x,Z-z);
      if(moved<1e-6)break;
      travel+=moved;
      walker.x=x=X;walker.z=z=Z;
      walker.road=next.r;
    }
    walker.dist+=travel;
    walker.v=travel/dt;
  };
  return walker;
}
