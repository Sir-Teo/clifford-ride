// 5座, the west arcades and the narrow concrete walk from 241.
// Use the lobby coordinates shared with the brick garden to its east.
import {brickPoint as p,brickLocal} from './horizon-brick.js';
import {axis} from './horizon-shoulder.js';
const shape=[[1289.1,380.9],[1286.9,387.1],[1294.4,389.8],[1290.6,400.4],[1311.4,407.8]];
export function fiveFace(ring,i){
  if(ring.length!==16||i<3||i>5||!shape.every(([x,z],j)=>ring[j+3][0]===x&&ring[j+3][1]===z))return;
  return ['slit','screen','arcade'][i-3];
}

const [x,z]=axis[2],[X,Z]=axis[3],len=Math.hypot(X-x,Z-z);
const normal=(a,b)=>((a-x)*(Z-z)-(b-z)*(X-x))/len;
const rate=normal(...p(-17,1))-normal(...p(-17,0));
export const fiveCenter=-17.218,fiveHalf=.941,fiveEnd=11.127;
export const toe=u=>(2.256-normal(...p(u,0)))/rate;
export const lip=(u,d)=>.067+.071*Math.max(0,1-(d-toe(u))*rate/.307);
export function fiveLift(x,z){
  if(x<1281||x>1291||z<386||z>404)return 0;
  const [u,d]=brickLocal(x,z);
  return Math.abs(u-fiveCenter)<=fiveHalf&&d>=toe(u)&&d<=fiveEnd?lip(u,d):0;
}
export function fiveCut(x,z){
  if(x<1281||x>1286||z<400||z>404)return false;
  const [u,d]=brickLocal(x,z);
  return d> -5&&d< -3.18&&Math.abs(u-fiveCenter)<fiveHalf+.228;
}
