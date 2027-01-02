// What the estate is doing at a given hour. Pure functions over the week in
// data/life-week.js, read every few seconds and never per frame.
import {week} from './data/life-week.js';
import {weekend,sunTimes} from './living-clock.js';

const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
// Hour tables hold the value at the start of each hour and wrap at midnight.
export function hourly(table,hour){
  const h=((hour%24)+24)%24,i=Math.floor(h);
  return table[i]+(table[(i+1)%24]-table[i])*(h-i);
}
// Month tables hold mid-month values.
export function monthly(table,month,date=15){
  const m=month+(date-15)/30,i=Math.floor(m),f=m-i;
  const a=table[(i+12)%12],b=table[(i+13)%12];
  return a+(b-a)*f;
}
export function windowLevel(windows,hour){
  let best=0;
  for(const [from,full,until,empty,level=1] of windows)for(const h of [hour,hour+24]){
    const v=h<from||h>empty?0:h<full?ease((h-from)/(full-from)):h<=until?1:ease((empty-h)/(empty-until||1));
    if(v*level>best)best=v*level;
  }
  return best;
}
export function placeLevel(place,t,more={}){
  const rows=week.places[place];
  if(!rows)return 1;
  return windowLevel(rows[+weekend(t)],t.hour);
}
// Mean temperature for the hour, coolest before dawn and warmest about 15:00.
export function typicalTemperature(t){
  const low=monthly(week.climate.map(m=>m[0]),t.month,t.date),high=monthly(week.climate.map(m=>m[1]),t.month,t.date);
  return low+(high-low)*(.5+.5*Math.cos((t.hour-15)*Math.PI/12));
}
// Minutes until the next bus. Infinity after the last one.
export function nextBus({first,last,every},hour,phase=0){
  const h=hour<first-4?hour+24:hour,off=phase*every/60;
  if(h<first+off)return (first+off-h)*60;
  const wait=every-((h-first-off)*60)%every;
  return h+wait/60>last+off+1e-6?Infinity:wait;
}
// Vehicles of a service to expect along a stretch of road. Both directions.
export function busesNear({lines,first,last,every},hour,share=1,km=1,kmh=18){
  const h=hour<first-4?hour+24:hour;
  if(h<first||h>last+.35)return 0;
  return 2*lines*share*60/every*km/kmh;
}
// Cool people wear a jacket, warm people do not. Used for the crowd's clothes.
export function clothing(temp){
  return {jacket:unit((19-temp)/8),sleeves:unit((24-temp)/7),shorts:unit((temp-24)/6)};
}
const blooming=Object.keys(week.bloom);

export function livingPlan(t,sky={}){
  const end=+weekend(t),rain=unit(sky.rain??0),temp=sky.temp??typicalTemperature(t);
  const {rise,set}=sunTimes(t.day),hot=unit((temp-30)/5),cold=unit((12-temp)/8);
  // Midday sun in summer clears the pavements, rain clears them at any hour.
  const sun=t.hour>rise+2&&t.hour<set-1?1:0;
  const outdoors=(1-.45*hot*sun)*(1-.3*cold)*(1-.62*rain);
  const places={};
  for(const k in week.places){
    const roofed=k==='shop'||k==='market'||k==='stop'||k==='metro'||k==='school'||k==='study';
    const wet=k==='gate'||k==='pupils'?1:roofed?1-.25*rain:k==='lake'||k==='stroll'?1-.8*rain:1-unit(rain*1.6);
    const heat=roofed||k==='gate'||k==='pupils'?1:1-.6*hot*sun;
    places[k]=placeLevel(k,t)*wet*heat;
  }
  places.pool*=monthly(week.pool,t.month,t.date);
  if(t.hour<week.metro.first||t.hour>week.metro.last)places.metro=0;
  const warm=unit((temp-8)/14),dark=t.hour<rise-.2||t.hour>set+.2;
  const dawn=Math.exp(-(((t.hour-rise-.6)/1.1)**2)),late=Math.exp(-(((t.hour-set+.5)/1.0)**2));
  const day=dark?0:1;
  const bloom={};
  for(const k of blooming)bloom[k]=monthly(week.bloom[k],t.month,t.date);
  return {
    hour:t.hour,month:t.month,weekend:!!end,temp,rain,
    traffic:hourly(week.traffic[end],t.hour),
    riders:hourly(week.riders[end],t.hour)*(1-.45*rain),
    walkers:hourly(week.walkers[end],t.hour)*outdoors,
    parked:hourly(week.parked[end],t.hour),
    places,bloom,clothing:clothing(temp),umbrellas:rain>.15?.75:sun*unit((temp-28)/5)*.12,
    buses:{
      // Three of the six lines share the avenue and the north road.
      shuttle:Math.min(2,Math.round(busesNear(week.shuttle,t.hour,.5))),
      city:Math.min(2,Math.round(busesNear(week.cityBus,t.hour,1))),
      wait:nextBus(week.shuttle,t.hour)
    },
    sound:{
      birds:monthly(week.birdsong,t.month,t.date)*Math.max(dawn,.34*day,.6*late*day)*(1-.7*rain),
      cicadas:monthly(week.cicadas,t.month,t.date)*day*unit((temp-22)/6)*(1-rain),
      crickets:monthly(week.crickets,t.month,t.date)*(dark?1:.25*late)*warm*(1-.5*rain),
      // Calls peak in the first hours after dark and after rain.
      frogs:monthly(week.frogs,t.month,t.date)*(dark?(t.hour>set&&t.hour<22.5?1:.5):0)*unit((temp-13)/8)*(.45+.55*Math.max(rain,unit(sky.damp??0)))
    }
  };
}

// The places of the small groups that were already in the game.
const kinds=[[/stop|seventh|twelfth/i,'stop'],[/track/,'track'],[/reception|school/,'school'],[/play|mingjia/i,'play'],
  [/mall|food|arcade|mart|shop|wuu|terminal|menu|kiosk|flower|fan/i,'shop'],[/pool/i,'pool'],[/lake|canal|pier|trail/i,'lake']];
export function placeOf(path){
  if(path.evening)return 'study';
  const area=path.area??'';
  for(const [test,place] of kinds)if(test.test(area))return place;
  return area?'stroll':'school';
}
// When someone turns up as a place fills, from 0 to .9. People who stand
// and talk share a number, so nobody is left talking alone.
export function arrivalRank({path,chat,i}){
  if(!chat)return i*.618034%1*.9;
  const {area}=path;
  const group=area?area.length*.37+area.charCodeAt(0)*.11:Math.abs(Math.round(path.x/12)*.37+Math.round(path.z/12)*.61);
  return group%1*.9;
}
