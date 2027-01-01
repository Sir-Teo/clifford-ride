// The opening: the whole estate as a map, a few places to begin, a resident
// to be and one button. It opens as soon as the survey has arrived and keeps
// working while the streets are still being built behind it.
import {paintPin,toScreen,ink} from './estate-map.js';
import {mapPane} from './map-pane.js';
import {favourites,namedStarts,readStart,writeStart,readResident,writeResident} from './start-places.js';
import {residentCards} from './portraits.js';
import {residents as everyone} from './residents.js';

const text={
  en:{brand:'Clifford Estates',hint:'Tap where you want to start',who:'Who you are',go:'Start',wait:'One moment…',
    lang:'中文',map:'Map of the estate. Arrow keys move the pin, Enter starts.',spot:'This spot',outside:'That is outside the estate'},
  zh:{brand:'祈福新邨',hint:'点地图，选择从哪里开始',who:'你是谁',go:'开始',wait:'马上就好…',
    lang:'English',map:'小区地图。方向键移动图钉，回车键开始。',spot:'这里',outside:'这里在小区外面'}
};
const html=`<h1 class="screenReader"></h1><canvas class="qfMap" tabindex="0" role="application"></canvas>
<p class="qfHint" role="status"></p><button type="button" class="qfLang"></button>
<section class="qfSheet"><div class="qfFavourites"></div><div class="qfPeople"></div><button type="button" class="qfStart"><i></i><span></span></button></section>
<small class="qfCredit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></small>`;
const face='Outfit,"Noto Sans SC","PingFang SC",sans-serif';
// The chosen place is written on the map, beside its pin.
export function paintLabel(g,a,b,word){
  g.font='600 16px '+face;
  const w=g.measureText(word).width+24,x=Math.max(8,Math.min(g.canvas.clientWidth-w-8,a-w/2)),y=b-74;
  g.fillStyle=ink.lamp;g.beginPath();g.roundRect(x,y,w,32,16);g.fill();
  g.fillStyle='#10302a';g.textAlign='left';g.textBaseline='middle';g.fillText(word,x+12,y+17);
}

export function openStart({map,describe,resolve,onStart,onLanguage,residents=everyone,language='en',
  box,calm=false,budget,store=localStorage}){
  let lang=language==='zh'?'zh':'en',ready=false,going=false,done=false,level=0,touched=false,noticeTimer;
  const root=document.createElement('section'),T=k=>text[lang][k],q=s=>root.querySelector(s);
  root.id='startMap';root.innerHTML=html;
  const canvas=q('canvas'),go=q('.qfStart'),spots=[...favourites,...namedStarts()],saved=readStart(store,box);
  const known=spots.find(p=>p.hash===saved?.place);
  let pick=saved?{...saved,...known,hash:known?.hash}:{...favourites[0]};
  const people=residentCards(q('.qfPeople'),residents,{lang:()=>lang,chosen:saved?.resident||readResident(store)||residents[0].id});
  const chips=favourites.map(p=>{const b=document.createElement('button');b.type='button';b.onclick=()=>choose(p);q('.qfFavourites').append(b);return b});
  document.body.append(root);
  document.body.classList.add('starting');

  // The sheet lies along the bottom at every size.
  const inset=(w,h)=>({l:12,r:12,t:72,b:h-q('.qfSheet').offsetTop+12});
  const name=()=>{const w=describe(pick.x,pick.z,lang);return pick[lang]||w.street||w.zone||T('spot')};
  const pane=mapPane(canvas,{map,lang:()=>lang,calm,budget,inset,
    clear(w,h){
      const [a,b]=toScreen(pane.view,w,h,pick.x,pick.z),boxes=[...root.querySelectorAll('.qfHint,.qfLang,.qfSheet')].map(e=>{
        const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]});
      return [...boxes,[a-90,b-78,a+90,b+8]];
    },
    marks(g,at){
      const [a,b]=at(pick.x,pick.z);
      g.beginPath();g.ellipse(a,b,10,5,0,0,7);g.fillStyle='rgba(5,18,15,.5)';g.fill();
      paintPin(g,a,b,ink.pin,11);paintLabel(g,a,b,name());
    },
    tap(x,z,s){
      let best,near=18/s;
      for(const p of favourites){const d=Math.hypot(p.x-x,p.z-z);if(d<near){near=d;best=p}}
      best?choose(best):drop(x,z);
    },
    nudge(dx,dz){const [x,z]=pick.tapped||[pick.x,pick.z];drop(x+dx,z+dz)}
  });
  function drop(x,z){
    const s=(!map.inside||map.inside(x,z))&&resolve(x,z);
    if(!s)return hint(T('outside'));
    choose({x:s.x,z:s.z,h:s.h,tapped:[x,z]});
  }
  function choose(p){touched=true;pick={...p};hint();chosen();pane.reveal(p.x,p.z);pane.draw()}
  function chosen(){chips.forEach((b,i)=>b.setAttribute('aria-pressed',favourites[i].hash===pick.hash));canvas.setAttribute('aria-label',T('map')+' '+name())}
  function hint(warning){
    clearTimeout(noticeTimer);q('.qfHint').classList.toggle('warn',!!warning);
    q('.qfHint').textContent=warning||T('hint');
    if(warning)noticeTimer=setTimeout(hint,2600);
  }
  function words(){
    root.lang=lang==='zh'?'zh-CN':'en';root.setAttribute('aria-label',T('brand'));
    q('h1').textContent=T('brand');q('.qfLang').textContent=T('lang');
    q('.qfPeople').setAttribute('aria-label',T('who'));
    q('.qfStart span').textContent=T(going&&!ready?'wait':'go');
    chips.forEach((b,i)=>{b.textContent=favourites[i][lang]});
    people.words();hint();chosen();pane.draw();
  }
  q('.qfLang').onclick=()=>{lang=lang==='zh'?'en':'zh';onLanguage?.(lang);words()};
  go.onclick=begin;
  function begin(){
    if(done)return;
    going=true;root.classList.add('going');
    if(ready)leave();else q('.qfStart span').textContent=T('wait');
  }
  function stop(){
    done=true;clearInterval(padTimer);clearTimeout(noticeTimer);clearTimeout(resized.t);
    removeEventListener('keydown',keys,true);removeEventListener('resize',resized);
    document.body.classList.remove('starting');
  }
  function leave(){
    const choice={x:pick.x,z:pick.z,h:pick.h,place:pick.hash,resident:people.id};
    stop();writeStart(store,choice);writeResident(store,people.id);
    onStart(choice);
    root.classList.add('gone');root.inert=true;
    setTimeout(()=>{pane.close();root.remove()},calm?0:620);
  }
  // Nothing typed here may reach the game underneath.
  function keys(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    root.classList.add('keys');
    if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();begin()}
    if(!root.contains(e.target))e.stopImmediatePropagation();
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
    if(hit(0)||hit(9))begin();
  },50);
  const resized=()=>{clearTimeout(resized.t);resized.t=setTimeout(()=>pane.focus(pick.x,pick.z),160)};
  addEventListener('resize',resized);
  words();pane.open();
  // Open on the whole estate. A returning visitor drifts in to last time's pin.
  pane.fit(true);people.show();
  if(saved)setTimeout(()=>!touched&&!done&&pane.focus(pick.x,pick.z,.85),calm?0:500);
  go.focus({preventScroll:true});
  return {
    get active(){return !done},
    progress(p){level=Math.max(level,Math.min(1,p));go.style.setProperty('--load',level)},
    // Called once the game can take over. An early press goes straight away.
    ready(tools={}){
      if(done)return;
      if(tools.resolve)resolve=tools.resolve;
      if(tools.map){map=tools.map;pane.use(map)}
      ready=true;go.style.setProperty('--load',1);root.classList.add('ready');
      if(pick.tapped){const s=resolve(...pick.tapped);if(s)Object.assign(pick,s)}
      if(going)leave();
    }
  };
}
