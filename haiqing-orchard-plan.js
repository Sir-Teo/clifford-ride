// West from internal drive 457, between the backs of row B and the
// four entrances on row C. See docs/haiqing-orchard.md.
export const orchardLine=[
  [-790.3,187.4],[-799.8,187.4],[-801.71,187.55],[-805.46,188.61],
  [-807.21,188.85],[-815.43,188.85],[-824.76,187.66],[-828,187.69],
  [-837.54,188.85],[-847.52,188.85],[-855.6,187.84],[-860.4,187.72],
  [-868.2,188.85],[-879,188.85],[-884,188.07],[-887.46,187.91],
  [-893.34,188.85],[-900.74,188.85],[-902.9,187.4]
];
export const orchardStairs=s=>s.row==='C'&&s.lane.i===471&&s.lane.c===9&&s.index>=24&&s.index<=27;
// The photos show the pale blue car facing into the garden, dark
// neighbours facing the drive, then the second line of silver bodies.
const parking=[
  [-7970,1772,157,0,[.039,.039,.044]],
  [-7970,1836,471,0,[.45,.64,.86]],
  [-7969,1905,157,2,[.026,.028,.041]],
  [-7969,1941,157,0,[.713,.709,.69]],
  [-7968,2003,157,0,[.57,.58,.55]],
  [-7968,2065,157,2,[.027,.035,.047]]
];
const plants=[
  [-7966,1771,-8012,1781],[-7965,1922,-8007,1946],
  [-7977,1773,-8015,1796],[-7976,1916,-8051,1934],[-7984,1943,-8013,1955],
  [-7975,2005,-8005,1992,75],[-7958,1916,-8066,1936],[-7977,1916,-8079,1937],
  [-8082,1916,-8093,1932],[-8077,1910,-8094,1914],
  [-7964,1996,-7999,1996],[-7964,2055,-8005,1968],[-7958,2064,-8027,1955],[-7993,2063,-8041,1957],
  [-7975,2065,-8054,1956],[-7978,2077,-8068,1955]
];
const inLane=([x,z])=>x<=-8045&&x>=-8810&&(z===1818||z===1930);
export function orchardPlan(D,approach,graded){
  if(D.orchard||!D.haiqingUpper||D.roads[471].join()!=='7,5.5,0,0,,-7903,1874,-9029,1874')return D;
  const narrow=([x,z])=>x<=-7968&&x>=-7970&&z>=1742&&z<=2065;
  return fitWestPath(D,approach,graded,{key:'orchard',i:471,line:orchardLine,width:2.6,c:9,
    first:24,stairs:orchardStairs,inLane,narrow,plants,parking,count:13,signature:102959489,
    post:[-7945,1934,1923]});
}

// Three garden walks reuse parts of the same west parking row. Keep
// D.roads intact for the grade signature. The live roads, stair levels
// and map are prepared from the fitted points and widths.
export function fitWestPath(D,approach,graded,plan){
  const {key,i,line,width,c,first,stairs,inLane,narrow,plants,parking,count,signature,post}=plan;
  const old=D.items.filter(t=>t[2]===4&&inLane(t)),pads=[...D.haiqingWestBays].filter(inLane);
  if(old.length!==count||old.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==signature||
    pads.length!==count||!pads.every(t=>D.bays.includes(t)&&old.some(o=>o[0]===t[0]&&o[1]===t[1])))return D;
  const roads=D.roads.slice();
  roads[i]=[c,width,0,0,'',line.flat().map(n=>Math.round(n*1000)/100)];
  const sites=D.haiqing.sites.map(s=>s.lane.i===i?approach(s,roads):s);
  const entries=plan.entries??[first,first+1,first+2,first+3];
  if(!entries.every(j=>sites[j]&&stairs(sites[j])&&
    Math.abs(sites[j].reach-D.haiqing.sites[j].reach)<(plan.entries?4:.006)))return D;
  const paint=new Map(),bays=new Set(),rows=[];
  for(const [x,z,a,parkModel,c] of parking){
    const row=[x,z,4,a],pad=[x,z,157];
    rows.push(row);
    // The visible cars were consecutive in the original export.
    paint.set(row,{parkModel,c,samplePaint:rows.length===parking.length?count-parking.length+1:1});
    bays.add(pad);graded.add(pad);
  }
  for(const b of pads)graded.delete(b);
  const items=[];
  for(const t of D.items){
    const [x,z,k]=t;
    if(k===4&&inLane(t)){
      if(t===old[0])items.push(...rows);
      continue;
    }
    if(post&&k===3&&x===post[0]&&z===post[1]){items.push([x,post[2],k,t[3]]);continue}
    const q=k<3&&x>=-9080&&x<=-7840&&z>=1280&&z<=2469&&plants.find(([u,v])=>x===u&&z===v);
    items.push(q?[q[2],q[3],k,q[4]??t[3]]:t);
  }
  const west=[...D.haiqingWestBays].filter(t=>!inLane(t)).concat([...bays]);
  return {...D,items,haiqing:{...D.haiqing,sites},bays:D.bays.filter(t=>!inLane(t)).concat([...bays]),
    haiqingWestBays:new Set(west),haiqingWestPavers:new Set([...D.haiqingWestPavers,...bays]),
    [key]:{bays,paint,narrow:new Set(west.filter(narrow))}};
}
