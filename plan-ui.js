import {paintMap,paintProfile} from './map-paint.js';
import {elevation} from './routing.js';

const labels={
  en:{title:'Plan a walk',from:'Start',to:'Destination',swap:'Swap start and destination',
    distance:'Distance',climb:'Climb',descent:'Descent',
    profile:'Elevation',close:'Close planner',metre:' m',
    note:'Follow paths and streets to the closest stop on foot. Drag the elevation chart to explore.',
    same:'Choose two different places.',unavailable:'No walking route connects these places.'},
  zh:{title:'规划步行路线',from:'起点',to:'终点',swap:'交换起点和终点',
    distance:'距离',climb:'累计上升',descent:'累计下降',profile:'海拔',close:'关闭路线规划',metre:' 米',
    note:'沿道路和步道前往最近的停靠点。拖动海拔图可查看沿途位置。',
    same:'请选择不同的起点和终点。',unavailable:'两地之间没有连通的步行路线。'}
};

export function plannerUI($,world,pins,lang,plan){
  const planner=$('planner'),from=$('tripFrom'),to=$('tripTo'),slider=$('scrub');
  const t=()=>labels[lang()];
  let trip,profile,project;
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
    if(planner.hidden || !trip)return;
    project=paintMap($('tripMap'),world,trip,world.footprints);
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
  for(const select of [from,to]){
    for(const [i,p] of pins.entries())select.add(new Option(p.en,i));
    select.onchange=update;
  }
  from.value=String(Math.max(0,pins.findIndex(p=>p.en==='Main gate')));
  to.value=String(Math.max(0,pins.findIndex(p=>p.en==='Clifford Lake')));
  function openMap(){
    const l=t();
    for(const [id,word] of Object.entries({planTitle:'title',fromLabel:'from',toLabel:'to',
      lengthLabel:'distance',climbLabel:'climb',descentLabel:'descent',elevationLabel:'profile'})){
      $(id).textContent=l[word];
    }
    for(const select of [from,to])pins.forEach((p,i)=>select.options[i].textContent=p[lang()]);
    $('swapTrip').setAttribute('aria-label',l.swap);
    $('closePlan').setAttribute('aria-label',l.close);
    planner.hidden=false;
    planner.scrollTop=0;
    update();
  }
  $('swapTrip').onclick=()=>{
    [from.value,to.value]=[to.value,from.value];
    update();
  };
  slider.oninput=inspect;
  if(typeof ResizeObserver==='function')new ResizeObserver(repaint).observe($('tripMap'));
  else addEventListener('resize',repaint);
  return openMap;
}
