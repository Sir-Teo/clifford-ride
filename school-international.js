// Five adjoining volumes mounted in the actual estate. Crossing any of
// these thresholds keeps the same walker, camera, sun and render target.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {frontX,frontZ,classX,doorZ,depth,width,hallEnd,lessons,landing,lintel} from './international-plan.js';
import {makeSchoolRoom} from './school-room.js';
import {makeInternationalHall} from './school-international-hall.js';
import {makeLesson} from './school-lessons.js';

// The default layer always contains the complete scene. Layer 1 keeps
// just the wing and walker when solid walls hide the exterior.
export const teachingLayer=1;
export function internationalWalk(S,ground,compact,base){
  const y=(base??ground(frontX,-279.5)+.25)+landing;
  const spaces=[{x:frontX,z:frontZ,name:'International · 国际楼',draw:makeInternationalHall},
    ...lessons.map(d=>({x:classX+width/2,z:d.z-doorZ,lesson:d,
      aperture:new Box3(new Vector3(classX-.31,y-.12,d.z-.85),new Vector3(classX+.1,y+2.55,d.z+.85)),
      name:d.no+' · '+d.en,draw:W=>makeLesson(W,d)}))];
  const hall=spaces[0];
  const lamps=[0,1].map(()=>new PointLight(0xfff4e3,19,11,1.55));
  function update(x,z,time,rain){
    const dist=Math.hypot(x-frontX,z-frontZ);
    // Stagger construction on approach. Keep the entire interior resident
    // while crossing between classes, even when the camera looks outside.
    for(const [i,p] of spaces.entries()){
      if(!p.room&&dist<63-6*i){
        p.room=makeSchoolRoom(p.draw,compact);
        p.group=new Group();
        p.group.name=p.name;
        p.group.position.set(p.x,y,p.z);
        p.group.add(...p.room.scene.children.filter(m=>m.isMesh));
        if(!i)p.group.add(...lamps);
        p.group.traverse(o=>o.layers.enable(teachingLayer));
        S.add(p.group);
      }
      if(!p.room)continue;
      if(dist>88){
        S.remove(p.group);p.group.clear();p.room.dispose();p.group=p.room=null;
      }else p.room.setSky(time,rain);
    }
    if(!hall.room)return;
    const local=lessonAt(z),inClass=x>classX&&local;
    for(const [i,lamp] of lamps.entries()){
      lamp.visible=time===2;
      const centre=inClass?local.z+3.04:z;
      lamp.position.set(inClass?9.2+(i?1.48:-1.48):2.34,2.76,Math.min(hallEnd[1]-1.8,Math.max(-12.7,centre-frontZ+(i?2.65:-2.65))));
    }
  }
  function lessonAt(z){
    return lessons.find(d=>z>d.z-doorZ&&z<d.z-doorZ+(d.depth??depth));
  }
  function inside(x,z){
    return x>=frontX&&x<classX+width&&z>frontZ+hallEnd[0]&&z<frontZ+hallEnd[1];
  }
  function level(x,z){
    if(inside(x,z))return y;
    if(x>335.13&&x<frontX&&Math.abs(z-frontZ)<4.8){
      const low=ground(335.13,z)+.045;
      return low+(y-low)*Math.min(1,(x-335.13)/2.29);
    }
  }
  function pass(x,z,eye){
    if(!hall.room||x<334.83||x>classX+width+.2||z<frontZ+hallEnd[0]-.15||z>frontZ+hallEnd[1]+.15)return;
    const dz=Math.abs(z-frontZ),camera=eye!=null;
    if(x<frontX-1.67)return dz<4.91?dz<4.02:undefined;
    if(x<frontX-.52&&dz>1.67)return dz<4.91?dz<4.02:undefined;
    if(camera&&(eye<y+.12||eye>y+3.11))return false;
    if(x<frontX+.56)return dz<(camera?.84:.661)&&(!camera||eye<y+lintel-.02);
    let p=hall;
    if(x>classX-.68){
      const d=lessonAt(z);
      if(!d)return false;
      if(x<classX+.32)return Math.abs(z-d.z)<(camera?.446:.346)&&(!camera||eye<y+2.31);
      p=spaces[lessons.indexOf(d)+1];
    }
    const floor=p.room?.floors[0];
    return !!floor&&(camera?floor.clear:floor.safe)(x-p.x,z-p.z);
  }
  const view=new Frustum(),m=new Matrix4(),opening=new Box3(
    new Vector3(frontX-.13,y-.09,frontZ-1.2),new Vector3(frontX+.23,y+lintel+.13,frontZ+1.2));
  // The rooms share one wall. A camera east of it can only see its
  // own class and the hall. West of it, retain any doorway in the view.
  // Only hide groups during this camera's pass, never for map or fly.
  function clipRooms(cam){
    const {x,y:h,z}=cam.position;
    if(!inside(x,z)||x<frontX+.45||h<=y||h>y+3.18)return;
    const local=x>classX+.2&&lessonAt(z);
    for(const p of spaces)if(p.room&&p.lesson)
      p.group.visible=local?p.lesson===local:x>classX-.34||view.intersectsBox(p.aperture);
  }
  function showRooms(){
    for(const p of spaces)if(p.room)p.group.visible=true;
  }
  function enclosed(cam){
    const {x,y:h,z}=cam.position;
    if(!hall.room||!inside(x,z)||x<frontX+.45||h<=y||h>y+3.18)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    clipRooms(cam);
    if(!view.intersectsBox(opening))return true;
    // From inside a classroom a line of sight must fit through *both*
    // apertures. Project the exterior opening onto the classroom wall.
    if(x<classX+.32)return false;
    const d=lessonAt(z);
    if(!d)return false;
    const t=(x-classX)/(x-frontX);
    return Math.abs(z+(frontZ-z)*t-d.z)>.82+t*1.22;
  }
  return {inside,update,pass,level,lessonAt,enclosed,showRooms};
}
