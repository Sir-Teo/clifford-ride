// Keep side rooms in their photographed axes. In the first three rooms
// local +X runs north. In the calligraphy suite it runs east.
import {Box3,Vector3} from './lib/three.module.min.js';
import {roomDoors,doorstep} from './school-entries.js';
import {landings} from './school-landings.js';
import {makeStacks,stackViews} from './school-stacks.js';
import {makeRobotics,roboticsViews} from './school-robotics.js';
import {makeComputers,computerViews} from './school-computers.js';
import {makeCalligraphy,calligraphyViews} from './school-calligraphy.js';
import {readingHall,readingDoors,inReadingHall,hallMouth} from './school-reading-hall.js';

const halfTurn=Math.PI/2;
// The return beside robotics starts at x=18.46, z=−10.36. Even from
// the window edge (z=−6), the ray from x=17 to the right jamb at
// (21,−23.2) crosses that wall at x=18.01. Leave the clearance for
// camera motion and use the same conservative cutoff for both passes.
const artTurn=17;
const spaces={
  stacks:[makeStacks,stackViews,5.4,10.56,3.56],
  computers:[makeComputers,computerViews,4.8,8.7,1.38],
  robotics:[makeRobotics,roboticsViews,4.8,9.6,1.38],
  calligraphy:[makeCalligraphy,calligraphyViews]
};
function corridor(W){
  readingHall(W);
  roomDoors(W,readingDoors,0,-.417);
}

export function readingWalk(X,y,Z,mount,release,place,body){
  const box=(u,v,w)=>new Box3(new Vector3(X+u-w,y,Z+v-.16),new Vector3(X+u+w,y+2.52,Z+v+.39));
  const mouths=[-2.4,2.4].map(u=>box(u,hallMouth,.22));
  for(const m of mouths){m.min.z=Z+hallMouth-.91;m.max.z=Z+hallMouth+.91}
  const exit={x:0,z:hallMouth},hall=place('upper',readingDoors,exit);
  hall.reading=true;
  const shots={},rooms=readingDoors.map(({x,z,id})=>{
    const [draw,views,r,depth,offset]=spaces[id],art=id==='calligraphy';
    const u=x-(art?14:offset),v=z-(art?8.12:r);
    const bounds=art?(a,b)=>b<=z+(Math.abs(a-u)<4.3?.46:0)&&b>=v-.15&&a>u-17.1&&a<u+17.1:
      (a,b)=>b<=z&&b>=z-2*r&&a>=u&&a<=u+depth;
    const world=(a,b)=>art?[X+u+a,Z+v+b]:[X+u+b,Z+v-a];
    const local=(a,b)=>art?[a-u,b-v]:[v-b,a-u];
    shots[id]=views.map(([a,h,b,c,...rest])=>{
      const [wx,wz]=world(a,b);
      return [wx,y+h,wz,c-(art?0:90),...rest];
    });
    const room=place(id,[],art?{x:14,z:8.5}:{x:-r-.33,z:offset});
    return {id,room,draw,art,u,v,x,z,bounds,world,local,window:box(x,z,art?1:.91)};
  });
  let hallModel,sky,wet;
  function prepare(d){
    if(!d.model)d.model=mount(d.draw,d.room.labels[0]+' · '+d.room.labels[1],y,Z+d.v,false,X+d.u,d.art?0:halfTurn);
    d.model.room.setSky(sky,wet);
  }
  function arrival(id){
    const r=rooms.find(d=>d.id===id);
    const [a,b,h]=landings[id],p=doorstep({x:a,z:b,h:h*Math.PI/180},-1.16);
    const [x,z]=r.world(p.x,p.z);
    return {x,y,z,h:p.h-(r.art?0:halfTurn),dx:0,dz:0};
  }
  function inside(u,v){
    return inReadingHall(u,v)||v<=-10.36&&rooms.some(d=>d.bounds(u,v));
  }
  function location(){
    const {x:u,z:v}=body;
    const r=rooms.find(d=>d.bounds(u,v));
    if(r){
      [body.x,body.z]=r.local(u,v);
      if(!r.art){
        body.h+=halfTurn;
        const dx=body.dx;body.dx=-body.dz;body.dz=dx;
      }
      return r.room;
    }
    if(!inReadingHall(u,v)&&!(Math.abs(u)>1.75&&Math.abs(v-hallMouth)<.74))return;
    // Clear the open leaves before turning towards the lobby.
    const door=v< -9.44&&rooms.find(d=>v<d.z+.92&&v>=d.z&&Math.abs(u-d.x)<1.09);
    exit.x=door?door.x:v< -9.81&&u>18.3?20:Math.sign(u)*1.38;
    exit.z=door?door.z+2.1:hallMouth;
    return hall;
  }
  function clear(){
    release(hallModel);hallModel=null;
    for(const d of rooms){release(d.model);d.model=null}
  }
  function update(u,v,time,rain){
    if(v>7||v< -35||Math.abs(u)>28){if(hallModel)clear();return}
    if(!hallModel){
      if(v>-.35||!inside(u,v)&&(Math.abs(u)>2.47||v< -10.22))return;
      hallModel=mount(corridor,'Reading Month · 英文读书月',y,Z,false);
    }
    sky=time;wet=rain;
    hallModel.room.setSky(time,rain);
    for(const d of rooms){
      const side=Math.sign(d.x)*u;
      if(!d.model){
        // Approach the first door, then the far end of this wing. A
        // diagonal view through the opening may request a room sooner.
        if(!d.bounds(u,v)&&!(v< -4.5&&v> -10.36&&side>(d.art?artTurn:Math.abs(d.x)>17?10:2.3)||
          d.art&&u>=18.46&&v< -9.5))continue;
      }else if(!d.bounds(u,v)&&(v>1.8||side< -3.6||!d.art&&v< -21.6||d.art&&u<9)){
        release(d.model);d.model=null;continue;
      }
      prepare(d);
    }
  }
  function pass(u,v,eye){
    const camera=eye!=null;
    if(Math.abs(Math.abs(u)-2.4)<.42&&Math.abs(v-hallMouth)<1.14)
      return !!hallModel&&Math.abs(v-hallMouth)<(camera?.704:.531)&&(!camera||eye<y+2.39);
    if(Math.abs(u)<2.34&&v> -10.23)return;
    const floor=(m,a,b)=>!!m&&m.room.floors[0].safe(a,b,camera);
    for(const d of rooms){
      if(v>d.z-.44&&v<d.z+.65&&Math.abs(u-d.x)<1.05)
        return !!d.model&&Math.abs(u-d.x)<(d.art?.95:.84)-(camera?.138:.272)&&(!camera||eye<y+2.34);
      if(d.bounds(u,v))return floor(d.model,...d.local(u,v));
    }
    if(inReadingHall(u,v))return floor(hallModel,u,v);
  }
  function visible(view,u,v,main){
    if(!hallModel)return;
    const here=rooms.find(d=>d.bounds(u,v));
    const inHall=!here&&inReadingHall(u,v);
    const aperture=mouths.some(m=>view.intersectsBox(m));
    const onAxis=Math.abs(u)<=2.44&&v> -10.25;
    const seeHall=inHall||(here?view.intersectsBox(here.window):onAxis&&aperture);
    hallModel.group.visible=seeHall;
    // The nearer two doorways can see the lobby diagonally. Only draw
    // those rooms if a sight line actually crosses the side opening.
    let showMain=!inHall||aperture&&(v> -10.7||u<18.45);
    if(here){
      // Project the near and far edges of the lobby opening onto
      // the classroom wall. A wide lens can include both openings
      // even when the wall between them hides the entire lobby.
      const side=Math.sign(here.x),x=side*u;
      const delta=(2.4-x)*(here.z-v);
      showMain=seeHall&&Math.abs(here.x)<12&&view.intersectsBox(mouths[side<0?0:1])&&
        x+delta/(hallMouth-.91-v)<Math.abs(here.x)+.91&&
        x+delta/(hallMouth+.91-v)>Math.abs(here.x)-.91;
    }
    for(const m of main.children)if(m.isMesh)m.visible=showMain;
    for(const d of rooms){
      let show=d===here;
      if(!here&&seeHall&&v>d.z-.08&&view.intersectsBox(d.window)){
        const s=Math.sign(d.x);
        if(s*u>2.38)show=!d.art||u>artTurn;
        else if(onAxis&&!d.art&&view.intersectsBox(mouths[s<0?0:1])){
          const span=Math.abs(d.x)-s*u,delta=(2.4-s*u)*(d.z-v);
          show=v+delta/(span-.91)<hallMouth+.91&&v+delta/(span+.91)>hallMouth-.91;
        }
      }
      if(show&&!d.model)prepare(d);
      if(d.model)d.model.group.visible=show;
    }
    return !!here||inHall&&Math.abs(u)>5.42;
  }
  return {shots,arrival,location,inside,update,pass,visible,clear};
}
