// One tiled return off the upper landing. Positive local X points west
// and negative Z points into the school, as in secondaryWing.
import {Box3,Vector3} from './lib/three.module.min.js';
import {doorstep,roomDoors} from './school-entries.js';
import {hallMouth} from './school-reading-hall.js';
import {projectEnds,projection} from './school-bridge-project.js';
import {studyDoors,studyHall,north,south,far} from './school-secondary-hall.js';
import {landings} from './school-landings.js';
import {makeSecondary,secondaryViews} from './school-secondary.js';
import {makeScience,scienceViews} from './school-science.js';
import {makeLab,labViews} from './school-optics.js';
import {makeDining,diningViews} from './school-dining.js';

const spaces={
  // builder, photo views, quarter turns, local sill, walking bounds
  secondary:[makeSecondary,secondaryViews,1,-4.8,1.51,-4.8,4.8,0,9.6],
  science:[makeScience,scienceViews,2,-1.83,6.12,-4.32,4.32,-6.73,6.12],
  lab:[makeLab,labViews,-1,-4.8,3.46,-4.8,4.8,0,11],
  dining:[makeDining,diningViews,0,0,18.5,-7.75,7.75,0,18.5]
};
function gallery(W){
  studyHall(W);
  roomDoors(W,studyDoors.map(d=>({...d,z:d.z+(d.h?-.417:.417)})));
}
const inHall=(u,v)=>u<=-2.34&&u>=far&&v>=south&&v<=north;
export function secondaryWalk(X,y,Z,mount,release,place,body){
  const opening=(x,z,w,d)=>new Box3(new Vector3(X-x-w,y,Z-z-d),new Vector3(X-x+w,y+2.52,Z-z+d));
  const entry=opening(-2.4,hallMouth,.19,.91),exit={x:-1.45,z:hallMouth};
  const ca=opening(2.4,hallMouth,.19,.617);
  const hall=place('high',studyDoors,exit);
  hall.studies=true;
  const shots={};
  const rooms=studyDoors.map(({id,x,z,half,h})=>{
    const [draw,views,q,a,b,left,right,front,back]=spaces[id];
    const angle=q*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
    const u=x-c*a-s*b,v=z+s*a-c*b;
    const world=(i,j)=>[X-u-c*i-s*j,Z-v+s*i-c*j];
    const local=(i,j)=>[c*(i-u)-s*(j-v),s*(i-u)+c*(j-v)];
    const ox=world((right+left)/2,(front+back)/2);
    const width=(q%2?back-front:right-left)/2,depth=(q%2?right-left:back-front)/2;
    // Include the sill in the room even when rounding the campus
    // coordinates places it just outside both floor rectangles.
    const contains=(i,j)=>Math.abs(i-(X-ox[0]))<=width+1e-9&&Math.abs(j-(Z-ox[1]))<=depth+1e-9;
    shots[id]=views.map(([i,t,j,yaw,...rest])=>{
      const [wx,wz]=world(i,j);
      return [wx,y+t,wz,yaw+180-90*q,...rest];
    });
    const room=place(id,[],q%2?{x:-5.22,z:b}:{x:a,z:b+.42});
    return {id,x,z,u,v,c,s,angle,draw,half,face:h?-1:1,world,local,contains,room,
      window:opening(x,z,half+.045,.35)};
  });
  let corridor,sky,rain;
  function arrival(id){
    const d=rooms.find(r=>r.id===id),[a,b,h]=landings[id];
    const p=doorstep({x:a,z:b,h:h*Math.PI/180},-1.16);
    const [x,z]=d.world(p.x,p.z);
    return {x,y,z,h:p.h+Math.PI-d.angle,dx:0,dz:0};
  }
  function inside(u,v){
    return (u< -2.32||v<=south)&&(inHall(u,v)||rooms.some(d=>d.contains(u,v)));
  }
  function location(){
    const {x:u,z:v,dx,dz}=body;
    if(u>=-1.72&&v>south)return;
    const d=rooms.find(r=>r.contains(u,v));
    if(d){
      [body.x,body.z]=d.local(u,v);
      body.h+=d.angle;
      body.dx=d.c*dx-d.s*dz;body.dz=d.s*dx+d.c*dz;
      return d.room;
    }
    if(!inHall(u,v)&&Math.abs(v-hallMouth)>.86)return;
    // First clear the parked door leaves. Approach the mouth normally
    // so the exit arrow never points diagonally into the tiled return.
    const near=rooms.find(r=>Math.abs(v-r.z)<1.12&&Math.abs(u-r.x)<1.17);
    const align=u<projectEnds[1]-.42&&(v> -6.91||v< -8.48);
    exit.x=near?near.x:align?u:u< -3.88?-3.19:-1.45;
    exit.z=align?-7.71:hallMouth;
    return hall;
  }
  function prepare(d){
    if(!d.model)d.model=mount(d.draw,d.room.labels.slice(0,2).join(' · '),y,Z-d.v,false,X-d.u,Math.PI+d.angle);
    d.model.room.setSky(sky,rain);
  }
  function clear(){
    release(corridor);corridor=null;
    for(const d of rooms){release(d.model);d.model=null}
  }
  function update(u,v,t,wet){
    if(u>12.3||u< -27||v>3&&!inside(u,v)){
      if(corridor)clear();
      return;
    }
    sky=t;rain=wet;
    if(!corridor){
      if(!inside(u,v)&&(u< -2.42||u>2.42||v>-.35||v< -10.2))return;
      corridor=mount(gallery,'Science gallery · 科创长廊',y,Z,false);
    }
    corridor.room.setSky(t,wet);
    for(const d of rooms){
      const span=Math.abs(u-d.x),dist=Math.abs(v-d.z);
      if(d.contains(u,v)||inHall(u,v)&&span<2.88&&dist<3.66)prepare(d);
      else if(d.model){
        // The camera can still see the lab across both doorways from
        // deep in the dining aisle. Keep the last visible model until
        // the sight line closes, even across multiple simulation steps.
        if(!d.model.seen&&(span>10||dist>9.1||v>1.6||u>3.5)){
          release(d.model);d.model=null;
        }else d.model.room.setSky(t,wet);
      }
    }
  }
  function pass(u,v,eye){
    const camera=eye!=null;
    if(Math.abs(u+2.4)<.42&&Math.abs(v-hallMouth)<1.14)
      return !!corridor&&Math.abs(v-hallMouth)<(camera?.704:.531)&&(!camera||eye<y+2.39);
    if(u> -2.34&&v>south)return;
    for(const d of rooms){
      const off=(v-d.z)*d.face;
      if(off>-.4&&off<.68&&Math.abs(u-d.x)<1.07)
        return !!d.model&&Math.abs(u-d.x)<d.half-(camera?.176:.312)&&(!camera||eye<y+2.34);
      if(d.contains(u,v))return !!d.model&&d.model.room.floors[0].safe(...d.local(u,v),camera);
    }
    if(inHall(u,v))return !!corridor&&corridor.room.floors[0].safe(u,v,camera);
  }
  // Test both edges of the further opening projected onto the nearer
  // one. Across the passage the opposite room is visible only in a
  // narrow cone, which keeps the desks out of most photo views.
  function screened(d,u,v){
    // Project the furthest jamb edge onto the two full-height returns
    // alongside the models. Hide only if the whole opening is covered.
    for(const x of projectEnds){
      if((x-u)*(x-d.x)>=0)continue;
      const span=Math.abs(u-d.x)+d.half;
      if(Math.abs(v-d.z)*(Math.abs(x-d.x)+d.half)<projection*span)return true;
    }
    return false;
  }
  function visible(view,u,v,main){
    // The open CA door looks right through the opposite opening. Keep
    // the gallery in that sight line even on a direct camera start.
    const across=u>2.41&&v< -5.42&&view.intersectsBox(ca)&&view.intersectsBox(entry)&&
      Math.abs(v+(hallMouth-v)*(u-2.4)/(u+2.4)-hallMouth)<.62+.91*(u-2.4)/(u+2.4);
    if(!corridor&&across){
      corridor=mount(gallery,'Science gallery · 科创长廊',y,Z,false);
      corridor.room.setSky(sky,rain);
    }
    if(!corridor)return false;
    const here=rooms.find(d=>d.contains(u,v)),side=inHall(u,v);
    const mouth=view.intersectsBox(entry);
    const show=side||(here?view.intersectsBox(here.window):across||mouth&&u<=2.41&&v<1);
    corridor.group.visible=show;
    if(side||here){
      const seeMain=mouth&&show&&(!here||Math.abs(u+2.4)<8.3&&
        Math.abs(u+(-2.4-u)*(here.z-v)/(hallMouth-v)-here.x)<here.half+.72);
      main.visible=seeMain;
    }
    for(const d of rooms){
      let on=here===d;
      if(!on&&show&&(v-d.z)*d.face>0&&view.intersectsBox(d.window)&&!screened(d,u,v)){
        if(here){
          const t=(here.z-v)/(d.z-v);
          on=d.face!==here.face&&Math.abs(u+(d.x-u)*t-here.x)<here.half+t*d.half+.04;
        }else if(side)on=true;
        else if(mouth&&u> -2.4){
          const t=(-2.4-u)/(d.x-u);
          on=Math.abs(v+(d.z-v)*t-hallMouth)<.92+.4*t;
        }
      }
      if(on&&!d.model)prepare(d);
      if(d.model)d.model.group.visible=d.model.seen=on;
    }
    return !!here||side&&u< -3.64;
  }
  return {arrival,inside,location,pass,update,visible,shots,clear};
}
