// One controller for outdoor and indoor walking. The world stays resident.
// Keep just the occupied room's meshes and floor mask, including when a
// player moves from a lobby to one of its side rooms.
import {Mesh,MeshBasicMaterial,CanvasTexture,PlaneGeometry,SRGBColorSpace} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {schoolRooms} from './school-tour.js';
import {walkLevels} from './school-walk.js';
import {landings} from './school-landings.js';
import {foyers,makeFoyer,foyerDoors,doorstep,entering,entrances,names} from './school-entries.js';

function exitMat(x,z,h,y){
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

export function schoolInside(S,avatar,compact){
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
    const draw=lobby?W=>makeFoyer(W,id):schoolRooms.find(r=>r[0]===id)[3];
    const room=makeSchoolRoom(draw,compact,walkLevels(id));
    const [x,z,deg,y]=lobby?[0,-.61,0,0]:landings[id];
    const h=deg*Math.PI/180;
    const floor=room.floors.find(f=>f.y===y);
    const marker=exitMat(x,z,h,y);
    room.scene.add(avatar.root,marker.mat);
    const doors=lobby?foyerDoors(id):[];
    const start=returnFrom?doorstep(doors.find(d=>d.id===returnFrom)):doorstep({x,z,h},-1.16);
    const body={...start,y,dx:0,dz:0};
    body.h+=angle;
    state={id,outer,via,room,floor,marker,doors,body,exit:{x,z,h},labels:names(id)};
    return body;
  }
  function leave(player,angle=Math.PI){
    const {via,outer}=state;
    if(via)return enter(outer,null,via.id,angle);
    release();
    Object.assign(player,doorstep(outer),{h:outer.h+angle,dx:0,dz:0});
    return player;
  }
  function advance(player){
    if(!state){
      const d=entering(entrances,player);
      if(d)return enter(d);
      return;
    }
    const {outer,body:b,exit:e,doors}=state;
    const d=entering(doors,b);
    if(d)return enter(outer,d);
    // Use the same return strip however the player approaches it. The
    // relative view angle keeps both S and turning round then W natural.
    const s=Math.sin(e.h),c=Math.cos(e.h),x=b.x-e.x,z=b.z-e.z;
    if(Math.abs(x*s-z*c)<.36&&Math.abs(x*c+z*s)<.72&&Math.hypot(b.dx,b.dz)>0)
      return leave(player,b.h-e.h);
  }
  return {get state(){return state},enter,release,advance};
}

// The indoor compass points back to the very same mat, even in the
// larger open courts where a door may be hidden behind furniture.
export function compass(g,{body:b,exit:e},zh){
  const dx=e.x-b.x,dz=e.z-b.z,metres=Math.hypot(dx,dz);
  g.clearRect(0,0,264,264);g.save();g.translate(132,132);
  g.fillStyle='#163c37e8';g.beginPath();g.arc(0,0,131,0,Math.PI*2);g.fill();
  g.fillStyle='#fff6df';g.font='bold 32px sans-serif';g.textAlign='center';
  g.fillText(zh?'出口':'EXIT',0,-4);g.font='25px sans-serif';
  g.fillText(metres.toFixed(1)+' m',0,29);
  g.rotate(Math.atan2(dx,-dz)-b.h);
  g.lineWidth=4;g.strokeStyle='#f2dfaa78';g.beginPath();g.arc(0,0,96,0,Math.PI*2);g.stroke();
  g.fillStyle='#ffe198';g.beginPath();g.moveTo(0,-123);g.lineTo(25,-77);g.lineTo(0,-86);g.lineTo(-25,-77);g.fill();
  g.restore();
}
