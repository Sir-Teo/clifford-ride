// Walking lines along the kerbs. The centre of each road stays in the
// vehicle network. See docs/bend-walk.md and docs/luyi-east-parking.md.
import {at} from './road-surface.js';
import {eastWalk,eastRows} from './luyi-east-parking.js';
import {northAvenueWalk} from './north-avenue-walk.js';
import {courtWalk,luyiRows} from './court-walk.js';
import {stripeSites,luyiStripe} from './luyi-crossings.js';

export function rowWays(D,roads){
  if(!D.luyiNine||!D.cuiyiWalk||!eastRows(roads[580]))return [];
  const lines=[];
  function path(verge,p,w=.9){
    lines.push({c:8,foot:true,inset:.35,verge,p,w});
  }
  for(let i=585;i<=599;i++)path(i,rowPavement(roads[i]));
  path(8,avenueWalk(roads[8]),.4);
  path(580,westPavement(roads[580]),.4);
  for(const [i,d] of stripeSites){
    const r=roads[i],width=luyiStripe(r,d);
    if(!width)continue;
    const [x,z,u,v]=at(r,d);
    const p=[-1,1].map(side=>{
      // Continue over the kerb to the actual footway, including the
      // wider pavement beyond the northern parking bays.
      const k=i===8&&side>0?7.45:i===580&&side<0&&d>500?-5.8:side*(r.w/2+.6);
      return [x-v*k,z+u*k].map(v=>Math.round(v*100)/100);
    });
    path(i,p,width);
  }
  return lines;
}

// Match the 27 turns in docs/bend-walk.md. Seventeenth turns back
// before the avenue. Twelfth and Thirteenth taper at the east end.
function rowPavement(r){
  // First Street starts at the roundabout, following the north edge.
  const [,a,,b,side]=r.i===585?[0,10.5,0,203.87,-1]:luyiRows[r.i-586];
  const stations=[a,...r.L.filter(d=>d>a&&d<b),b];
  if(r.i===595||r.i===596)stations.push(213,216,219,222);
  return stations.sort((x,y)=>x-y).map(d=>{
    const [x,z,u,v]=at(r,d),[,,s,t]=at(r,d+.001);
    // Intersect the offset edges at each bend.
    // Ease away from planting on the two centre bends and east turns.
    const centre=(r.i===595||r.i===597)&&d>115&&d<127;
    const east=(r.i===593||r.i===597)&&d>215&&d<b;
    const offset=r.i===585?2.11:centre||east?2:courtWalk(r.i,d,side).offset;
    const k=side*offset/(1+u*s+v*t);
    return [Math.round((x-(v+t)*k)*100)/100,Math.round((z+(u+s)*k)*100)/100];
  });
}

// West pavement of 绿怡东路, from the mirror to the north booth.
// Follow eastWalk at the kerb bends. Allow more room than the NPC line
// at the three lamps, around the Twelfth Street tree and past the posts.
// See docs/luyi-ends.md, docs/luyi-east-parking.md and tests/luyi-park-walk.cjs.
function westPavement(r){
  function point(d){
    const [x,z,u,v]=at(r,d),w=eastWalk(r,z,-1).offset;
    return [x+v*w,z-u*w].map(a=>Math.round(a*100)/100);
  }
  return [point(6),[108.7,79],[106.66,74],[103.4,60],point(41.8),point(70.6),
    point(76),[94.6,12.6],[94.6,10],point(83.4),
    point(144.3),[94.57,-57.38],[95.5,-60],
    point(207.4),[94.6,-119.2],[94.66,-121.5],point(215.4),
    point(303.4),point(332.8),point(334.3),point(344.4),point(367.4),
    [93.26,-314.73],[92.64,-315.86],[93.57,-317.65],[93.57,-344],
    point(464.9),[92.9,-376],[92.9,-380],point(472.9),
    [93.56,-434],[93.23,-435.85],[93.23,-438],[93.98,-472],[93.98,-477],
    [93.55,-499],[93.55,-502],point(636.9),
    [94.55,-549],[94.55,-552],point(644.9),[95.17,-557],[95.17,-561],
    [93.76,-564.5],point(658.9),[93.4,-571],[93.4,-575],[94.5,-580],[94.5,-583],point(681)];
}

// Eastern pavement of 祈福大道. Stop at the north walk on Sixteenth
// (tests/luyi-rows-walk.cjs). Path 575 ends well short of the avenue.
function avenueWalk(r){
  // Keep the setback changes and road bends. The optional eastward
  // offsets in metres leave room for map starts beside the shelter
  // frames and notice cases in docs/luyi-stops.md and docs/cuiyi-stop.md.
  const stations=[[15],[29],[31,-.39],[33.5,-.39],[35.5],[45],[48,.24],[51],[109],[112,.17],[115],
    [127],[128.5,-.1],[129.75,-.1],[132],[136.5,.17],[138.5,-.075],[139.25,.25],[144,.26],[145.5],
    [328],[329,-.16],[331.5,-.16],[333,-.13],[335.25,-.13],[336,-.19],[338.5,-.19],[341],
    [452],[454.75,-.32],[455,-.39],[457.25,-.39],[458,-.3],[460],[496],[497.75,.16],[502.25,.17],[504],[537.23]];
  for(const d of r.L)if(d>15&&d<537.23)stations.push([d]);
  return stations.sort(([a],[b])=>a-b).map(([d,shift=0])=>{
    const [x,z,u,v]=at(r,d),w=northAvenueWalk(8,d).offset+shift;
    return [Math.round((x-v*w)*100)/100,Math.round((z+u*w)*100)/100];
  });
}
