// Match the back of the parallel bays on 48. Return to the narrower
// pavement at the side street, away from the corner poles.
const lane=(offset,turn=.035)=>({offset,turn,mix:1});
const throat=lane(5.18),east=lane(6.9),west=lane(7.8),normal=lane(5.6,.12);
export function gardenWalk(z,side){
  if(z< -16)return;
  if(z< -8&&side<0)return throat;
  if(side<0){
    if(z<2)return normal;
    if(z<5)return lane(5.6+(z-2)*1.3/3);
    if(z<27)return east;
    if(z<30)return lane(6.9-(z-27)*1.3/3);
    if(z<40)return normal;
    if(z<43)return lane(5.6+(z-40)*1.3/3);
    if(z<76)return east;
    if(z<79)return lane(6.9-(z-76)*1.3/3);
    return normal;
  }
  if(z<40)return normal;
  if(z<43)return lane(5.6+(z-40)*2.2/3);
  if(z<68)return west;
  if(z<71)return lane(7.8-(z-68)*2.2/3);
  return normal;
}

// Measured in the local frame of the hillside parking. Space the turns
// by distance travelled so no one sprints sideways across the forecourt.
import {innerPoint} from './funing-inner-plan.js';
import {insidePoint} from './tianhu-footway.js';
export const hillside=[[35,5.4],[40.85,5.4],[41.7,7.4],[42.8,10.65],[43.56,11.38],
  [46.4,11.38],[48.1,10.49],[90.8,10.49],[91.95,9.1],[92.7,6.05],[93.6,5.4],[99,5.4]];
const route=hillside.map(([d,t])=>[0,...innerPoint(d,t)]);
for(let i=1;i<route.length;i++){
  const [s,x,z]=route[i-1];
  route[i][0]=s+Math.hypot(route[i][1]-x,route[i][2]-z);
}
const scale=route.at(-1)[0]/64;
export const hillWalk=(d,dir)=>insidePoint(route,(d-35)*scale,dir);

const through=lane(5.4),lamp=lane(5.04),gate=lane(5.94);
export function northernWalk(d,side){
  if(d<20)return;
  if(d<26)return gate;
  if(d<29)return lane(5.94-.18*(d-26));
  const gap=Math.abs(d-(side<0?437.5:387.2));
  return gap>=3?through:gap<=1?lamp:lane(5.04+.18*(gap-1));
}

// 福祥五街 and 六街 have no separate pavement. Keep pairs parallel to
// the kerb and step in before reaching the ends of the angled bays.
const verge=lane(2.38,.075),bays=lane(1.92,.055);
export function fuxiangWalk(road,d,side){
  const start=road===690?48:side<0?66:47;
  const end=road===690?183:side<0?101:54;
  if(road===690&&side<0||d<start-3||d>end+3)return verge;
  const gap=Math.max(start-d,d-end);
  return gap<=0?bays:lane(bays.offset+gap*(verge.offset-bays.offset)/3,.055);
}

// First to Third have angled parking along the shared carriageway.
// The outside of the 福宁 bend narrows again at the traffic signs.
const shared=lane(2.09,.055),fork=lane(4.65);
export function upperFuning(road,d,side){
  if(road!==689)return road===693&&side<0?verge:shared;
  if(side>0||d<=218||d>=232)return through;
  const gap=Math.abs(d-225);
  return gap<=4?fork:lane(fork.offset+(gap-4)*.25);
}

// C区 north of Seventh. Angled bays project into the southern edge of
// each shared lane. Step behind the obstruction near 三街 on 福荫路.
const fuhua=lane(5.7),outer=lane(5.95);
export function northCquWalk(i,d,side){
  if(i>=694&&i<=697)return side>0?shared:verge;
  if(d<767||d>952)return;
  if(i===230)return fuhua;
  if(i!==9)return;
  const gap=Math.abs(d-877.4);
  if(side<0||gap>=5)return through;
  return gap<=2?outer:lane(outer.offset-(gap-2)*.55/3);
}
