// Inside the Tianhu checkpoint. The parallel bays run from the east
// bend to 13座, with the planted bank uphill on the right.
import {kerbFrame} from './kerb-frame.js';

const axis=[[1485.5,339.6],[1484.3,329.1],[1480.6,319.3],[1474.8,310.5],
  [1467,303.3],[1457.8,298.1],[1395,273.2],[1389.7,270.4],[1384.8,267],
  [1380.2,263.2],[1318.1,197.8]];
const frame=kerbFrame(axis,-522.198026458845);
export const northPoint=(s,t)=>frame.point(s,-t);
export function northStation(x,z){
  if(x<1339||x>1480||z<221||z>315)return;
  const p=frame.station(x,z,-6,5);
  if(p)return [p[0],-p[1]];
}
export function northFit(p){
  return p.slice(62).join()===axis.flat().map(v=>Math.round(v*10)).join();
}

const start=566,end=706.4;
const marks=Array.from({length:25},(_,i)=>start+i*5.85);
const black=[.017,.022,.027],grey=[.079,.101,.142],red=[.346,.033,.041];
const silver=[.484,.526,.557],white=[.822,.838,.854];
const cars=[
  [black,0],[[.211,.305,.381],0],[white,0],[red,4],[white,1],[silver,0],
  [grey,3],[silver,0],null,null,[silver,0],[white,0],[silver,3],[silver,0],
  [white,1],[black,1],[black,3],[grey,0],null,[black,1],null,null,
  [black,1],[white,0]
];
export const northPlaces=cars.flatMap((car,i)=>car?[[marks[i]+2.925,...car,3.76]]:[]);
export const north={frame,point:northPoint,rows:[[start,end,marks]]};

// Only the uphill strip is cut out. Placing the six cuts at exact
// road mitres leaves the heightfield and the road's crossfall intact.
export const stations=[start,...frame.spans.map(r=>r.s).filter(s=>s>start&&s<end),end];
export const northCuts=stations.slice(1).map((b,i)=>{
  const a=stations[i],p=northPoint;
  return [p(a,2.55),p(b,2.55),p(b,5.18),p(a,5.18)];
});
export function northFloor(ground,s,t){
  return ground(...northPoint(s,2.3))+.012*(t-2.3);
}
// Rendered pavement and wheel contact agree even where the old grass
// rose 1.4 m above the roadway. Halls across the road use the old grid.
export function parkingGround(ground){
  return (x,z)=>{
    const p=northStation(x,z);
    if(p&&p[0]>=start&&p[0]<=end&&p[1]>2.31&&p[1]<=5.238)return northFloor(ground,...p);
    return ground(x,z);
  };
}
