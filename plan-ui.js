import {mapFootprints,paintMap,paintProfile} from './ride-charts.js';
import {elevation} from './routing.js';

const labels={
  en:{title:'Plan a ride',from:'Start',to:'Destination',swap:'Swap start and destination',
    lighting:'Light',times:['Morning','Sunset','Night'],distance:'Distance',climb:'Climb',descent:'Descent',
    profile:'Elevation',ride:'Start guided ride',close:'Close planner',metre:' m',
    note:'Follows the game streets to the nearest rideable stop. Drag the elevation chart to explore.',
    same:'Choose two different places.',unavailable:'No rideable connection in this map.'},
  zh:{title:'规划骑行',from:'起点',to:'终点',swap:'交换起点和终点',lighting:'时段',times:['早晨','日落','夜晚'],
    distance:'距离',climb:'累计上升',descent:'累计下降',profile:'海拔',ride:'开始领骑',close:'关闭路线规划',metre:' 米',
    note:'路线沿游戏道路前往附近可骑行的停靠点。拖动海拔图可查看沿途位置。',
    same:'请选择不同的起点和终点。',unavailable:'地图上没有连通的骑行路线。'}
};

export function plannerUI($,world,pins,lang,currentTime,plan,ride){
  const dialog=$('planner'),from=$('tripFrom'),to=$('tripTo'),slider=$('scrub');
  const buttons=[...$('lightChoice').querySelectorAll('button')];
  const t=()=>labels[lang()];
  let trip,profile,project,light,footprints;
  const metres=n=>Math.round(n)+t().metre;
  const distance=n=>n<1000?metres(n):(n/1000).toFixed(2)+(lang()==='zh'?' 公里':' km');
  function inspect(){
    if(!profile || !project)return;
    const i=Number(slider.value),n=profile.samples.length-1;
    const d=trip.length*i/n;
    const text=distance(d)+' · '+metres(profile.samples[i]);
    $('elevationReadout').textContent=text;
    slider.setAttribute('aria-valuetext',text);
    const [left,top]=project(trip.point(d));
    const dot=$('positionDot');
    dot.hidden=i===0 || i===n;
    dot.style.left=left+'%';
    dot.style.top=top+'%';
    paintProfile($('elevationPlot'),profile,i);
  }
  function repaint(){
    if(!dialog.hasAttribute('open') || !trip)return;
    footprints??=mapFootprints(world);
    project=paintMap($('tripMap'),world,trip,footprints);
    inspect();
  }
  function update(){
    trip=plan(+from.value,+to.value);
    $('rideTrip').disabled=!trip;
    $('planNote').textContent=trip?t().note:from.value===to.value?t().same:t().unavailable;
    $('lengthValue').textContent=trip?distance(trip.length):'—';
    profile=trip?elevation(trip):null;
    $('climbValue').textContent=trip?metres(profile.up):'—';
    $('descentValue').textContent=trip?metres(profile.down):'—';
    slider.disabled=!trip;
    slider.removeAttribute('aria-valuetext');
    slider.max=profile?profile.samples.length-1:1;
    slider.value=0;
    $('positionDot').hidden=true;
    $('elevationReadout').textContent='';
    $('tripMap').setAttribute('aria-label',trip?trip.start[lang()]+' → '+trip.finish[lang()]:$('planNote').textContent);
    if(!trip){
      for(const id of ['tripMap','elevationPlot'])$(id).width=$(id).width;
    }else repaint();
  }
  function setLight(i){
    light=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  for(const select of [from,to]){
    for(const [i,p] of pins.entries())select.add(new Option(p.en,i));
    select.onchange=update;
  }
  from.value=String(Math.max(0,pins.findIndex(p=>p.en==='Main gate')));
  to.value=String(Math.max(0,pins.findIndex(p=>p.en==='Clifford Lake')));
  buttons.forEach((b,i)=>b.onclick=()=>setLight(i));
  $('bPlanner').onclick=()=>{
    const l=t();
    for(const [id,word] of Object.entries({planTitle:'title',fromLabel:'from',toLabel:'to',lightLabel:'lighting',
      lengthLabel:'distance',climbLabel:'climb',descentLabel:'descent',elevationLabel:'profile',rideTrip:'ride'})){
      $(id).textContent=l[word];
    }
    for(const select of [from,to])pins.forEach((p,i)=>select.options[i].textContent=p[lang()]);
    buttons.forEach((b,i)=>b.textContent=l.times[i]);
    setLight(currentTime());
    $('swapTrip').setAttribute('aria-label',l.swap);
    $('closePlan').setAttribute('aria-label',l.close);
    if(ride)dialog.showModal();
    else dialog.setAttribute('open','');
    dialog.scrollTop=0;
    update();
  };
  if(ride){
    $('closePlan').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  }
  $('swapTrip').onclick=()=>{
    [from.value,to.value]=[to.value,from.value];
    update();
  };
  slider.oninput=inspect;
  $('rideTrip').onclick=()=>{
    if(!trip)return;
    dialog.close();
    ride(trip,light);
  };
  if(typeof ResizeObserver==='function')new ResizeObserver(repaint).observe($('tripMap'));
  else addEventListener('resize',repaint);
  return ()=>{$('plannerLabel').textContent=t().title};
}
