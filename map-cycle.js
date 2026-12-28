import {mapBike} from './map-bike.js';
import {streetName} from './explore-places.js';

// An input session is active only while riding on the vector map. Releasing
// the controls stops repainting once the last metre of coasting finishes.
export function cycleControls($,world,lookup,t,follow){
  const canvas=$('view'),marker=$('bikeAim'),stick=$('bikeStick'),hint=$('bikeHint');
  const keys=new Set();
  let rider,frame=0,last=0,saveAt=0,drag=null;
  function label(){
    const active=!!rider;
    $('mapCycle').querySelector('span').textContent=active?t('End ride','结束骑行'):t('2D ride','地图骑行');
    $('rideHere').querySelector('span').textContent=active?t('3D ride','三维骑行'):t('Ride here','从这里骑');
    canvas.setAttribute('aria-label',active?t('Drag to ride or use the arrow keys. Escape ends the ride.','拖动或使用方向键骑行。按 Esc 结束骑行。'):t('Drag to explore Qifu. Tap a place, then Ride here.','拖动地图，点选地点后即可骑行。'));
    if(active)hint.textContent=t('Drag to steer or use the arrow keys.','拖动或使用方向键骑行。');
    if(active)stats();
  }
  function stats(){
    const n=rider.road.n;
    const name=n?t(streetName(n),n):t('Clifford Estates','祈福新邨');
    if($('locName').textContent!==name)$('locName').textContent=$('locName').title=name;
    const distance=rider.dist<1000?Math.floor(rider.dist)+' m':(rider.dist/1000).toFixed(2)+' km';
    const stats=Math.round(rider.v*3.6)+' km/h · '+distance;
    if($('locDetail').textContent!==stats)$('locDetail').textContent=stats;
    marker.style.transform='rotate('+rider.h+'rad)';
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
    const turn=pressed('d','arrowright')-pressed('a','arrowleft');
    rider.step(dt,drag?drag.power:forward,turn,drag?.heading);
    const tail=rider.trail.at(-1);
    if(Math.hypot(tail[0]-rider.x,tail[1]-rider.z)>1){
      rider.trail.push([rider.x,rider.z]);
      if(rider.trail.length>145)rider.trail.shift();
    }
    stats();
    // Holding a brake or returning the stick to neutral needs no more
    // animation frames after the bike stops. New input calls wake().
    const moving=rider.v>0||turn||drag?.power||forward>0;
    follow(rider,now>=saveAt||!moving);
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
    const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y),f=34/Math.max(d,34);
    stick.firstElementChild.style.transform='translate('+x*f+'px,'+y*f+'px)';
    drag.power=Math.min(1,Math.max(0,(d-6)/36));
    drag.heading=d>6?Math.atan2(x,-y):null;
    if(d>6){hint.hidden=true;wake()}
  }
  function up(e){
    if(drag?.id!==e.pointerId)return;
    drag=null;stick.hidden=true;
  }
  function key(e){
    const k=e.key.toLowerCase();
    if(e.altKey||e.ctrlKey||e.metaKey||!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
    e.preventDefault();
    if(e.type==='keyup'){
      // Releasing one of two opposing controls can resume a stopped bike.
      if(keys.delete(k)&&keys.size)wake();
    }
    else{hint.hidden=true;keys.add(k);wake()}
  }
  function reset(){
    cancelAnimationFrame(frame);frame=0;
    keys.clear();drag=null;stick.hidden=true;
    if(rider){rider.v=0;label();follow(rider,true)}
  }
  const listeners=[
    [canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],
    [canvas,'pointercancel',up],[canvas,'lostpointercapture',up],
    [window,'keydown',key],[window,'keyup',key],[window,'blur',reset],
    [document,'visibilitychange',reset]
  ];
  function start(position){
    rider=mapBike(world,lookup().nearRoad,position);
    if(!rider)return;
    for(const [target,type,f] of listeners)target.addEventListener(type,f);
    $('explorer').classList.add('cycling');
    rider.trail=[[rider.x,rider.z]];
    marker.removeAttribute('hidden');hint.hidden=false;
    canvas.focus({preventScroll:true});
    label();
    return rider;
  }
  function stop(){
    reset();
    rider=null;
    for(const [target,type,f] of listeners)target.removeEventListener(type,f);
    $('explorer').classList.remove('cycling');
    marker.setAttribute('hidden','');hint.hidden=true;
    label();
  }
  return {start,stop,label,get rider(){return rider}};
}
