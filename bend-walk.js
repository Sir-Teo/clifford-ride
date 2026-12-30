import {pavementProfile} from './pavement-profile.js';

// Follow the surveyed kerbs around the 迎风阁 bend and the two
// 祈福大道 islands. Distances are stations along each road centreline.
const north=pavementProfile([[114,5],[117,4.36],[138,4.36],[142,5]],.03);
const south=pavementProfile([[11,5],[14,4.19],[21,4.19],[25,5]],.03);
const palmInner={offset:10.75,turn:.025,mix:1};
const palmOuter=pavementProfile([[131,10.75],[134,9.88],[137,9.88],[140,10.75],
  [144,10.75],[147,10.04],[151,10.04],[154,10.75],
  [193,10.75],[196,10.12],[199,10.12],[202,10.75],
  [223,10.75],[226,10.03],[229,10.03],[232,10.75],
  [235,10.75],[239,9.24],[248,9.24],[252,10.12],[259,10.12],[262,10.75],
  [276,10.75],[279,9.88],[283,9.88],[286,10.75]],.025);
const gate=pavementProfile([[151,5.75],[154,5.45],[157,5.45],[160,5.75]],.025);

export function bendWalk(i,d,side){
  if(i===14)return (side<0?north:south)(d);
  if(i===119)return side<0?palmInner:palmOuter(d);
  if(i===120)return gate(d);
}

// The outer pavement meets each avenue before the vehicle centrelines
// intersect. Ring station, road, road station, outward direction and side.
// The north walk on 绿怡南路 and south walk on western 鸿福路 reverse
// the station direction when turning onto or off the outer ring.
const palm=[
  [19.64,7,610.13,-1],[72.28,6,516.85,-1,-1],[81.03,6,517.22,-1],
  [111.5,481,280.71,-1,-1],[117.22,481,282.64,-1],
  [182.95,653,10.68,1,-1],[179.8,653,10.45,1],
  [205.39,652,12.53,1,-1],[199.72,652,10.03,1],
  [252.61,585,10.5,1,-1],[248.31,585,9.98,1],
  [138.04,18,9.2,1],[162.58,17,707.38,-1],
  [215.97,4,9.88,1],[225.87,4,9.58,1,-1],[281.83,8,7.9,1]
];
const main=[
  [47.45,67,6.18,1],[56.26,67,5.18,1,-1],
  [71.03,7,.05,1],[109.84,8,616.33,-1],
  [130.08,569,4.03,1],[140.48,569,6.38,1,-1]
];
const arms=[];
for(const [ring,links] of [[119,palm],[120,main]]){
  for(const [d,arm,target,out,side=1] of links){
    (arms[arm]??=[]).push({ring,d,target,out,side});
  }
}

export function advanceBend(o,step,roads,random){
  const i=o.r.i,dir=o.dir,next=o.d+dir*step;
  if(i===119||i===120){
    // The inner walk has no direct exits across moving traffic.
    if(o.side===1&&!o.plan){
      // Most frames cannot reach a junction. Only unpack the matching
      // entry. Give quiet lanes less foot traffic than the main roads.
      for(const link of i===119?palm:main){
        const d=link[0];
        if((d-o.d)*dir<=0||(next-d)*dir<0)continue;
        const [,arm,target,out,side=1]=link;
        if(dir!==out*side||random()>=(roads[arm].w<6 ? .12 : .2))continue;
        o.r=roads[arm];o.d=target;o.side=side;o.dir=out;
        return true;
      }
    }
    o.d=next<0?next+o.r.len:next>=o.r.len?next-o.r.len:next;
    return true;
  }
  const ends=arms[i];
  if(!ends||o.plan)return false;
  for(const link of ends){
    if(dir!==-link.out||o.side!==link.side||(next-link.target)*dir<0)continue;
    o.r=roads[link.ring];o.d=link.d;o.side=1;o.dir=dir*link.side;
    return true;
  }
  return false;
}
// Residential lanes meet the palm ring between the avenue arms.
// The south verges narrow alongside the rows of parked cars.
const back={offset:2.69,mix:1,turn:.025},lakeNorth={...back,offset:2.55};
const profiles=points=>pavementProfile(points,.025);
const firstNorth=profiles([[13,2.1],[18,2.3],[27,2.3],[30,2.58]]);
const firstSouth=profiles([[30,2.25],[34,1.69],[69,1.69],[73,2.25],[78,2.25],[82,1.69],
  [139,1.69],[143,2.25],[145,2.25],[148,1.69],[177,1.69],[181,2.25],[184,1.61],[199,1.61],[203,2.25]]);
const lake26=profiles([[48,2.55],[53,1.54],[104,1.54],[109,2.55],[117,2.55],[122,1.54],
  [153,1.54],[158,2.55],[189,2.55],[194,1.54],[204,1.54],[209,2.55]]);
const lake25=profiles([[35,2.69],[40,1.53],[50,1.53],[55,2.69],[69,2.69],[74,1.53],
  [123,1.53],[127,2.69],[129,2.69],[133,1.53],[144,1.53],[149,2.69],
  [161,2.69],[166,1.53],[193,1.53],[198,2.69],[211,2.69],[216,1.53],[226,1.53],[231,2.69]]);
export function gardenLane(i,d,side){
  if(i===481)return back;
  if(i===585)return (side<0?firstNorth:firstSouth)(d);
  if(i===652||i===653)return side<0?lakeNorth:(i===652?lake26:lake25)(d);
}
