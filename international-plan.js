// The south entrance follows the existing gable on 5774. Classroom labels
// follow the CIS film and March 2026 programme. Order, spacing and wing assignment are inferred.
import {courtDoor,courtSill} from './school-court-stair.js';
import {frontX,frontZ,entranceX,entranceZ,campusPose} from './international-axis.js';
export {frontX,frontZ};
export const landing=.09,lintel=2.23;
export const hallEnd=[-14.55,27.83],classX=343.15,width=9.6,depth=9.75,doorZ=1.46;
export const lessons=[
  {id:'light',z:frontZ-24.32,no:104,grade:'4A',en:'Light',zh:'光与色彩'},
  {id:'senses',z:frontZ-14.05,no:105,grade:'1',en:'Five senses',zh:'五感科学'},
  {id:'boats',z:frontZ+10.27,depth:9.3,no:106,grade:'2',en:'Boat challenge',zh:'造船挑战'},
  {id:'geometry',z:frontZ+19.94,depth:9.3,no:108,grade:'5B',en:'Geometry & model cars',zh:'几何与模型车'}
];
// Room activities follow the 2026 programme. Placement of the stairs
// and the order along each gallery are inferred within the shell.
export const upperLessons=[
  {id:'recipes',z:frontZ-10.27,no:201,grade:'6',en:'Recipes',zh:'食谱分享'},
  {id:'bridges',z:frontZ,no:204,grade:'3',en:'Bridges',zh:'桥梁结构'},
  {id:'news',z:frontZ+10.27,no:210,plate:'News',en:'Student news',zh:'校园新闻'}
];
export const floors=[lessons,upperLessons,[
  {id:'stories',z:frontZ,no:302,grade:'7 / 8',en:'Stories & strategy',zh:'新闻与棋盘游戏'},
  {id:'greek',z:frontZ+10.27,no:303,plate:'Recipes',en:'Recipe fair',zh:'食谱展台'}
],[
  {id:'heart',z:frontZ-10.27,no:405,plate:'Biology',en:'Heart models',zh:'心脏模型'},
  {id:'computing',z:frontZ,no:407,plate:'Computing',en:'Computer lab',zh:'计算机实验室'},
  {id:'robots',z:frontZ+10.27,no:408,plate:'Robotics',en:'Robotics & coding',zh:'机器人与编程'}
],[
  {id:'cafe',z:frontZ-10.27,no:502,plate:'French',en:'French café',zh:'法式咖啡馆'},
  {id:'peace',z:frontZ,no:503,plate:'Peacekeeping',en:'Peacekeeping',zh:'维和演讲'},
  {id:'culture',z:frontZ+10.27,no:510,plate:'Mandarin',en:'Chinese culture',zh:'中国文化体验'}
]];
export const lastFloor=floors.length-1;
const frontViews=new Set([104,105,108,407,503]);
export const showcaseStops=floors.flatMap((rooms,storey)=>rooms.map(d=>campusPose({
  // Stand far enough into the central aisle for a full chase camera.
  // Face the teaching wall for the lessons led from the front.
  id:String(d.no),en:d.en,zh:d.zh,storey,x:classX+width/2,
  z:d.z+(frontViews.has(d.no)?4.85:1.84),
  h:frontViews.has(d.no)?0:Math.PI
})));
export const steps={begin:17.4,end:24.6,edge:1.76,rise:3.6,count:22};
export function stairRise(v){
  return steps.rise*Math.max(0,Math.min(1,(v-steps.begin)/(steps.end-steps.begin)));
}

// The continuous pullback at 03:34–36 puts the lobby, rather than a
// classroom, immediately behind the south doors. Extend the ground hall
// to the west under the studios to keep both pairs of classroom bays.
export const westEnd=i=>i?hallEnd[0]:-27.34;
export const studioDoors=[
  {id:'well',x:classX-.255,z:frontZ,h:Math.PI/2,storey:0,inside:true},
  ...['maker','art','drama'].map((id,j)=>({
    id,x:frontX+(j===2?2.72:2.25),z:frontZ+hallEnd[0]+.18,h:0,storey:j+1,inside:true
  })),
  {id:'shelves',x:frontX+7.25,z:frontZ-14.37,h:0,storey:4,inside:true}
];

// Cut the opening in both renderers without changing the courtyard or
// substituting a new footprint. Preserve the winding of the source wall.
export function internationalDoorWall(batch,a,b,n,bottom,top,base,col,
  coords=[[0,0],[1,0],[1,1],[0,1]],shade,ground){
  if(ground&&a[0]===courtDoor.x&&b[0]===courtDoor.x&&
    Math.min(a[1],b[1])<=courtDoor.z-courtDoor.half&&Math.max(a[1],b[1])>=courtDoor.z+courtDoor.half){
    const {x,z,half,head}=courtDoor,d=Math.sign(b[1]-a[1])*half;
    const floor=courtSill(ground);
    const panel=(s,t,y,h)=>{
      if(h>y)batch.quad([x,y,s],[x,y,t],[x,h,t],[x,h,s],n,coords,col,undefined,shade);
    };
    panel(a[1],z-d,bottom,top);
    panel(z+d,b[1],bottom,top);
    panel(z-d,z+d,bottom,Math.min(top,floor-.14));
    panel(z-d,z+d,Math.max(bottom,floor+head),top);
    return true;
  }
  if(a[1]!==entranceZ||b[1]!==entranceZ||Math.min(a[0],b[0])>=entranceX-1.04||
      Math.max(a[0],b[0])<=entranceX+1.04)return false;
  const d=Math.sign(b[0]-a[0])*1.04,l=entranceX-d,r=entranceX+d,floor=base+landing;
  function face(x,t,y,h){
    if(h>y)batch.quad([x,y,entranceZ],[t,y,entranceZ],[t,h,entranceZ],[x,h,entranceZ],n,coords,col,undefined,shade);
  }
  face(a[0],l,bottom,top);
  face(r,b[0],bottom,top);
  face(l,r,bottom,Math.min(top,floor));
  face(l,r,Math.max(bottom,floor+lintel),top);
  return true;
}
