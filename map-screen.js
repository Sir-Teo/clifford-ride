import {ensureRoundRect} from './canvas-compat.js';
import {roadIndex} from './navigation.js';
import {routePlanner} from './routing.js';
import {plannerUI} from './plan-ui.js';

import {startExplorer} from './explorer.js';

export function startMap(world,pins){
  ensureRoundRect();
  const $=id=>document.getElementById(id);
  const pref=new URLSearchParams(location.search).get('quality');
  const explore=!!document.body.dataset.mapRecovery||pref==='explore'||!pref&&(!location.hash||location.hash.startsWith('#explore/'));
  let lang='en';
  try{if(localStorage.getItem('ride-lang')==='zh')lang='zh'}catch{}
  const labels={
    en:['Map ride','Play route','Pause','Resume','Replay','Return to 3D','中文'],
    zh:['地图骑行','播放路线','暂停','继续','重播','返回三维骑行','English']
  };
  // Only build the route graph if someone opens the planner.
  let routes,index,walkIndex;
  function lookup(){return index??=roadIndex(world.roads)}
  function bikeLookup(){
    if(!world.mapRoads||world.mapRoads.length===world.roads.length)return lookup();
    const road=lookup(),walk=walkIndex??=roadIndex(world.mapRoads.slice(world.roads.length));
    return {nearRoad(x,z,ok){
      const a=road.nearRoad(x,z,ok),b=walk.nearRoad(x,z,ok);
      return b&&(!a||b.e<a.e)?b:a;
    }};
  }
  const plan=(i,j)=>(routes??=routePlanner(world.roads,pins,lookup()))(i,j);
  const dialog=$('planner'),slider=$('scrub'),play=$('rideTrip');
  const language=document.createElement('button');
  language.id='mapLang';
  $('closePlan').before(language);
  dialog.classList.add('mapRide');
  // The planner stays open in this mode, including on browsers without showModal.
  const openMap=plannerUI($,world,pins,()=>lang,plan);
  let explorer;
  function dismiss(){
    stop();
    dialog.removeAttribute('open');
    $('explorer').removeAttribute('aria-hidden');
    $('view').focus({preventScroll:true});
  }
  $('closePlan').onclick=()=>{
    if(explore)return dismiss();
    const target=new URL(location.href);
    target.searchParams.set('quality','compact');
    if(target.href===location.href)location.reload();
    else location.assign(target.href);
  };
  let timer;
  function caption(){
    const words=labels[lang];
    play.textContent=words[timer?2:+slider.value===0?1:+slider.value===+slider.max?4:3];
  }
  function stop(){
    clearInterval(timer);
    timer=null;
    caption();
  }
  function localize(){
    const words=labels[lang];
    document.documentElement.lang=lang;
    openMap();
    $('planTitle').textContent=words[0];
    const close=explore?(lang==='zh'?'返回地图':'Back to map'):words[5];
    $('closePlan').textContent=close;
    $('closePlan').setAttribute('aria-label',close);
    language.textContent=words[6];
    stop();
  }
  function toggle(){
    lang=lang==='en'?'zh':'en';
    try{localStorage.setItem('ride-lang',lang)}catch{}
    document.documentElement.lang=lang;
    explorer?.update();
    if(dialog.open)localize();
  }
  language.onclick=toggle;
  play.onclick=()=>{
    if(timer)return stop();
    if(+slider.value===+slider.max)slider.value=0;
    // Only repaint the dot and profile. The expensive street map stays cached.
    timer=setInterval(()=>{
      slider.stepUp();
      slider.oninput();
      if(+slider.value>=+slider.max)stop();
    },200);
    caption();
  };
  slider.addEventListener('input',stop);
  dialog.addEventListener('change',stop);
  $('swapTrip').addEventListener('click',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  if(explore){
    document.documentElement.lang=lang;
    explorer=startExplorer($,world,pins,()=>lang,toggle,()=>{
      $('explorer').setAttribute('aria-hidden','true');
      localize();
      $('closePlan').focus();
    },bikeLookup);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open)dismiss()});
  }else localize();
  $('load').remove();
}
