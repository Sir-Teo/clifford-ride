// One controller for outdoor and indoor walking. The world stays resident.
// Keep just the occupied room's meshes and floor mask, including when a
// player moves from a lobby to one of its side rooms.
import {Mesh,MeshBasicMaterial,CanvasTexture,PlaneGeometry,SRGBColorSpace} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {schoolRooms} from './school-tour.js';
import {walkLevels,roomFloor} from './school-walk.js';
import {landings} from './school-landings.js';
import {foyers,openRooms,foyerDoors,doorstep,entering,entrances,names} from './school-entries.js';

const lobbyExit={x:0,z:-.61,h:0,y:0};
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
  function enter(outer,via,returnFrom,angle=0){
    const id=via?.id||outer.id,lobby=!!foyers[id];
    release();
    const draw=schoolRooms.find(r=>r[0]===(openRooms[id]||id))[3];
    const room=makeSchoolRoom(draw,compact,walkLevels(id));
    const [x,z,deg,y]=lobby?[lobbyExit.x,lobbyExit.z,0,0]:landings[id];
    const h=deg*Math.PI/180;
    // An open classroom has one physical exit mat, at the building
    // entrance. The compass first guides the walker to the doorway.
    const shared=openRooms[outer.id]===id;
    const exit=shared?via:{x,z,h,y};
    const marker=exitMat(shared?lobbyExit:exit);
    room.scene.add(avatar.root,marker.mat);
    const doors=lobby?foyerDoors(id):[];
    const start=returnFrom?doorstep(doors.find(d=>d.id===returnFrom)):doorstep({x,z,h},-1.16);
    const body={...start,y,dx:0,dz:0};
    const floor=roomFloor(id,room.floors,body);
    body.h+=angle;
    state={id,outer,via,room,floor,marker,doors,body,exit,labels:names(id)};
    return body;
  }
  function leave(player,angle=Math.PI){
    const {via,outer}=state;
    if(via&&teaching&&(outer.id==='upper'||outer.id==='high')){
      release();
      return Object.assign(player,teaching(outer.z).arrival(via,angle));
    }
    if(via)return enter(outer,null,via.id,angle);
    release();
    Object.assign(player,doorstep(outer),{h:outer.h+angle,dx:0,dz:0});
    return player;
  }
  function advance(player){
    if(!state){
      const hall=teaching?.(player.z).location(player);
      if(hall){
        const d=entering(hall.doors,hall.body);
        if(d&&d.id!==openRooms[hall.id])return enter(hall.outer,d);
        return;
      }
      const d=entering(entrances,player);
      if(d&&d.id!=='upper'&&d.id!=='high')return enter(d);
      return;
    }
    const {outer,body:b,exit:e,doors}=state;
    // Both brushed-steel lifts at the end of the locker gallery stop at
    // the two visited levels. Turn out of the car onto the same floor
    // tiles at the new height. Keep the lobby exit on the ground floor.
    if(state.id==='well'&&Math.abs(b.x+5.75)<1.826&&b.z< -15.13&&b.dz<0){
      Object.assign(b,{x:-5.75,y:b.y?0:14.4,z:-14.2,h:Math.PI,dx:0,dz:0});
      return b;
    }
    // Only the name, available photographs and compass target change at
    // an open sill. Preserve the body, camera, floor and render resources.
    const wing=outer.id,open=openRooms[wing];
    if(open&&(state.id===wing||state.id===open)){
      const inside=b.x>(wing==='high'?2.41:2.51);
      if(inside!==(state.id===open)){
        const id=inside?open:wing;
        const all=foyerDoors(wing),via=inside?all.find(d=>d.id===id):null;
        Object.assign(state,{id,labels:names(id),exit:via||lobbyExit,via,doors:inside?[]:all});
        return;
      }
      if(inside)return;
    }
    const d=entering(doors,b);
    if(d&&d.id!==open)return enter(outer,d);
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
function wayBack(id,{x,y,z}){
  // Leave the shelf rows or the reading tables along their own aisles
  // before pointing across the room at the door.
  if(id==='fitness'&&x>4.25){
    // Pass the striped sofa on the nearer side and take the open arch.
    if(z<-.62&&x>7.09&&x<9.91)return [x<8.5?6.82:10.15,z];
    if(z<2.78||z>3.05)return [x,2.96];
    return [3.84,2.96];
  }
  if(id==='shelves'&&(z<3.32||z>4.93))return [x,4.18];
  if(id==='well'){
    if(y>0){
      if(x> -5.12&&z>9.36)return [-5.78,11.48];
      if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
      return [-5.75,-15.32];
    }
    if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
    if(x< -3.87&&z<14.57)return [-5.78,15.09];
  }
  if(id==='atrium'){
    if(z< -12.59&&x< -7.08){
      if(z< -17.49)return x> -9.12?[-9.43,-18]:[-9.43,-12.81];
      if(z< -13.26)return x< -8.68?[-9.43,-12.81]:[-7.93,-18];
      if(y>0)return x< -8.23?[-7.93,-12.81]:[-7.93,-18];
      return x> -9.14?[-9.43,-12.81]:[-9.43,-11.15];
    }
    if(y>0){
      if(z> -10.94)return [x>0?9.53:-9.53,-11.19];
      return x> -9.12?[-9.43,-11.19]:[-9.43,-12.81];
    }
  }
  if(id==='theatre'&&y>.01)return Math.abs(x)>.24?[0,13.67]:[0,8.11];
  if(id==='calligraphy'){
    if(x< -4.17)return [-3.38,4.82];
    if(x>4.17)return [3.36,.617];
  }
  if(id==='stage'){
    if(y<0)return Math.abs(x+7.08)>.49?[-7.08,9.57]:[-7.08,6.69];
    if(z>17.13&&x<9.57){
      if(z>21.05&&Math.abs(x)<5.62)return z>27.29?[7.19,28.33]:[0,19.62];
      return [9.87,19.59];
    }
    if(x>8.42)return z>6.89?[9.87,6.42]:[7.48,6.42];
  }
}
export function compass(g,{id,body:b,exit,stairs:onStair},zh){
  const next=wayBack(id,b);
  const e=next?{x:next[0],z:next[1]}:exit;
  const dx=e.x-b.x,dz=e.z-b.z,metres=Math.hypot(dx,dz);
  g.clearRect(0,0,264,264);g.save();g.translate(132,132);
  g.fillStyle='#163c37e8';g.beginPath();g.arc(0,0,131,0,Math.PI*2);g.fill();
  g.fillStyle='#fff6df';g.font='bold 32px sans-serif';g.textAlign='center';
  const stairs=onStair||id==='atrium'||id==='theatre'||b.y<0;
  const label=id==='well'&&b.y>0?(zh?'电梯':'LIFT'):stairs?(zh?'楼梯':'STAIRS'):(zh?'通道':'PASSAGE');
  g.fillText(next||onStair&&b.x>1.41?label:zh?'出口':'EXIT',0,-4);g.font='25px sans-serif';
  g.fillText(metres.toFixed(1)+' m',0,29);
  g.rotate(Math.atan2(dx,-dz)-b.h);
  g.lineWidth=4;g.strokeStyle='#f2dfaa78';g.beginPath();g.arc(0,0,96,0,Math.PI*2);g.stroke();
  g.fillStyle='#ffe198';g.beginPath();g.moveTo(0,-123);g.lineTo(25,-77);g.lineTo(0,-86);g.lineTo(-25,-77);g.fill();
  g.restore();
}
