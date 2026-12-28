// Walk north of the parking entrance, station 125.99 on road 241.
import {gardenRows,gardenLift} from './horizon-fern-plan.js';
import {drivePoint as p} from './horizon-drive.js';
const L=Math.hypot(1.8,4.6),a=1.8/L,b=4.6/L;
const door=d=>[1275.5+3.159*a-d*b,280.4+3.159*b+d*a];
const mouth=[1259.7935313366138,287.17556342725436],span=Math.hypot(2.9,15.9);
export const walk=gardenRows([mouth,p(6.195,-.649),p(5.973,2.073),p(5.986,5.872),
  door(5.68),door(2.396),door(.128)]);
walk[0].u=2.9/span;walk[0].v=15.9/span;
walk.at(-1).u=a;walk.at(-1).v=b;
for(const row of walk){
  const {p:[x,z],u,v,s}=row;
  row.at=d=>[x+u*d,z+v*d];
  // The small pull-off supports both scooter tyres clear of the walk.
  row.width=.746+1.251*Math.max(0,Math.min(1,(s-3.514)/1.521,(9.557-s)/1.658));
  row.left=row.at(-row.width);row.right=row.at(.746);
  row.h=.108+.083*Math.max(0,1-s/2.12);
}
const paths=[{rows:walk}];
export function rampWalkLift(x,z){
  if(x<1259||x>1277||z<282||z>289)return 0;
  return gardenLift(paths,x,z,undefined,2.5);
}
