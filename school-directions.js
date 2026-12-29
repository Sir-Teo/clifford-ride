// The entry controller walks through a 1.48 m opening. Test the heading
// against that opening, so a side door doesn't win just by being closer.
import {entrances,foyers,names} from './school-entries.js';
import {passageRooms,passageX,passageZ} from './school-passage.js';
import {frontX,frontZ,classX,hallEnd,steps} from './international-plan.js';
import {toGallery} from './international-axis.js';

function approach(d,b,normal,across){
  if(normal<0||normal>5.5)return false;
  if(!d.inside){
    // The narrow stair up to the theatre has a wall on either side.
    return Math.abs(across)<(d.id==='theatre'?.91:Math.min(1.94,.85+normal*.46));
  }
  // Doors in a passage must only be seen from within that passage.
  if(d.id==='gym')return Math.abs(across)<.91&&b.z> -74.25;
  if(d.id==='atrium'||passageRooms.includes(d))
    return Math.abs(b.x-passageX)<2.04&&b.z>passageZ&&b.z< -95.4;
  const {x,z}=toGallery(b.x,b.z),u=x-frontX,v=z-frontZ;
  if(d.id==='shelves')return Math.abs(across)<1.46&&v< -11.9;
  if(d.storey)return u>.3&&x<classX-.44&&v>hallEnd[0]&&v<hallEnd[0]+4;
  return u>.3&&x<classX-.68&&v>hallEnd[0]&&v<hallEnd[1]&&
    !(u<steps.edge&&z>=frontZ+steps.begin&&z<=frontZ+steps.end);
}

// Outside, the caller knows the active storey from the wing's floor height.
// Indoor body coordinates are local to the active lobby.
export function directions(room,body,zh){
  if(!body||body.tunnel||body.upstairs)return;
  if(room?.id==='well'&&body.guide){
    if(body.y)return body.x<293?
      (zh?'五楼 · 南侧通道通往图书馆':'5F · South passage to library'):
      (zh?'五楼 · 电梯在西端':'5F · Lifts at the west end');
    if(body.z> -341.5)return zh?'绕过毕业展板，在绿篱前左转':'Pass the class display and turn left at the hedge';
    if(body.x<292)return zh?'踏上绿色箭头前往五楼':'Step onto either green arrow for 5F';
    return zh?'一楼 · 向西走到电梯':'1F · Walk west to the lifts';
  }
  if(room?.storey){
    const f=room.storey;
    return zh?f+'楼 · 羽毛球馆在四楼 · 一楼出口':f+'F · Badminton on 4F · Exit on 1F';
  }
  if(room?.stairs)return zh?'二楼教室 · 一楼出口':'Classrooms on 2F · Exit on 1F';
  if(room&&(!foyers[room.id]||!room.doors?.length))return;
  const {x,z,h}=body;
  if(!Number.isFinite(x+z+h))return;
  const s=Math.sin(h),c=Math.cos(h);
  if(room?.id==='upper'&&z< -4.6){
    if(!room.reading&&Math.abs(s)>.61)return s<0?(zh?'左廊 · 图书馆和电脑室':'West hall · Library and computers'):
      (zh?'右廊 · 机器人和书法教室':'East hall · Robotics and calligraphy');
    if(room.reading&&Math.abs(s)>.58&&z> -10.1){
      if(x*s<0)return zh?'前方 · 读书月大厅':'Ahead · Reading hall';
      if(x< -10)return zh?'前方 · 电脑室':'Ahead · Computer room';
      if(x>10.6)return zh?'尽头左转 · 书法教室':'Turn left at the end · Calligraphy';
    }
  }
  if(room?.id==='high'&&!room.stairs){
    if(!room.studies&&x> -2.42&&z< -3.6){
      if(s<-.59)return z< -5.92&&z> -7.92?(zh?'前方 · 科创长廊':'Ahead · Science gallery'):
        (zh?'左转 · 科创长廊':'Left · Science gallery');
      if(c>.68&&x<.72)return x<-.72?(zh?'左侧 · 科创长廊':'Left · Science gallery'):
        (zh?'左侧科创长廊 · 右侧中美班':'Gallery left · CA right');
    }
    if(room.studies&&s>.59)return zh?'前方 · 楼梯和 CA 课室':'Ahead · Stairs and CA classroom';
    if(room.studies&&s<-.59&&x> -15.6)return x> -8.76?
      (zh?'左侧课室 · 右侧科学实验室':'Classroom left · Science right'):
      (zh?'左侧餐厅 · 右侧物理实验室':'Dining left · Optics right');
  }
  if(room?.hallway){
    if(s>.56&&x> -1.4)return zh?'前方 · 春季音乐会':'Ahead · Spring concert';
    if(s<-.56&&x<1.4)return zh?'前方 · 四楼羽毛球馆楼梯':'Ahead · Stairs to badminton on 4F';
    if(Math.abs(x)<1.85&&c>.46)return zh?'左右两侧 · 体艺中心球场':'Gym doors on both sides';
    if(c<-.44||x*s< -1.6)return zh?'沿指针返回大堂':'Follow the arrow to the lobby';
  }
  let target;
  for(const d of room?room.doors:entrances){
    if(!room&&(d.storey??0)!==(body.storey??0))continue;
    const dx=d.x-x,dz=d.z-z,range=dx*dx+dz*dz;
    if(!room&&range>(d.inside?3.4:5.5)**2)continue;
    const sn=Math.sin(d.h),cn=Math.cos(d.h);
    const normal=dx*sn-dz*cn,across=dx*cn+dz*sn;
    if(!room&&!approach(d,body,normal,across))continue;
    const forward=s*sn+c*cn;
    // Predict the lateral offset as the walker first reaches the mat.
    const aimed=forward>.35&&Math.abs(across-Math.max(0,normal-.5)*(s*cn-c*sn)/forward)<.74;
    if(target&&(aimed===target.aimed?range>=target.range:!aimed))continue;
    target={d,range,aimed,dx,dz};
  }
  if(!target)return;
  const {d,range,aimed,dx,dz}=target;
  const metres=Math.sqrt(range),name=names(d.id)[zh?1:0];
  if(aimed&&metres<1.15)return (zh?'向前进入':'Walk in')+' · '+name;
  let turn;
  if(aimed)turn=zh?'前方':'Ahead';
  else if(dx*s-dz*c<-.72*metres)turn=zh?'回头':'Turn around';
  else if(dx*c+dz*s<0)turn=zh?'左侧':'Left';
  else turn=zh?'右侧':'Right';
  return turn+' · '+name+(metres<1.15?'':' · '+Math.round(metres)+(zh?' 米':' m'));
}
