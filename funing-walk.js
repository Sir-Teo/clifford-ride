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
import {stopOffset} from './fuyin-stop.js';
import {innerPoint} from './funing-inner-plan.js';
import {insidePoint} from './tianhu-footway.js';
import {terraceTurns} from './fuhua-turns.js';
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

// Each narrowing has a short taper at both ends. Keep the same pair
// spacing along the shared lanes and beside the avenue posts.
const fuhua=lane(5.7);
const westFuyin=[[74.8,77,lane(4.95)],[117,135,lane(stopOffset)],
  [291,311,lane(4.08)],[323,330,lane(4.05)]];
const eastFuyin=[[875.4,879.4,lane(5.95)]];
// South of 七街 the hedge of 福华路 stands at the kerb on both sides, so people
// keep to the edge of the lane there and step up only at the paved corners.
const mouths=[80,...terraceTurns.flatMap(t=>t[0]===230&&t[1]<748?[t[1]]:[])];
const kerbside=(d,line)=>{
  const near=d<80||d>746?0:Math.min(...mouths.map(c=>Math.abs(c-d)));
  return lane(Math.min(line.offset,4.05+.45*Math.max(0,7-near)));
};
const westFuhua=[[376,380,lane(5.47)],[539,543,lane(4.98)]];
const eastFuhua=[[376,380,lane(6.46)],[710,713,lane(6.11)],[744,748,lane(5.53)],
  // Past the cars with two wheels up at the shops.
  [770,832,lane(6.15)]];
export function cquWalk(i,d,side){
  if(i>=694&&i<=697)return side>0?shared:verge;
  // Thread the last gap between the opposing obstructions before the turn.
  if(i===9&&side<0&&d>=955){
    if(d<958)return lane(5.4-(d-955)*.2);
    if(d<=961)return lane(4.8);
    if(d<964)return lane(4.8+(d-961)*.2);
  }
  if(d<(i===9?12:side<0?83:0)||d>(i===9?957:966))return;
  // First Street meets the avenue just before the northern parking row.
  if(i===230&&d>952)return d>=956?through:lane(5.7-(d-952)*.075);
  const own=i===9,line=own?through:fuhua,mend=own?l=>l:l=>kerbside(d,l);
  const spans=own?(side<0?westFuyin:eastFuyin):(side<0?westFuhua:eastFuhua);
  for(const [a,b,edge] of spans){
    if(d<a-3)break;
    if(d>b+3)continue;
    const t=Math.max(a-d,d-b)/3;
    return mend(t<=0?edge:lane(edge.offset+(line.offset-edge.offset)*t));
  }
  return mend(line);
}

// The parallel and angled rows change sides between the D区 courts.
// Bring both walking lines onto the clear half of the shared lane.
// Taper through the gaps between rows, leaving room for a passing pair.
const sideStreets=new Set([174,251,703,259,261,702,701,700,699,258,709,684,263,686,685,683]);
const inside=lane(-1.04,.04);
const rows17=[[449,516,-1],[527,650,1],[656,711,-1],[720,739,1]];
export function terraceWalk(i,d,side){
  if(!sideStreets.has(i))return;
  // The two offset edges at Seventh Street's final bend intersect
  // 2.09*tan(half the deflection) metres from the surveyed vertex.
  if(i===174&&Math.abs(d-569.5031921157295)<5){
    const t=d-569.5031921157295;
    return {...shared,along:side*(t<0?.399:-.399)*(1-Math.abs(t)/5)};
  }
  if(i!==258&&i!==709&&i!==683)return shared;
  if(i===683&&d>146)return;
  if(i===258){
    for(const [a,b,s] of rows17){
      if(s!==side||d<a-6||d>b+6)continue;
      const t=Math.max(a-d,d-b)/6;
      return t<=0?inside:lane(inside.offset+t*(shared.offset-inside.offset));
    }
  }else if(side>0){
    const t=(d-(i===709?448:130))/8;
    if(t>0)return t>=1?inside:lane(shared.offset+t*(inside.offset-shared.offset));
  }
  return shared;
}

// Meet the two parallel kerbs at their common corner. Cache the tangent
// of each half angle and taper the correction over the adjacent segments.
const corners=new WeakMap();
export function kerbShift(r,d,width){
  const {L,p}=r;
  let turns=corners.get(r);
  if(!turns){
    turns=new Float64Array(L.length);
    for(let k=1;k<L.length-1;k++){
      const [x,z]=p[k],u=x-p[k-1][0],v=z-p[k-1][1],a=p[k+1][0]-x,b=p[k+1][1]-z;
      turns[k]=(u*b-v*a)/((L[k]-L[k-1])*(L[k+1]-L[k])+u*a+v*b);
    }
    corners.set(r,turns);
  }
  let lo=0,hi=L.length-1;
  while(hi-lo>1){
    const k=(lo+hi)>>1;
    if(L[k]<d)lo=k;else hi=k;
  }
  // Spread the tight turn on 绿怡南路 across the approach.
  const span=Math.min(r.i===474?13:6,L[hi]-L[lo]);
  return width*(turns[lo]*Math.max(0,1-(d-L[lo])/span)-turns[hi]*Math.max(0,1-(L[hi]-d)/span));
}
