// How much work the surface shaders may spend, from 0 (plain maps) to 3
// (everything). The quality governor lowers it before it lowers resolution.
// ?surface=0..3 holds it at one level.
const asked=typeof location==='object'?new URLSearchParams(location.search).get('surface'):null;
const held=/^[0-3]$/.test(asked??'')?Number(asked):null;
export const surfaceLevel={value:held??3,cap:held??3,held:held!==null};
export function setSurfaceLevel(level){
  if(!surfaceLevel.held)surfaceLevel.value=Math.max(0,Math.min(surfaceLevel.cap,level));
  return surfaceLevel.value;
}
// Compact devices start lower. Call before the first material is compiled.
export function capSurfaceLevel(level){
  if(surfaceLevel.held)return;
  surfaceLevel.cap=level;
  surfaceLevel.value=Math.min(surfaceLevel.value,level);
}
