// A playable connection, not a surveyed room assignment. The two risers
// face the lawn. The classroom's local -X wall faces north in the estate.
import {Group,PointLight} from './lib/three.module.min.js';
import {makeOpenLowerRoom} from './school-lower-room.js';
import {makeSchoolRoom} from './school-room.js';

export const schoolStart={x:307.65,z:-142.1,h:Math.PI};
const X=schoolStart.x;
export function schoolDoor(S,ground,compact){
  const floor=ground(X,-132.36)+.464;
  let room,group,light;
  function update(x,z,time){
    const d=(x-304)**2+(z+121)**2;
    if(room&&d>110**2){
      S.remove(group);
      group.clear();room.dispose();
      room=group=light=null;
    }else if(!room&&d<72**2){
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
      group.add(light);
      S.add(group);
    }
    if(light)light.visible=time===2;
  }
  function inside(x,z){
    return x>299.36&&x<309.11&&z>=-125.1&&z< -115.5;
  }
  function level(x,z){
    if(inside(x,z))return floor;
    if(Math.abs(x-X)>1.86||z>=-125.1||z< -132.36)return;
    if(z< -126.24)return ground(x,z)+.116;
    const step=t=>Math.max(0,Math.min(1,t));
    return floor-.334+.17*step((z+126.22)/.224)+.164*step((z+125.97)/.224);
  }
  // Across the stair strip we replace the old bike stop with real
  // jambs. The returned undefined always delegates to estate collisions.
  function pass(x,z,eye){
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
    return x>299.56&&x<308.9&&z< -115.72;
  }
  return {update,inside,level,pass};
}
