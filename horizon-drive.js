// Visible stretch of the parking ramp between Tianhu 1 and 2. The
// station is on the straight between the two nearest road vertices.
// u increases northwards, d runs down the ramp from the threshold drain.
import {onExit,exitFloor} from './horizon-south-drive.js';

const l=Math.hypot(1.4,16.1);
export const C=-1.4/l,S=16.1/l,yaw=Math.atan2(S,C);
const station=132.1,run=station-128.5270283384914;
const X=1256.7-C*run+S*5.61,Z=290.2+S*run+C*5.61;
export const half=3.064,rail=half+.149,L=21.6;
export const drivePoint=(u,d)=>[X+C*u+S*d,Z-S*u+C*d];
const edge=half+.14;
export const driveCut=[drivePoint(-edge,0),drivePoint(edge,0),
  drivePoint(edge,L+.161),drivePoint(-edge,L+.161)];
export const breakStart=127.66,breakEnd=136.54;
function onWest(x,z,margin=0){
  if(x<1257||x>1287||z<283||z>301)return false;
  const d=S*(x-X)+C*(z-Z),u=C*(x-X)-S*(z-Z);
  return d>=-3.46-margin&&d<=L+margin&&Math.abs(u)<=(d<0?4.74:rail)+margin;
}

// Across the apron, follow the street. Ease from the existing downhill
// grade and fade out its crossfall before the shadow under the lintel.
export function driveHeight(u,d,ground){
  if(d<=0)return ground(...drivePoint(u,d))+.133;
  const h=ground(X,Z),cross=ground(...drivePoint(u,0))-h;
  const q=d<=2?d*d*.25:d<L-2?d-1:L-2-(L-d)**2*.25;
  return h+.133+cross*Math.max(0,1-d/15)-.095*d-.084*q;
}

export function onDrive(x,z,margin=0){
  return onWest(x,z,margin)||onExit(x,z,margin);
}
export function driveFloor(x,z,ground){
  if(!onWest(x,z))return exitFloor(x,z,ground);
  return driveHeight(C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z),ground);
}

export function westCourtClear(x,z){
  if(onWest(x,z,.773))return true;
  return x>1248&&x<1266&&z>238&&z<257&&
    (Math.hypot(x-1258,z-246.5)<6.82||x<1256&&z>247&&z<255);
}
