// One controller for outdoor and indoor walking. The world stays resident.
// Keep just the occupied room's meshes and floor mask, including when a
// player moves from a lobby to one of its side rooms.
import {Mesh,MeshBasicMaterial,CanvasTexture,PlaneGeometry,SRGBColorSpace} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {schoolRooms} from './school-tour.js';
import {walkLevels,roomFloor} from './school-walk.js';
import {secondaryExit} from './school-secondary.js';
import {scienceExit} from './school-science.js';
import {diningExit} from './school-dining.js';
import {labExit} from './school-optics.js';
import {calligraphyExit} from './school-calligraphy.js';
import {roboticsWayBack} from './school-robotics.js';
import {computersWayBack} from './school-computers.js';
import {studioExit} from './school-studios.js';
import {shelvesExit} from './school-shelves.js';
import {dramaExit} from './school-drama.js';
import {gardenExit} from './school-garden.js';
import {gymExit} from './school-gym.js';
import {musicExit} from './school-music.js';
import {clinicExit} from './school-clinic.js';
import {libraryExit} from './school-library.js';
import {landings} from './school-landings.js';
import {foyers,openRooms,doorstep,entering,entrances,names} from './school-entries.js';

function exitMat({x,z,h,y}){
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=192;
  const g=canvas.getContext('2d');
  g.fillStyle='#16524f';g.fillRect(0,0,384,192);
  g.strokeStyle='#eaca8c';g.lineWidth=6;g.strokeRect(7,7,370,178);
  g.fillStyle='#fffcef';g.textAlign='center';g.font='bold 43px sans-serif';
  g.fillText('出口   EXIT',192,151);
  g.lineWidth=12;g.beginPath();g.moveTo(135,78);g.lineTo(192,38);g.lineTo(249,78);g.stroke();
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  const mat=new Mesh(new PlaneGeometry(1.29,.645),new MeshBasicMaterial({
    map,transparent:true,opacity:.96,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  mat.rotation.set(-Math.PI/2,Math.PI-h,0,'YXZ');
  mat.position.set(x,y+.055,z);
  return {mat,dispose(){
    mat.geometry.dispose();mat.material.dispose();map.dispose();
    canvas.width=canvas.height=0;
  }};
}

export function schoolInside(S,avatar,compact,teaching){
  let state;
  function release(){
    if(!state)return;
    S.add(avatar.root);
    state.marker.dispose();
    state.room.dispose();
    state=null;
  }
  function enter(outer,via){
    const id=via?.id||outer.id;
    release();
    const draw=schoolRooms.find(r=>r[0]===id)[3];
    const room=makeSchoolRoom(draw,compact,walkLevels(id));
    const [x,z,deg,y]=landings[id],h=deg*Math.PI/180;
    const exit={x,z,h,y},marker=exitMat(exit);
    room.scene.add(avatar.root,marker.mat);
    const body={...doorstep(exit,-1.16),y,dx:0,dz:0};
    const floor=roomFloor(id,room.floors,body);
    state={id,outer,via,room,floor,marker,doors:[],body,exit,labels:names(id)};
    return body;
  }
  function leave(player,angle){
    const {via,outer}=state;
    release();
    const start=via?teaching(outer.z).arrival(via,angle):
      {...doorstep(outer),h:outer.h+angle,dx:0,dz:0};
    return Object.assign(player,start);
  }
  function advance(player){
    if(!state){
      const hall=teaching?.(player.z).location(player);
      if(hall){
        const d=entering(hall.doors,hall.body);
        if(d&&!openRooms[d.id])return enter(hall.outer,d);
        return;
      }
      const d=entering(entrances,player);
      if(d&&!foyers[d.id]&&!openRooms[d.id])return enter(d);
      return;
    }
    const {body:b,exit:e}=state;
    // Both brushed-steel lifts at the end of the locker gallery stop at
    // the two visited levels. Turn out of the car onto the same floor
    // tiles at the new height. Keep the lobby exit on the ground floor.
    if(state.id==='well'&&Math.abs(b.x+5.75)<1.826&&b.z< -15.13&&b.dz<0){
      Object.assign(b,{x:-5.75,y:b.y?0:14.4,z:-14.2,h:Math.PI,dx:0,dz:0});
      return b;
    }
    // Use the same return strip however the player approaches it. The
    // relative view angle keeps both S and turning round then W natural.
    const s=Math.sin(e.h),c=Math.cos(e.h),x=b.x-e.x,z=b.z-e.z;
    if(Math.abs(b.y-e.y)<.12&&Math.abs(x*s-z*c)<.36&&Math.abs(x*c+z*s)<.72&&Math.hypot(b.dx,b.dz)>0)
      return leave(player,b.h-e.h);
  }
  return {get state(){return state},enter,release,advance};
}

// When a straight line would point across a void or through the back of
// a stage, aim for the next turn on the way back to the same exit mat.
function wayBack(id,{x,y,z,guide}){
  // Leave the shelf rows or the reading tables along their own aisles
  // before pointing across the room at the door.
  if(id==='stacks'&&(z<3.39||z>3.84)){
    // Leave the table ends through a gap between angled chair backs.
    // From the outer seats, keep to the narrow strip against the wall.
    if(z>5.8&&z<8.6&&(x> -4.5&&x< -3.56||x< -1.3&&x> -2.38))
      return [x< -3?-5:-.62,z<8?6.65:9.7];
    if(x< -3.56)return x> -4.85?[-5,z]:[x,3.56];
    if(x< -2.38){
      if(z>8.6)return z<9.52?[x,9.72]:[-5,z];
      return [x,3.56];
    }
    // Choose the nearer shelf end. The last row extends furthest
    // towards the windows, so the return lane starts past x=4.25.
    if(x< -.74)return [-.62,z];
    if(z<3.03||z>4.21){
      const end=z<3.03?3.79:z<6.46?4.04:4.3;
      if(x> -.53&&x<end)return [x<1.94?-.62:4.52,z];
    }
    return [x,3.56];
  }
  if(id==='hall'){
    // The two rows of portable nets leave a clear north-south lane
    // next to the west end. Stay in the aisle until past the posts.
    if(z> -388.3&&x>278.1){
      if(Math.abs(z+386.1)<.72)return [x,z< -386.1?-388.4:-384.6];
      if(Math.abs(z+367.1)<.72)return [x,z< -367.1?-368.6:-365.6];
      return [277.55,z];
    }
    if(Math.abs(z+391.77)>.54&&x<278.2)return [277.55,-391.77];
    if(x>=278.2)return [277.55,-391.77];
  }
  if(id==='fitness'&&x>4.25){
    // Pass the striped sofa on the nearer side and take the open arch.
    if(z<-.62&&x>7.09&&x<9.91)return [x<8.5?6.82:10.15,z];
    if(z<2.78||z>3.05)return [x,2.96];
    return [3.84,2.96];
  }
  if(id==='art'||id==='maker')return studioExit(id,x,z);
  if(id==='drama')return dramaExit(x,z);
  if(id==='shelves')return shelvesExit(x,z);
  if(id==='well'&&guide)return guide(x,y,z);
  if(id==='well'){
    if(y>0){
      if(x> -5.12&&z>9.36)return [-5.78,11.48];
      if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
      return [-5.75,-15.32];
    }
    if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
    if(x< -3.87&&z<14.57)return [-5.78,15.09];
  }
  if(id==='garden')return gardenExit(x,z);
  if(id==='gym')return gymExit(x,z);
  if(id==='atrium'){
    if(z< -12.44){
      if(z< -17.49)return x> -10.77?[-11.1,-18]:[-11.1,-12.78];
      if(z< -13.26)return x< -10.35?[-11.1,-12.78]:[-9.6,-18];
      if(y>.29)return x< -9.85?[-9.6,-12.78]:[-9.6,-18];
      return x< -9.79?[-9.43,-12.78]:[-9.43,-11.2];
    }
    return guide?.(x,y,z);
  }
  if(id==='theatre'&&y>.01)return Math.abs(x)>.24?[0,13.67]:[0,8.11];
  if(id==='library')return libraryExit(x,z);
  if(id==='clinic')return clinicExit(x,z);
  if(id==='music')return musicExit(x,z);
  if(id==='secondary')return secondaryExit(x,z);
  if(id==='science')return scienceExit(x,z);
  if(id==='lab')return labExit(x,z);
  if(id==='dining')return diningExit(x,z);
  if(id==='calligraphy')return calligraphyExit(x,z);
  if(id==='robotics')return roboticsWayBack({x,z});
  if(id==='computers')return computersWayBack({x,z});
  if(id==='stage'){
    if(z>16){
      const a=Math.abs(x),aisle=a<3.33?0:Math.sign(x)*6.37;
      if(z<21.42&&a>1.05&&a<5.74)return [aisle,19.72];
      return [aisle,31.29];
    }
    // Reach the downstage side of the wedge speakers before crossing.
    if(z<5.91&&x> -3.43){
      const cross=Math.abs(x)<2.48?0:Math.sign(x)*Math.max(3.6,Math.abs(x));
      return [cross,6.4];
    }
    if(z<7.64&&Math.abs(x+7.08)>.49)return [-7.08,6.69];
    if(z<9.15&&x< -6.11)return [-7.08,9.57];
  }
}
export function compass(g,{id,body:b,exit,stairs:onStair},zh){
  const next=wayBack(id,b);
  const e=next?{x:next[0],z:next[1]}:exit;
  const dx=e.x-b.x,dz=e.z-b.z,metres=Math.hypot(dx,dz)*(b.scale??1);
  g.clearRect(0,0,264,264);g.save();g.translate(132,132);
  g.fillStyle='#163c37e8';g.beginPath();g.arc(0,0,131,0,Math.PI*2);g.fill();
  g.fillStyle='#fff6df';g.font='bold 32px sans-serif';g.textAlign='center';
  const stairs=onStair||id==='atrium'&&(b.y>.29||b.z< -12.44)||id==='theatre'||b.y<0;
  const label=id==='well'&&b.y>0?(zh?'电梯':'LIFT'):stairs?(zh?'楼梯':'STAIRS'):(zh?'通道':'PASSAGE');
  g.fillText(next||onStair&&b.x>1.41?label:zh?'出口':'EXIT',0,-4);g.font='25px sans-serif';
  g.fillText(metres.toFixed(1)+' m',0,29);
  g.rotate(Math.atan2(dx,-dz)-b.h);
  g.lineWidth=4;g.strokeStyle='#f2dfaa78';g.beginPath();g.arc(0,0,96,0,Math.PI*2);g.stroke();
  g.fillStyle='#ffe198';g.beginPath();g.moveTo(0,-123);g.lineTo(25,-77);g.lineTo(0,-86);g.lineTo(-25,-77);g.fill();
  g.restore();
}
