// The opening: the whole estate as a map, a place to begin and a resident
// to be. It opens as soon as the survey has arrived and keeps working while
// the streets are still being built behind it.
import {paintPin,ink} from './estate-map.js';
import {mapPane} from './map-pane.js';
import {placeGroups,findPlaces,readStart,writeStart,readResident,writeResident} from './start-places.js';
import {residentCards} from './portraits.js';
import {residents as everyone} from './residents.js';

const text={
  en:{brand:'Clifford Estates',sub:'Panyu, Guangzhou',where:'Where to?',find:'Find a street, school or garden',
    who:'Who will you be?',go:'Set off',again:'Continue',air:'Aerial view',zoomIn:'Zoom in',zoomOut:'Zoom out',all:'Whole estate',
    lang:'中文',langName:'中文',map:'Map of the estate. Use the arrow keys to move the pin and Enter to set off.',
    spot:'Dropped pin',near:'near ',none:'No place by that name',outside:'That is outside the estate. Pick a spot inside the lamplit line.',
    far:m=>m+' m to the nearest way in',list:'Places',close:'Close places',building:'Building the streets',wait:'Going as soon as the streets are ready',ready:'Ready',
    last:'Last time',hint:'Tap anywhere on the map'},
  zh:{brand:'祈福新邨',sub:'广州 · 番禺',where:'从哪里开始？',find:'搜索街道、学校或花园',
    who:'你是谁？',go:'出发',again:'继续',air:'俯瞰',zoomIn:'放大',zoomOut:'缩小',all:'看全图',
    lang:'EN',langName:'English',map:'小区地图。方向键移动图钉，回车键出发。',
    spot:'选定位置',near:'靠近',none:'没有找到这个地点',outside:'这里在小区外面。请在灯光线以内选择。',
    far:m=>'离最近的入口 '+m+' 米',list:'地点',close:'关闭地点',building:'正在铺设街道',wait:'街道铺好后马上出发',ready:'准备好了',
    last:'上次',hint:'点地图上任意位置'}
};
const mark=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3a21 21 0 1 1 0 42 21 21 0 0 1 0-42Z" fill="#0f7a6c"/><path d="M7 31 17 17l7 7 7-7 10 14" fill="none" stroke="#ffcf7a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 36h24" stroke="#fff6e2" stroke-width="3" stroke-linecap="round"/></svg>`;
const html=`<canvas class="qfMap" tabindex="0" role="application"></canvas>
<header class="qfBrand">${mark}<div><h1></h1><p></p></div></header>
<button type="button" class="qfRound qfLang"></button>
<div class="qfZoom"><button type="button" data-z="in">+</button><button type="button" data-z="out">−</button><button type="button" data-z="all"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
<section class="qfPlaces"><div class="qfFind"><input type="search" autocomplete="off" autocorrect="off" enterkeyhint="search"><button type="button" class="qfShut">×</button></div><div class="qfList"></div></section>
<section class="qfSheet"><div class="qfWhere"><div><small></small><strong aria-live="polite"></strong><span></span></div><button type="button" class="qfOpen"></button></div>
<h2></h2><div class="qfPeople"></div><p class="qfRole" aria-hidden="true"></p>
<div class="qfGo"><button type="button" class="qfAir"></button><button type="button" class="qfStart"><i></i><span></span></button></div>
<p class="qfLoad" role="status"></p></section>
<small class="qfCredit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></small>`;

export function openStart({map,describe,resolve,onStart,onLanguage,residents=everyone,language='en',
  box,calm=false,budget,store=localStorage,places=placeGroups()}){
  let lang=language==='zh'?'zh':'en',ready=false,going=false,done=false,level=0,touched=false;
  const root=document.createElement('section');
  root.id='startMap';root.innerHTML=html;
  const q=s=>root.querySelector(s),T=k=>text[lang][k];
  const canvas=q('canvas'),list=q('.qfList'),search=q('input'),go=q('.qfStart');
  const all=places.flatMap(g=>g.places),saved=readStart(store,box);
  const byHash=h=>all.find(p=>p.hash===h);
  const named=byHash(saved?.place);
  let pick=saved?{...saved,...(named||{}),hash:named?.hash}:{...byHash('#schoolcourt')};
  const people=residentCards(q('.qfPeople'),residents,{lang:()=>lang,chosen:saved?.resident||readResident(store)||residents[0].id,
    choose(){touched=true;caption()}});
  document.body.append(root);
  document.body.classList.add('starting');

  const size=()=>innerWidth>=900&&innerHeight>=560?'wide':innerWidth>innerHeight?'low':'tall';
  const inset=(w,h)=>({wide:{l:384,r:20,t:30,b:250},low:{l:10,r:Math.min(372,w*.5),t:12,b:12},
    tall:{l:10,r:10,t:84,b:Math.min(360,h*.47)}})[size()];
  const pane=mapPane(canvas,{map,lang:()=>lang,calm,budget,inset,
    clear(w,h){
      const p=[...root.querySelectorAll('.qfBrand,.qfSheet,.qfZoom,.qfLang'+(size()==='wide'?',.qfPlaces':''))];
      return p.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}).filter(r=>r[2]>r[0]);
    },
    marks(g,at,s){
      if(s>.16)for(const p of all){
        const [a,b]=at(p.x,p.z);
        g.beginPath();g.arc(a,b,p.hash===pick.hash?0:s>.5?4.5:3.2,0,7);g.fillStyle=ink.lamp;g.fill();
        g.lineWidth=1.5;g.strokeStyle='#10302a';g.stroke();
      }
      const [a,b]=at(pick.x,pick.z);
      if(pick.tapped){
        const [c,d]=at(...pick.tapped);
        if(Math.hypot(c-a,d-b)>6){g.setLineDash([4,5]);g.lineWidth=2;g.strokeStyle='#fff6e2';g.beginPath();g.moveTo(c,d);g.lineTo(a,b);g.stroke();g.setLineDash([])}
      }
      g.beginPath();g.ellipse(a,b,10,5,0,0,7);g.fillStyle='rgba(5,18,15,.5)';g.fill();
      paintPin(g,a,b,ink.pin,11);
    },
    tap(x,z,s){
      // A dot is small. Give a thumb 20 px around each one.
      let best,near=20/s;
      if(s>.16)for(const p of all){const d=Math.hypot(p.x-x,p.z-z);if(d<near){near=d;best=p}}
      best?choose(best):drop(x,z);
    },
    nudge(dx,dz){const [x,z]=pick.tapped||[pick.x,pick.z];drop(x+dx,z+dz)}
  });
  function drop(x,z){
    if(map.inside&&!map.inside(x,z)){note(T('outside'));return}
    const s=resolve(x,z);
    if(!s){note(T('outside'));return}
    touched=true;note('');
    pick={x:s.x,z:s.z,h:s.h,tapped:[x,z]};
    caption();pane.reveal(pick.x,pick.z);pane.draw();
  }
  function choose(p,fly){
    touched=true;note('');pick={...p};
    caption();
    if(fly)pane.focus(p.x,p.z,Math.max(pane.scale,1.15));else pane.reveal(p.x,p.z);
    pane.draw();
  }
  // Between two neighbourhoods, say which one is closer.
  function nearZone(){
    let best='',near=420;
    for(const z of map.zones){const d=Math.hypot(z.x-pick.x,z.z-pick.z);if(d<near){near=d;best=T('near')+z[lang]}}
    return best;
  }
  let notice='',noticeTimer;
  function note(s){
    notice=s;clearTimeout(noticeTimer);
    if(s)noticeTimer=setTimeout(()=>{notice='';caption()},4200);
    caption();
  }
  function caption(){
    const where=describe(pick.x,pick.z,lang);
    q('.qfWhere small').textContent=saved&&!touched?T('last'):T('where');
    q('.qfWhere strong').textContent=pick.hash?pick[lang].replace(' ·','\u00a0·'):where.street||where.zone||T('spot');
    const away=pick.tapped?Math.round(Math.hypot(pick.tapped[0]-pick.x,pick.tapped[1]-pick.z)):0;
    q('.qfWhere span').textContent=notice||(away>12?T('far')(away):(pick.hash||where.street)&&where.zone&&where.zone!==pick[lang]?where.zone:!where.zone&&nearZone()||T('hint'));
    q('.qfWhere').classList.toggle('warn',!!notice);
    const who=residents.find(r=>r.id===people.id);
    q('.qfRole').textContent=(who?.role?.[lang]||'');
    q('.qfStart span').textContent=saved&&!touched?T('again'):T('go');
    q('.qfLoad').textContent=ready?'':going?T('wait'):T('building')+' · '+Math.round(level*100)+'%';
    for(const b of list.querySelectorAll('button[data-hash]'))b.toggleAttribute('aria-current',b.dataset.hash===pick.hash);

  }
  let opened=new Set([places[0].id]);
  function fill(){
    const found=findPlaces(places,search.value),asking=!!search.value.trim();
    list.replaceChildren();
    for(const g of found){
      const d=document.createElement('details'),s=document.createElement('summary'),n=document.createElement('small');
      n.textContent=g.places.length;s.append(g[lang],n);d.append(s);
      d.open=asking||opened.has(g.id);
      d.ontoggle=()=>{if(!search.value.trim())d.open?opened.add(g.id):opened.delete(g.id)};
      for(const p of g.places){
        const b=document.createElement('button');
        b.type='button';b.dataset.hash=p.hash;
        b.textContent=p[lang];
        b.onclick=()=>{choose(p,true);if(size()!=='wide')shelf(false,true)};
        d.append(b);
      }
      list.append(d);
    }
    if(!found.length){const p=document.createElement('p');p.textContent=T('none');list.append(p)}
  }
  function shelf(on,back){
    root.classList.toggle('listing',on);
    q('.qfOpen').setAttribute('aria-expanded',on);
    // Focus in the field would raise a phone's keyboard over the list.
    if(on)(matchMedia('(pointer:coarse)').matches?q('.qfShut'):search).focus({preventScroll:true});
    else if(back)q('.qfOpen').focus({preventScroll:true});
    pane.draw();
  }
  function words(){
    root.lang=lang==='zh'?'zh-CN':'en';
    q('h1').textContent=T('brand');q('.qfBrand p').textContent=T('sub');
    q('.qfLang').textContent=T('lang');q('.qfLang').setAttribute('aria-label',T('langName'));
    q('h2').textContent=T('who');q('.qfPeople').setAttribute('aria-label',T('who'));
    q('.qfAir').textContent=T('air');q('.qfOpen').textContent=T('list');
    search.placeholder=T('find');search.setAttribute('aria-label',T('find'));
    q('.qfShut').setAttribute('aria-label',T('close'));
    canvas.setAttribute('aria-label',T('map'));root.setAttribute('aria-label',T('brand'));
    for(const [k,n] of [['in','zoomIn'],['out','zoomOut'],['all','all']]){const b=q(`[data-z=${k}]`);b.title=T(n);b.setAttribute('aria-label',T(n))}
    people.words();fill();caption();pane.draw();
  }
  q('.qfLang').onclick=()=>{lang=lang==='zh'?'en':'zh';onLanguage?.(lang);words()};
  q('.qfOpen').onclick=()=>shelf(true);
  q('.qfShut').onclick=()=>{if(search.value){search.value='';fill();search.focus()}else shelf(false,true)};
  search.oninput=fill;
  q('.qfZoom').onclick=e=>{const k=e.target.closest('button')?.dataset.z;if(k==='all')pane.fit();else if(k)pane.zoom(k==='in'?1.6:1/1.6)};
  q('.qfAir').onclick=()=>begin(true);
  go.onclick=()=>begin(false);
  let air=false;
  function begin(above){
    if(done)return;
    air=above;going=true;caption();
    root.classList.add('going');
    if(ready)leave();
  }
  function leave(){
    done=true;
    const choice={x:pick.x,z:pick.z,h:pick.h,place:pick.hash,resident:people.id};
    if(!air)writeStart(store,choice);
    writeResident(store,people.id);
    clearInterval(padTimer);removeEventListener('keydown',keys,true);removeEventListener('resize',resized);
    document.body.classList.remove('starting');
    onStart(air?{air:true,resident:people.id}:choice);
    root.classList.add('gone');root.inert=true;
    setTimeout(()=>{pane.close();root.remove()},calm?0:620);
  }
  // Nothing typed here may reach the game underneath.
  function keys(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    root.classList.add('keys');
    if(e.key==='Escape'){if(root.classList.contains('listing'))shelf(false,true);e.preventDefault()}
    else if(e.key==='Enter'&&e.target===canvas){e.preventDefault();begin(false)}
    else if(e.key==='/'&&e.target!==search){e.preventDefault();size()==='wide'?search.focus():shelf(true)}
    if(!root.contains(e.target)||e.key==='Escape')e.stopImmediatePropagation();
  }
  addEventListener('keydown',keys,true);
  root.addEventListener('keydown',e=>e.stopPropagation());
  // Gamepad: stick moves the pin, shoulders change resident, triggers zoom.
  const held=[];
  const padTimer=setInterval(()=>{
    const p=navigator.getGamepads?.().find?.(Boolean);if(!p||document.hidden)return;
    const hit=i=>{const on=!!p.buttons[i]?.pressed,was=held[i];held[i]=on;return on&&!was};
    const [a,b]=p.axes,r=Math.hypot(a,b);
    if(r>.22){const k=r*13/pane.scale;const [x,z]=pick.tapped||[pick.x,pick.z];drop(x+a*k,z+b*k)}
    const z=(p.buttons[7]?.value||0)-(p.buttons[6]?.value||0);if(Math.abs(z)>.1)pane.zoom(1+z*.06);
    if(hit(4))people.step(-1,false);if(hit(5))people.step(1,false);
    if(hit(0)||hit(9))begin(false);
  },50);
  const resized=()=>{clearTimeout(resized.t);resized.t=setTimeout(()=>pane.focus(pick.x,pick.z),160)};
  addEventListener('resize',resized);
  words();pane.open();
  // Open on the whole estate. A returning visitor drifts in to last time's pin.
  pane.fit(true);
  if(saved)setTimeout(()=>!touched&&pane.focus(pick.x,pick.z,.85),calm?0:500);
  (size()==='wide'?canvas:go).focus({preventScroll:true});
  return {
    get active(){return !done},
    get language(){return lang},
    progress(p){level=Math.max(level,Math.min(1,p));go.style.setProperty('--load',level);caption()},
    // Called once the game can take over. An early press goes straight away.
    ready(tools={}){
      if(tools.resolve)resolve=tools.resolve;
      if(tools.map){map=tools.map;pane.use(map)}
      ready=true;level=1;go.style.setProperty('--load',1);root.classList.add('ready');caption();
      if(pick.tapped){const s=resolve(...pick.tapped);if(s)Object.assign(pick,s)}
      if(going)leave();
    },
    close(){if(done)return;done=true;clearInterval(padTimer);removeEventListener('keydown',keys,true);removeEventListener('resize',resized);
      document.body.classList.remove('starting');pane.close();root.remove()}
  };
}
