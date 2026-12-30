// Daytime staging only. The booth and empty stall are documented in
// docs/yiyun-street.md. Leave the drive and both exit sides clear.
import {yiyunPoint} from './yiyun-parking.js';

export function yiyunPeople(D,add){
  if(!D?.yiyunCourt)return;
  const stand=(x,z,h)=>({x,z,h,speed:0,day:true});
  add('yiyunGate',stand(...yiyunPoint(609.51,-23.34),2.86),'#36526b',1);
  // Talk near the rear hedge of the vacant third bay at 6栋.
  add('yiyunRow',stand(-1109.46,646.71,.46),'#ad5243',.95,true);
  add('yiyunRow',stand(-1109.03,647.59,Math.PI+.46),'#d5b064',.99,true);
}
