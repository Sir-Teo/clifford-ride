// The weather over the estate right now, only after the visitor asks for it.
// One fixed coordinate goes to Open-Meteo. No cookie, referrer, position or
// setting goes with it. Without an answer the month's usual weather stands in.
import {week} from './data/life-week.js';
import {guangzhouTime} from './living-clock.js';
import {monthly,typicalTemperature} from './living-plan.js';

export const weatherURL='https://api.open-meteo.com/v1/forecast?latitude=22.97&longitude=113.33'+
  '&current=temperature_2m,precipitation,weather_code,cloud_cover&timezone=Asia%2FShanghai';
const key='qf-live-weather',saved='qf-weather-now',fresh=15*6e4,stale=3*36e5;
const unit=x=>Math.max(0,Math.min(1,x));

// A steady draw for each hour, so a reload finds the same sky.
function draw(t,salt){
  const n=Math.floor(t.ms/36e5)+salt*7919,s=Math.sin(n*12.9898)*43758.5453;
  return s-Math.floor(s);
}
// Rain falls in about four hours of a wet day, most often from noon to eight
// in the evening from May to September. Both figures are assumed.
export function typicalSky(t){
  const days=monthly(week.climate.map(m=>m[3]),t.month,t.date)/30.4;
  const summer=t.month>=4&&t.month<=8,late=t.hour>=12&&t.hour<20;
  const chance=days*4/24*(summer?(late?1.8:.6):1),wet=draw(t,1)<chance;
  const cloud=unit(monthly(week.cloud,t.month,t.date)+(draw(t,2)-.5)*.8+(wet?.4:0));
  return {source:'typical',rain:wet?.45+.5*draw(t,3):0,temp:typicalTemperature(t)-(wet?2:0),cloud};
}
// WMO codes 51 to 99 are drizzle, rain, showers and thunderstorms.
export function readSky(body){
  const c=body?.current;
  if(!c||!Number.isFinite(c.temperature_2m))return null;
  const mm=Number(c.precipitation)||0,code=Number(c.weather_code)||0;
  const rain=mm>.04||code>=51&&code<70||code>=80?unit(.3+mm*.45+(code>=95||code===65||code===82?.4:0)):0;
  return {rain,temp:c.temperature_2m,cloud:unit((Number(c.cloud_cover)||0)/100)};
}
export function liveWeather({store=globalThis.localStorage,ask=globalThis.fetch?.bind(globalThis),now=()=>Date.now(),changed=()=>{}}={}){
  const get=k=>{try{return store?.getItem(k)??null}catch{return null}},put=(k,v)=>{try{store?.setItem(k,v)}catch{}};
  let on=get(key)==='1',last=null,next=0,busy=false;
  try{const v=JSON.parse(get(saved));if(v&&Number.isFinite(v.at)&&v.at<=now()&&Number.isFinite(v.temp)&&Number.isFinite(v.rain))last=v}catch{}
  async function refresh(){
    if(!on||busy||now()<next||last&&now()-last.at<fresh)return;
    busy=true;next=now()+fresh;
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),9000);
    try{
      const r=await ask(weatherURL,{signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      // Told to slow down: leave the service alone for an hour.
      if(r.status===429)next=now()+36e5;
      const sky=r.ok?readSky(await r.json()):null;
      if(sky&&on){last={...sky,at:now()};put(saved,JSON.stringify(last))}
    }catch{}
    clearTimeout(timer);busy=false;
    if(on)changed();
  }
  return {
    get on(){return on},
    set(v){on=!!v;put(key,on?'1':'0');if(on)next=0;const asked=refresh();changed();return asked},
    refresh,
    // null until the visitor turns it on.
    sky(t=guangzhouTime(now())){
      if(!on)return null;
      if(last&&now()-last.at<stale)return {...last,source:'live'};
      return typicalSky(t);
    }
  };
}
