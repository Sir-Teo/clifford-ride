// A car rolling at parking pace, for tests of whether a bay leaves room
// to get out. Pure geometry: rear-axle turning with a 4.4 m radius. The
// car in the game can turn at least this tightly, which is checked here.
import assert from 'node:assert/strict';
import {classes} from '../handling.js';
const curve=.225,toward=(x,y,d)=>x+Math.max(-d,Math.min(d,y-x));
for(const kind of ['saloon','hatch','suv','van','sport'])
  assert.ok(Math.tan(classes[kind].lock)/2.77>=curve,kind);

export function roll(car,dt,{gas,steer,brake},clear,rear=1.35){
  const steps=Math.max(1,Math.ceil(dt*120)),t=dt/steps;
  for(let i=0;i<steps;i++){
    const old=car.v,against=old*gas<0,speed=Math.abs(old);
    if(brake||against)car.v=toward(old,0,(brake?11:8.7)*t);
    else if(gas)car.v=toward(old,Math.sign(gas)*(gas>0?19:6.4)*Math.abs(gas),(5.1-.114*speed)*t);
    else car.v=toward(old,0,1.4*t);
    const lock=Math.min(curve,6.75/(speed*speed+14));
    car.steer=toward(car.steer,Math.max(-1,Math.min(1,steer))*lock,t*(steer?.79:1.21));
    const d=(old+car.v)/2*t,h=car.h+d*car.steer,mid=(h+car.h)/2;
    if(!d)continue;
    const x=car.x+d*Math.sin(mid)+rear*(Math.sin(h)-Math.sin(car.h));
    const z=car.z-d*Math.cos(mid)-rear*(Math.cos(h)-Math.cos(car.h));
    if(!clear(x,z,h)){car.v=0;break}
    car.x=x;car.z=z;car.h=h;
  }
}
