// The roof outlines on the west agree with the orthophotos. The traced
// street cuts into their ends. Carry the nine shared junctions together,
// keeping the route to First and the park-side return north of Eleventh.
import {courtProfile} from './cuiyi-shoulder.js';

const joins=[
  [588,-1283,194,976,202],[586,-1284,-135,977,-127],[587,-1285,-477,978,-469],
  [591,-1287,-811,979,-803],[589,-1288,-1140,981,-1132],[590,-1289,-1455,982,-1447],
  [592,-1291,-1805,983,-1797],[593,-1292,-2134,984,-2126],[594,-1293,-2443,986,-2435]
];
const eastAxis=100.5;
const easternEnd=i=>i===594?1000:eastAxis*10;
export function eastSurvey(data){
  return data.roads?.[593]?.[4]==='绿怡十街'&&data.roads[580]?.[5]?.join()==='1154,892,1061,485,976,202,999,-5975'&&
    joins.every(([i,...line])=>data.roads[i]?.[1]===4.6&&data.roads[i][5].join()===line.join());
}
export function eastProfile(i,name,line,...params){
  // Preserve both the unadjusted source key and line for older exports.
  const source=courtProfile(i,name,line,...params);
  const shifted=line.slice();
  shifted[shifted.length-2]=easternEnd(i);
  const placed=courtProfile(i,name,shifted,...params);
  return {...placed,before:source.before,survey:line,fitted:r=>placed.fitted(r)||source.fitted(r)};
}
export function eastLine(line){
  if(line.length<24||line[22]!==987||line[23]!==-2765||!joins.every(([,,,x,z],i)=>line[4+2*i]===x&&line[5+2*i]===z))return line;
  const placed=line.slice();
  for(let j=0;j<joins.length;j++)placed[4+2*j]=easternEnd(joins[j][0]);
  // The broad return in front of the arcade runs past the seven columns.
  placed.splice(22,0,986.5,-2535);
  return placed;
}

// Trees and shrubs in the border behind the tiled garden wall retain
// their order. The lamp standards follow the two kerbs too.
export function eastItem(t){
  const [x,z,k,a]=t;
  if(z< -2765||z>485)return t;
  if(k===3){
    if(a===628&&x>=926&&x<=930)return [955,z,k,a];
    if(a===314&&x>=1027&&x<=1034)return [1055,z,k,a];
    if(x===1090&&z===410)return [1098,z,k,-295];
  }
  if(k>2||x<1040||x>1140||z< -2346)return t;
  const centre=z>202?976+85*(z-202)/283:976+23*(202-z)/6177;
  const gap=x-centre;
  if(gap<65||gap>85)return t;
  const delta=z>202?29*(485-z)/283:eastAxis*10-centre;
  return [x+Math.round(delta),z,k,a];
}
