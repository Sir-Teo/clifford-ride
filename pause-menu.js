// The menu: the map, who you are, and settings. app.js supplies the actions.
import {paintPin,toScreen,ink} from './estate-map.js';
import {mapPane} from './map-pane.js';
import {allPlaces,findPlaces} from './start-places.js';
import {residentCards} from './portraits.js';

const words={
  en:{title:'Menu',map:'Map',you:'You',set:'Settings',resume:'Resume',find:'Search',here:'You are here',spot:'This spot',
    go:'Go there',mark:'Set destination',unmark:'Clear destination',car:'Drive from here',air:'See from above',
    away:m=>m<950?m+' m away':(m/1000).toFixed(1)+' km away',outside:'That is outside the estate',none:'Nothing by that name',clear:'Clear search',
    mapLabel:'Map of the estate. Arrow keys move the pin.',time:'Time of day',times:['Morning','Sunset','Night','Now'],rain:'Rain',live:'Live weather',
    liveNote:'Asks Open-Meteo about this fixed place. Shown with Now.',liveSky:c=>c+'°C now. ',usual:'No reading yet. ',sound:'Sound',
    langLabel:'Language',lang:'中文',quality:'Graphics',full:'Full',compact:'Light',reload:'Changing this reloads the estate',
    camera:'Take a picture',keys:'Controls',credits:'Credits',
    k:[['W A S D','Walk or drive'],['Drag or arrows','Look'],['Shift','Run'],['Space','Jump, or handbrake'],['F','Get in or out'],['H','Horn'],
      ['M or Esc','Menu'],['V','See from above'],['P','Camera'],['T','Time of day'],['R','Rain'],
      ['Touch','Left thumb moves or steers, right thumb looks. Tap a car to get in.'],
      ['Gamepad','Sticks move and look. A jumps or brakes, B runs, Y gets in or out, triggers drive.']]},
  zh:{title:'菜单',map:'地图',you:'人物',set:'设置',resume:'继续',find:'搜索',here:'你在这里',spot:'这里',
    go:'去这里',mark:'设为目的地',unmark:'取消目的地',car:'从这里开车',air:'从空中看',
    away:m=>m<950?'距离 '+m+' 米':'距离 '+(m/1000).toFixed(1)+' 公里',outside:'这里在小区外面',none:'没有找到',clear:'清除搜索',
    mapLabel:'小区地图。方向键移动图钉。',time:'时间',times:['早晨','日落','夜晚','此刻'],rain:'下雨',live:'实时天气',
    liveNote:'向 Open-Meteo 查询小区固定坐标的天气，配合“此刻”使用。',liveSky:c=>'现在 '+c+'°C。',usual:'暂未收到数据。',sound:'声音',
    langLabel:'语言',lang:'English',quality:'画质',full:'高清',compact:'轻量',reload:'切换后会重新加载',
    camera:'拍照',keys:'操作',credits:'制作与来源',
    k:[['W A S D','行走或开车'],['拖动或方向键','环顾四周'],['Shift','奔跑'],['空格','跳跃或手刹'],['F','上下车'],['H','喇叭'],
      ['M 或 Esc','菜单'],['V','从空中看'],['P','拍照'],['T','时间'],['R','下雨'],
      ['触屏','左手拇指行走或转向，右手拇指环顾。点一下车就能上车。'],
      ['手柄','摇杆行走和环顾。A 跳跃或手刹，B 奔跑，Y 上下车，扳机开车。']]}
};
const tabs=['map','you','set'];
const icons={map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14',you:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1-4 4-6 8-6s7 2 8 6',
  set:'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5'};

export function pauseMenu({$,map,roads,people,lang,calm,budget,state,act,waypoint}){
  const root=$('pause'),q=s=>root.querySelector(s),T=k=>words[lang()==='zh'?'zh':'en'][k];
  const nav=q('.pzTabs'),panels=tabs.map(t=>q(`[data-panel=${t}]`));
  nav.innerHTML=tabs.map(t=>`<button type="button" role="tab" id="tab-${t}" data-tab="${t}" aria-controls="panel-${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[t]}"/></svg><span></span></button>`).join('');
  panels.forEach((p,i)=>{p.id='panel-'+tabs[i];p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','tab-'+tabs[i])});
  const canvas=q('canvas'),search=q('.qfFind input'),list=q('.qfList');
  let tab='map',pick=null,pane,places,note='',timer;
  const inset=()=>({l:16,r:16,t:76,b:canvas.clientHeight-q('.pzSpot').offsetTop+10});
  const shown=(p,s)=>p.dot===1&&s>.3||p.dot===2&&s>1.5;
  function marks(g,at,s){
    for(const p of places)if(shown(p,s)){const [a,b]=at(p.x,p.z);g.beginPath();g.arc(a,b,s>.5?4.5:3.2,0,7);g.fillStyle=ink.lamp;g.fill();g.lineWidth=1.5;g.strokeStyle='#10302a';g.stroke()}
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
    const s=(!map().inside||map().inside(x,z))&&act.resolve(x,z);
    if(!s){note=T('outside');clearTimeout(timer);timer=setTimeout(()=>{note='';caption()},2600);return caption()}
    take(s);
  }
  function take(p){note='';pick={...p};caption();pane.reveal(p.x,p.z);pane.draw()}
  function caption(){
    const {player,canCall}=state(),p=pick||player,where=act.describe(p.x,p.z,lang()),goal=waypoint.goal;
    const name=pick?.[lang()]||where.street||where.zone;
    q('.pzSpot strong').textContent=pick?name||T('spot'):T('here');
    q('.pzSpot small').textContent=note||(pick?T('away')(Math.round(Math.hypot(pick.x-player.x,pick.z-player.z))):name||'');
    $('pzGo').hidden=!pick;$('pzMark').hidden=!pick&&!goal;$('pzMark').textContent=T(pick?'mark':'unmark');
    $('pzCar').hidden=!!pick||!canCall;$('pzAir').hidden=!!pick||!!goal;
  }
  // Results lie over the map only while someone is searching.
  const searching=()=>!list.hidden;
  function fill(on=true){
    list.hidden=!on;q('.qfShut').hidden=!on;root.classList.toggle('searching',on);
    list.replaceChildren();if(!on)return;
    const found=findPlaces(places,search.value,state().player);
    for(const p of found){const b=document.createElement('button');b.type='button';if(p.hash)b.dataset.hash=p.hash;b.textContent=p[lang()];
      b.onclick=()=>{shut();take(p);pane.focus(p.x,p.z,Math.max(pane.scale,1.1));$('pzGo').focus({preventScroll:true})};list.append(b)}
    if(!found.length){const p=document.createElement('p');p.textContent=T('none');list.append(p)}
    list.scrollTop=0;
  }
  function shut(){search.value='';search.blur();fill(false)}
  function select(t,focus){
    tab=t;root.dataset.tab=t;shut();
    for(const b of nav.children){const on=b.dataset.tab===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus({preventScroll:true})}
    panels.forEach((p,i)=>{p.hidden=tabs[i]!==t;p.scrollTop=0});
    if(t==='map'){
      pane||=mapPane(canvas,{map:map(),lang,calm,budget,inset,marks,clear(w,h){
          const o=canvas.getBoundingClientRect(),{player}=state(),here=toScreen(pane.view,w,h,player.x,player.z);
          return [...[...root.querySelectorAll('.qfPlaces,.pzSpot')].map(e=>{const r=e.getBoundingClientRect();return [r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]}),
            [here[0]-20,here[1]-20,here[0]+20,here[1]+20]];
        },
        tap(x,z,s){
          if(searching())return shut();
          let best,near=18/s;for(const p of places)if(shown(p,s)){const d=Math.hypot(p.x-x,p.z-z);if(d<near){near=d;best=p}}best?take(best):drop(x,z);
        },
        nudge(dx,dz){const p=pick||state().player;drop(p.x+dx,p.z+dz)}});
      caption();pane.open();const {player}=state();pane.focus(player.x,player.z,1,true);
    }else pane?.close();
  }
  nav.onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)select(t)};
  const step=d=>select(tabs[(tabs.indexOf(tab)+d+tabs.length)%tabs.length],true);
  nav.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();step(d)}};
  root.addEventListener('keydown',e=>{
    root.classList.add('keys');
    // Escape leaves the search first, then the menu. Tab stays inside.
    if(e.key==='Escape'&&searching()){e.stopPropagation();shut();canvas.focus({preventScroll:true})}
  });
  // A tap on the street beside the menu goes back to it.
  root.addEventListener('pointerdown',e=>{if(e.target===root)e.preventDefault()});
  root.addEventListener('click',e=>{if(e.target===root)act.resume()});
  search.onfocus=search.oninput=()=>fill();
  search.onkeydown=e=>{const first=list.querySelector('button');if(e.key==='Enter'){e.preventDefault();if(search.value.trim())first?.click()}else if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}};
  q('.qfShut').onclick=shut;
  $('pzGo').onclick=()=>{const p=pick;pick=null;act.go(p)};
  $('pzMark').onclick=()=>{
    if(pick){
      const {player}=state();
      waypoint.set({x:pick.x,z:pick.z},player);pick=null;caption();
      // Show the whole way there.
      const all=[[player.x,player.z],...(waypoint.course||[[waypoint.goal.x,waypoint.goal.z]])],xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs),i=inset();
      pane.focus((l+r)/2,(t+b)/2,Math.min(2,(canvas.clientWidth-i.l-i.r-60)/(r-l+1),(canvas.clientHeight-i.t-i.b-60)/(b-t+1)));
    }else{waypoint.clear();caption()}
    pane.draw();
  };
  for(const [id,f] of [['pzCar','car'],['pzAir','air'],['pzCamera','camera'],['bLang','language'],['quality','quality']])$(id).onclick=()=>act[f]();
  for(const [id,f] of [['bRain','rain'],['sound','sound'],['bLive','live']])$(id).onclick=()=>{act[f]();update()};
  $('bLive').addEventListener('click',()=>setTimeout(update,2500));
  const times=[...q('.pzTime').children];
  times.forEach((b,i)=>{b.onclick=()=>{act.time(i);update()}});
  q('.pzTime').addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;
    e.preventDefault();const i=(state().time+d+times.length)%times.length;act.time(i);update();times[i].focus();
  });
  const cards=residentCards(q('.pzPeople'),people,{lang,chosen:state().resident,choose:id=>act.resident(id)});
  function update(){
    const s=state();
    root.setAttribute('aria-label',T('title'));$('resume').textContent=T('resume');
    [...nav.children].forEach(b=>{b.lastChild.textContent=T(b.dataset.tab)});
    for(const e of root.querySelectorAll('[data-w]'))e.textContent=T(e.dataset.w);
    search.placeholder=T('find');search.setAttribute('aria-label',T('find'));
    canvas.setAttribute('aria-label',T('mapLabel'));q('.qfShut').setAttribute('aria-label',T('clear'));
    times.forEach((b,i)=>{b.querySelector('span').textContent=T('times')[i]+(i===3&&s.clock?' '+s.clock:'');const on=s.time===i;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
    q('.pzTime').setAttribute('aria-label',T('time'));q('.pzPeople').setAttribute('aria-label',T('you'));
    $('bRain').setAttribute('aria-pressed',s.rain);$('sound').setAttribute('aria-pressed',s.sound);$('bLang').textContent=T('lang');
    $('bLive').setAttribute('aria-pressed',!!s.live);
    $('liveNote').textContent=!s.live?T('liveNote'):s.sky?.source==='live'?T('liveSky')(Math.round(s.sky.temp)):s.sky?T('usual'):T('liveNote')+' ';$('liveBy').hidden=!s.live;
    $('quality').parentElement.hidden=s.fixedQuality;$('quality').textContent=T(s.compact?'compact':'full');
    $('pzCamera').hidden=!s.canPhoto;
    q('.pzKeys').innerHTML=T('k').map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    cards.words();if(tab==='map'&&!root.hidden){caption();if(searching())fill();pane?.draw()}
  }
  // Gamepad: shoulders change page, B or Start goes back to the estate.
  let poll;const was=[];
  function pad(){
    const p=navigator.getGamepads?.().find?.(Boolean);if(!p)return;
    const hit=i=>{const on=!!p.buttons[i]?.pressed,o=was[i];was[i]=on;return on&&!o};
    if(hit(1)||hit(9))return act.resume();
    const d=(hit(5)?1:0)-(hit(4)?1:0);if(d)step(d);
    if(tab==='map'&&pane){
      const [a,b]=p.axes;if(Math.hypot(a,b)>.22){const o=pick||state().player;drop(o.x+a*14/pane.scale,o.z+b*14/pane.scale)}
      if(hit(0)&&pick)$('pzMark').click();
    }
  }
  return {
    open(t='map'){
      places||=allPlaces(roads);root.hidden=false;pick=null;note='';update();cards.set(state().resident);select(t);
      for(const d of root.querySelectorAll('details'))d.open=false;
      for(let i=0;i<17;i++)was[i]=true;poll=setInterval(pad,50);
    },
    close(){root.hidden=true;clearInterval(poll);pane?.close()},
    update
  };
}
