// Drive 457 to 458 through the garden south of the pool block.
// The two original junctions and the crossing at x=-717.5 are fixed.
export const poolSteps=s=>s.lane.i===468&&s.lane.c===9&&s.row==='D'&&s.index>=41&&s.index<=45;

const silver=[.64,.677,.698],dark=[.023,.031,.042],white=[.891,.877,.849];
const spaces=[
  [-7834,2294,0,dark],[-7834,2326,0,silver],[-7833,2401,2,dark,true],
  [-6297,2193,2,silver,true],[-6297,2224,2,dark,true],
  [-6297,2255,2,silver,true],[-6296,2286,0,silver],[-6296,2328,2,[.32,.355,.382]],
  [-6295,2420,2,dark,'lime'],[-6295,2449,0,dark],
  [-6294,2508,0,[.486,.026,.038]],[-6294,2537,2,[.017,.129,.393]],
  [-6293,2568,0,white],[-6293,2599,0,[.12,.108,.097]]
];
// Move the existing small trees and border shrubs away from the wheels.
// Keep each in the same garden and the same order in the foliage batches.
const plants=[
  [-7844,2322,-7794,2322],[-7826,2285,-7794,2277],[-7826,2326,-7791,2310],
  [-7825,2411,-7782,2408],[-7809,2407,-7791,2425],[-7820,2322,-7785,2311],[-7836,2410,-7790,2419,71],
  [-6294,2213,-6332,2201],[-6293,2266,-6341,2252],[-6321,2323,-6342,2319],[-6320,2403,-6349,2404],[-6313,2318,-6351,2306],
  [-6305,2180,-6339,2180],[-6304,2219,-6334,2219],[-6304,2243,-6337,2243],
  [-6304,2262,-6339,2262],[-6303,2282,-6341,2282],[-6303,2300,-6342,2300],
  [-6303,2319,-6358,2319],[-6301,2419,-6337,2419],[-6297,2403,-6334,2403],
  [-6290,2318,-6368,2318],[-6290,2404,-6362,2402,79]
];
const oldBay=([x,z])=>x>=-7810&&x<=-6340&&z>=2310&&z<=2350;
export function poolPlan(D,approach,graded){
  if(D.poolWalk||!D.twin||!D.bridgeWalk||D.roads[468].join()!=='7,5.5,0,0,,-7900,2366,-6229,2361')return D;
  const cars=D.items.filter(t=>t[2]===4&&oldBay(t)),pads=D.bays.filter(oldBay);
  if(cars.length!==20||cars.flat().reduce((n,q)=>Math.imul(n,31)+q|0,0)!==940225534||
    pads.length!==20||!cars.every(([x,z])=>pads.some(([a,b])=>x===a&&z===b)))return D;
  // The terrain guard expects the raw road signature. Only the entrance
  // levels and the prepared game and map lanes see the narrower walk.
  const roads=D.roads.slice();
  roads[468]=[9,2.8,0,0,'',D.roads[468][5]];
  const sites=D.haiqing.sites.map(s=>s.lane.i===468?approach(s,roads):s);
  if(![41,42,43,44,45].every(i=>sites[i]&&poolSteps(sites[i]))||sites[30]?.lane.i!==468)return D;

  const items=[],rows=[],bays=new Set(),paint=new Map();
  for(const [x,z,parkModel,c,silverCover] of spaces){
    const slot=[x,z,157],row=[x,z,4,x< -7000?471:157];
    rows.push(row);bays.add(slot);graded.add(slot);
    // Six of the original twenty diagonal templates were behind doors
    // and never reached the paint sampler.
    paint.set(row,{parkModel,c,silverCover,samplePaint:1});
  }
  // One empty pad beside the cone and one between the dark and red cars.
  const empty=[[-6295,2390,157],[-6294,2478,157]];
  for(const p of empty){bays.add(p);graded.add(p)}
  for(const t of D.items){
    const [x,z,k]=t;
    if(k===4&&oldBay(t)){
      if(t===cars[0])items.push(...rows);
      continue;
    }
    const q=k<3&&x>=-7844&&x<=-6290&&z>=2180&&z<=2419&&plants.find(([u,v])=>x===u&&z===v);
    items.push(q?[q[2],q[3],k,q[4]??t[3]]:t);
  }
  for(const p of pads)graded.delete(p);
  return {...D,items,haiqing:{...D.haiqing,sites},bays:D.bays.filter(t=>!oldBay(t)).concat([...bays]),
    poolWalk:{bays,paint,empty}};
}
