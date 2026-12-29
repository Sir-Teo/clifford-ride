// Switch the existing canvas to a single indoor scene. The outdoor position, time of
// day and camera stay exactly where the player left them on 学院路.
import {PerspectiveCamera} from './lib/three.module.min.js';
import {schoolDirectory} from './school-directory.js';
import {roomFilms,setFilmSource} from './school-film-links.js';
import {walkLevels,walkingStart} from './school-walk.js';
import {makeSchoolRoom} from './school-room.js';
import {makeClassroom,classViews} from './school-classroom.js';
import {makeLibrary,libraryViews} from './school-library.js';
import {makeMusic,musicViews} from './school-music.js';
import {makeComputers,computerViews} from './school-computers.js';
import {makeCafeteria,cafeViews} from './school-cafeteria.js';
import {makeGym,gymViews} from './school-gym.js';
import {makeSchoolGarden,gardenViews} from './school-garden.js';
import {makeArena,arenaViews} from './school-arena.js';
import {makeBadminton,hallViews} from './school-badminton.js';

import {makeCalligraphy,calligraphyViews} from './school-calligraphy.js';
import {makeStage,stageViews} from './school-stage.js';
import {makeScience,scienceViews} from './school-science.js';
import {makeAtrium,atriumViews} from './school-atrium.js';
import {makeStacks,stackViews} from './school-stacks.js';
import {makeLowerRoom,lowerViews} from './school-lower-room.js';
import {makeClinic,clinicViews} from './school-clinic.js';
import {makeTheatreRoom,theatreViews} from './school-theatre-room.js';
import {makeSecondary,secondaryViews} from './school-secondary.js';
import {makeDrama,dramaViews} from './school-drama.js';
import {makeRobotics,roboticsViews} from './school-robotics.js';
import {makeBoarding,boardingViews} from './school-boarding.js';

import {makeFitness,fitnessViews} from './school-fitness.js';
import {makeLab,labViews} from './school-optics.js';
import {makeArt,makeMaker,artViews,makerViews} from './school-studios.js';
import {makeDining,diningViews} from './school-dining.js';
import {makeDance,danceViews} from './school-dance.js';
import {followCamera,roomStart,locomotion} from './third-person.js';

const spaces={
  dance:[makeDance,danceViews],
  dining:[makeDining,diningViews],
  fitness:[makeFitness,fitnessViews],
  lab:[makeLab,labViews],
  art:[makeArt,artViews],
  maker:[makeMaker,makerViews],
  classroom:[makeClassroom,classViews],
  lower:[makeLowerRoom,lowerViews],
  stacks:[makeStacks,stackViews],
  library:[makeLibrary,libraryViews],
  music:[makeMusic,musicViews],
  computers:[makeComputers,computerViews],
  calligraphy:[makeCalligraphy,calligraphyViews],
  atrium:[makeAtrium,atriumViews],
  stage:[makeStage,stageViews],
  science:[makeScience,scienceViews],
  theatre:[makeTheatreRoom,theatreViews],
  cafeteria:[makeCafeteria,cafeViews],
  clinic:[makeClinic,clinicViews],
  boarding:[makeBoarding,boardingViews],
  secondary:[makeSecondary,secondaryViews],
  drama:[makeDrama,dramaViews],
  robotics:[makeRobotics,roboticsViews],
  garden:[makeSchoolGarden,gardenViews],
  gym:[makeGym,gymViews],
  arena:[makeArena,arenaViews],
  hall:[makeBadminton,hallViews]
};
export const schoolRooms=schoolDirectory.map(([id,en,zh])=>[id,en,zh,...spaces[id]]);
export function schoolLink(hash){
  const parts=/^#school\/([a-z]+)(?:\/([1-9]\d?))?$/.exec(hash);
  if(!parts)return;
  const i=schoolRooms.findIndex(r=>r[0]===parts[1]),j=Number(parts[2]||1)-1;
  if(i>=0&&j<schoolRooms[i][4].length)return [i,j];
}

export function schoolTour({$,PO,compact,avatar,bookmark,resetInput,language,sound,wake,onLeave}){
  if(!$('schoolTour'))document.body.append($('roomTemplate').content.cloneNode(true));
  const dialog=$('schoolTour'),select=$('roomName'),close=$('leaveRoom'),drag=$('roomDrag');
  const camera=new PerspectiveCamera(59,1,.035,91);
  const fingers=new Map();
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const rad=Math.PI/180;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let current,room,index=-1,view=0,yaw,pitch,lens,dirty=false,previous;
  const title=(en,zh)=>language()==='zh'?zh:en;
  const stick=$('roomStick'),walk=$('roomWalk'),keys=new Set();
  let entrance,floor,contact,forward=0,side=0,previousFrame=0;
  let outdoor,walker;
  const follow=followCamera((x,z)=>floor.clear(x,z)),travel=locomotion();
  function stopMotion(){
    travel.reset();
    keys.clear();
    forward=side=previousFrame=0;
    contact=null;
    stick.lastElementChild.style.transform='';
  }
  function walking(active){
    stopMotion();
    if(outdoor){
      outdoor.add(avatar.root);
      outdoor=walker=null;
    }
    floor=active;
    stick.hidden=!active;
    walk.setAttribute('aria-pressed',String(!!active));
    walk.textContent=active?title('Back','返回'):title('Walk','步行');
    walk.title=active?title('Return to viewpoint (F)','回到原视角 (F)'):title('Walk around (F)','自由步行 (F)');
    $('roomHelp').textContent=active?title('Stick or WASD','摇杆或 WASD'):title('Drag to look around','拖动环顾四周');
  }
  walk.onclick=()=>{
    if(floor)return step(view);
    // Start inside the clear side aisle, facing the front of the class.
    // The middle gallery needs a wider angle to fit the rail and the court.
    let anchor=entrance;
    if(avatar&&view===0&&entrance){
      const opening=room[0]==='classroom'?[-3.8,5.4,11,-2,64]:
        room[0]==='atrium'?[-9.08,-6.64,158,1,73]:null;
      if(opening&&entrance.floor.safe(opening[0],opening[1])){
        const [x,z]=opening;
        anchor={...entrance,x,z};
        yaw=opening[2];pitch=opening[3];lens=opening[4];
      }
    }
    const start=avatar&&anchor?roomStart(anchor,yaw*rad):anchor;
    if(!start)return;
    camera.position.set(start.x,start.y,start.z);
    walking(start.floor);
    if(avatar){
      outdoor=avatar.root.parent;
      current.scene.add(avatar.root);
      avatar.root.visible=true;
      walker={x:start.x,y:start.floor.y,z:start.z,h:yaw*rad,dx:0,dz:0};
      follow.reset(walker.h);
    }
    pitch=clamp(pitch,-9,9);
    lens=Math.max(lens,60);
    drag.focus({preventScroll:true});
    dirty=true;wake?.();
  };
  function steer(e){
    if(!floor||e.pointerId!==contact)return;
    const rect=stick.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2;
    const norm=Math.max(36,Math.hypot(x,z));
    side=x/norm;forward=-z/norm;
    stick.lastElementChild.style.transform='translate('+(36*side)+'px,'+(-36*forward)+'px)';
    wake?.();
  }
  stick.onpointerdown=e=>{
    if(contact!=null||!floor||e.button!==0)return;
    e.preventDefault();
    stick.setPointerCapture(e.pointerId);
    contact=e.pointerId;steer(e);
  };
  stick.onpointermove=steer;
  stick.onpointerup=stick.onlostpointercapture=stick.onpointercancel=e=>{
    if(contact===e.pointerId)stopMotion();
  };
  dialog.onkeyup=e=>keys.delete(e.key.toLowerCase());
  dialog.onfocusout=stopMotion;
  function move(heading){
    if(!floor)return;
    const dx=side+keys.has('d')-keys.has('a');
    const dz=forward+keys.has('w')-keys.has('s');
    if(!walker&&!dx&&!dz){travel.reset();previousFrame=0;return}
    const now=performance.now();
    const dt=previousFrame?Math.min(.08,(now-previousFrame)*.001):1/60;
    previousFrame=now;
    const pos=walker||camera.position,{x,z}=pos;
    const velocity=travel.move(heading*rad,dx,dz,keys.has('shift'),dt);
    if(floor.move(pos,velocity.dx*dt,velocity.dz*dt))dirty=true;
    if(walker){
      walker.h=heading*rad;walker.dx=pos.x-x;walker.dz=pos.z-z;
      const moved=Math.hypot(pos.x-x,pos.z-z);
      const view=follow.follow(walker,dt,moved,true,{y:pitch*rad},camera.aspect,1,0,calm);
      avatar.update(pos.x,floor.y,pos.z,view.heading,moved,dt,view.fade);
      camera.position.set(view.x,view.y,view.z);
      camera.rotation.set(view.pitch,-view.yaw,0,'YXZ');
      dirty=true;
    }
    wake?.();
  }
  function step(j){
    walking(null);
    const list=room[4];
    view=(j+list.length)%list.length;
    const [x,y,z,a,b,fov]=list[view];
    camera.position.set(x,y,z);
    entrance=walkingStart(current.floors,list[view]);
    walk.hidden=!entrance;
    yaw=a;pitch=b;lens=fov;
    dirty=true;wake?.();
    $('viewNumber').textContent=(view+1)+' / '+list.length;
    const source=roomFilms[room[0]]?.[view+1];
    setFilmSource($('roomFilm'),source,language()==='zh');
    $('schoolNote').firstElementChild.textContent=source?title('Layout estimated','布局为估计'):
      title('Based on campus imagery · Layout estimated','根据校园影像复原 · 布局为估计');
    bookmark('#school/'+room[0]+(view?'/'+(view+1):''));
  }
  function choose(i,j=0){
    const keepWalking=!!walker;
    if(i!==index){
      walking(null);
      current?.dispose();
      room=schoolRooms[i];
      current=makeSchoolRoom(room[3],compact,walkLevels(room[0]));
      index=i;
      select.selectedIndex=i;
      $('roomCount').textContent=(i+1)+' / '+schoolRooms.length;
    }
    step(j);
    if(keepWalking&&entrance)walk.click();
  }
  function open(i=0,j=0,onFoot=false){
    if(dialog.open)return;
    previous=schoolLink(location.hash)?'#courtyard':location.hash;
    resetInput();
    select.replaceChildren(...schoolRooms.map(([key,en,zh])=>new Option(title(en,zh),key)));
    select.setAttribute('aria-label',title('Choose a room','切换房间'));
    $('schoolName').textContent=title('Clifford School','祈福英语实验学校');
    $('roomHelp').textContent=title('Drag to look around','拖动环顾四周');
    drag.setAttribute('aria-label',title('Drag or use arrow keys to look around. Press W or S to change viewpoint.',
      '拖动或用方向键环顾，按 W 或 S 切换视角'));
    for(const [id,en,zh] of [['nextRoom','Next room (])','下一个房间 (])'],['prevRoomView','Previous viewpoint','上一个视角'],['nextRoomView','Next viewpoint','下一个视角'],
      ['resetRoom','Reset view','复位'],['leaveRoom','Exit tour','退出参观']]){
      const el=$(id);el.title=title(en,zh);el.setAttribute('aria-label',el.title);
    }
    choose(i,j);
    addEventListener('blur',stopMotion);
    sound?.(false);dialog.showModal();
    if(onFoot&&entrance)walk.click();
    drag.focus({preventScroll:true});
  }
  function leave(){
    if(!dialog.open)return;
    removeEventListener('blur',stopMotion);
    walking(null);
    dialog.close();sound?.(true);
    current.dispose();
    current=room=entrance=null;index=-1;
    fingers.clear();
    resetInput();bookmark(previous);
    $('view').focus({preventScroll:true});
    onLeave?.();
  }
  dialog.oncancel=e=>{e.preventDefault();leave()};
  select.onchange=()=>choose(select.selectedIndex);
  const advance=delta=>choose((index+delta+schoolRooms.length)%schoolRooms.length);
  $('nextRoom').onclick=()=>advance(1);
  $('nextRoomView').onclick=()=>step(view+1);
  $('prevRoomView').onclick=()=>step(view-1);
  $('resetRoom').onclick=()=>step(view);
  close.onclick=leave;
  function turn(dx,dy,zoom=1){
    yaw+=dx;pitch=clamp(pitch+dy,-85,85);
    lens=clamp(lens*zoom,27,88);
    dirty=true;wake?.();
  }
  dialog.onkeydown=e=>{
    if(e.target===select||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(floor&&['w','a','s','d','shift'].includes(k)){
      keys.add(k);wake?.();e.preventDefault();return;
    }
    switch(e.key){
      case 'f':case 'F':if(!e.repeat&&!walk.hidden)walk.click();break;
      case 'Escape':e.stopPropagation();leave();break;
      case '[':advance(-1);break;
      case ']':advance(1);break;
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
  return {open,leave,get active(){return dialog.open},resize(){dirty=true;wake?.()},render(){
    camera.aspect=innerWidth/innerHeight;
    // Keep the subject in frame on phones without moving the camera
    // through a wall or resetting a visitor's zoom on orientation change.
    const portrait=room[4][view][6];
    const amount=portrait?clamp((.94-camera.aspect)/.36,0,1):0;
    const heading=yaw+(portrait?.turn??0)*amount;
    move(heading);
    if(!dirty)return;
    dirty=false;
    const width=1+(portrait?.widen??0)*amount;
    if(!walker)camera.rotation.set(pitch*rad,-heading*rad,0,'YXZ');
    camera.fov=Math.min(99,lens*width/Math.min(1,Math.sqrt(camera.aspect)));
    camera.updateProjectionMatrix();

    PO.renderRoom(current.scene,camera);
  }};
}
