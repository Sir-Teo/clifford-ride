import {itinerary} from './routing.js';
import {at} from './world.js';

export const estatesSpeed=2.04;
export function estatesTrip(roads){
  const west=roads[243],north=roads[20];
  if(!west||west.one||north?.one||!(north?.L[52]>1753)||!(west.len>194))return null;
  const start=194,turn=north.L[51],end=1753.05;
  const [x,z]=at(west,start),[X,Z]=at(north,end),[a,b]=at(west,0),[A,B]=at(north,turn);
  if(Math.hypot(a-A,b-B)>.001||Math.hypot(x+801.23,z-65.59)>.1||Math.hypot(X+687.54,Z+128.84)>.1)return null;
  return itinerary([{r:west,start,end:0},{r:north,start:turn,end}],{x,z},
    {x:X,z:Z,en:'Clifford Estates School',zh:'祈福新邨学校'});
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const look=(s,w)=>ease(1-Math.abs(s)/w);
export function estatesView(distance,remaining){
  const west=look(distance-37,37)+look(distance-96,38),
    hall=look(distance-158,31),street=look(remaining-76,34),
    end=ease((47-remaining)/45);
  return {pan:-1.13*west-1.06*hall+.74*street-1.568*end,
    tilt:.115+.25*west+.12*hall+.25*street+.081*end};
}
