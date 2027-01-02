// Levels of the bus yard of Upper Elementary. Pure, so the terrain, the
// riders and the models share them. See docs/bus-yard-surface.md.
import {refine} from './yiyun-basin.js';
const left=263,right=267;
export const lanes={left,right};
export const yardBox={x:254.15,X:272.5,z:-286,Z:-202};
// The yard was read from the circles of May 2017, 1.0 to 1.3 m above the
// road. The walk keeps the level of the classrooms.
export const upperWestY=31.2,classWalkY=33.183;
// Two flights between the planted beds, clear of the parked buses.
export const steps={at:[-244,-224],half:1,foot:271.04,top:274.4,count:13};
const onSteps=(x,z)=>x>=steps.foot-.14&&x<steps.top&&steps.at.some(c=>Math.abs(z-c)<=steps.half);
const stepY=(x,y)=>y+(classWalkY-y)*clamp((x-steps.foot+.14)/(steps.top-steps.foot+.14));
const clamp=t=>Math.max(0,Math.min(1,t));
// Overlap the kerb by a centimetre or two so there is no strip of
// exposed grass at the turn.
export const foot=x=>x<=265?-178.18+.032*(x-263):
  x<=265.5?-178.116+.204*(x-265):-178.014+.371*(x-265.5);
// Northern arm of road 409, along the diagonal kerb by Upper Elementary.
export const loop=x=>-173.737+.8622*(x-274);
export function pathY(x,z,g){
  const start=.045+.103*(281-x)/14;
  const t=z< -286?clamp((-286-z)/20.45):clamp((z+202)/(loop(x)+202));
  return g(x,z)+.083+((z< -286?start:.13)-.083)*t;
}
export function ramp(x,z,g,y,north){
  // A plane between the paving at its foot and the yard. The terrain
  // below is cut to it, so only the height at the foot is sampled.
  const end=north?-302.5:foot(x),start=g(x,end)+(north?.148:.13);
  return start+(y-start)*clamp((z-end)/((north?-286:-202)-end));
}
// Lower the survey terrain under the yard, both lanes and the grass banks
// beside them. The classrooms and their walk keep the original level.
export function yardCut(g,y){
  const gap=(v,a,b)=>Math.max(a-v,v-b,0);
  return (x,z,h)=>{
    if(x>272.5&&(x>274||z<=-286||z>=-202))return h;
    if(z>foot(Math.min(right,Math.max(left,x)))-.4)return h;
    const box=Math.hypot(gap(x,yardBox.x,272.5),gap(z,-286,-202));
    if(!box&&z>=-286&&z<=-202)return Math.min(h,x>271?y-1.3:y-.25);
    if(x>272.5)return y-1.3;
    const lane=z< -286?ramp(Math.min(right,Math.max(left,x)),Math.max(-302.5,z),g,y,true):
      ramp(Math.min(right,Math.max(left,x)),z,g,y,false);
    const side=Math.hypot(gap(x,left-.1,right+.6),gap(z,-302.5,-177));
    return Math.min(h,y-.1+.42*box,lane-.12+.42*side);
  };
}
export const coachGrade=grid=>refine(grid,254,-304,17,89,yardCut(grid,upperWestY));
export function busWalkY(x,z,g,y){
  if(x>=left&&x<=right){
    if(z>=-302.5&&z< -286)return ramp(x,z,g,y,true);
    if(z> -202&&z<=foot(x))return ramp(x,z,g,y,false);
  }
  if(onSteps(x,z))return stepY(x,y);
  if(x>272.5&&x<=277.13&&z>=-286&&z<=-202)return classWalkY;
  if(x>=274&&x<=276.6&&z>=-306.45&&z<=loop(x))return pathY(x,z,g);
}
