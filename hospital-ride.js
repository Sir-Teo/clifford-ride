import {at} from './world.js';
import {bendTrip} from './lakeside-ride.js';
import {itinerary} from './routing.js';

const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export const hospitalSpeed=1.91,lakeStreetSpeed=2.04,vehicleYardSpeed=1.85;
export function hospitalTrip(roads){
  const r=roads[613];
  if(!r||r.len<310||r.one)return null;
  const [x,z]=at(r,300.2);
  if(Math.hypot(x+242.38,z+770.49)>.15)return null;
  return bendTrip(r,103.2,300.2,'Clifford Hospital · North entrance','祈福医院 · 二号楼北门');
}
export function hospitalView(d,remaining){
  const west=ease(1-Math.abs(d-62)/55),east=ease((71-remaining)/67);
  return {pan:-.21-1.34*west-1.29*east,tilt:.18+.318*west+.198*east};
}
export function lakeStreetTrip(roads){
  const r=roads[647];
  if(!r||r.n!=='湖景一街'||r.one||r.len<500)return null;
  const [x,z]=at(r,316.3);
  if(Math.hypot(x+199,z-849.55)>.2)return null;
  return bendTrip(r,489.3,316.3,'Hujing 1st Street · Garden path','湖景一街 · 花园步道');
}
export function lakeStreetView(d,remaining){
  const garden=ease((56-remaining)/52);
  return {pan:-.26-1.22*garden,tilt:.142+.1*garden};
}
export function vehicleYardTrip(roads){
  const r=roads[332];
  if(!r||r.one!==1||r.len<80||Math.abs(r.L[1]-38.8)>.05)return null;
  const [x,z]=at(r,5),[X,Z]=at(r,52.95);
  if(Math.hypot(X-225,Z+891.55)>.18)return null;
  const route=itinerary([{r,start:5,end:r.L[1]},{r,start:r.L[1],end:52.95}],{x,z},
    {x:X,z:Z,en:'Covered yard north of Huoli Garden',zh:'活力花园北侧 · 雨棚'});
  // Parked cars 12.4 m apart flank this driveway. The normal 6 m
  // look-ahead reaches the next car before the bike enters the opening.
  // Start steering into the opening about one bike wheelbase before the
  // rear bumper clears. Never shorten the check below the length of a
  // parked half-car and 0.5 m clearance. The collider stays unchanged.
  const target=route.target;
  route.target=position=>{
    const remaining=Math.max(0,route.length-position);
    const aim=target(position);
    return {...aim,d:Math.min(aim.d,52.95),parkedReach:Math.max(3.1,Math.min(6.5,remaining+1.65))};
  };
  return route;
}
export function vehicleYardView(d,remaining){
  return {pan:-.36-1.01*ease((42-remaining)/38),tilt:.18};
}

export function hospitalLook(hash){
  switch(hash){
    // From 钟屏岔道 looking southwest across the sign to both towers.
    case '#hospitalgate':return {x:-188.49,z:-864.4,d:22,yaw:2.525,p:-.289,focus:9.95,fov:58};
    case '#southdoors':return {x:-241.95,z:-640.95,d:28.7,yaw:0,p:-.39,focus:13.75};
    case '#skycourt':return {x:-242,z:-666,d:60,yaw:.08,p:1.14,focus:27};
    case '#westhall':return {x:-414.55,z:-615.9,d:32,yaw:.12,p:.15,focus:11.8};
  }
}
