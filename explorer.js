import {villaName} from './villa-streets.js';
import {campusMapStart} from './campus-map-start.js';
import {cycleControls} from './map-cycle.js';
import {catalogue,districtName,streetName,walkArea,walkTitle} from './explore-places.js';
import {mapPainter} from './explore-paint.js';
import {visitScene,parsePosition,ridePoint,transformView,viewHash} from './explore-position.js';
import {groundStart} from './campus-grounds.js';
import {rideStart} from './ride-starts.js';

export function startExplorer($,world,pins,lang,toggle,plan,lookup){
  const {roads,box}=world,canvas=$('view'),search=$('mapSearch'),matches=$('matches');
  const places=catalogue(world,pins);
  const district=(x,z)=>{const zh=places.district(x,z);return lang()==='en'?districtName(zh):zh};
  const painter=mapPainter(canvas,world,places);
  window.addEventListener('pagehide',painter.release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)painter.release()});
  const t=(en,zh)=>lang()==='zh'?zh:en;
  const home=()=>({x:185,z:91,s:Math.max(.21,Math.min(innerWidth/975,innerHeight/1990))});
  const minimum=()=>Math.min(innerWidth/(box[1]-box[0]),innerHeight/(box[3]-box[2]))*.88;
  const center=[0,0];
  const {mapRecovery,mapPosition}=document.body.dataset;
  const restored=parsePosition(mapPosition||location.hash,box);
  let view=restored?.s?restored:home(),selected=null,start,drawId=0,settleTimer=0;
  if(mapRecovery&&restored&&!restored.s){
    const {x,z,d}=restored;
    view={x,z,s:d?Math.max(minimum(),Math.min(14,innerHeight*.73/d)):4};
  }
  const saved=places.all[history.state?.place];
  if(saved&&Math.hypot(saved.x-view.x,saved.z-view.z)<.001)selected=saved;
  try{
    const hash=sessionStorage.getItem('clifford-map-camera');
    sessionStorage.removeItem('clifford-map-camera');
    if(hash&&restored){
      const match=places.cameras.get(hash);
      if(match&&Math.hypot(match.x-view.x,match.z-view.z)<.001)selected=match;
    }
  }catch{}
  function open3D(hash){
    painter.release();
    const target=new URL(location.href);
    if(!mapRecovery||target.searchParams.get('quality')!=='compact')return visitScene(hash);
    // A file tab can reject the recovery map's replaceState. It still
    // has the compact URL, so a fragment alone cannot load the 3D entry.
    if(target.searchParams.has('mapRetry'))target.searchParams.delete('mapRetry');
    else target.searchParams.set('mapRetry','1');
    target.hash=hash;
    location.replace(target.href);
  }
  const photo=$('mapPhoto');
  photo.onclick=()=>{
    const target=selected?.tour||selected?.photo;
    if(!target||cycle.rider)return;
    // A street or park pin can open a scene some distance from its label.
    // Keep the camera eye available even if 3D never reaches its first frame.
    const eye=selected.tour?selected:places.cameras.get(target);
    try{
      sessionStorage.setItem('clifford-map-zoom',String(view.s));
      if(eye)sessionStorage.setItem('clifford-camera-origin',JSON.stringify({
        photo:target,position:viewHash('explore',eye.x,eye.z,view.s)
      }));
    }catch{}
    open3D(target);
  };
  const pointers=new Map();
  let beforeWalk,campus,moving=false;
  const cycle=cycleControls($,world,lookup,t,(rider,store)=>{
    const changed=view.x!==rider.x||view.z!==rider.z;
    view.x=rider.x;view.z=rider.z;
    if(store)save();
    // Paint one exact frame after movement stops, then let the canvas rest.
    if(changed||moving)draw();
    moving=rider.v>0;
  });
  function toggleCycle(position){
    if(cycle.rider){
      const moved=cycle.rider.dist>.01;
      cycle.stop();
      if(!moved){view=beforeWalk.view;selected=beforeWalk.selected}
      else view.s=beforeWalk.view.s;
      beforeWalk=null;
    }else{
      settle();
      closeSearch();
      if(!start)return;
      // Outdoor school landings now have matching paths on the map.
      const rider=cycle.start(position||start);
      if(!rider)return;
      beforeWalk={view,selected,start,campus};
      view={x:rider.x,z:rider.z,s:Math.max(view.s,6)};
      selected=start=null;
      pointers.clear();canvas.classList.remove('panning');
    }
    move();settle();
  }
  $('mapCycle').onclick=()=>toggleCycle();
  canvas.classList.add('mapView');
  $('explorer').hidden=false;
  function draw(){
    if(drawId)return;
    drawId=requestAnimationFrame(()=>{
      drawId=0;
      painter.paint(view,lang(),selected,start,!!pointers.size||!!settleTimer||moving,cycle.rider?.trail,campus);
    });
  }
  function save(){
    if(location.protocol==='file:')return;
    try{
      history.replaceState({place:selected?places.all.indexOf(selected):-1},'',viewHash('explore',view.x,view.z,view.s));
    }catch{}
  }
  function describe(){
    const {x,z}=view;
    const nearby=district(x,z),road=start?.r?.n?villaName(start.r,start.x):'';
    const park=walkArea(start?.r),labels=walkTitle(start?.r);
    const name=park?(labels?t(labels[1],labels[0]):t(park[1],park[0])):lang()==='en'?streetName(road):road;
    const title=campus?.[lang()]||selected?.[lang()]||name||nearby||t('Clifford Estates','祈福新邨');
    const distance=start?Math.round(Math.hypot(start.x-x,start.z-z)):0;
    const detail=campus?t('3D start · '+distance+' m away','三维起点距此 '+distance+' 米'):distance>8?t('Walk starts '+distance+' m away','步行起点距此 '+distance+' 米'):
      t('Panyu, Guangzhou','广州 · 番禺');
    photo.hidden=!(selected?.photo||selected?.tour);
    photo.querySelector('span').textContent=selected?.photo==='#pan18'?t('Panorama','全景转拍'):t('View scene','查看实景');
    photo.title=photo.textContent;
    $('locName').textContent=selected?.caption?.[lang()]||title;
    $('locName').title=title;
    const floors=campus?null:selected?.floors;
    const note=selected?.sharedNumber?t('Shared number','两栋楼同号'):
      selected?.approach&&floors?t('~'+floors+' floors','约 '+floors+' 层'):
      selected?.approximate?t('Approx. location','位置为估计'):floors?floors+t(floors===1?' floor':' floors',' 层'):null;
    const area=park&&labels&&(!selected||walkArea(selected.r))?t(park[1],park[0]):
      selected?.r?.garden?(lang()==='zh'?selected.r.garden:districtName(streetName(selected.r.garden))):
      selected&&road&&title!==name?name:nearby!==title?nearby:'';
    const unit=selected?.sharedNumber?t(' m',' 米'):t(' m to start',' 米至起点');
    $('locDetail').textContent=note?[note,distance>8?distance+unit:area].filter(Boolean).join(' · '):
      campus||distance>8?detail:area||detail;
  }
  function streetStart(){
    const [x,z]=selected?.approach||[view.x,view.z];
    return ridePoint(world.mapRoads||roads,x,z,selected?.entrance||selected?.r?.source||selected?.r,selected?.turnAround);
  }
  function settle(){
    clearTimeout(settleTimer);settleTimer=0;
    if(cycle.rider){cycle.label();save();draw();return}
    const free=!selected||selected.type==='building'&&!selected.key;
    campus=places.school&&free&&view.s>=1.3&&mapRecovery!=='no-webgl'?
      campusMapStart(view.x,view.z):null;
    start=campus||selected?.look||groundStart(selected?.start)||rideStart(selected?.start)||streetStart();
    $('rideHere').disabled=!start;
    describe();save();draw();
  }
  function move(from=center,to=center,factor=1){
    const next=cycle.rider?transformView(view,center,center,factor,1.5,box):transformView(view,from,to,factor,minimum(),box);
    if(Math.abs(next.x-view.x)+Math.abs(next.z-view.z)>.001){
      selected=null;photo.hidden=true;
    }
    view=next;
    let m=1;
    for(const size of [1,2,5,10,20,50,100,200,500,1000])if(size*view.s<=90)m=size;
    const scale=$('mapScale'),text=m+t(' m',' 米');
    if(scale.textContent!==text)scale.textContent=text;
    scale.style.width=(m*view.s)+'px';
    const atMax=view.s>=14,atMin=view.s<=(cycle.rider?1.5:minimum())+1e-6;
    if($('mapIn').disabled!==atMax)$('mapIn').disabled=atMax;
    if($('mapOut').disabled!==atMin)$('mapOut').disabled=atMin;
    clearTimeout(settleTimer);
    settleTimer=pointers.size?0:setTimeout(settle,140);
    draw();
  }
  function closeSearch(){
    matches.hidden=true;
    search.blur();
  }
  function choose(p){
    closeSearch();search.value='';
    selected=p;
    const zoom=(p.tour&&p.look)||p.type==='ground'||p.type==='building'||p.type==='photo'||p.type==='view'?5:p.type==='zone'?1.3:p.type==='street'?2.7:1.7;
    let scale=Math.max(view.s,zoom);
    // Frame the dry walking entrance with its landmark, even for a camera
    // beyond the shore. Don't change zoom during manual exploration.
    const bike=p.type==='view'&&(groundStart(p.start)||rideStart(p.start));
    if(bike){
      const dx=Math.abs(p.x-bike.x),dz=Math.abs(p.z-bike.z);
      const fitX=(canvas.clientWidth/2-75)/Math.max(dx,1);
      const fitZ=(canvas.clientHeight/2-98)/Math.max(dz,1);
      scale=Math.max(minimum(),Math.min(scale,fitX,fitZ));
    }
    view={x:p.x,z:p.z,s:scale};
    move();settle();
  }
  function results(){
    const items=places.search(search.value);
    matches.replaceChildren();
    for(const p of items){
      const button=document.createElement('button'),small=document.createElement('small');
      const primary=p[lang()],other=p[lang()==='zh'?'en':'zh'];
      button.textContent=primary;
      small.textContent=primary!==other?other:district(p.x,p.z);
      button.append(small);button.onclick=()=>choose(p);
      matches.append(button);
    }
    if(!items.length){
      const empty=document.createElement('p');
      empty.textContent=t('No matching places','未找到地点');matches.append(empty);
    }
    matches.hidden=false;
  }
  $('locate').onsubmit=e=>{
    e.preventDefault();
    if(!search.value.trim()){search.focus();return}
    if(matches.hidden)results();
    matches.querySelector('button')?.click();
  };
  search.oninput=()=>{if(search.value.trim())results();else matches.hidden=true};
  search.onfocus=()=>{if(search.value.trim())results()};
  search.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();matches.querySelector('button')?.focus()}
  };
  matches.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const p=e.target;
    if(e.key==='ArrowDown')p.nextElementSibling?.focus();
    else (p.previousElementSibling||search).focus();
  };
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.searchBox'))closeSearch();
  });
  $('mapIn').onclick=()=>move(center,center,1.65);
  $('mapOut').onclick=()=>move(center,center,1/1.65);
  $('mapHome').onclick=$('recenter').onclick=()=>{
    if(cycle.rider){view.s=6;move();return}
    selected=null;view=home();search.value='';closeSearch();move();settle();
  };
  $('exploreLang').onclick=toggle;
  $('mapPlan').onclick=()=>{if(cycle.rider)cycle.reset();plan()};
  function depart(ride){
    if(mapRecovery==='no-webgl')return toggleCycle();
    settle();
    try{sessionStorage.setItem('clifford-map-zoom',String(view.s))}catch{}
    if(ride){
      const bike=cycle.rider;
      const pos=bike?(bike.dist>.01?bike:beforeWalk.start):start;
      const origin=bike?beforeWalk:{campus,selected};
      if(!bike||bike.dist<=.01){
        if(origin.campus)return open3D(origin.campus.start||'#campus/'+origin.campus.id);
        if(origin.selected?.tour&&origin.selected.look)return open3D(origin.selected.tour);
        if(origin.selected?.type==='ground'||groundStart(origin.selected?.start))return open3D(origin.selected.start);
      }
      if(pos)open3D(viewHash('bike',pos.x,pos.z,pos.h));
    }else open3D(viewHash('air',view.x,view.z,innerHeight*.73/view.s));
  }
  $('rideHere').onclick=()=>depart(true);
  $('mapAir').onclick=()=>depart(false);
  const point=e=>[e.clientX-canvas.clientWidth/2,e.clientY-canvas.clientHeight/2];
  const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  let dragged=false,origin,lastTap;
  canvas.onpointerdown=e=>{
    if(cycle.rider||e.button!==0||pointers.size>=2)return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    origin=point(e);
    pointers.set(e.pointerId,origin);
    dragged=pointers.size>1;
    canvas.classList.add('panning');
  };
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    const next=point(e);
    if(!dragged&&gap(origin,next)<4)return;
    dragged=true;
    pointers.set(e.pointerId,next);
    if(pointers.size<2)move(prev,next);
    else{
      const other=Array.from(pointers.values()).find(p=>p!==next);
      move(middle(prev,other),middle(next,other),Math.max(4,gap(next,other))/Math.max(4,gap(prev,other)));
    }
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!pointers.delete(e.pointerId)||pointers.size)return;
    canvas.classList.remove('panning');
    if(!dragged&&e.type==='pointerup'){
      const p=point(e),now=performance.now();
      const hit=painter.hit(e.clientX,e.clientY)||
        (view.s>=1.3&&painter.roofAt(view.x+p[0]/view.s,view.z+p[1]/view.s));
      if(lastTap&&now-lastTap.time<320&&gap(p,lastTap.p)<22){
        lastTap=null;move(center,center,2);
      }else{
        lastTap={time:now,p};
        if(hit)return choose(hit);
        selected=null;move(p,center);
      }
    }else lastTap=null;
    settle();
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode?16:1)*(e.ctrlKey ? .012 : .0025);
    const p=point(e);
    move(p,p,Math.exp(Math.min(1,Math.max(-1,-delta))));
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(!$('planner').hidden||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){
      if(cycle.rider)toggleCycle();
      closeSearch();canvas.focus();return;
    }
    if(cycle.rider&&e.key.startsWith('Arrow'))return;
    if(e.target===search||matches.contains(e.target))return;
    const step=e.shiftKey?180:68;
    const arrow={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
    if(arrow){e.preventDefault();move(arrow,center)}
    else if(e.key==='+'||e.key==='=')$('mapIn').click();
    else if(e.key==='-')$('mapOut').click();
    else if(e.key==='Home')$('recenter').click();
    else if(!cycle.rider&&e.key==='/'){e.preventDefault();search.focus()}
    else if(e.key.toLowerCase()==='r')depart(true);
  });
  window.addEventListener('hashchange',()=>{
    const dest=parsePosition(location.hash,box);
    if(!dest?.s)return;
    if(cycle.rider)toggleCycle();
    view=dest;selected=null;closeSearch();search.value='';
    move();settle();
  });
  window.addEventListener('resize',()=>move());
  document.fonts?.ready.then(draw);
  function update(){
    search.placeholder=t('Search Qifu','搜索祈福新邨');
    cycle.label();
    $('mapPlan').querySelector('span').textContent=t('Route','路线');
    $('exploreLang').textContent=t('中文','EN');
    for(const [id,title] of Object.entries({
      exploreLang:t('中文','English'),mapPlan:t('Plan a route','规划路线'),
      mapHome:t('Clifford Estates · Reset map','祈福新邨 · 重置地图'),
      recenter:t('North up · Reset map','正北朝上 · 重置地图'),
      mapFind:t('Search','搜索'),mapSearch:search.placeholder,mapIn:t('Zoom in','放大'),mapOut:t('Zoom out','缩小'),
      mapAir:t('Explore in 3D','三维浏览')
    })){
      $(id).setAttribute('aria-label',title);
      if(id!=='view')$(id).title=title;
    }
    if(!matches.hidden)results();
    move();settle();
  }
  update();
  if(mapRecovery){
    const unavailable=mapRecovery==='no-webgl';
    if(unavailable&&restored?.h!=null&&!restored.drive)toggleCycle(restored);
    const notice=$('mapNotice');
    notice.textContent=unavailable?t('3D unavailable · 2D walk','三维不可用 · 地图步行'):
      t('3D interrupted · Try 2D','三维已中断 · 可试二维');
    notice.hidden=false;
    const dismiss=()=>{notice.hidden=true};
    setTimeout(dismiss,5200);
    document.addEventListener('pointerdown',dismiss,{once:true});
  }
  return {update};
}
