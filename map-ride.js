// Reuse the same streets, planner, terrain and elevation chart without creating
// a WebGL renderer, generating city meshes or requesting any model packs.
import {ensureRoundRect} from './canvas-compat.js';
import * as world from './world.js';
import {mapPlaces,roadIndex} from './navigation.js';
import {routePlanner} from './routing.js';
import {plannerUI} from './plan-ui.js';
import {fetchAsset} from './loading.js';

ensureRoundRect();
const $=id=>document.getElementById(id);
let lang='en';
try{if(localStorage.getItem('ride-lang')==='zh')lang='zh'}catch{}
const labels={
  en:['Map ride','Play route','Pause','Resume','Replay','Return to 3D','中文'],
  zh:['地图骑行','播放路线','暂停','继续','重播','返回三维骑行','English']
};
let data;
try{data=await fetchAsset('./data/world.json',r=>r.json(),45000)}
catch(error){throw Object.assign(error,{rideStage:'map'})}
world.setData(data);
world.prepRoads();
const pins=mapPlaces(world.D,world.roads);
const plan=routePlanner(world.roads,pins,roadIndex(world.roads));
const dialog=$('planner'),slider=$('scrub'),play=$('rideTrip');
const language=document.createElement('button');
language.id='mapLang';
$('closePlan').before(language);
$('lightChoice').hidden=true;
dialog.classList.add('mapRide');
// The planner stays open in this mode, including on browsers without showModal.
plannerUI($,world,pins,()=>lang,()=>0,plan,null);
$('closePlan').onclick=()=>{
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
  $('bPlanner').click();
  $('planTitle').textContent=words[0];
  $('closePlan').textContent=words[5];
  $('closePlan').setAttribute('aria-label',words[5]);
  language.textContent=words[6];
  stop();
}
language.onclick=()=>{
  lang=lang==='en'?'zh':'en';
  try{localStorage.setItem('ride-lang',lang)}catch{}
  localize();
};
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
localize();
$('load').remove();
