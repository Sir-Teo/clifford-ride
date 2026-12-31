// All five galleries share the estate's walker, camera, sun and render target.
import {Box3,Frustum,Group,Matrix4,PointLight,Vector3} from './lib/three.module.min.js';
import {frontX,frontZ,classX,doorZ,depth,width,hallEnd,westEnd,floors,lastFloor,steps,stairRise,landing,lintel} from './international-plan.js';
import {toCampus,toGallery,entranceX,entranceZ} from './international-axis.js';
import {courtDoor,courtSill,courtVisible,passage,passageClear,passageFloor} from './school-court-stair.js';
import {cisRooms} from './school-cis.js';
import {lessonExit} from './school-lesson-exit.js';
import {makeSchoolRoom} from './school-room.js';
import {makeInternationalHall} from './school-international-hall.js';
import {makeBridges} from './school-bridges.js';
import {makeShowcase} from './school-recipe-room.js';
import {makeLesson} from './school-lessons.js';
import {makeStoryRoom} from './school-story-room.js';
import {makeTechRoom} from './school-tech-rooms.js';
import {makeCultureRoom} from './school-culture-rooms.js';

// Shared with the illustrated directory. Keep builders out of the plan
// so that a map or a list of room numbers needs no renderer.
export function classroomBuilder(storey,d){
  switch(storey){
    case 0:return W=>makeLesson(W,d);
    case 1:return d.id==='bridges'?makeBridges:W=>makeShowcase(W,d);
    case 2:return W=>makeStoryRoom(W,d.id);
    case 3:return W=>makeTechRoom(W,d.id);
    case 4:return W=>makeCultureRoom(W,d.id);
  }
}

// The default layer always contains the complete outdoor scene. Layer 1
// keeps just the wing and walker when solid walls hide the exterior.
export const teachingLayer=1;
export function internationalWalk(S,ground,compact,base){
  const y=(base??ground(entranceX,entranceZ)+.25)+landing;
  // All three axes for frustum tests must be in the same frame. Rotate
  // the projection into the gallery frame once, including for the stairs.
  const campusMatrix=new Matrix4().makeRotationY(Math.PI/2);
  campusMatrix.setPosition(entranceX-frontZ,0,entranceZ+frontX);
  const {begin,end,edge,rise}=steps;
  const height=i=>y+i*rise;
  const drop=y-courtSill(ground);
  const cis=cisRooms(S,compact,height,teachingLayer);
  const nearest=h=>Math.max(0,Math.min(lastFloor,Math.round((h-y)/rise)));
  function storey(body){
    const {x,z}=toGallery(body.x,body.z);
    return inside(x,z)?nearest(body.y):0;
  }
  const above=body=>storey(body)>0;
  const onSteps=(x,z)=>x>frontX&&x<frontX+edge&&z>=frontZ+begin&&z<=frontZ+end;
  // Four runs share a plan. Subtract the local rise before choosing
  // the flight so that rounding at mid-flight cannot jump a storey.
  const flightAt=(z,feet)=>Math.min(lastFloor-1,nearest(feet-stairRise(z-frontZ)));
  const stepHeight=(z,feet)=>height(flightAt(z,feet))+stairRise(z-frontZ);
  const levels=floors.map((rooms,i)=>{
    const Y=height(i);
    return [{x:frontX,z:frontZ,Y,name:i?'Gallery · '+(i+1)+'F':'International · 国际楼',
      draw:W=>makeInternationalHall(W,i,drop)},...rooms.map(d=>({
        x:classX+width/2,z:d.z-doorZ,Y,lesson:d,
        aperture:new Box3(new Vector3(classX-.31,Y-.12,d.z-.85),new Vector3(classX+.1,Y+2.55,d.z+.85)),
        name:d.no+' · '+d.en,draw:classroomBuilder(i,d)
      }))];
  });
  const spaces=levels.flat(),hall=levels[0][0];
  const lamps=[0,1].map(()=>new PointLight(0xfff4e3,19,11,1.55));
  function mount(p,i){
    p.room=makeSchoolRoom(p.draw,compact);
    p.group=new Group();
    p.group.name=p.name;
    const position=toCampus(p.x,p.z);
    p.group.rotation.y=Math.PI/2;
    p.group.position.set(position.x,p.Y,position.z);
    p.group.add(...p.room.scene.children.filter(m=>m.isMesh));
    if(p===hall)p.group.add(...lamps);
    // Upper floors have no sightline to the exterior.
    p.group.traverse(o=>i?o.layers.set(teachingLayer):o.layers.enable(teachingLayer));
    S.add(p.group);
  }
  function release(p){
    S.remove(p.group);p.group.clear();p.room.dispose();p.group=p.room=null;
  }
  function update(x,z,time,rain,eye,body,otherLamps){
    const dist=Math.hypot(x-frontX,z-frontZ);
    const current=body&&inside(x,z)?nearest(body.y):0;
    const world=toCampus(x,z);
    if(dist>88){
      cis.update(world.x,world.z,current,time,rain);
      if(hall.room)for(const p of spaces)if(p.room)release(p);
      return;
    }
    const approach=Math.hypot(x-frontX-1,z-frontZ-begin);
    const descent=Math.hypot(x-frontX-1,z-frontZ-end);
    // Stream in the next gallery before climbing. Its classrooms appear
    // one at a time as the walker approaches the steps. Retain the last
    // landing for the return trip, but release distant classroom textures.
    for(const [i,level] of levels.entries())for(const [j,p] of level.entries()){
      const diff=i-current;
      let near=false;
      if(i===0&&(!j||!current))near=dist<(j?44-3*j:63);
      else if(!diff)near=true;
      else if(diff===1)near=j?approach<18-3*j:dist<33;
      else if(diff===-1)near=!j||descent<18-2*j;
      if(!p.room&&near)mount(p,i);
      if(!p.room)continue;
      // Only the stair opening exposes classrooms on a different floor.
      // Leave a buffer beyond both prefetch zones for brief reversals.
      const farFromSteps=diff===1&&approach>23||diff===-1&&descent>23;
      const unusedClass=p.lesson&&(farFromSteps||i===0&&dist>55);
      if(p!==hall&&(Math.abs(diff)>1||unusedClass))release(p);
      else p.room.setSky(time,rain);
    }
    // The upper atrium cameras are four storeys above the walker.
    // Keep the passage visible to the lens resident between frames.
    const gallery=eye!=null&&eye>=height(4)&&x>classX+width?4:current;
    cis.update(world.x,world.z,gallery,time,rain);
    if(!hall.room)return;
    const local=lessonAt(z,current),inClass=x>classX&&local&&!cis.at(world.x,world.z,current);
    const lift=onSteps(x,z)?stepHeight(z,body?.y??(eye!=null?eye-1.6:y))-y:current*rise;
    for(const [i,lamp] of lamps.entries()){
      lamp.visible=time===2&&!otherLamps;
      const centre=inClass?local.z+3.04:z;
      lamp.position.set(inClass?9.2+(i?1.48:-1.48):2.34,2.76+lift,Math.min(hallEnd[1]-1.8,Math.max(-12.7,centre-frontZ+(i?2.65:-2.65))));
    }
  }
  function lessonAt(z,i=0){
    return floors[+i].find(d=>z>d.z-doorZ&&z<d.z-doorZ+(d.depth??depth));
  }
  function inside(x,z){
    if(passage(x-frontX,z-frontZ))return true;
    if(x<frontX||x>frontX+23.4||z<frontZ-30||z>frontZ+hallEnd[1])return false;
    const w=toCampus(x,z);
    return x<classX+width&&z>frontZ+westEnd(0)||cis.inside(w.x,w.z);
  }
  function level(x,z,feet=y){
    if(onSteps(x,z))return stepHeight(z,feet);
    if(passage(x-frontX,z-frontZ))return y+passageFloor(x-frontX,z-frontZ,drop);
    if(inside(x,z))return height(nearest(feet));
    if(x>335.13&&x<frontX&&Math.abs(z-frontZ)<4.8){
      const foot=toCampus(335.13,z);
      const low=ground(foot.x,foot.z)+.045;
      return low+(y-low)*Math.min(1,(x-335.13)/2.29);
    }
  }
  const eyeFloor=eye=>nearest(eye-1.62);
  function pass(x,z,eye,feet=y){
    // The L-shaped passage opens at court level. It is the only
    // ground-floor break in the east end wall beside room 108.
    if(hall.room&&z>frontZ+27.39&&z<frontZ+30.59&&x>=frontX&&x<frontX+14.32){
      const v=z-frontZ,u=x-frontX;
      if(v>=30.1&&Math.abs(u-12.35)>1.19)return;
      if(v>=27.83||u>1.2&&u<3.78)return (eye!=null?eyeFloor(eye):nearest(feet))===0&&
        passageClear(u,v,eye==null?null:eye-y,drop);
    }
    if(!hall.room||x<334.83||x>frontX+23.44||z<frontZ-30.1||z>frontZ+hallEnd[1]+.15)return;
    const v=z-frontZ,dz=Math.abs(v),u=x-frontX,camera=eye!=null;
    const i=camera?eyeFloor(eye):nearest(feet);
    if(x>frontX+.4){
      const w=toCampus(x,z),ok=cis.pass(w.x,w.z,i,eye);
      if(ok!=null)return ok;
      if(x>classX+width+.15||z<frontZ+westEnd(i)-.06)return false;
    }
    const r=camera?.12:.274;
    if(u>0&&u<edge+r&&v>begin-.355&&v<end+.355){
      if(u<.244+r||u>edge-.075-r)return false;
      const step=stepHeight(z,camera?eye-1.62:feet);
      if(camera)return eye>step+.23&&eye<step+3.13;
      return Math.abs(feet-step)<.38;
    }
    if(i){
      if(u<.36)return false;
    }else{
      if(u< -1.67)return dz<4.91?dz<4.02:undefined;
      if(u< -.52&&dz>1.67)return dz<4.91?dz<4.02:undefined;
      if(u<.56)return dz<(camera?.84:.661)&&(!camera||eye>y+.12&&eye<y+lintel-.02);
    }
    const h=height(i);
    if(camera&&(eye<h+.12||eye>h+3.11))return false;
    let p=levels[i][0];
    if(x>classX-.68){
      const d=lessonAt(z,i);
      if(!d)return false;
      if(x<classX+.32)return Math.abs(z-d.z)<(camera?.446:.346)&&(!camera||eye<h+2.31);
      p=levels[i].find(r=>r.lesson===d);
    }
    const floor=p.room?.floors[0];
    return !!floor&&(camera?floor.clear:floor.safe)(x-p.x,z-p.z);
  }
  const worldView=new Frustum(),view=new Frustum(),m=new Matrix4(),opening=new Box3(
    new Vector3(frontX-.13,y-.09,frontZ-1.2),new Vector3(frontX+.23,y+lintel+.13,frontZ+1.2));
  const eastExit=new Box3(
    new Vector3(courtDoor.x-.15,y-drop-.23,courtDoor.z-1.26),
    new Vector3(courtDoor.x+.14,y-drop+courtDoor.head+.14,courtDoor.z+1.26));
  const flights=floors.slice(1).map((_,i)=>new Box3(
    new Vector3(frontX,height(i)+3.05,frontZ+begin-.3),
    new Vector3(frontX+edge+.2,height(i+1)+1.27,frontZ+end+.3)));
  const signs=floors.slice(1).map((_,i)=>new Box3(
    new Vector3(frontX+.12,height(i+1)+1.1,frontZ+end+.56),
    new Vector3(frontX+3.53,height(i+1)+3.3,frontZ+end+1.42)));
  // The upper guard and directory belong to the lower flight. Keep
  // both galleries visible through the opening, even at the slab edge.
  function clipRooms(x,z,h,current,{interior:hide,inside:sideRoom}){
    const local=x>classX+.2&&lessonAt(z,current);
    const flight=onSteps(x,z)?flightAt(z,h-1.62):-1;
    for(const [i,level] of levels.entries()){
      const inFlight=flight>=0&&(i===flight||i===flight+1);
      const adjacent=Math.abs(i-current)===1;
      const visible=i===current||inFlight||!sideRoom&&!local&&adjacent&&(
        view.intersectsBox(flights[Math.min(i,current)])||i<current&&view.intersectsBox(signs[i]));
      const group=level[0].group;
      if(group){
        // Keep the shared pair of lamps active even above the lobby.
        if(i===0){for(const o of group.children)if(o.isMesh)o.visible=!hide&&visible}
        else group.visible=!hide&&visible;
      }
      for(const p of level)if(p.lesson&&p.room)
        p.group.visible=!sideRoom&&(inFlight||i===current)&&(local?p.lesson===local:x>classX-.34||view.intersectsBox(p.aperture));
    }
  }
  function showRooms(){
    cis.exterior();
    for(const p of spaces)if(p.room)p.group.visible=true;
    if(hall.room)for(const o of hall.group.children)if(o.isMesh)o.visible=true;
  }
  function enclosed(cam){
    const {x,z}=toGallery(cam.position.x,cam.position.z),h=cam.position.y;
    if(!hall.room||!inside(x,z)||x<frontX+.34||h<=y||h>height(lastFloor)+3.18)return false;
    cam.updateMatrixWorld();
    worldView.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    view.setFromProjectionMatrix(m.multiply(campusMatrix));
    const i=eyeFloor(h),u=x-frontX,v=z-frontZ;
    // Beyond the blind corner, neither the main door nor any of the
    // classrooms are visible. Keep the hall batch with the stair itself.
    const east=!i&&u>5.7&&passage(u,v);
    const here=cis.visible(cam.position.x,cam.position.z,i,worldView,east||x>classX+.2&&lessonAt(z,i));
    clipRooms(x,z,h,i,east?{inside:true}:here);
    if(!i&&v>27.5&&courtVisible(u,v)&&worldView.intersectsBox(eastExit))return false;
    if(east)return true;
    if(here.inside)return i>0||here.interior||!view.intersectsBox(opening);
    if(i||onSteps(x,z)||!view.intersectsBox(opening))return true;
    // From inside a classroom a line of sight must fit through *both*
    // apertures. Project the exterior opening onto the classroom wall.
    if(x<classX+.32)return false;
    const d=lessonAt(z);
    if(!d)return false;
    const t=(x-classX)/(x-frontX);
    return Math.abs(z+(frontZ-z)*t-d.z)>.82+t*1.22;
  }
  // The fixed panes have opaque backing. From the central ground-floor
  // gallery, only the open pair of doors reveals the grounds to the south.
  // Keep the normal outdoor view near the sill and by the east return.
  const outside=new Frustum(),lens=new Matrix4();
  function street({x,y:h,z}){
    const distance=entranceZ-z,u=x-entranceX;
    if(distance<2.5||distance>8||Math.abs(u)>8||h<=y||h>=y+3.18)return;
    m.set(-1,0,0,x, 0,1,0,-h, 0,0,-1,z, 0,0,0,1);
    // The recessed secondary entrance is 43 m across the plaza.
    // Keep the entire teaching block, including the doors at its far
    // end. From off centre, the compact entry reveals that second sill.
    // If the sightline clears a corner or the roof, keep the full range.
    const scale=43/distance,centre=entranceX-u*scale,radius=1.2*(1+scale);
    const short=centre-radius>281&&centre+radius<332&&
      lintel+.13+(y+lintel+.13-h)*scale<17;
    return outside.setFromProjectionMatrix(lens.makePerspective(
      u-1.2,u+1.2,y+lintel+.13-h,y-.09-h,distance,short?distance+162:2300).multiply(m));
  }
  // Translate only at the boundary. Door tests and floor masks inside
  // the hall run in the same local axes used by the builders.
  const along=x=>frontZ+(x-entranceX);
  const into=z=>frontX+(entranceZ-z);
  const lessonFloor=(i,d)=>levels[i].find(p=>p.lesson===d).room?.floors[0];
  return {
    inside:(x,z)=>inside(into(z),along(x)),
    update:(x,z,time,rain,eye,body,otherLamps)=>update(into(z),along(x),time,rain,eye,body,otherLamps),
    pass:(x,z,eye,feet)=>pass(into(z),along(x),eye,feet),
    level:(x,z,feet)=>level(into(z),along(x),feet),
    onSteps:(x,z)=>onSteps(into(z),along(x)),
    flightAt:(x,feet)=>flightAt(along(x),feet),
    lessonAt:(x,i)=>lessonAt(along(x),i),
    lessonFloor,
    exitLine:(x,z,i,d)=>lessonExit(lessonFloor(i,d),x,z,entranceX+(d.z-frontZ)),
    location:p=>cis.location(p,nearest(p.y)),
    arrival:cis.arrival,branches:cis.branches,lift:cis.lift,
    height,storey,above,enclosed,street,showRooms
  };
}
