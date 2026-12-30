import {fireTurn} from './fire-corners.js';
import {fuyiArms} from './fuyi-corners.js';
import {advanceShan} from './shan-loop-walk.js';
import {outerRoad,onOuterWalk} from './outer-walk.js';
import {onFuyiWalk} from './fuyi-walk.js';
import {courtTurns,sharedRows,streetRuns} from './court-walk.js';
import {rowTurns,avenueTurns,ovalTurns,qingyiTurns} from './lane498-walk.js';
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
// Each junction uses the edge facing its side streets. Only closed rings wrap.
// Index turns once so each walker checks only exits ahead on this side.
const exits=[],opposite=[],arms=[];
function connect(i,side,links){
  const table=side>0?exits:opposite;
  const {forward,back}=table[i]??={forward:[],back:[]};
  for(const link of links){
    const [d,arm,target,out,edge=1]=link;
    const dir=out*edge*side;
    (dir>0?forward:back).push(link);
    const ends=arms[arm]??=[];
    const slot=(out>0?2:0)+(edge>0?1:0);
    // Keep both the inner junction and the far end of a split street.
    ends[slot]={i,d,target,side,dir:-dir,other:ends[slot]};
  }
}
connect(119,1,palm);
connect(120,1,main);
connect(18,1,avenueTurns);
connect(85,-1,qingyiTurns);
connect(6,1,[[397,85,718.75,-1,-1],[402.12,85,718.77,-1,1]]);
connect(494,-1,[[144.81,85,2.16,1,1]]);
connect(253,-1,ovalTurns);
connect(498,-1,[[50.41,481,2.15,1,-1],[55.81,481,2.15,1],...rowTurns]);
connect(580,-1,[[44.85,585,203.87,-1,-1],[40.55,585,204.75,-1]]);
connect(622,-1,[[758.58,652,207.12,-1,-1],[753.50,652,208.80,-1],
  [726.05,653,230.05,-1,-1],[721.08,653,229.90,-1]]);

for(const [i,d,arm,t,out,edge,side=1] of courtTurns)connect(i,side,[[d,arm,t,out,edge]]);

// The two long avenues have many side streets. Skip turns already
// passed and stop at the first one beyond this step.
for(const table of [exits,opposite])for(const junction of table)if(junction){
  junction.forward.sort((a,b)=>a[0]-b[0]);
  junction.back.sort((a,b)=>b[0]-a[0]);
}

export function advanceBend(o,step,roads,random){
  const i=o.r.i,dir=o.dir,next=o.d+dir*step;
  if(!o.plan&&(i===20||i===224||i>=645&&i<=649)&&fireTurn(o,next,roads))return true;
  const junction=(o.side>0?exits:opposite)[i];
  // At the two continuous ends of the southern curve, preserve any
  // remaining step instead of handing the walker to the motor router.
  if(!o.plan&&(i===688||i===698||i===230)){
    // Only the inside pavement follows the estate boundary here.
    if(o.side<0&&(i===688&&dir>0&&next>303||i===230&&dir<0&&next<83)){
      o.dir=-dir;
      return true;
    }
    if(i===688&&next>=o.r.len){
      o.d=next-o.r.len;o.r=roads[230];return true;
    }
    if(next<0){
      if(i===230){o.r=roads[688];o.d=o.r.len+next}
      else{o.r=roads[i===688?698:688];o.dir=1;o.side=-o.side;o.d=-next}
      return true;
    }
  }
  if(junction){
    if(!o.plan){
      const list=dir>0?junction.forward:junction.back;
      let lo=0,hi=list.length;
      while(hi-lo>4){
        const mid=(lo+hi)>>1;
        if((list[mid][0]-o.d)*dir<=0)lo=mid+1;
        else hi=mid;
      }
      for(let k=lo;k<list.length;k++){
        const link=list[k],d=link[0];
        if((next-d)*dir<0)break;
        if((d-o.d)*dir<=0)continue;
        const [,arm,target,out,edge=1]=link;
        if(i!==647&&random()>=(roads[arm].w<6 ? .12 : .2))continue;
        o.r=roads[arm];o.d=target;o.side=edge;o.dir=out;
        return true;
      }
    }
  }
  // Stay on the south pavement past both avenue entrances. Sending
  // this step to the motor router can turn a walker across both lanes.
  if(!o.plan&&i===647&&o.side<0&&next>230&&next<277){
    o.d=next;
    return true;
  }
  // Follow the outer pavement past side streets. The vehicle nodes
  // lead across the median or outside the surveyed estate.
  if(!o.plan&&(i===12||i===13)){advanceShan(o,next,roads,random);return true}
  if(!o.plan&&outerRoad(i)){
    if(onOuterWalk(i,next,o.side))o.d=next;
    else o.dir=-dir;
    return true;
  }
  if(!o.plan&&(i===649||i===224)){
    if(onFuyiWalk(i,next))o.d=next;
    else o.dir=-dir;
    return true;
  }
  if(i===68||i===90||i===119||i===120||i===455||i===447||i===574){
    o.d=next<0?next+o.r.len:next>=o.r.len?next-o.r.len:next;
    return true;
  }
  if(i===599&&dir<0&&next<=sharedRows[i].start){
    o.dir=1;
    return true;
  }
  // A through street may also turn into another road at either end.
  const ends=arms[i];
  if(o.plan)return false;
  let link=ends?.[(dir<0?2:0)+(o.side>0?1:0)];
  // Sixth meets both carriageways and continues to the eastern ring.
  // Ignore the corner behind the walker without losing the next turn.
  if(fuyiArms[i]){
    while(link&&(link.target-o.d)*dir<0)link=link.other;
  }
  if(streetRuns[i]){
    // A vehicle centreline can continue through a crossing or past a
    // terminal kerb. Only take a turn actually reached on this step.
    const runs=streetRuns[i];
    let k=0;
    while(k+1<runs.length&&o.d>(runs[k][1]+runs[k+1][0])/2)k++;
    const a=k?(runs[k-1][1]+runs[k][0])/2:-Infinity;
    const b=k+1<runs.length?(runs[k][1]+runs[k+1][0])/2:Infinity;
    while(link&&(link.target<a||link.target>b||(link.target-o.d)*dir<0))link=link.other;
    if(!link){
      const end=runs[k][dir>0?1:0];
      // A spur without a pedestrian connection can still have a vehicle
      // junction along it. Stay on the fitted edge across that node.
      if((next-end)*dir>0)o.dir=-dir;
      else if(!ends)o.d=next;
      else return false;
      return true;
    }
    if((next-link.target)*dir<0)return false;
  }else if(!link||(next-link.target)*dir<0)return false;
  // The road line of Sixth Street continues across the median. A walker
  // already beyond this turn must not jump back to the gate.
  if(i===78&&dir>0&&o.d>link.target)return false;
  o.r=roads[link.i];o.d=link.d;o.side=link.side;o.dir=link.dir;
  return true;
}

// Residential lanes meet the palm ring between the avenue arms.
// The south verges narrow alongside the rows of parked cars.
const back={offset:2.69,mix:1,turn:.025},lakeNorth={...back,offset:2.55};
const profiles=points=>pavementProfile(points,.025);
const firstNorth={...back,offset:2.11};
const firstSouth=profiles([[30,2.25],[34,1.69],[69,1.69],[73,2.25],[78,2.25],[82,1.69],
  [139,1.69],[143,2.25],[145,2.25],[148,1.69],[177,1.69],[181,2.25],[184,1.61],[199,1.61],[203,2.25]]);
const lake26=profiles([[48,2.55],[53,1.54],[104,1.54],[109,2.55],[117,2.55],[122,1.54],
  [153,1.54],[158,2.55],[189,2.55],[194,1.54],[204,1.54],[209,2.55]]);
const lake25=profiles([[35,2.69],[40,1.53],[50,1.53],[55,2.69],[69,2.69],[74,1.53],
  [123,1.53],[127,2.69],[129,2.69],[133,1.53],[144,1.53],[149,2.69],
  [161,2.69],[166,1.53],[193,1.53],[198,2.69],[211,2.69],[216,1.53],[226,1.53],[231,2.69]]);
export function gardenLane(i,d,side){
  if(i===481)return back;
  if(i===585)return side<0?firstNorth:firstSouth(d);
  if(i===652||i===653)return side<0?lakeNorth:(i===652?lake26:lake25)(d);
}
