// The directory pairs related rooms with outdoor walks. A room is never
// presented as a navigable real floor plan. See docs/campus-grounds.md.
import {campusStops} from './campus-grounds.js';
import {schoolDirectory} from './school-directory.js';
export const campusStart=hash=>hash==='#walkschool'?campusStops[0]:
  campusStops.find(s=>hash==='#campus/'+s.id);
export function nearestStop(x,z){
  if(x<224||x>406||z< -584||z>76)return;
  let dist=Infinity,stop;
  for(const s of campusStops){
    const d=(x-s.x)**2+(z-s.z)**2;
    if(d<dist){stop=s;dist=d}
  }
  return stop;
}
export function campusGuide({$,go,visit}){
  document.body.append($('campusTemplate').content.cloneNode(true));
  const panel=$('campus'),list=$('campusList'),tabs=[$('grounds'),$('indoors')];
  let zh,near,indoor;
  const title=(a,b)=>zh?b:a;
  function show(rooms){
    indoor=rooms;
    tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===+rooms)));
    list.replaceChildren();
    const entries=rooms?schoolDirectory.map(([id,en,zh])=>({id,en,zh})):campusStops;
    const order=rooms?near.rooms:[near.id];
    const rank=s=>order.includes(s.id)?order.indexOf(s.id):100;
    for(const s of [...entries].sort((a,b)=>rank(a)-rank(b))){
      const row=document.createElement('button');
      row.type='button';row.dataset.site=s.id;
      const name=document.createElement('span'),label=document.createElement('small');
      name.textContent=title(s.en,s.zh);label.textContent=title(s.zh,s.en);
      row.append(name,label);
      if(rank(s)<100)row.classList.add('related');
      row.onclick=()=>{
        panel.close();
        if(indoor)visit(s.id);
        else go(s);
      };
      list.append(row);
    }
    list.scrollTop=0;
    $('campusCaption').textContent=rooms?
      title('Room layouts and their links to buildings are estimates.','室内布局和房间所属楼栋为估计。'):
      title('Choose a place to start walking. The teal classroom door is open at Lower Elementary.',
        '选择步行起点。低年级教学楼的青绿色教室门开着。');
  }
  tabs[0].onclick=()=>show(false);tabs[1].onclick=()=>show(true);
  $('campusClose').onclick=()=>panel.close();
  panel.addEventListener('close',()=>{if(!$('schoolTour')?.open)$('view').focus({preventScroll:true})});
  panel.onkeydown=e=>e.stopPropagation();
  return function open(lang,here,rooms=false){
    near=here||campusStops[0];zh=lang==='zh';
    $('campusHeading').textContent=title('Clifford School','祈福英语实验学校');
    $('campusClose').setAttribute('aria-label',title('Close','关闭'));
    tabs[0].textContent=title('Grounds','校园')+' · '+campusStops.length;
    tabs[1].textContent=title('Rooms','室内')+' · '+schoolDirectory.length;
    show(rooms);
    panel.showModal();
  };
}
