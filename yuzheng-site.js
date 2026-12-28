import {gradeYuzhengSports} from './yuzheng-sports.js';

// Western school and adjacent care home, traced in local metres.
// Positive z is south. Base heights are estimated from the local road,
// split-level gym and field, not literal survey elevations.
export const westCampus={
  classBase:12.50, specialBase:16.18, gymBase:19, base:13.1,
  A:[[-1457,-50],[-1457,-28],[-1406,-28],[-1406,-50]],
  B:[[-1384,-56],[-1384,-10],[-1363,-10],[-1363,-56]],
  C1:[[-1340,-55],[-1340,-44],[-1295,-44],[-1295,-55]],
  C2:[[-1295,-55],[-1295,-16],[-1284,-16],[-1284,-55]],
  C3:[[-1337,-20],[-1337,-9],[-1295,-9],[-1295,-20]],
  L:[[-1340,-44],[-1340,17],[-1337,17],[-1337,-44]],
  D1:[[-1367,17],[-1367,28],[-1319,28],[-1319,17]],
  D2:[[-1369,28],[-1369,52],[-1357,52],[-1357,28]],
  E:[[-1369,52],[-1369,74],[-1335,74],[-1335,52]],
};

// Flatten the pads under the buildings, with the sports terrace above
// the specialist block. Leave samples used by the northern and eastern
// carriageways and the western boundary road unchanged.
export function gradeYuzhengSite({nx,nz,step,H},box){
  for(let j=0;j<nz;j++){
    const z=box[2]+j*step;
    if(z< -55||z>44)continue;
    for(let i=0;i<nx;i++){
      const x=box[0]+i*step,k=j*nx+i;
      if(x< -1454||x> -1280||x>-1330&&z>=24)continue;
      if(z<=-4){
        const underA=x<=-1402&&z<=-16,underB=x>=-1392&&x<=-1354;
        if(underA||underB)H[k]=Math.min(H[k],12.935);
        if(x>=-1348&&x<=-1294)H[k]=Math.min(H[k],12.37);
        continue;
      }
      if(z<=32&&x>=-1366&&x<=-1330)H[k]=Math.min(H[k],x===-1366?15.743:16.02);
    }
  }
}

// Frontage behind the parking in the 2025 aerial. The paved school
// yard ends farther west. Keep the apron and both end points fixed.
export const schoolVerge=[[-1266,-19.42],[-1274.26,-19.42],[-1289.94,-5.83],
  [-1306.04,14.94],[-1314.55,31.63],[-1319.7,41.8],[-1319.23,63.5],
  [-1318.94,75.46],[-1330,75.46]];

// Remove stock vegetation behind the fence but preserve the drive.
export function onWestCampus({x,z}){
  if(x>=-1403&&x<=-1343&&z>=-63.59&&z< -61.5)return true;
  if(x< -1463||x> -1247||z< -61.5||z>78)return false;
  if(z<=schoolVerge[0][1])return x< -1282.2+(1.6-z)*42.9/40.2-4.22;
  if(z>=-5&&x<(z<16?-1386:-1376))return false;
  for(let i=2;i<schoolVerge.length-1;i++){
    const [X,Z]=schoolVerge[i];
    if(z>Z)continue;
    const [a,b]=schoolVerge[i-1];
    return x<=a+(X-a)*(z-b)/(Z-b);
  }
  return false;
}

// Restrict the cut for the sports terrace to the original road alignment.
// A later data import may contain surveyed school outlines of its own.
const pathHash=q=>q?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export function yuzhengModel(data,terrain,box){
  if(data.yuzheng||pathHash(data.roads?.[13]?.[5])!==-454252437||
    pathHash(data.roads?.[1049]?.[5])!==-838839278||
    pathHash(data.roads?.[12]?.[5])!==-1404920969||
    pathHash(data.buildings?.slice(5430,5470).flatMap(b=>b[4]))!==-1046346160||box?.[0]!==-2350||box[2]!==-1900||terrain?.step!==12)return data;
  const plan=Object.entries({A:8,B:13,C1:6,C2:6,C3:6,L:6,D1:5,D2:5,E:3}).map(
    ([key,n])=>[7,n,1,key==='A'||key==='B'?'祈福护老公寓':'毓正小学',
      westCampus[key].flat().map(v=>v*10),2]);
  gradeYuzhengSports(terrain,box);
  gradeYuzhengSite(terrain,box);
  return {...data,yuzheng:{plan}};
}
