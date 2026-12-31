// A playable connection, not a surveyed room assignment. The two risers
// face the lawn. The classroom's local -X wall faces north in the estate.
import {southRooms} from './school-south.js';
import {linkPass} from './school-south-plan.js';
import {Group,PointLight} from './lib/three.module.min.js';
import {recreationWalk} from './school-recreation.js';
import {teachingWalk,secondaryLayer} from './school-teaching-walk.js';
import {teachingLayer,internationalWalk} from './school-international.js';
import {makeOpenLowerRoom} from './school-lower-room.js';
import {passageX,passageZ,makePassage,passageRooms} from './school-passage.js';
import {passageWalk,passageLayer} from './school-passage-walk.js';
import {nearSchool,roomDoors} from './school-entries.js';
import {makeSchoolRoom} from './school-room.js';

export const schoolStart={x:307.65,z:-142.1,h:Math.PI};
const X=schoolStart.x;
export function schoolDoor(S,ground,compact,internationalBase){
  const floor=ground(X,-132.36)+.464;
  let room,passage,group,light;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const adminTop=ground(330.14,-153.28)+.13;
  const stair=x=>adminTop+.17*clamp((x-338.91)/.38)+1.63*clamp((x-339.29)/2.28);
  const upper=teachingWalk(S,ground,compact,teachingLayer);
  const high=teachingWalk(S,ground,compact,secondaryLayer);
  const sports=recreationWalk(S,ground,compact);
  const lower=passageWalk(S,floor,compact,ground(X,-94.68)+.081);
  const south=southRooms(S,ground,compact);
  const teaching=(z,x)=>x!=null&&(z>35||x>337&&z>=-156&&z< -140)?south:z< -351.4?sports:z< -245?high:z< -155?upper:lower;
  const wing=internationalWalk(S,ground,compact,internationalBase);
  let idle=false;
  function update(x,z,time,rain,eye,body){
    // Above the roofline, run the same unload pass as leaving campus.
    // The estate origin is outside every interior's retention radius.
    if(eye>floor+40||!nearSchool(x,z)){
      if(idle)return;
      idle=true;
      x=z=0;
    }else idle=false;
    south.update(x,z,time,rain);
    lower.update(x,z,time,rain,eye);
    sports.update(x,z,eye,time,rain);
    const highLit=high.update(x,z,eye,time,rain);
    wing.update(x,z,time,rain,eye,body,highLit);
    const upperLit=upper.update(x,z,eye,time,rain);
    const d=(x-304)**2+(z+121)**2;
    if(room&&d>110**2){
      lower.connect(null,null);
      S.remove(group);
      group.clear();room.dispose();passage.dispose();passage=null;
      room=group=light=null;
    }else if(!room&&(d<72**2||lower.inside(x,z))){
      room=makeSchoolRoom(makeOpenLowerRoom,compact);
      group=new Group();
      group.name='Lower Elementary · 低年级教室';
      group.position.set(309.11,floor,-120.3);
      group.rotation.y=-Math.PI/2;
      // Only the meshes join the estate. Its own sun, weather, render
      // target and camera continue across the threshold.
      group.add(...room.scene.children.filter(m=>m.isMesh));
      // Ceiling lights over the carpet and in the porch. Keep the
      // exterior surroundings dark enough to read through the open door.
      light=new Group();
      for(const [x,y,z,intensity] of [[0,3,4.8,26],[-6.95,2.64,1.46,16]]){
        const lamp=new PointLight(0xfff3df,intensity,9,1.6);
        lamp.position.set(x,y,z);light.add(lamp);
      }
      passage=makeSchoolRoom(W=>{
        makePassage(W);
        roomDoors(W,[...passageRooms,
          {id:'gym',label:['Gym across the yard  ↑','穿过中庭 · 体育馆  ↑'],x:X,z:-95.74,h:Math.PI,y:2.55}
        ],passageX,passageZ);
      },compact,[]);
      const hall=new Group();
      hall.name='Reading Month · 阅读月';
      hall.rotation.y=Math.PI/2;
      hall.position.set(4.8,0,1.46);
      hall.add(...passage.scene.children.filter(m=>m.isMesh));
      group.add(light,hall);
      lower.connect(group,hall);
      // Retain the two-light budget when moving between the rooms.
      for(let j=0;j<2;j++){
        const lamp=new PointLight(0xfff3df,39,12,1.45);
        lamp.position.set(9.4+j*10.6,2.9,1.46);light.add(lamp);
      }
      group.traverse(o=>o.layers.enable(passageLayer));
      S.add(group);
    }
    if(light){
      room.setSky(time,rain);passage.setSky(time,rain);
      light.visible=time===2&&!upperLit;
      light.children.forEach((lamp,i)=>lamp.visible=(i<2)===(z<passageZ));
    }
  }
  function inside(x,z){
    return wing.inside(x,z)||teaching(z,x).inside(x,z);
  }
  function level(x,z,feet){
    if(z< -351.4)return sports.level(x,z,feet);
    if(z< -300)return wing.level(x,z,feet);
    if(z< -185)return teaching(z).level(x,z);
    if(south.inside(x,z))return south.level(x,z,feet);
    const h=lower.level(x,z,feet);
    if(h!=null)return h;
    if(z>=-95.4&&z< -94.68&&Math.abs(x-X)<.92){
      const drop=floor-ground(x,z)-.081;
      return floor-.137*clamp((z+95.28)/.28)-(drop-.137)*clamp((z+95)/.32);
    }
    if(inside(x,z))return floor;
    if(x>338.9&&x<342&&Math.abs(z+153.28)<1.12)
      return stair(x);
    if(Math.abs(x-X)>1.86||z>=-125.1||z< -132.36)return;
    // Blend to the fixed porch before the two risers. Centre the rise
    // on the first tread and spread each half over a full sprint stride.
    if(z< -126.263){
      const approach=ground(x,z)+.116;
      return approach+(floor-.334-approach)*clamp((z+126.763)/.5);
    }
    return floor-.334+.17*clamp((z+126.263)/.3)+.164*clamp((z+125.963)/.3);
  }
  // Across the stair strip we replace the old bike stop with real
  // jambs. The returned undefined always delegates to estate collisions.
  function pass(x,z,eye,feet){
    if(z> -12&&z<19){
      const open=linkPass(x,z,eye,ground);
      if(open!=null)return open;
    }
    if(x>338.48&&x<=341.66&&Math.abs(z+153.28)<1.24)
      return Math.abs(z+153.28)<.91&&(eye==null||eye>stair(x)+.32&&eye<adminTop+3.99);
    if(z< -351.4)return sports.pass(x,z,eye,feet);
    if(z< -300)return wing.pass(x,z,eye,feet);
    if(z< -185)return teaching(z).pass(x,z,eye);
    if(teaching(z,x)===south){
      const hit=south.pass(x,z,eye,feet);
      if(hit!=null)return hit;
    }
    const side=lower.pass(x,z,eye,feet);
    if(side!=null)return side;
    if(room&&z>=passageZ-.08&&z< -94.91&&Math.abs(x-X)<2.54){
      const dx=Math.abs(x-X),camera=eye!=null;
      if(camera&&(eye>floor+3.07||eye<floor+.16))return false;
      if(z<passageZ+.54||z> -96.15)return dx<(camera?.55:.395)&&(!camera||eye<floor+2.36);
      return dx<(camera?2.04:1.81);
    }
    if(!room||x<299||x>309.5||z< -126.5||z> -115.3)return;
    const camera=eye!=null,clear=camera?.52:.394,dx=Math.abs(x-X);
    if(z< -125.29){
      if(dx>2.17)return;
      if(z< -126.31)return true;
      return dx<clear&&(!camera||eye<floor+2.27);
    }
    if(!camera)return room.floors[0].safe(z+120.3,309.11-x);
    if(eye>floor+3.16||eye<floor+.22)return false;
    if(z< -124.94)return dx<clear&&eye<floor+2.25;
    if(z> -115.86)return dx<clear&&eye<floor+2.29;
    return x>299.56&&x<308.9;
  }
  return {update,inside,level,pass,wing,upper,high,sports,lower,south,teaching};
}
