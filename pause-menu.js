// The pause screen. The map comes first, then who you are, the sky,
// photographs, settings and the controls. app.js supplies the actions.
import {paintPin,toScreen,ink} from './estate-map.js';
import {mapPane} from './map-pane.js';
import {placeGroups,findPlaces} from './start-places.js';
import {residentCards} from './portraits.js';

const words={
  en:{title:'Paused',map:'Map',people:'Resident',sky:'Time and weather',photo:'Photos and walks',set:'Settings',keys:'Controls',
    resume:'Resume',find:'Find a street, school or garden',here:'You are here',go:'Go there now',mark:'Set as destination',unmark:'Clear destination',
    air:'Aerial view',flat:'Street map',car:'Drive from here',away:m=>m<950?m+' m away':(m/1000).toFixed(1)+' km away',
    outside:'That is outside the estate.',none:'No place by that name',mapLabel:'Map of the estate. Arrow keys move the pin.',
    who:'Who are you today?',time:['Morning','Sunset','Night','Now in Guangzhou'],
    live:'Live weather',liveNote:'Asks Open-Meteo for the sky over the estate. Only this fixed place is sent. Works with Now in Guangzhou.',
    fromLive:(c,r)=>`${c}°C now, ${r?'with rain':'no rain'}. Data from `,fromTypical:'No reading yet, so this is usual weather for the month. Data from ',weatherBy:'Open-Meteo (CC BY 4.0)',
    when:'Time of day',rain:'Rain',rainNote:'A summer shower over the whole estate',
    photos:'Photo views',photosNote:'Modelled from photographs and film of the estate',routes:'Walking routes',routesNote:'Plan a walk with its distance and climbs',
    camera:'Take a picture',cameraNote:'Aim, zoom and save what you see',flatNote:'Search every street in two dimensions',
    lang:'中文',langLabel:'Language',sound:'Sound',on:'On',off:'Off',full:'Full detail',compact:'Compact',quality:'Graphics',reload:'Changing this reloads the estate',
    credits:'Credits',zoomIn:'Zoom in',zoomOut:'Zoom out',all:'Centre on me',list:'Places',close:'Close',
    k:[['On foot',[['W A S D','Walk'],['Shift','Run'],['Space','Jump'],['F','Get in a nearby car'],['E','School guide, near the school'],['P','Camera']]],
      ['In a car',[['W / S','Gas, brake and reverse'],['A / D','Steer'],['Space','Handbrake'],['H','Horn'],['F','Get out']]],
      ['Anywhere',[['Drag or arrows','Look around'],['M','Map'],['V','Aerial view'],['T','Time of day'],['R','Rain'],['Esc','Pause']]]],
    touch:['On a phone','Slide your left thumb anywhere on the left half to walk or steer. Drag on the right half to look. Tap a car to get in. Tap Run to keep running.'],
    pad:['With a gamepad','Left stick moves, right stick looks. A jumps or pulls the handbrake, B runs, Y gets in and out, the triggers are gas and brake, Start pauses.']},
  zh:{title:'已暂停',map:'地图',people:'人物',sky:'时间与天气',photo:'照片与步行',set:'设置',keys:'操作',
    resume:'继续',find:'搜索街道、学校或花园',here:'你在这里',go:'现在就去',mark:'设为目的地',unmark:'取消目的地',
    air:'俯瞰',flat:'街道地图',car:'从这里开车',away:m=>m<950?'距离 '+m+' 米':'距离 '+(m/1000).toFixed(1)+' 公里',
    outside:'这里在小区外面。',none:'没有找到这个地点',mapLabel:'小区地图。方向键移动图钉。',
    who:'今天你是谁？',time:['早晨','日落','夜晚','广州此刻'],when:'时间',rain:'下雨',
    live:'实时天气',liveNote:'向 Open-Meteo 查询小区上空的天气，只发送这里的固定坐标。选“广州此刻”时生效。',
    fromLive:(c,r)=>`现在 ${c}°C，${r?'有雨':'无雨'}。数据来自`,fromTypical:'暂时没有收到数据，先按本月常见天气显示。数据来自',weatherBy:'Open-Meteo（CC BY 4.0）',
   rainNote:'全小区下一场夏天的阵雨',
    photos:'实景视角',photosNote:'对照小区照片和影片搭建',routes:'步行路线',routesNote:'规划路线，查看距离和坡度',
    camera:'拍照',cameraNote:'取景、变焦，保存眼前的画面',flatNote:'在二维地图上搜索每条街道',
    lang:'English',langLabel:'语言',sound:'声音',on:'开',off:'关',full:'高清版',compact:'轻量版',quality:'画质',reload:'切换后会重新加载',
    credits:'制作与来源',zoomIn:'放大',zoomOut:'缩小',all:'回到我的位置',list:'地点',close:'关闭',
    k:[['步行',[['W A S D','行走'],['Shift','奔跑'],['空格','跳跃'],['F','上附近的车'],['E','校园指南（学校附近）'],['P','拍照']]],
      ['开车',[['W / S','油门、刹车和倒车'],['A / D','转向'],['空格','手刹'],['H','喇叭'],['F','下车']]],
      ['随时',[['拖动或方向键','环顾四周'],['M','地图'],['V','俯瞰'],['T','时间'],['R','下雨'],['Esc','暂停']]]],
    touch:['手机','左手拇指在左半屏滑动即可行走或转向，在右半屏拖动可环顾四周。点一下车就能上车。点一下“奔跑”会一直跑。'],
    pad:['手柄','左摇杆移动，右摇杆环顾。A 跳跃或手刹，B 奔跑，Y 上下车，扳机是油门和刹车，Start 暂停。']}
};
const tabs=['map','people','sky','photo','set','keys'];
const icons={map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14',people:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1-4 4-6 8-6s7 2 8 6',
  sky:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8',
  photo:'M4 7h3l2-3h6l2 3h3v12H4ZM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',set:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',
  keys:'M3 7h18v10H3ZM7 11h.1M12 11h.1M17 11h.1M8 14h8'};
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function pauseMenu({$,map,people,lang,calm,budget,state,act,waypoint,places=placeGroups()}){
  const root=$('pause'),all=places.flatMap(g=>g.places),q=s=>root.querySelector(s),T=k=>words[lang()==='zh'?'zh':'en'][k];
  const nav=q('.pzTabs'),panels=tabs.map(t=>q(`[data-panel=${t}]`));
  nav.innerHTML=tabs.map(t=>`<button type="button" role="tab" id="tab-${t}" data-tab="${t}" aria-controls="panel-${t}">${svg(icons[t])}<span></span></button>`).join('');
  panels.forEach((p,i)=>{p.id='panel-'+tabs[i];p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','tab-'+tabs[i])});
  const canvas=q('canvas'),search=q('.qfFind input'),list=q('.qfList');
  let tab='map',pick=null,pane,cards,note='',opened=new Set(),timer;
  const wide=()=>innerWidth>=900&&innerHeight>=560;
  const inset=()=>wide()?{l:24,r:360,t:24,b:110}:{l:10,r:10,t:10,b:96};
  function marks(g,at,s){
    for(const p of all){const [a,b]=at(p.x,p.z);g.beginPath();g.arc(a,b,s>.5?4.5:3.2,0,7);g.fillStyle=ink.lamp;g.fill();g.lineWidth=1.5;g.strokeStyle='#10302a';g.stroke()}
    const course=waypoint.course;
    if(course){
      g.lineJoin=g.lineCap='round';g.beginPath();course.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](...at(x,z)));
      g.strokeStyle='#10302a';g.lineWidth=7;g.stroke();g.strokeStyle=ink.route;g.lineWidth=4;g.stroke();
    }
    if(waypoint.goal){const [a,b]=at(waypoint.goal.x,waypoint.goal.z);g.beginPath();g.arc(a,b,8,0,7);g.fillStyle=ink.route;g.fill();g.lineWidth=3;g.strokeStyle='#fff6e2';g.stroke()}
    const {player,car}=state();
    if(car){const [a,b]=at(car.x,car.z);g.fillStyle='#62d6c0';g.strokeStyle='#0c2f29';g.lineWidth=2;g.beginPath();g.roundRect(a-6,b-6,12,12,3);g.fill();g.stroke()}
    const [a,b]=at(player.x,player.z);
    g.save();g.translate(a,b);g.beginPath();g.arc(0,0,19,0,7);g.fillStyle='rgba(255,207,122,.28)';g.fill();
    g.rotate(player.h);g.beginPath();g.moveTo(0,-14);g.lineTo(10,11);g.lineTo(0,5);g.lineTo(-10,11);g.closePath();
    g.lineWidth=3;g.lineJoin='round';g.strokeStyle='#10302a';g.stroke();g.fillStyle=ink.lamp;g.fill();g.restore();
    if(pick){const [c,d]=at(pick.x,pick.z);paintPin(g,c,d,ink.pin,10)}
  }
  function drop(x,z){
    if(map().inside&&!map().inside(x,z)){say(T('outside'));return}
    const s=act.resolve(x,z);if(!s){say(T('outside'));return}
    note='';pick={...s};caption();pane.draw();
  }
  function choose(p){note='';pick={...p};caption();pane.focus(p.x,p.z,Math.max(pane.scale,1.1))}
  function say(s){note=s;clearTimeout(timer);timer=setTimeout(()=>{note='';caption()},3600);caption()}
  function caption(){
    const {player}=state(),p=pick||player,where=act.describe(p.x,p.z,lang());
    q('.pzSpot strong').textContent=pick?.[lang()]?.replace(' ·','\u00a0·')||where.street||where.zone;
    q('.pzSpot small').textContent=note||(pick?T('away')(Math.round(Math.hypot(pick.x-player.x,pick.z-player.z))):T('here'));
    $('pzGo').hidden=!pick;$('pzMark').hidden=!pick&&!waypoint.goal;
    $('pzMark').textContent=!pick?T('unmark'):T('mark');
    $('pzCar').hidden=!!pick||!state().canCall;$('pzAir').hidden=!!pick;
  }
  function fill(){
    const found=findPlaces(places,search.value),asking=!!search.value.trim();
    list.replaceChildren();
    for(const g of found){
      const d=document.createElement('details'),s=document.createElement('summary'),n=document.createElement('small');
      n.textContent=g.places.length;s.append(g[lang()],n);d.append(s);d.open=asking||opened.has(g.id);
      d.ontoggle=()=>{if(!search.value.trim())d.open?opened.add(g.id):opened.delete(g.id)};
      for(const p of g.places){const b=document.createElement('button');b.type='button';b.dataset.hash=p.hash;b.textContent=p[lang()];
        b.onclick=()=>{choose(p);root.classList.remove('listing')};d.append(b)}
      list.append(d);
    }
    if(!found.length){const p=document.createElement('p');p.textContent=T('none');list.append(p)}
  }
  function select(t,focus){
    tab=t;root.dataset.tab=t;root.classList.remove('listing');
    for(const b of nav.children){const on=b.dataset.tab===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus({preventScroll:true})}
    panels.forEach((p,i)=>{p.hidden=tabs[i]!==t});
    if(t==='map'){
      pane||=mapPane(canvas,{map:map(),lang,calm,budget,inset,marks,clear(){
          const o=canvas.getBoundingClientRect(),here=pane?toScreen(pane.view,o.width,o.height,state().player.x,state().player.z):[0,0];
          const boxes=[...root.querySelectorAll('.qfPlaces,.qfZoom,.pzSpot')].map(e=>{const r=e.getBoundingClientRect();return [r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]}).filter(r=>r[2]>r[0]);
          boxes.push([here[0]-20,here[1]-20,here[0]+20,here[1]+20]);return boxes;
        },
        tap(x,z,s){let best,near=18/s;for(const p of all){const d=Math.hypot(p.x-x,p.z-z);if(d<near){near=d;best=p}}best?(note='',pick={...best},caption(),pane.draw()):drop(x,z)},
        nudge(dx,dz){const p=pick||state().player;drop(p.x+dx,p.z+dz);pane.reveal(p.x+dx,p.z+dz)}});
      pane.open();const {player}=state();pane.focus(player.x,player.z,1,true);caption();
    }else pane?.close();
  }
  nav.onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)select(t)};
  root.addEventListener('keydown',()=>root.classList.add('keys'),true);
  nav.onkeydown=e=>{
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(d){e.preventDefault();select(tabs[(tabs.indexOf(tab)+d+tabs.length)%tabs.length],true)}
  };
  search.oninput=fill;
  q('.qfShut').onclick=()=>{search.value='';fill();root.classList.remove('listing');canvas.focus({preventScroll:true})};
  $('pzList').onclick=()=>{root.classList.add('listing');(matchMedia('(pointer:coarse)').matches?q('.qfShut'):search).focus({preventScroll:true})};
  q('.qfZoom').onclick=e=>{const k=e.target.closest('button')?.dataset.z,{player}=state();
    if(k==='all'){pick=null;caption();pane.focus(player.x,player.z,1)}else if(k)pane.zoom(k==='in'?1.6:1/1.6)};
  $('pzGo').onclick=()=>{const p=pick;pick=null;act.go(p)};
  $('pzMark').onclick=()=>{
    if(pick){
      const {player}=state();
      waypoint.set({x:pick.x,z:pick.z},player);pick=null;
      // Show the whole way there.
      const all=[[player.x,player.z],...(waypoint.course||[[waypoint.goal.x,waypoint.goal.z]])],xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs),i=inset();
      pane.focus((l+r)/2,(t+b)/2,Math.min(2,(canvas.clientWidth-i.l-i.r-60)/(r-l+1),(canvas.clientHeight-i.t-i.b-60)/(b-t+1)));
    }else waypoint.clear();
    caption();pane.draw();
  };
  for(const [id,f] of [['pzCar','car'],['pzAir','air'],['pzFlat','flat'],['pzRoutes','routes'],['pzCamera','camera'],['bLang','language'],['sound','sound'],['quality','quality']])
    $(id).onclick=()=>act[f]();
  $('bRain').onclick=()=>{act.rain();update()};
  $('bLive').onclick=()=>{act.sky();update();setTimeout(update,2500)};
  const times=[...q('.pzTime').children];
  times.forEach((b,i)=>{b.onclick=()=>{act.time(i);update()}});
  q('.pzTime').addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;
    e.preventDefault();const i=(state().time+d+times.length)%times.length;act.time(i);update();times[i].focus();
  });
  cards=residentCards(q('.pzPeople'),people,{lang,chosen:state().resident,where:(id,zh)=>state().where?.(id,zh)||'',choose:id=>{act.resident(id);caption()}});
  const photos=q('.pzPhotos');
  function update(){
    const s=state(),zh=lang()==='zh';
    root.setAttribute('aria-label',T('title'));
    $('resume').textContent=T('resume');
    [...nav.children].forEach(b=>{b.lastChild.textContent=T(b.dataset.tab)});
    for(const e of root.querySelectorAll('[data-w]'))e.textContent=T(e.dataset.w);
    search.placeholder=T('find');search.setAttribute('aria-label',T('find'));
    canvas.setAttribute('aria-label',T('mapLabel'));q('.qfShut').setAttribute('aria-label',T('close'));
    for(const [k,n] of [['in','zoomIn'],['out','zoomOut'],['all','all']]){const b=q(`[data-z=${k}]`);b.title=T(n);b.setAttribute('aria-label',T(n))}
    times.forEach((b,i)=>{b.querySelector('span').textContent=T('time')[i];const on=s.time===i;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
    q('.pzTime').setAttribute('aria-label',T('when'));
    q('.pzClock').textContent=s.clock||'';
    $('bLive').setAttribute('aria-pressed',!!s.liveSky);
    const sky=s.sky,credit=q('.pzSource');credit.hidden=!s.liveSky;
    credit.firstChild.textContent=sky?.source==='live'?T('fromLive')(Math.round(sky.temp),sky.rain>.02):T('fromTypical');
    credit.lastChild.textContent=T('weatherBy');
    $('bRain').setAttribute('aria-pressed',s.rain);$('bLang').textContent=T('lang');
    $('sound').textContent=T(s.sound?'on':'off');$('sound').setAttribute('aria-pressed',s.sound);
    $('quality').parentElement.hidden=s.fixedQuality;$('quality').textContent=T(s.compact?'compact':'full');
    $('pzCamera').hidden=!s.canPhoto;
    q('.pzKeys').innerHTML=T('k').map(([t,rows])=>`<section><h3>${t}</h3><dl>${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')+
      [T('touch'),T('pad')].map(([t,b])=>`<section><h3>${t}</h3><p>${b}</p></section>`).join('');
    photos.replaceChildren(...s.photos.map(([hash,en,cn])=>{const b=document.createElement('button');b.type='button';b.dataset.photo=hash;b.textContent=zh?cn:en;b.onclick=()=>act.photo(hash);return b}));
    cards.words();fill();if(tab==='map'&&!root.hidden){caption();pane?.draw()}
  }
  // Gamepad: shoulders change page, B or Start goes back to the estate.
  let poll;const was=[];
  function pad(){
    const p=navigator.getGamepads?.().find?.(Boolean);if(!p)return;
    const hit=i=>{const on=!!p.buttons[i]?.pressed,o=was[i];was[i]=on;return on&&!o};
    if(hit(1)||hit(9))act.resume();
    const d=(hit(5)?1:0)-(hit(4)?1:0);if(d)select(tabs[(tabs.indexOf(tab)+d+tabs.length)%tabs.length],true);
    if(tab==='map'&&pane){
      const [a,b]=p.axes;if(Math.hypot(a,b)>.22){const o=pick||state().player;drop(o.x+a*14/pane.scale,o.z+b*14/pane.scale);pane.reveal(o.x,o.z)}
      if(hit(0)&&pick)$('pzMark').click();
    }
  }
  return {
    get tab(){return tab},
    open(t='map'){root.hidden=false;pick=null;note='';update();cards.set(state().resident);select(t);for(let i=0;i<17;i++)was[i]=true;poll=setInterval(pad,50)},
    close(){root.hidden=true;clearInterval(poll);pane?.close()},
    update,
    useMap(m){pane?.use(m)}
  };
}
