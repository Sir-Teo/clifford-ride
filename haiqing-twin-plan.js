// Two concrete tracks beside the fourth row of 海晴居. Keep the
// existing junction and western turning point. See docs/haiqing-twin.md.
import {fitWestPath} from './haiqing-orchard-plan.js';

export const twinLine=[
  [-790,231.5],[-794,231.49],[-799.2,231.46],[-801.1,231.62],
  [-805.34,232.486],[-807.3,232.636],[-893.35,232.068],
  [-895.43,230.8],[-896,230.8]
];
export const twinStairs=s=>s.row==='D'&&s.lane.i===472&&s.lane.c===8&&s.index>=37&&s.index<=40;
const parking=[
  [-7967,2190,157,0,[.023,.026,.039]],
  [-7967,2250,157,0,[.863,.856,.843]],
  [-7967,2280,157,2,[.669,.692,.718]],
  [-7966,2351,157,0,[.856,.85,.838]],
  [-7966,2386,157,2,[.861,.874,.857]],
  [-7966,2458,157,0,[.163,.114,.106]]
];
const plants=[
  [-7963,2182,-8003,2182],[-7962,2381,-7999,2381],[-7962,2453,-7999,2453],
  [-7963,2242,-8003,2231],
  [-7960,2188,-8011,2197],[-7974,2194,-8011,2211],[-7988,2249,-8012,2237],
  [-7974,2258,-8013,2251],[-7973,2387,-8004,2382],[-7955,2392,-8019,2384],
  [-7952,2376,-8033,2384],[-7966,2451,-8003,2402,55],[-7980,2464,-8003,2414,54],
  [-7965,2469,-8003,2427,51],[-7994,2458,-8003,2439,49],
  [-7950,2272,-8033,2264],[-7970,2271,-8066,2261],[-7953,2357,-8009,2356],
  [-7976,2356,-8021,2354]
];
const inLane=([x,z])=>x<=-8008&&x>=-8753&&z>=2254&&z<=2370;
const narrow=([x,z])=>x<=-7966&&x>=-7967&&z>=2160&&z<=2497;
export function twinPlan(D,approach,graded){
  if(D.twin||!D.orchard||D.roads[472].join()!=='7,5.5,0,0,,-7900,2315,-8960,2308')return D;
  const fit=fitWestPath(D,approach,graded,{key:'twin',i:472,line:twinLine,width:3,c:8,
    first:37,stairs:twinStairs,inLane,narrow,plants,parking,count:14,signature:1443853896});
  if(fit===D)return D;
  const covered=fit.items.find(([x,z,k])=>x===-7965&&z===2547&&k===4);
  if(covered)fit.twin.paint.set(covered,{parkModel:0,silverCover:true});
  return fit;
}
