import {overKangyiBay} from './kangyi-streets.js';
// The street is named in the road data. The building entrance numbers
// cannot be identified in the photographs, so frame the type, not a unit.
export const kangyiViews={
  '#kangyifront':['Street · Stair windows','三街 · 楼梯间'],
  '#kangyiroofs':['Above the roofs','楼顶 · 鸟瞰']
};

export function kangyiLook(hash){
  if(hash==='#kangyifront')return {x:-232.2,z:653.35,d:13.38,yaw:3.132,p:-.384,focus:6.36,fov:77,minD:6,clearance:1.56};
  if(hash==='#kangyiroofs')return {x:-243,z:657,d:65,yaw:2.5,p:.54,focus:13,fov:49,minD:10};
}

export const kangyiSpeed=2.34;
export const kangyiStreet={road:490,start:123,trim:24};
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function kangyiView(d,remaining){
  // Eastbound. The railings are close, so turn early and ease away
  // without following the doorway back over the rider's shoulder.
  const look=(start,finish)=>ease((d-start)/13)*ease((finish-d)/11);
  const low=look(16,44),high=look(49,77),near=look(80,109.5),last=look(123,153)*ease(remaining/12);
  return {pan:-.79*low-1.02*high-1.205*near-.72*last,tilt:.15+.21*low+.47*high+.255*near+.28*last};
}

// A strip of angled parking along 祈福大道 continues across three
// junctions in the source export. Project the full padded car, including
// its overhang, onto each approach. Keep both sides of the mouth open.
export function acrossKangyiEntry(t,roads){
  if(overKangyiBay(t,roads))return true;
  if(t.k!==4||t.x< -170||t.x> -154)return false;
  for(const i of [485,490,494]){
    const r=roads[i];
    if(!r||r.p.length<2)continue;
    const [x,z]=r.p.at(-1);
    if(Math.abs(t.z-z)>6)continue;
    const [a,b]=r.p.at(-2),length=Math.hypot(x-a,z-b);
    const u=(x-a)/length,v=(z-b)/length;
    const lateral=Math.abs((t.z-z)*u-(t.x-x)*v);
    const c=Math.cos(t.s),s=Math.sin(t.s);
    const extent=2.6*Math.abs(u*c-v*s)+1.2*Math.abs(u*s+v*c);
    if(lateral<r.w/2+extent+.2)return true;
  }
  return false;
}
