// The narrower running lanes of 绿怡十二街 and 十三街 leave parking along
// the south gardens. Original junctions stay on 祈福大道 and 绿怡东路.
import {courtDetails} from './cuiyi-south-details.js';
import {courtShoulder} from './cuiyi-shoulder.js';
import {courtSigns} from './cuiyi-signs.js';
import {compactCuiyiPairs} from './cuiyi-east.js';
import {courtEntrances} from './cuiyi-sixteen-gates.js';

function profile(i,name,line,north,south,owners,width){
  const before=[...line.slice(0,2),...line.slice(-2)].join(),key=line.map(x=>x/10).join();
  const fitted=r=>r?.n===name&&r.w===4.6&&r.p?.join()===key;
  const axis=x=>{
    let j=2;
    while(j<line.length-2&&x*10>line[j])j+=2;
    return (line[j-1]+(line[j+1]-line[j-1])*(x*10-line[j-2])/(line[j]-line[j-2]))/10;
  };
  const left=-116,right=90;
  const edge=x=>Math.min(6.47-(6.47-width)*Math.min(1,Math.max(0,(x+14)/10)),
    2.34+Math.min(x-left,right-x)*1.12);
  return {i,name,line,before,fitted,north,south,owners,edge,axis,left,right};
}
const twelve=profile(595,'绿怡十二街',
  [-1296,-3073,-1240,-3073,-1190,-3081,-1105,-3116,-1073,-3123,-1048,-3125,-140,-3125,
    -40,-3114,840,-3114,862,-3112,881,-3106,931,-3081,954,-3071,972,-3065,988,-3065],
  [-100.15,-72.45,-44.2,-15.9,15.25,47.35,79.4],[-101.4,-73.7,-45.45,-17.15,14.05,46.1,78.15],
  [[70,819],[71,817],[72,816],[73,818],[74,821],[75,820],[76,815],
    [77,826],[78,824],[79,823],[80,825],[81,828],[82,827],[83,822]],5.37);
const thirteen=profile(596,'绿怡十三街',
  [-1298,-3691,-1240,-3691,-1194,-3698,-1116,-3730,-1080,-3738,-1055,-3740,-140,-3740,
    -40,-3731,840,-3731,863,-3728,885,-3721,930,-3699,953,-3689,972,-3683,990,-3683],
  [-101.6,-73.85,-45.7,-17.35,13.8,45.9,77.9],[-101.9,-74.25,-45.95,-17.7,13.5,45.55,77.6],
  [[56,842],[57,839],[58,838],[59,840],[60,841],[61,835],[62,830],
    [63,836],[64,833],[65,832],[66,834],[67,829],[68,837],[69,831]],5.13);
const streets=[twelve,thirteen];
export const cuiyiSouthProfile=i=>i===595?twelve:i===596?thirteen:null;
export function cuiyiSouthLine(i,line){
  const s=cuiyiSouthProfile(i);
  return s&&line.join()===s.before?s.line:line;
}
export function cuiyiSouthSite(D){
  if(D.cuiyiSouth||!D.items||streets.some(({i,name,before})=>
    D.roads?.[i]?.[4]!==name||D.roads[i][5].join()!==before))return D;
  // Retain the two rows of planting, outside the poured shoulder and
  // the travel lane. Leave a break for each approach and the sign posts.
  const items=D.items.map(t=>{
    const [X,Z,k]=t;
    // Keep the service pole and the tree crowns off the two traffic signs.
    if(X===940&&Z===-3725&&k===3)return [938,-3780,3,t[3]];
    if(k>2||X< -1210||X>930||Z< -3770||Z> -3000)return t;
    const s=Z< -3400?thirteen:twelve;
    if(X===918&&Z===-3147&&k===0)return [937,-3158,0,t[3]];
    const d=Z-s.line[1];
    if(d>47||d< -58&&Z/10<s.axis(X/10)-2.73)return t;
    let x=X/10;
    const south=d>14,centers=south?s.south:s.north;
    for(const gate of centers){
      if(Math.abs(x-gate)<2.02)x=gate+(x<gate?-2.16:2.16);
    }
    if(x< -116&&x> -119.8)x=south?-115.78:-116.41;
    if(x>=89&&x<92.5)x-=1.84;
    const z=s.axis(x)+(south?Math.max(2.64,s.edge(x))+.51:x< -107||x>85?-3.19:k===2?-2.88:-2.81);
    return [Math.round(x*10),Math.round(z*10),k,t[3]];
  });
  return {...D,cuiyiSouth:true,items};
}
export function cuiyiSouthLift(x,z){
  if(x< -116||x>90||z< -375||z> -298)return 0;
  const s=z> -340?twelve:thirteen,u=z-s.axis(x);
  return u>=2.24&&u<=s.edge(x)?.13:0;
}
export function cuiyiSouthCut(x,z,i){
  const s=cuiyiSouthProfile(i);
  return !!s&&x>=s.left&&x<=s.right&&(z>s.axis(x)||s.north.some(X=>Math.abs(x-X)<1.23));
}
export function cuiyiSouthGarden(x,z,X,Z){
  return Math.min(x,X)>=-113&&Math.max(x,X)<=93&&Math.abs(z-Z)<.3&&
    (z>=-379.6&&z<=-377.4||z>=-366&&z<=-363.1||z>=-319&&z<=-316||z>=-303.7&&z<=-300.9);
}
let blocked=()=>false;
export const atCuiyiSouthDoor=t=>blocked(t);
export function compactCuiyiSouth(W,tops){
  if(!W.D.cuiyiSouth||streets.some(s=>!s.fitted(W.roads[s.i]))){blocked=()=>false;return}
  blocked=compactCuiyiPairs(W,tops,[...twelve.owners,...thirteen.owners],[-125,110,-410,-268]);
  for(const s of streets)courtEntrances(W,s.axis,s.edge,s.i);
}
export function cuiyiSouth(W,compact){
  if(!W.D.cuiyiSouth)return [];
  const items=[];
  for(const s of streets){
    if(!s.fitted(W.roads[s.i]))continue;
    if(!compact)courtEntrances(W,s.axis,s.edge,s.i);
    courtShoulder(W,{...s,drains:s===twelve?[-94.7,-67.2,-27.1,2.6,42.6,73.3]:[-97.1,-62.8,-16,9.1,34.2,72.3]});
    courtSigns(W,s);
    const cars=parking(s);
    courtDetails(W,s,cars);
    items.push(...cars,...trees(s));
  }
  return items;
}

const red=[.35,.015,.024],wine=[.131,.019,.031],black=[.018,.021,.022],blue=[.032,.071,.15];
const white=[.881,.89,.872],silver=[.416,.438,.466],grey=[.16,.164,.181];
function parking(s){
  // Preserve the pale and red saloons facing the Twelfth Street fence
  // and the dark, red and covered cars below the Thirteenth Street arch.
  const twelveRow=[
    [-111.87,1,black],[-105.71,0,silver],[-96.56,0,wine],[-92.12,2,grey],[-87.68,0,black],
    [-83.24,1,blue],[-78.8,2,white],[-68.12,1,black],[-63.73,0,grey],[-59.34,0,silver],
    [-54.95,2,white],[-50.56,1,black],[-40.4,2,black],[-36.05,1,grey],[-31.7,0,white],
    [-27.35,2,silver],[-23,0,black],[-11.7,1,blue],[-5.52,0,silver],[.66,0,black],[6.84,3,black],
    [19.7,0,white],[25.94,1,black],[32.18,0,grey],[38.42,0,wine],
    [51.06,1,white],[57.45,2,grey],[63.84,0,black],[70.23,0,red],[83.65,0,white]
  ];
  const thirteenRow=[
    [-110.41,2,red],[-106.02,4,black],[-96.33,1,grey],[-91.97,1,silver],[-87.61,0,white],
    [-83.25,2,black],[-78.89,1,black],[-69.39,0,silver],[-65.06,1,black],[-60.73,0,white],
    [-56.4,2,grey],[-52.07,4,blue],[-40.67,2,black],[-36.3,0,white],[-31.93,0,black],
    [-27.56,3,grey],[-23.19,0,white],[-11.5,1,black],[-5.18,0,silver],[1.14,2,white],
    [7.46,1,black],[18.4,0,black],[24.61,0,white],[30.82,1,silver],[37.03,0,grey],
    [50.3,2,[.831,.692,.089]],[56.53,1,blue],[67.4,0,black],[73.41,4,wine],[83.1,2,silver]
  ];
  const row=s===twelve?twelveRow:thirteenRow;
  return row.map(([x,parkModel,c],i)=>{
    const west=x< -20;
    const yaw=(west?.963:s===twelve?1.22:1.258)+.012*(i%3-1);
    return {x,z:s.axis(x)+(west?3.72:s===twelve?3.39:3.19),s:s===twelve?-yaw:yaw,k:4,parkModel,c};
  });
}

function trees(s){
  const xs=s===twelve?[23.6,31.2,42,54.6,67.2,74,87.55]:
    [-21.34,-11.19,-3.52,4.04,28.6,36.4,50.8,64.66,74.31,86.79];
  const south=s===twelve?[-96.4,-48.3,-24.5,-9.63,-1.13,9.63,20.55,31.73,38.33,55.36,69.89,80.93]:
    [-98.4,-53.3,-39.7,-26.6,-14.4,-2,6.83,21.14,29.58,39.9,49.88,63.87,71.53,82.21];
  return [...xs,...south].map((x,i)=>({x,z:s.axis(x)+(i<xs.length?-2.86:s.edge(x)+.46),
    k:0,s:.836+(i%5)*.045,crown:1,azimuth:3.21*i,stretch:1.04+(i%4)*.046,c:[.58,.66,.546]}));
}
