import {nurseryRow,nurseryParking} from './dqu-nursery.js';
import {parkCourt,parkRows,parkSide} from './dqu-park.js';
import {funingCourt,funingTrees} from './dqu-funing.js';

// Western end of 第十七街 and 第十八街. The first unbroken runs
// east of 福临路 have paired round-headed bays and red entrance caps.
const north17=[1382,1380,1378,1374,1376],south17=[1463,1462,1461,1464,1460];
const north18=[1459,1458,1457,1455,1456],south18=[1402,1399,1396,1403,1391];
export function archCourt(plan){
  if(parkCourt(plan))return true;
  const id=plan.members[0],e=plan.door;
  if(!e||e.x<872||e.x>924||e.bay!==2||plan.p.length!==4)return false;
  if(plan.roadIndex===258)return Math.abs(e.z+4.4)<8.3&&(e.nz>0?north17:south17).includes(id);
  if(plan.roadIndex===709)return Math.abs(e.z-36.4)<8.3&&(e.nz>0?north18:south18).includes(id);
  return false;
}

export const threeStoreyD=plan=>archCourt(plan)||funingCourt(plan)||nurseryRow(plan);
export const courtLine=(i,x)=>i===258?-4.4-(x-857.8)/311.8:36.5-(x-857.9)/311.8;
export const dquApron=(x,z,i)=>parkSide(x,z,i,courtLine)||x>864.9&&x<941.7&&
  (i===258&&z<courtLine(i,x)||i===709&&z>courtLine(i,x))||
  i===709&&x>1176&&x<1336&&z>37;

const stall=new Map([
  // Angled cars occupy the left kerb in the photographed travel
  // direction. Break the rows at every approach and both rubber strips.
  [8683,[-14,8683,212]],[8794,[-28,8769,213]],[8849,[-28,8812,213]],
  [9015,[-29,8918,213]],[9098,[-29,9019,213]],[9180,[-29,9063,213]],
  [9235,[-29,9176,213]],[9399,[-30,9301,213]],
  [8708,[382,8774,101]],[8791,[381,8820,101]],[8985,[381,8914,101]],
  [9068,[380,9048,101]],[9205,[380,9150,101]],[9288,[380,9195,101]],
  [9370,[379,9306,101]]
]);
// Fit the displaced trunks in the gaps between parking groups.
const north=new Map([[8675,8651],[8739,8744],[8815,8870],[8869,8894],[8939,8953],
  [9015,8994],[9077,9121],[9151,9147],[9212,9210],[9290,9262]]);
const south=new Map([[8732,8707],[8782,8750],[8843,8884],[8897,8953],[8961,9008],
  [9034,9084],[9103,9126],[9156,9252],[9206,9282],[9264,9340],[9345,9387]]);
const east=new Set([11791,11846,11929,12011,12119,12200,12256,12394,12449,12616,
  12725,12808,12890,12945,13110,13165,13246,13329]);
export const eastLine=x=>35.5-(x-1169.7)*.5/192.5;
export function dquCourts(D){
  if(D.dquCourts||D.roads?.[258]?.[4]!=='福华十七街'||D.roads[709]?.[4]!=='福华十八街'||
     D.zones?.[13]?.[0]!=='祈福新邨D区')return D;
  const cars=[],parallel=[];
  const items=D.items.map(row=>{
    const x=row[0],z=row[1];
    if(x<8625||x>13329||z<-83||z>402)return row;
    const k=row[2],a=row[3],p=stall.get(x);
    // Keep the Fulin Road lamp on its verge, clear of the 17th Street plate.
    if(k===3&&x===8625&&z===-8)return [x,16,k,a];
    if(k===0&&z>=-83&&z<=-81&&north.has(x))return [north.get(x),-84,k,a];
    if(k===0&&z>=400&&z<=402&&south.has(x))return [south.get(x),403,k,a];
    // Clear the existing hump and the photographed gate of 1340.
    if(k===4&&a===157&&east.has(x)&&z>=367&&z<=372){
      const X=x===11846?12337:x===12011?12043:x;
      const q=[X,Math.round(eastLine(X/10)*10)+21,k,a];
      parallel.push(q);
      return q;
    }
    if(!p||p[0]!==z||k!==4||a!==(x===8683?52:157))return row;
    const side=z<0?-1:1,i=z<0?258:709;
    const q=[p[1],Math.round(courtLine(i,p[1]/10)*10+side*34),4,p[2]];
    cars.push(q);
    return q;
  });
  if(cars.length!==stall.size||parallel.length!==east.size)return D;
  const bays=D.bays.filter(([x,z,a])=>x!==8683||z!==-14||a!==52);
  // The former planted verge becomes a paved parking shoulder here.
  const verge=items.filter(([x,z,k])=>k!==2||x<8640||x>9350||
    !cars.some(([X,Z])=>Math.abs(x-X)<36&&Math.abs(z-Z)<27));
  funingTrees(D,verge);
  return nurseryParking(parkRows({...D,items:verge,bays,dquCourts:{cars,parallel}},courtLine));
}
