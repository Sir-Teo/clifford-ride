// The foyer and classroom use their original local metres. Move one
// batched group into the north building, keeping the walk on the estate.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {makeClassroom,classViews} from './school-classroom.js';
import {doorstep,doorFor,foyerDoors,names} from './school-entries.js';
import {landings} from './school-landings.js';
import {upperX as X,upperZ as Z,upperY} from './upper-entry.js';

export function upperWalk(S,ground,compact,layer){
  const y=upperY(ground),outer=doorFor('upper');
  const shots=classViews.map(([u,h,v,...rest])=>[X+u,y+h,Z+v,...rest]);
  const doors=foyerDoors('upper'),body={y:0};
  const place=(id,doors,exit)=>({id,labels:names(id),outer,body,doors,exit});
  const foyer=place('upper',doors,{x:0,z:.34});
  const classroom=place('classroom',[],doors[0]);
  const [startX,startZ]=landings.classroom;
  function arrival(d,angle=0){
    const p=d?doorstep(d):{x:startX,z:startZ-1.16,h:0};
    return {x:X+p.x,y,z:Z+p.z,h:p.h+angle,dx:0,dz:0};
  }

  let room,group,lamps;
  function update(x,z,eye=y+1.6,time,rain){
    const range=(x-X)**2+(z-Z)**2;
    if(!room){
      if(range>39**2||eye>y+12||z<Z-1&&!inside(x,z))return;
      room=makeSchoolRoom(makeClassroom,compact);
      group=new Group();
      group.name='Upper Elementary · 高年级教学楼';
      group.position.set(X,y,Z);
      group.add(...room.scene.children.filter(o=>o.isMesh));
      lamps=new Group();
      for(const [u,v] of [[0,-5],[2.8,-14.36]]){
        const bulb=new PointLight(0xfff2d9,33,12,1.45);
        bulb.position.set(u,2.93,v);lamps.add(bulb);
      }
      group.add(lamps);
      group.traverse(o=>o.layers.enable(layer));
      S.add(group);
    }else if(range>54**2||eye>y+24){
      S.remove(group);group.clear();room.dispose();
      room=lamps=group=null;
      return;
    }
    room.setSky(time,rain);
    // Opaque facades hide the desks from every other side of the block.
    group.visible=eye<y+9&&(inside(x,z)||z>Z-1&&Math.abs(x-X)<3+Math.max(0,z-Z)*1.6);
    // The two entrances face each other across the lawn. Keep only the
    // nearer lamp pair active, including when both buildings are loaded.
    lamps.visible=group.visible&&time===2&&z< -156.5;
    return lamps.visible;
  }
  function inside(x,z){
    if(z>Z+.005||z<Z-18.95)return false;
    return z>Z-10.22?Math.abs(x-X)<2.41:x>X-1.49&&x<X+7.93;
  }
  // Reuse the local body just for directions. The authoritative walker
  // and the camera both retain their uninterrupted estate coordinates.
  function location(p){
    if(!inside(p.x,p.z))return;
    body.x=p.x-X;body.z=p.z-Z;body.h=p.h;
    body.dx=p.dx;body.dz=p.dz;
    return body.z< -10.2?classroom:foyer;
  }
  // Shorten the camera arm gradually along the covered approach,
  // leaving the full outdoor framing on the circular lawn.
  function cover(x,z){
    if(z<=Z)return inside(x,z)?1:0;
    return Math.max(0,Math.min(1,(Z+12-z)/10,(5-Math.abs(x-X))*.5));
  }
  function level(x,z){
    if(inside(x,z))return y;
    if(z>Z&&z<Z+2.45&&Math.abs(x-X)<1.97){
      const base=ground(x,z)+.116;
      if(z>Z+1.52)return base;
      return base+(y-base)*Math.min(1,Math.max(0,(Z+1.04-z)/.39));
    }
  }
  function pass(x,z,eye){
    if(!room||z>Z+.69||z<Z-19.24||x<X-2.6||x>X+8.12)return;
    const u=x-X,v=z-Z,camera=eye!=null;
    if(v>-.43){
      if(Math.abs(u)>2.35&&v>.02)return;
      return Math.abs(u)<(camera?.81:.627)&&(!camera||eye>y+.075&&eye<y+2.42);
    }
    if(camera&&(eye<y+.12||eye>y+3.12))return false;
    const floor=room.floors[0];
    return camera?floor.clear(u,v):floor.safe(u,v);
  }
  const view=new Frustum(),matrix=new Matrix4();
  const opening=new Box3(new Vector3(X-1.03,y-.06,Z-.32),new Vector3(X+1.03,y+2.61,Z+.56));
  function enclosed(cam){
    const {x,z}=cam.position;
    if(!room||z>Z-.34)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    if(!view.intersectsBox(opening))return true;
    // From the back tables, a ray to the lawn has to clear the inner
    // door too. Keep the exterior whenever either jamb could be visible.
    const depth=Z-z;
    return depth>10.68&&Math.abs(x-X)*10.2>.77*depth+1.08*(depth-10.2);
  }
  return {update,location,arrival,inside,cover,level,pass,shots,enclosed};
}
