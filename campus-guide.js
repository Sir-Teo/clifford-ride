// The directory pairs related rooms with outdoor walks. A room is never
// presented as a navigable real floor plan. See docs/campus-grounds.md.
import {trailStart} from './school-trail.js';
import {showcaseStops} from './international-plan.js';
import {campusStops,groundStart} from './campus-grounds.js';
import {streetStops} from './campus-street.js';
import {schoolDirectory} from './school-directory.js';
import {sideline} from './school-sports-layout.js';
import {poolStop} from './school-pool-stand.js';
export const campusStart=hash=>groundStart(hash)||
  showcaseStops.find(s=>hash==='#showcase/'+s.id)||trailStart(hash);
// The west baselines and the tiled walk extend well beyond the
// 18 m proximity label at their respective camera starts.
export function campusArea(x,z){
  if(z>=sideline&&z<=-336.53&&x>=338.75&&x<=400.76)return 'sideline';
  if(z>=-388&&z<sideline&&x>=341&&x<=392)return 'southcourts';
  return poolStop(x,z);
}
export function nearestStop(x,z,includeBuses=true){
  if(x<224||x>406||z< -584||z>76)return;
  const area=campusArea(x,z);
  if(area)return groundStart('#campus/'+area);
  let dist=Infinity,stop;
  for(const s of campusStops){
    if(!includeBuses&&s.id==='coaches')continue;
    const d=(x-s.x)**2+(z-s.z)**2;
    if(d<dist){stop=s;dist=d}
  }
  return stop;
}

// Frame only a fresh photo start. A player who has already moved or
// looked around should be able to keep composing their own shot.
export function campusFrame(body,look){
  const s=nearestStop(body.x,body.z);
  if(s?.photo&&Math.hypot(body.x-s.x,body.z-s.z)<.12&&
    Math.cos(body.h-s.h)>.9997&&Math.abs(look.y)<.02)return s.photo;
}

const rooms=schoolDirectory.map(([id,en,zh])=>({id,en,zh}));
const sections=[campusStops,rooms,streetStops,showcaseStops];
const keys=['grounds','indoors','xueyuan','showcase'];
export function campusGuide({$,go,visit,endTrail}){
  document.body.append($('campusTemplate').content.cloneNode(true));
  const panel=$('campus'),list=$('campusList'),tabs=keys.map($);
  let zh,near,road,storey,walking;
  const title=(a,b)=>zh?b:a;
  function setTravelMode(on){
    walking=on;
    $('campusDirect').setAttribute('aria-pressed',String(!on));
    $('campusWalk').setAttribute('aria-pressed',String(on));
    $('campusCaption').textContent=on?
      title('Choose a room. Follow the gold line from Booth 28 through Gate 5.','选择教室后，从28号岗亭出发，沿金色路线穿过5号门。'):
      title('International Building · Walk out to the gallery to change floors. The room layout is estimated.','国际楼 · 从教室走到长廊，沿楼梯上下楼。教室位置为估计。');
  }
  $('campusDirect').onclick=()=>setTravelMode(false);
  $('campusWalk').onclick=()=>setTravelMode(true);
  $('endTrail').onclick=()=>{endTrail();panel.close()};
  function show(index){
    $('campusTrip').hidden=index!==3;
    if(index===3)setTravelMode(false);
    tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===index)));
    list.replaceChildren();
    const entries=sections[index];
    // One local sheet per tab. Address frames by directory order even
    // when the nearest entrances move to the top of the list.
    const path='./tex/campus-'+keys[index]+'.webp',rows=Math.ceil(entries.length/5);
    list.style.setProperty('--sheet','url("'+(globalThis.rideFiles?.[path]??path)+'")');
    list.style.setProperty('--rows',rows*100+'%');
    const order=index===2?[road?.id]:index===1?near.rooms:[near.id];
    const rank=s=>index===3?(s.storey===storey?0:100):order.includes(s.id)?order.indexOf(s.id):100;
    // Keep the road in geographic order from north to south.
    const choices=index>=2?entries:[...entries].sort((a,b)=>rank(a)-rank(b));
    for(const s of choices){
      const row=document.createElement('button');
      row.type='button';row.dataset.site=s.id;
      const name=document.createElement('span'),label=document.createElement('small');
      name.textContent=(index===3?s.id+' · ':'')+title(s.en,s.zh);label.textContent=title(s.zh,s.en);
      const still=document.createElement('span'),i=entries.indexOf(s);
      still.className='still';
      still.style.backgroundPosition=(25*(i%5))+'% '+(100*Math.floor(i/5)/(rows-1))+'%';
      row.append(still,name,label);
      if(rank(s)<100)row.classList.add('related');
      row.onclick=()=>{
        panel.close();
        if(index===1)visit(s.id);
        else go(index===3&&walking?trailStart('#walkto/'+s.id):s);
      };
      list.append(row);
    }
    list.scrollTop=0;
    if(index===2&&road||index===3&&storey!=null)list.querySelector('.related')?.scrollIntoView({block:'start'});
    if(index!==3)$('campusCaption').textContent=[
      title('Walk through the teal classroom door to reach the courtyard.','穿过低年级教室的青绿色大门，沿长廊走到中庭。'),
      title('Follow the exit arrow to leave. Room layouts and connections are estimated.','沿箭头走回出口。室内布局和楼栋连接为估计。'),
      title('960 m from Hongfu Road to the lake, north to south.','从鸿福路向南到湖边，全长约 960 米。')
    ][index];
  }
  tabs.forEach((t,i)=>t.onclick=()=>show(i));
  $('campusClose').onclick=()=>panel.close();
  // The close event is queued. Chromium can send the first movement
  // key to the old row before focus returns to the canvas.
  panel.addEventListener('close',()=>{if(!panel.open)$('view').focus({preventScroll:true})});
  panel.onkeydown=e=>{if(panel.open)e.stopPropagation()};
  return function open(lang,here,street,level,target){
    storey=level;
    near=here||campusStops[0];zh=lang==='zh';road=street;
    $('campusHeading').textContent=title('Clifford School','祈福英语实验学校');
    $('campusClose').setAttribute('aria-label',title('Close','关闭'));
    tabs[0].textContent=title('Grounds','校园')+' · '+campusStops.length;
    tabs[1].textContent=title('Rooms','室内')+' · '+rooms.length;
    tabs[2].textContent=title('Xueyuan Rd','学院路')+' · '+streetStops.length;
    tabs[3].textContent=title('Open Day','开放日')+' · '+showcaseStops.length;
    $('campusDirect').textContent=title('Start inside','直接进入');
    $('campusWalk').textContent=title('Walk from Xueyuan Rd','从学院路步行');
    $('campusTrip').setAttribute('aria-label',title('Starting point','出发点'));
    $('endTrail').hidden=!target;
    $('endTrail').textContent=title('End route','结束路线');
    panel.showModal();
    show(storey!=null?3:street?2:0);
  };
}
