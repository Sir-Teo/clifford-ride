// Two levels of adjoining rooms mounted in the actual estate. Crossing any of
// these thresholds keeps the same walker, camera, sun and render target.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {frontX,frontZ,classX,doorZ,depth,width,hallEnd,lessons,upperLessons,steps,stairRise,landing,lintel} from './international-plan.js';
import {makeSchoolRoom} from './school-room.js';
import {makeInternationalHall} from './school-international-hall.js';
import {makeBridges} from './school-bridges.js';
import {makeShowcase} from './school-recipe-room.js';
import {makeLesson} from './school-lessons.js';

// The default layer always contains the complete scene. Layer 1 keeps
// just the wing and walker when solid walls hide the exterior.
export const teachingLayer=1;
export function internationalWalk(S,ground,compact,base){
  const y=(base??ground(frontX,-279.5)+.25)+landing;
  const {begin,end,edge,rise}=steps;
  const above=body=>inside(body.x,body.z)&&body.y>y+rise/2;
  const onSteps=(x,z)=>x>frontX&&x<frontX+edge&&z>=frontZ+begin&&z<=frontZ+end;
  function floorPlan(high,rooms){
    const Y=y+(high?rise:0);
    return [{x:frontX,z:frontZ,Y,high,name:high?'Gallery · 二楼':'International · 国际楼',
      draw:W=>makeInternationalHall(W,high)},...rooms.map(d=>({
        x:classX+width/2,z:d.z-doorZ,Y,high,lesson:d,
        aperture:new Box3(new Vector3(classX-.31,Y-.12,d.z-.85),new Vector3(classX+.1,Y+2.55,d.z+.85)),
        name:d.no+' · '+d.en,draw:W=>(!high?makeLesson:d.id==='bridges'?makeBridges:makeShowcase)(W,d)
      }))];
  }
  const groundFloor=floorPlan(false,lessons),upperFloor=floorPlan(true,upperLessons);
  const spaces=[...groundFloor,...upperFloor],hall=groundFloor[0];
  const lamps=[0,1].map(()=>new PointLight(0xfff4e3,19,11,1.55));
  function update(x,z,time,rain,eye){
    const dist=Math.hypot(x-frontX,z-frontZ);
    const stairDistance=Math.hypot(x-frontX-1,z-frontZ-begin);
    // Stagger construction on approach. Keep the entire interior resident
    // while crossing between classes, even when the camera looks outside.
    for(const [i,p] of spaces.entries()){
      // The second floor rooms stream in on approach to the flight.
      const near=p.high&&p.lesson?stairDistance<18-3*(i-groundFloor.length):dist<63-6*i;
      if(!p.room&&near){
        p.room=makeSchoolRoom(p.draw,compact);
        p.group=new Group();
        p.group.name=p.name;
        p.group.position.set(p.x,p.Y,p.z);
        p.group.add(...p.room.scene.children.filter(m=>m.isMesh));
        if(!i)p.group.add(...lamps);
        // The high rooms have no sightline to the exterior. Leave them
        // out of the outdoor, aerial and survey passes altogether.
        p.group.traverse(o=>p.high?o.layers.set(teachingLayer):o.layers.enable(teachingLayer));
        S.add(p.group);
      }
      if(!p.room)continue;
      if(dist>88){
        S.remove(p.group);p.group.clear();p.room.dispose();p.group=p.room=null;
      }else p.room.setSky(time,rain);
    }
    if(!hall.room)return;
    const high=eye>y+3.42,local=lessonAt(z,high),inClass=x>classX&&local;
    const lift=onSteps(x,z)?stairRise(z-frontZ):high?rise:0;
    for(const [i,lamp] of lamps.entries()){
      lamp.visible=time===2;
      const centre=inClass?local.z+3.04:z;
      lamp.position.set(inClass?9.2+(i?1.48:-1.48):2.34,2.76+lift,Math.min(hallEnd[1]-1.8,Math.max(-12.7,centre-frontZ+(i?2.65:-2.65))));
    }
  }
  function lessonAt(z,high=false){
    return (high?upperLessons:lessons).find(d=>z>d.z-doorZ&&z<d.z-doorZ+(d.depth??depth));
  }
  function inside(x,z){
    return x>=frontX&&x<classX+width&&z>frontZ+hallEnd[0]&&z<frontZ+hallEnd[1];
  }
  function level(x,z,feet){
    if(onSteps(x,z))return y+stairRise(z-frontZ);
    if(inside(x,z))return feet>y+rise/2?y+rise:y;
    if(x>335.13&&x<frontX&&Math.abs(z-frontZ)<4.8){
      const low=ground(335.13,z)+.045;
      return low+(y-low)*Math.min(1,(x-335.13)/2.29);
    }
  }
  function pass(x,z,eye,feet){
    if(!hall.room||x<334.83||x>classX+width+.2||z<frontZ+hallEnd[0]-.15||z>frontZ+hallEnd[1]+.15)return;
    const v=z-frontZ,dz=Math.abs(v),u=x-frontX,camera=eye!=null;
    const high=camera?eye>y+3.42:feet>y+rise/2;
    // Only the lower end admits walkers from 1F and only the upper end
    // opens onto 2F. The collision mask alone cannot distinguish them.
    const r=camera?.12:.274;
    if(u>0&&u<edge+r&&v>begin-.355&&v<end+.355){
      if(u<.244+r||u>edge-.075-r)return false;
      const step=y+stairRise(v);
      if(camera)return eye>step+.1&&eye<step+3.13;
      return Math.abs((feet??y)-step)<.38;
    }
    if(high){
      if(u<.36)return false;
    }else{
      if(u< -1.67)return dz<4.91?dz<4.02:undefined;
      if(u< -.52&&dz>1.67)return dz<4.91?dz<4.02:undefined;
      if(u<.56)return dz<(camera?.84:.661)&&(!camera||eye>y+.12&&eye<y+lintel-.02);
    }
    const h=y+(high?rise:0);
    if(camera&&(eye<h+.12||eye>h+3.11))return false;
    const levelRooms=high?upperFloor:groundFloor;
    let p=levelRooms[0];
    if(x>classX-.68){
      const d=lessonAt(z,high);
      if(!d)return false;
      if(x<classX+.32)return Math.abs(z-d.z)<(camera?.446:.346)&&(!camera||eye<h+2.31);
      p=levelRooms.find(r=>r.lesson===d);
    }
    const floor=p.room?.floors[0];
    return !!floor&&(camera?floor.clear:floor.safe)(x-p.x,z-p.z);
  }
  const view=new Frustum(),m=new Matrix4(),opening=new Box3(
    new Vector3(frontX-.13,y-.09,frontZ-1.2),new Vector3(frontX+.23,y+lintel+.13,frontZ+1.2));
  const stairOpening=new Box3(
    new Vector3(frontX,y+3.05,frontZ+begin-.3),
    new Vector3(frontX+edge+.2,y+rise+1.27,frontZ+end+.3));
  // The upper floor marker and hanging directory share a batch with
  // the rails, but sit just beyond the end of the stair opening.
  const upperSigns=new Box3(
    new Vector3(frontX+.12,y+rise+1.1,frontZ+end+.56),
    new Vector3(frontX+3.53,y+rise+3.3,frontZ+end+1.42));
  // The rooms share one wall. A camera east of it can only see its
  // own class and the hall. West of it, retain any doorway in the view.
  // Only hide groups during this camera's pass, never for map or fly.
  function clipRooms(cam,high){
    const {x,z}=cam.position;
    const local=x>classX+.2&&lessonAt(z,high);
    const flight=onSteps(x,z),across=flight||view.intersectsBox(stairOpening);
    // Stair rails live in the lower gallery. Preserve both light sources
    // even where the slab hides the rest of that group.
    if(high&&!across&&!view.intersectsBox(upperSigns)){
      for(const o of hall.group.children)if(o.isMesh)o.visible=false;
    }
    if(upperFloor[0].room)upperFloor[0].group.visible=high||across;
    // From the flight, looking down into 108 is still possible above
    // the second-floor slab. Test doorways on both levels here.
    for(const p of spaces)if(p.room&&p.lesson)
      p.group.visible=(flight||p.high===high)&&(local?p.lesson===local:x>classX-.34||view.intersectsBox(p.aperture));
  }
  function showRooms(){
    for(const p of spaces)if(p.room)p.group.visible=true;
    if(hall.room)for(const o of hall.group.children)if(o.isMesh)o.visible=true;
  }
  function enclosed(cam){
    const {x,y:h,z}=cam.position;
    if(!hall.room||!inside(x,z)||x<frontX+.34||h<=y||h>y+rise+3.18)return false;
    cam.updateMatrixWorld();
    view.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const high=h>y+3.42;
    clipRooms(cam,high);
    if(high||onSteps(x,z)||!view.intersectsBox(opening))return true;
    // From inside a classroom a line of sight must fit through *both*
    // apertures. Project the exterior opening onto the classroom wall.
    if(x<classX+.32)return false;
    const d=lessonAt(z);
    if(!d)return false;
    const t=(x-classX)/(x-frontX);
    return Math.abs(z+(frontZ-z)*t-d.z)>.82+t*1.22;
  }
  return {inside,update,pass,level,above,onSteps,lessonAt,enclosed,showRooms};
}
