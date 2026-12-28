// Inside the Tianhu checkpoint. The parallel bays run from the east
// bend to 13座, with the planted bank uphill on the right.
import {shoulderBed} from './horizon-shoulder.js';
import {kerbFrame} from './kerb-frame.js';

const axis=[[1485.5,339.6],[1484.3,329.1],[1480.6,319.3],[1474.8,310.5],
  [1467,303.3],[1457.8,298.1],[1395,273.2],[1389.7,270.4],[1384.8,267],
  [1380.2,263.2],[1318.1,197.8]];
const frame=kerbFrame(axis,-522.198026458845);
export const northPoint=(s,t)=>frame.point(s,-t);
export function northStation(x,z){
  if(x<1324||x>1487||z<217||z>330)return;
  const p=frame.station(x,z,-6,28);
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
// Kerb cuts meet the four porticos, the gardens of 11–13, the
// stone roundel and two wide paths with five bollards apiece.
export const spurs=[584,704.46],half=2.98,depth=25.6;
const mouth=s=>[s-half,s+half];
export const northGaps=[[538.24,546.31],mouth(spurs[0]),[605.95,613.53],
  [627.848,629.904],[643.901,651.237],[663.472,665.661],[668.765,671.211],
  [676.792,684.37],[695.056,697.075],mouth(spurs[1])];
export const north={frame,point:northPoint,rows:[[start,end,marks]],
  gaps:northGaps,walkStart:536.37,walkEnd:712.14,inner:-3.378};
export const passage=(s,d)=>northPoint(s,-d);
export const serviceAxis=591.278,serviceHalf=.916,serviceEnd=21.465;
export function serviceHeight(s,d,ground){
  const start=ground(...passage(s,3.378))+.191,t=(d-3.378)/(serviceEnd-3.378);
  // Fall to the sill at the side of 11. Ease out the strong initial
  // crossfall during the first few metres of the descent.
  const mid=ground(...passage(serviceAxis,3.378))+.191;
  return mid+(start-mid)*Math.max(0,1-t*4.15)+(21.888-mid)*t;
}
export function pathBank(s,d){
  if(d>=3.35&&d<serviceEnd&&Math.abs(s-serviceAxis)<1.26)return true;
  if(d<1.87||d>depth+.76)return false;
  if(d<11&&s>707.46&&s<712.51)return true;
  return spurs.some(a=>Math.abs(s-a)<half+1.02);
}
export function passageHeight(s,d,ground){
  // Carry the slope along the kerb into the turn. Bridge the steep
  // grass bank and meet the unmodified ground at the garden end.
  const a=ground(...passage(s,3.09))+.119;
  if(d<=3.6){
    const lip=ground(...passage(s,2.256))+.135;
    return lip+(a-lip)*(d-2.256)/1.344;
  }
  const b=ground(...passage(s,depth))+.089;
  return Math.max(a+(b-a)*(d-3.6)/(depth-3.6),ground(...passage(s,d))+.052);
}
export function passageFloor(s,d,ground){
  if(d>=3.378&&d<=serviceEnd&&Math.abs(s-serviceAxis)<=serviceHalf)
    return serviceHeight(s,d,ground);
  if(d>=2.256&&d<=depth&&spurs.some(a=>Math.abs(s-a)<=half))
    return passageHeight(s,d,ground);
}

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
    return shoulderBed(x,z,ground)??ground(x,z);
  };
}
