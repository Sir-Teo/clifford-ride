// Switch the existing canvas to a single indoor scene. The bike, time of
// day and camera stay exactly where the player left them on 学院路.
import {PerspectiveCamera} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {makeClassroom,classViews} from './school-classroom.js';
import {makeLibrary,libraryViews} from './school-library.js';
import {makeMusic,musicViews} from './school-music.js';
import {makeComputers,computerViews} from './school-computers.js';
import {makeCafeteria,cafeViews} from './school-cafeteria.js';
import {makeGym,gymViews} from './school-gym.js';
import {makeSchoolGarden,gardenViews} from './school-garden.js';
import {makeBadminton,hallViews} from './school-badminton.js';

export const schoolRooms=[
  ['classroom','Upper Elementary classroom','高年级教室',makeClassroom,classViews],
  ['library','Lower Elementary library','低年级图书馆',makeLibrary,libraryViews],
  ['music','Music room','音乐教室',makeMusic,musicViews],
  ['computers','Computer room','电脑室',makeComputers,computerViews],
  ['cafeteria','Student cafeteria','学生餐厅',makeCafeteria,cafeViews],
  ['garden','Courtyard garden','庭院花园',makeSchoolGarden,gardenViews],
  ['gym','Lower Elementary gym','低年级体育馆',makeGym,gymViews],
  ['hall','Badminton hall','羽毛球馆',makeBadminton,hallViews]
];
export function schoolLink(hash){
  const parts=/^#school\/([a-z]+)(?:\/([1-9]\d?))?$/.exec(hash);
  if(!parts)return;
  const i=schoolRooms.findIndex(r=>r[0]===parts[1]),j=Number(parts[2]||1)-1;
  if(i>=0&&j<schoolRooms[i][4].length)return [i,j];
}

export function schoolTour({$,PO,compact,bookmark,resetInput,language,sound}){
  document.body.append($('roomTemplate').content.cloneNode(true));
  const dialog=$('schoolTour'),select=$('roomName'),close=$('leaveRoom'),drag=$('roomDrag');
  const camera=new PerspectiveCamera(59,1,.035,91);
  const fingers=new Map();
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const rad=Math.PI/180;
  let current,room,index=-1,view=0,yaw,pitch,lens,dirty=false,previous;
  const title=(en,zh)=>language()==='zh'?zh:en;
  function step(j){
    const list=room[4];
    view=(j+list.length)%list.length;
    const [x,y,z,a,b,fov]=list[view];
    camera.position.set(x,y,z);
    yaw=a;pitch=b;lens=fov;
    dirty=true;
    $('viewNumber').textContent=(view+1)+' / '+list.length;
    bookmark('#school/'+room[0]+(view?'/'+(view+1):''));
  }
  function choose(i,j=0){
    if(i!==index){
      current?.dispose();
      room=schoolRooms[i];
      current=makeSchoolRoom(room[3],compact);
      index=i;
      select.selectedIndex=i;
    }
    step(j);
  }
  function open(i=0,j=0){
    if(dialog.open)return;
    previous=schoolLink(location.hash)?'#courtyard':location.hash;
    resetInput();
    select.replaceChildren(...schoolRooms.map(([key,en,zh])=>new Option(title(en,zh),key)));
    select.setAttribute('aria-label',title('Choose a room','切换房间'));
    $('roomSchool').textContent=title('Clifford School','祈福英语实验学校');
    $('schoolNote').textContent=title('Reconstructed from school photos · Layout estimated','根据校方照片复原 · 布局为估计');
    $('roomHelp').textContent=title('Drag to look around','拖动环顾四周');
    drag.setAttribute('aria-label',title('Drag or use arrow keys to look around. Press W or S to change viewpoint.',
      '拖动或用方向键环顾，按 W 或 S 切换视角'));
    for(const [id,en,zh] of [['prevRoomView','Previous viewpoint','上一个视角'],['nextRoomView','Next viewpoint','下一个视角'],
      ['resetRoom','Reset view','复位'],['leaveRoom','Exit tour','退出参观']]){
      const el=$(id);el.title=title(en,zh);el.setAttribute('aria-label',el.title);
    }
    choose(i,j);
    sound(false);dialog.showModal();
    drag.focus({preventScroll:true});
  }
  function leave(){
    if(!dialog.open)return;
    dialog.close();sound(true);
    current.dispose();
    current=room=null;index=-1;
    fingers.clear();
    resetInput();bookmark(previous);
    $('view').focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();leave()};
  select.onchange=()=>choose(select.selectedIndex);
  $('nextRoomView').onclick=()=>step(view+1);
  $('prevRoomView').onclick=()=>step(view-1);
  $('resetRoom').onclick=()=>step(view);
  close.onclick=leave;
  function turn(dx,dy,zoom=1){
    yaw+=dx;pitch=clamp(pitch+dy,-85,85);
    lens=clamp(lens*zoom,27,88);
    dirty=true;
  }
  dialog.onkeydown=e=>{
    if(e.target===select||e.ctrlKey||e.metaKey||e.altKey)return;
    switch(e.key){
      case 'ArrowLeft':turn(-5,0);break;
      case 'ArrowRight':turn(5,0);break;
      case 'ArrowUp':turn(0,4);break;
      case 'ArrowDown':turn(0,-4);break;
      case 'w':case 'W':step(view+1);break;
      case 's':case 'S':step(view-1);break;
      case '+':case '=':turn(0,0,.9);break;
      case '-':turn(0,0,1.1);break;
      case 'Home':step(view);break;
      default:return;
    }
    e.preventDefault();
  };
  drag.onpointerdown=e=>{
    if(e.button!==0)return;
    drag.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  const distance=()=>{
    const [[x,y],[a,b]]=[...fingers.values()];
    return Math.max(2,Math.hypot(x-a,y-b));
  };
  drag.onpointermove=e=>{
    const t=fingers.get(e.pointerId);
    if(!t)return;
    const d=fingers.size===2?distance():0;
    const [x,y]=t;
    t[0]=e.clientX;t[1]=e.clientY;
    const scale=lens/Math.min(innerHeight,innerWidth);
    if(d)turn(0,0,d/distance());
    else turn((x-t[0])*scale,(t[1]-y)*scale);
  };
  drag.onlostpointercapture=drag.onpointercancel=drag.onpointerup=e=>fingers.delete(e.pointerId);
  drag.onwheel=e=>{
    e.preventDefault();
    turn(0,0,Math.exp(clamp(e.deltaY,-200,200)*.0015));
  };
  return {open,get active(){return dialog.open},resize(){dirty=true},render(){
    if(!dirty)return;
    dirty=false;
    camera.aspect=innerWidth/innerHeight;
    camera.rotation.set(pitch*rad,-yaw*rad,0,'YXZ');
    camera.fov=Math.min(99,lens/Math.min(1,Math.sqrt(camera.aspect)));
    camera.updateProjectionMatrix();

    PO.renderRoom(current.scene,camera);
  }};
}
