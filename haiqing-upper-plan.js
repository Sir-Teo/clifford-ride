// Garden above the white annex in 海晴居. The two ends are the original
// nodes. The fitted centre leaves the same southern edge under the three
// hillside stairs. For the approach evidence see docs/haiqing-upper.md.
export const upperLine=[
  [-789.8,271.9],[-798.4,271.9],[-799.9,272.06],[-801.35,272.6],
  [-802.8,273.21],[-804.4,273.59],[-809.5,273.67],[-880,274.82],
  [-882.2,274.66],[-884.9,273.77],[-886.3,273.5],[-887.7,273.5]
];
export const upperWidth=2.6;
export function upperAxis(x){
  for(let i=1;i<upperLine.length;i++){
    const [u,v]=upperLine[i];
    if(x<u)continue;
    const [X,Z]=upperLine[i-1];
    return Z+(v-Z)*(x-X)/(u-X);
  }
}
// Four nose-in spaces on the cross drive, two either side of the walk.
// Seven of the former pads are removed. Four of the cars had already
// been excluded at door axes and two more by the live parking filters.
// Consume the same five colour samples as the visible row.
const parking=[
  [-7965,2660,157,2,[.079,.084,.092],1],
  [-7965,2689,157,0,[.041,.042,.046],1],
  [-7964,2751,157,0,[.58,.611,.641],1],
  [-7964,2784,157,0,[.027,.031,.039],2]
];
const plants=[
  [-7961,2654,-8005,2699],[-7960,2783,-8005,2768],
  [-7984,2663,-8011,2665],[-7948,2663,-8026,2666],[-7972,2672,-8041,2668],
  [-7953,2677,-8057,2670],[-7974,2677,-8074,2673],[-7997,2678,-8091,2675],
  [-7971,2777,-8006,2774],[-7978,2793,-8009,2800],[-7963,2797,-8009,2815],
  [-7968,2762,-8002,2753,79],[-7999,2764,-8008,2764,74]
];
const inRow=([x,z])=>x<=-8010&&x>=-8790&&z>=2690&&z<=2705;
export function upperPlan(D,approach,graded){
  if(D.haiqingUpper||!D.haiqingWalk||!D.haiqingSixth||!D.haiqingAnnex||
    D.roads?.[473]?.join()!=='7,5.5,0,0,,-7898,2719,-8877,2735')return D;
  const cars=D.items.filter(t=>t[2]===4&&inRow(t)),pads=D.bays.filter(inRow);
  if(cars.length!==11||pads.length!==11||cars.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==1344909970||
    !pads.every(([x,z,a])=>a===-260&&cars.some(t=>t[0]===x&&t[1]===z)))return D;

  const roads=D.roads.slice();
  roads[473]=[9,upperWidth,0,0,'',upperLine.flat().map(n=>Math.round(n*100)/10)];
  const sites=D.haiqing.sites.map(s=>s.lane.i===473?approach(s,roads):s);
  if(![49,50,51].every(i=>sites[i]?.lane.i===473&&sites[i].lane.c===9))return D;
  const paint=new Map(),bays=new Set(),rows=[];
  for(const [x,z,a,parkModel,c,samplePaint] of parking){
    const row=[x,z,4,a],pad=[x,z,a];
    rows.push(row);
    paint.set(row,{parkModel,c,samplePaint});
    bays.add(pad);graded.add(pad);
  }
  const items=[];
  for(const t of D.items){
    const [x,z,k]=t;
    if(k===4&&inRow(t)){
      if(t===cars[0])items.push(...rows);
      continue;
    }
    const p=k<3&&x>=-7999&&x<=-7948&&z>=2654&&z<=2797&&plants.find(([u,v])=>x===u&&z===v);
    items.push(p?[p[2],p[3],k,p[4]??t[3]]:t);
  }
  return {...D,roads,items,haiqing:{...D.haiqing,sites},bays:D.bays.filter(t=>!inRow(t)).concat([...bays]),
    haiqingUpper:{bays,paint}};
}
