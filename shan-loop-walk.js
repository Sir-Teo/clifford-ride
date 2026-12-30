import {pavementProfile} from './pavement-profile.js';

// Between the two gate leaves and along the narrow side of the parking
// spaces. Keep clear of the alternating rows on the climb past 三街.
const north=pavementProfile([[0,1.85],[51,1.85],[56,1.12],[142,1.12],[149,1.85]],.025);
const south=pavementProfile([[0,1.85],[43,1.85],[48,.42],[50,.42],[55,1.85]],.025);
const uphill=pavementProfile([[0,1.85],[312,1.85],[316,.29],[330,.29],[334,1.85]],.025);
const downhill=pavementProfile([[0,1.85],[330,1.85],[334,.29],[348,.29],[352,1.85]],.025);
export const shanLoopWalk=(i,d,side)=>
  (i===12?(side>0?north:south):(side>0?uphill:downhill))(d);

// Inside kerbs meet at the two bends. At the east fork, a walker can
// continue down the approach instead of taking another lap.
const east=45.657,west=166.243,first=1.882,last=362.77;
export function onShanLoop(i,d,side){
  if(i===12)return d>=5&&d<=(side>0?west:165);
  return side<0?d>=first&&d<=last:d>=4&&d<=360;
}
export function advanceShan(o,next,roads,random){
  const i=o.r.i;
  if(i===12&&o.side>0&&next>west){
    o.r=roads[13];o.d=last-(next-west);
  }else if(i===13&&o.side<0&&next>last){
    o.r=roads[12];o.d=west-(next-last);
  }else if(i===12&&o.side>0&&o.d>=east&&next<east&&random()<.7){
    o.r=roads[13];o.d=first+(east-next);
  }else if(i===13&&o.side<0&&next<first){
    o.r=roads[12];
    if(random()<.3){o.d=east-(first-next);o.side=1;return}
    o.d=east+(first-next);
  }else{
    if(onShanLoop(i,next,o.side))o.d=next;
    else o.dir*=-1;
    return;
  }
  o.dir*=-1;o.side*=-1;
}
