// BC0104009, west of Clifford Hotel. The tower keeps the four surveyed
// corners. See docs/office.md for the podium plan and photo identification.
import {isCliffordHotel} from './hotel.js';

const original='6404,-9883,6408,-9332,6775,-9334,6771,-9886';
export const tower=[[640.4,-988.3],[640.8,-933.2],[677.5,-933.4],[677.1,-988.6]];
export const podium=[[630.2,-971],[630.2,-918.6],[718.4,-918.6],[718.4,-926.4],
  [722,-926.4],[722,-944],[718.4,-944],[718.4,-946.2],[677.4,-946.2],[677.2,-971]];
const combined=[tower[0],[640.5,-971],...podium.slice(0,-1),tower[3]].flat().map(v=>Math.round(v*10));
const roads=[[191,-787197846],[245,214974122],[333,-1788448056],[724,-1332698807]];
export function officeModel(d){
  const b=d.buildings?.[1465];
  if(d.office!==undefined||b?.[0]!==9||b[1]!==25||b[3]!=='祈福总部'||b[4]?.join()!==original||
     !isCliffordHotel(d.buildings[922])||!roads.every(([i,h])=>
       d.roads?.[i]?.[5]?.reduce((v,x)=>Math.imul(v,31)+x|0,0)===h))return d;
  const block=b.slice(),buildings=d.buildings.slice();
  block[1]=23;
  block[4]=combined;
  buildings[1465]=block;
  return {...d,buildings,office:{old:b,block}};
}

export function officeBlocked({x,z,k}){
  if(k>2||x<628||x>722||z< -996||z> -917)return false;
  return x>=630&&x<=722&&z>= -971||x>637&&x<712&&z>= -992;
}

export function officeLook(hash){
  // Across from the short palm island, looking past it into the main lobby.
  if(hash==='#convention')return {x:670.54,z:-917.42,d:12.12,yaw:-.425,p:-.104,focus:4.44,fov:55,minHorizontalFov:76};
  // West from the north carriageway. Keep the gold slats under
  // the deck in the foreground, with the sky visible above the roof.
  if(hash==='#officelink')return {x:679.75,z:-907.07,d:11.15,yaw:1.553,p:-.459,focus:7.52,fov:66};
  if(hash==='#leaf')return {x:698,z:-969,d:7.25,yaw:1.088,p:-.051,focus:1.94};
  if(hash==='#headquarters')return {x:671,z:-956,d:192,yaw:2.34,p:.644,focus:21};
}
