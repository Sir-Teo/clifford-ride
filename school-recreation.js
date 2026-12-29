// Face east from 学院路. Foyer +X points south and +Z points back to
// the steps. Keep the studio behind the west wall, including its blinds.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {makeStudio,danceViews} from './school-dance.js';
import {makeFoyer,doorFor,doorstep,foyerDoors,names} from './school-entries.js';
import {landings} from './school-landings.js';
import {rampLevel} from './school-apron.js';

export const recreationLayer=3;
export function recreationWalk(S,ground,compact){
  const outer=doorFor('sports'),{x:front,z:Z,h:angle}=outer;
  const X=front+3.7,y=rampLevel(front,Z,ground),layer=recreationLayer;
  const shots=danceViews.map(([u,h,v,a,...rest])=>[X-v,y+h,Z+u,a+90,...rest]);
  const doors=foyerDoors('sports'),body={y:0};
  const foyer={id:'sports',labels:names('sports'),body,outer,doors,exit:{x:0,z:3.99}};
  const studio={id:'dance',labels:names('dance'),body,outer,doors:[],exit:doors.find(d=>d.id==='dance')};
  function arrival(d,turn=0){
    const [u,v,a]=landings.dance;
    const p=d?doorstep(d):doorstep({x:u,z:v,h:a*Math.PI/180},-1.16);
    return {x:X-p.z,y,z:Z+p.x,h:p.h+angle+turn,dx:0,dz:0};
  }
  function inside(x,z){
    const u=z-Z,v=X-x;
    return u>2.51?u<19.19&&v> -8.36&&v<3.29:Math.abs(u)<2.51&&v<=3.705&&v> -10.22;
  }
  function location(p){
    if(!inside(p.x,p.z))return;
    body.x=p.z-Z;body.z=X-p.x;body.h=p.h-angle;
    body.dx=p.dz;body.dz=-p.dx;
    return body.x>2.51?studio:foyer;
  }
  function cover(x,z){
    if(x>=front)return inside(x,z)?1:0;
    return Math.max(0,Math.min(1,(x-front+9)/7,(4-Math.abs(z-Z))*.5));
  }
  function mount(draw,name,street){
    const room=makeSchoolRoom(draw,compact),group=new Group();
    group.position.set(X,y,Z);group.rotation.y=-angle;group.name=name;
    group.add(...room.scene.children.filter(m=>m.isMesh));
    group.traverse(o=>street?o.layers.enable(layer):o.layers.set(layer));
    S.add(group);
    return {room,group};
  }
  let hall,dance,lights;
  function release({room,group}){
    S.remove(group);group.clear();room.dispose();
  }
  function update(x,z,eye=y+1.6,time,rain){
    const d=front-x,r=d*d+(z-Z)**2;
    if(!hall){
      if(eye>y+8||r>32**2||d<-.5&&!inside(x,z))return;
      hall=mount(W=>makeFoyer(W,'sports'),'Recreation Center · 体艺综合楼',true);
      lights=new Group();
      for(let i=0;i<2;i++){
        const lamp=new PointLight(0xfff3db,35,13,1.43);
        lamp.layers.enable(layer);lights.add(lamp);
      }
      hall.group.add(lights);
    }else if(eye>y+16||r>43**2){
      release(hall);
      if(dance)release(dance);
      dance=hall=lights=null;
      return;
    }
    // The side passage cannot be seen from the road. Allocate its
    // mirror, wood grain and floor mask only after reaching the steps.
    if(!dance&&d<1.64&&(Math.abs(z-Z)<2.6||inside(x,z)))
      dance=mount(makeStudio,'Dance · 舞蹈室',false);
    if(dance&&d>9){release(dance);dance=null}
    if(dance){
      dance.group.visible=d<.35;
      dance.room.setSky(time,rain);
    }
    hall.group.visible=eye<y+7&&(inside(x,z)||d>-.5&&Math.abs(z-Z)<2.6+Math.max(d,0)*1.3);
    hall.room.setSky(time,rain);
    lights.visible=time===2;
    if(lights.visible){
      const k=Math.max(0,Math.min(1,(z-Z-1.2)/3.8));
      lights.children[0].position.set(7*k,3,-.28-2.57*k);
      lights.children[1].position.set(14.7*k,3,-7.6+4.74*k);
    }
  }
  function pass(x,z,eye){
    const u=z-Z,v=X-x,camera=eye!=null;
    if(!hall||x<front-1.54||v< -10.43||u< -2.64||u>19.45)return;
    if(x<front+.37){
      if(Math.abs(u)>2.48&&x<front)return;
      if(x<front-.68&&Math.abs(u)>1.4)return;
      return Math.abs(u)<(camera?.76:.583)&&(!camera||eye>y+.075&&eye<y+2.33);
    }
    if(camera&&(eye<y+.1||eye>y+(u>2.7?3.61:3.14)))return false;
    // Bridge the clearance margin at the two floor mask edges.
    if(u>1.96&&u<3.12)return !!dance&&Math.abs(v+6.91)<(camera?.498:.342)&&(!camera||eye<y+2.43);
    const floor=(u>=3.12?dance:hall)?.room.floors[0];
    return !!floor&&(camera?floor.clear(u,v):floor.safe(u,v));
  }
  const view=new Frustum(),matrix=new Matrix4();
  const opening=new Box3(new Vector3(front-.42,y-.06,Z-1),new Vector3(front+.2,y+2.55,Z+1));
  const side=new Box3(new Vector3(X+6.11,y-.02,Z+2.15),new Vector3(X+7.71,y+2.65,Z+2.75));
  function enclosed(cam){
    const {x,z}=cam.position;
    if(!hall||x<front+.18)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const inStudio=z>Z+2.51;
    if(dance){
      const across=view.intersectsBox(side);
      dance.group.visible=inStudio||across;
      // Keep the lamps active even when the foyer is behind the lens.
      for(const m of hall.group.children)if(m.isMesh)m.visible=!inStudio||across;
    }
    return inStudio||!view.intersectsBox(opening);
  }
  function restore(){
    if(hall)for(const m of hall.group.children)if(m.isMesh)m.visible=true;
  }
  // The street can only be seen through this rectangle. Reuse its four
  // edge planes for trees and parked cars. The sun keeps its own bounds.
  const west=new Matrix4(),outside=new Frustum();
  function street({x,y:h,z}){
    if(!hall||x<front+1.1||!inside(x,z))return;
    west.set(0,0,-1,z, 0,1,0,-h, 1,0,0,-x, 0,0,0,1);
    matrix.makePerspective(z-Z-1.06,z-Z+1.06,y+2.55-h,y-.08-h,x-front,2300);
    return outside.setFromProjectionMatrix(matrix.multiply(west));
  }
  function reflect(renderer,cam){
    if(dance&&cam.position.z>Z+2.67) dance.room.scene.userData.reflect(renderer,S,cam,dance.group,layer);
  }
  return {layer,update,inside,location,cover,pass,arrival,shots,enclosed,reflect,street,restore,
    depth:(_,x)=>x-front,level:(x,z)=>inside(x,z)?y:undefined};
}
