// Runs the estate on Guangzhou time. Everything here happens every few
// seconds and only steers systems that exist: the crowd, traffic, parked
// cars, buses, the three lights, the shower and the neighbourhood sound.
import {livingClock,lightAt,sunAt,clockText} from './living-clock.js';
import {livingPlan} from './living-plan.js';
import {liveWeather} from './living-weather.js';
import {whereText} from './living-places.js';

const key='qf-clock',every=3;
export function living({life,access,cars=[],player,played,light,setLight,setRain,season,now=()=>Date.now(),store=globalThis.localStorage,ask}){
  const get=()=>{try{return store?.getItem(key)??null}catch{return null}},put=v=>{try{store?.setItem(key,v)}catch{}};
  const clock=livingClock({now}),weather=liveWeather({store,now,...(ask&&{ask}),changed:()=>refresh(true)});
  // Covered, modelled and roof cars stay put, as do any the player left.
  const movable=cars.filter(t=>!t.vehicle&&!t.sunshade&&!t.silverCover&&!t.spec&&t.deckY==null);
  movable.forEach((t,i)=>{t.stays=(i*.618034)%1});
  let age=0,plan=null,sky=null,sun=null,wetUntil=0,parked=1,raining=false,byHand=false,settling=0;

  function bays(level,jump){
    if(Math.abs(level-parked)<.015&&!jump)return;
    const moved=movable.filter(t=>{
      const out=t.stays>=level;
      return out!==!!t.out&&!(t.taken&&!t.out)&&(jump||(t.x-player.x)**2+(t.z-player.z)**2>140**2);
    });
    parked=level;
    access?.outing(moved);
  }
  function refresh(jump=false){
    if(jump)settling=.3;
    const t=clock.read();
    sky=clock.live&&!byHand?weather.sky(t):null;
    if(sky?.rain)wetUntil=now()+9e5;
    plan=livingPlan(t,{rain:sky?sky.rain:raining?.8:0,temp:sky?.temp,damp:now()<wetUntil?1:0});
    season?.(clock.live?plan:null);
    life.setPlan(plan,t,clock.live,played());
    bays(clock.live?plan.parked:1,jump);
    if(!clock.live){sun=null;return}
    const next=lightAt(t),at=sunAt(t),turned=!sun||Math.abs(at.az-sun.az)>5||Math.abs(at.el-sun.el)>4;
    // Move the sun by day in steps. Each step relights the sky once.
    if(next!==light()||next<2&&turned){sun=next<2?at:null;setLight(next)}
    if(sky)setRain(sky.rain>.02,sky.rain);
    weather.refresh();
  }
  // The address may name a light or `now`. Otherwise a plain visit takes the
  // saved choice and starts on real time the first time. Returns the light.
  function begin(asked,linked,matched){
    const names=['morning','sunset','night'],kept=get();
    let pick=asked==='now'?3:names.indexOf(asked);
    if(pick<0)pick=matched||linked&&kept!=='now'?0:kept==null?3:kept==='now'?3:+kept||0;
    if(!asked&&!linked&&kept==null)put('now');
    if(pick===3)clock.follow();else clock.choose(pick);
    return pick===3?lightAt(clock.read()):pick;
  }
  return {
    clock,weather,refresh,begin,
    get plan(){return plan},get settling(){return settling>0},get live(){return clock.live},
    get sky(){return sky},get text(){return clockText(clock.read().hour)},
    // Direction of the sun for the day and sunset lights, or null.
    get sun(){return clock.live?sun:null},
    // How many of the pool's cars and buses should be about.
    cars:n=>clock.live&&plan?Math.max(1,Math.round(n*plan.traffic)):n,
    buses:k=>clock.live&&plan?plan.buses[k?'shuttle':'city']:2,
    tick(dt){settling-=dt;if(!plan||(age+=dt)>=every){age=0;refresh(!plan)}},
    choose(i,keep=true){
      const was=clock.live;
      byHand=false;
      if(i===3)clock.follow();else clock.choose(i);
      if(keep)put(i===3?'now':String(i));
      if(was&&i!==3&&weather.on)setRain(false);
      sun=null;refresh(true);
      if(i!==3)setLight(i);
    },
    rainByHand(on){byHand=true;raining=on;refresh()},
    where:(id,zh)=>whereText(id,zh,clock.read())
  };
}
