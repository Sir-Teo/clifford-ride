import {streetStop} from './campus-street.js';
import {campusMapStart} from './campus-map-start.js';
import {avenueLabel} from './luyi-crossings.js';
import {villaName} from './villa-streets.js';
import {mapBike} from './map-bike.js';
import {streetName,districtName,walkArea,walkTitle} from './explore-places.js';

// Register input only during a walk. Keep the original IDs and public API
// so bookmarks, map recovery and changes of mode share the same controls.
export function cycleControls($,world,lookup,t,follow){
  const canvas=$('view'),marker=$('bikeAim'),stick=$('bikeStick');
  const keys=new Set();
  let walker,frame=0,last=0,saveAt=0,drag=null;
  function label(){
    const active=!!walker;
    $('mapCycle').querySelector('span').textContent=active?t('End walk','结束步行'):t('2D walk','二维步行');
    $('rideHere').querySelector('span').textContent=t('3D walk','三维步行');
    canvas.setAttribute('aria-label',active?
      t('Drag or use WASD or arrow keys to walk. Drag farther or hold Shift to run. Escape ends the walk.',
        '拖动或按 WASD、方向键步行。拖远或按住 Shift 跑步，按 Esc 结束。'):
      t('Drag to explore Qifu. Select a place to start walking.','拖动地图，点选地点后即可步行。'));
    $('rideHere').setAttribute('aria-label',active?t('3D walk','三维步行'):t('Walk from here in 3D','从这里开始三维步行'));
    if(active)stats();
  }
  let lastName,english;
  function stats(){
    const n=villaName(walker.road,walker.x);
    if(n&&lastName!==n){lastName=n;english=streetName(n)}
    const {villa,garden}=walker.road,title=walkTitle(walker.road);
    let name;
    const area=walkArea(walker.road);
    const stop=walker.road.verge===8&&avenueLabel(walker.x,walker.z);
    // At crossings the intersecting road can win the nearest-road tie.
    const street=streetStop(walker.x,walker.z);
    if(street&&Math.hypot(walker.x-street.x,walker.z-street.z)<3)name=t(street.en,street.zh);
    else if(walker.road.campus==='xueyuan')name=t('Xueyuan Road','学院路');
    else if(walker.road.campus||walker.road.i===409){
      const site=campusMapStart(walker.x,walker.z);
      name=site?t(site.en,site.zh):t('Clifford School','祈福英校');
    }else if(stop)name=t(stop[1],stop[0]);
    else if(area)name=title?t(title[1],title[0]):t(area[1],area[0]);
    else if(garden&&title)name=t(title[1].replace(' Road gate',' gate'),title[0]);
    else if(garden==='绿怡南路')name=t('Palm walk','棕榈步道');
    else if(villa||garden)name=t(districtName(villa||garden)+' · Garden walk',(villa||garden)+' · 花园步道');
    else name=n?t(english,n):t('Clifford Estates','祈福新邨');
    if($('locName').textContent!==name)$('locName').textContent=$('locName').title=name;
    const distance=walker.dist<1000?Math.floor(walker.dist)+t(' m',' 米'):(walker.dist/1000).toFixed(2)+t(' km',' 公里');
    const stats=walker.dist===0?
      (matchMedia('(pointer:coarse)').matches?t('Drag farther to run','拖远可跑步'):t('Hold Shift to run','按住 Shift 跑步')):
      walker.v.toFixed(1)+t(' m/s · ',' 米/秒 · ')+distance;
    if($('locDetail').textContent!==stats)$('locDetail').textContent=stats;
    marker.style.transform='rotate('+walker.h+'rad)';
  }
  function wake(){
    if(frame)return;
    last=performance.now();
    frame=requestAnimationFrame(step);
  }
  function step(now){
    frame=0;
    const dt=Math.max(0,Math.min(.08,(now-last)/1000));
    last=now;
    const pressed=(a,b)=>+(keys.has(a)||keys.has(b));
    const forward=pressed('w','arrowup')-pressed('s','arrowdown');
    const side=pressed('d','arrowright')-pressed('a','arrowleft');
    if(drag)walker.step(dt,drag.power,0,drag.heading,drag.run||keys.has('shift'));
    else walker.step(dt,forward,side,0,keys.has('shift'));
    const tail=walker.trail.at(-1);
    if(Math.hypot(tail[0]-walker.x,tail[1]-walker.z)>1){
      walker.trail.push([walker.x,walker.z]);
      if(walker.trail.length>145)walker.trail.shift();
    }
    stats();
    // Sleep at rest or against a kerb. A changed key or drag wakes us.
    const moving=walker.v>0||(!dt&&(drag?drag.power:forward||side));
    follow(walker,now>=saveAt||!moving);
    if(now>=saveAt)saveAt=now+1500;
    if(moving)frame=requestAnimationFrame(step);
  }
  function down(e){
    if(drag||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,power:0};
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(drag.id);
    stick.hidden=false;
    stick.style.left=drag.x+'px';stick.style.top=drag.y+'px';
    stick.firstElementChild.style.transform='';
  }
  function move(e){
    if(e.pointerId!==drag?.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y),f=34/Math.max(d,54);
    stick.firstElementChild.style.transform='translate('+x*f+'px,'+y*f+'px)';
    drag.power=Math.min(1,Math.max(0,(d-6)/25));
    drag.run=d>=54;
    drag.heading=d>6?Math.atan2(x,-y):null;
    wake();
  }
  function up(e){
    if(drag?.id!==e.pointerId)return;
    drag=null;stick.hidden=true;wake();
  }
  function key(e){
    const k=e.key.toLowerCase();
    if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k))return;
    if(e.type==='keyup'){
      if(keys.delete(k))wake();
      return;
    }
    if(e.altKey||e.ctrlKey||e.metaKey||!$('planner').hidden)return;
    if(k!=='shift')e.preventDefault();
    if(!keys.has(k)){keys.add(k);wake()}
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;
    keys.clear();drag=null;stick.hidden=true;
    if(walker){walker.v=0;label();follow(walker,true)}
  }
  const listeners=[
    [canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],
    [canvas,'pointercancel',up],[canvas,'lostpointercapture',up],
    [window,'keydown',key],[window,'keyup',key],[window,'blur',reset],
    [document,'visibilitychange',reset]
  ];
  function start(position){
    walker=mapBike(world,lookup().nearRoad,position);
    if(!walker)return;
    for(const [target,type,f] of listeners)target.addEventListener(type,f);
    $('explorer').classList.add('cycling');
    walker.trail=[[walker.x,walker.z]];
    marker.removeAttribute('hidden');
    canvas.focus({preventScroll:true});
    label();
    return walker;
  }
  function stop(){
    reset();
    walker=null;
    for(const [target,type,f] of listeners)target.removeEventListener(type,f);
    $('explorer').classList.remove('cycling');
    marker.setAttribute('hidden','');
    label();
  }
  return {start,stop,label,reset,get rider(){return walker}};
}
