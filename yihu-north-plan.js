// The last three lobbies of 倚湖路, with the service block on the far side.
// See docs/yihu-north.md for the aerial registration and photographed doors.
import {kerbFrame} from './kerb-frame.js';
export const northRing=[[728.5,758],[728.5,775.3],[738,775.3],[738,758]];
export function northRoof(ground){
  const grades=northRing.map(p=>ground(...p));
  return {p:northRing,lo:Math.min(...grades)-.35,top:grades[0]+8.285,floors:2,st:4,name:''};
}
export const northTower=bi=>bi>=1129&&bi<=1131;

// Measure north from the vertex between 12 and 13. Positive offsets
// face the residences, negative offsets point out towards the hillside.
const axis=[[723,871],[730.2,857.4],[734.9,842.6],[736.9,827.3],[736.1,811.9],
  [732.6,796.8],[726.5,782.6],[682.3,707],[677.7,699.4],[671.6,693.1],
  [664.2,688.3],[655.9,685.2],[647.2,684.1],[638.4,685],[630,687.7],[608.2,703.7]];
export const northFrame=kerbFrame(axis,Math.hypot(7.2,13.6));
const {point:northPoint,span,spans,station}=northFrame;
export {northPoint};

export const mews=[[.356,14.01,-8.49],[16.45,28.05,8.49],[15.58,59.99,-8.49],
  [63.12,69.33,-8.49],[70.155,88.6,8.49],[202.9,211.43,-8.49],[213.78,222.58,-8.49]];
// One space for the covered cart at 13, and one vacant at the bend
// past 16. The painted boundaries and vehicle centres share this pitch.
export const bayCounts=[5,4,16,2,6,3,3];
export const bayPitch=i=>i===1?(25.41-mews[i][0])/3:(mews[i][1]-mews[i][0])/bayCounts[i];
export const fronts=[
  [7.41,12.924,17.91],[39.14,69.62,15.28],[59.99,63.12,-4.58],[81.31,122.58,-5.81],
  [96.33,119.13,10.735,7.289],[173.34,198.38,9.42],
  [198.38,222.27,5.869]
];
export const crossings=[4.61,15.287];
export const curb=[...mews,...fronts];
export const breaks=spans.map(r=>r.s);
function local(x,z){
  if(x<627||x>748||z<672||z>862)return;
  return station(x,z,-12,20);
}
export const reach=([a,b,h,H=h],s)=>h+(H-h)*(s-a)/(b-a);
function courtDepth(s,d){
  for(const lot of curb)if(lot[0]<=s&&s<=lot[1]&&lot[2]*d>0)return Math.abs(reach(lot,s));
  return 0;
}
export function northLift(x,z){
  if(x>=726.77&&x<=728.55&&z>=758&&z<=775.38)return .137;
  const t=local(x,z);
  if(!t)return 0;
  const [s,d]=t;
  if(s>=crossings[0]&&s<=crossings[1]&&Math.abs(d)<2.783)return .164;
  return Math.abs(d)>=2.704&&Math.abs(d)<=courtDepth(s,d)?.12:0;
}
export function northCut(x,z,i){
  if(i!==19)return false;
  const t=local(x,z);
  return !!t&&Math.abs(t[1])>1.89&&Math.abs(t[1])<4.43&&courtDepth(...t)>0;
}
export function northClear({x,z,k}){
  if(k>2)return false;
  if(x>=726.06&&x<=738.85&&z>757.21&&z<776.43)return true;
  const t=local(x,z);
  if(!t)return false;
  const [s,d]=t,depth=courtDepth(s,d);
  if(Math.abs(d)<2.21)return false;
  if(depth)return Math.abs(d)<depth+1.51;
  return s>0&&s<121&&Math.abs(d)<7.82;
}

const previous=[[7279,8546],[7271,8500],[7303,8376],[7310,8321],[7338,8262],[7314,8222],
  [7332,8152],[7308,8120],[7283,8012],[7285,7949],[7217,7804],[7190,7757],
  [7150,7732],[7093,7592],[7051,7521],[6667,6935],[6600,6899],[6529,6865],
  [6473,6871],[6426,6875],[6377,6883],[6351,6891]];
export function northPlan(D){
  if(!D.yihuUtility||D.yihuNorth||D.roads[19][5].slice(0,32).join()!==
    axis.slice().reverse().flat().map(v=>Math.round(10*v)).join())return D;
  for(const [i,name,edge] of [[1131,'13座','7216,8176,7182,7947'],[1130,'15座','7061,7680,6977,7463'],
    [1129,'16座','6754,7070,6538,6918']]){
    const b=D.buildings[i],k=i===1129?26:0;
    if(b?.[3]!==name||b[1]!==30||b[4].length!==(k?52:54)||b[4].slice(k,k+4).join()!==edge)return D;
  }
  const old=previous.map(([u,v])=>D.items.find(([x,z,k])=>k===4&&x===u&&z===v));
  const parkingMouth=new Map(D.parkingMouth);
  const bays=D.bays.filter(bay=>{
    if(!previous.some(([u,v])=>bay[0]===u&&bay[1]===v))return true;
    parkingMouth.delete(bay);
    return false;
  });
  if(old.includes(undefined)||D.bays.length-bays.length!==previous.length-1)return D;
  const cars=[],paint=new Map(D.yihuDrive.paint);
  const white=[.851,.838,.817],silver=[.489,.486,.487],grey=[.151,.149,.152],
    red=[.467,.022,.018],dark=[.021,.021,.026],blue=[.038,.061,.126],brown=[.239,.169,.128];
  function add(s,d,c,parkModel=0,dir=0){
    const [x,z]=northPoint(s,d),r=span(s);
    const [a,b]=northPoint(s-2.53,d),[A,B]=northPoint(s+2.53,d);
    const yaw=(dir?Math.atan2(b-B,A-a):Math.atan2(-r.v,r.u))+(dir?dir*Math.PI/2:d<0?Math.PI:0);
    const row=[Math.round(10*x),Math.round(10*z),4,Math.round(100*yaw)];
    cars.push(row);paint.set(row,{c,parkModel,schoolVerge:d<0&&s>108&&s<122});
  }
  const rows=[
    [[grey,2],[white],[white,4],[white,4],[dark]],
    [[white],[dark,2],[silver]],
    [[dark],[red,1],[silver],[grey],[silver],[white],[white],[blue],
      [silver],[silver],[grey,2],[dark],[silver],[dark,2],[grey],[dark]],
    [[white],[white,2]],
    [[silver],[silver,4],[white],[silver],[white],[white,2]],
    [[brown],[white,2]],
    [[silver,4],[white],[silver]]
  ];
  for(const [i,row] of rows.entries()){
    const [a,,d]=mews[i],width=bayPitch(i);
    row.forEach(([c,m],j)=>add(a+width*(j+.5)+(i===0&&j===0?.22:i===2&&j===5?-.17:0),Math.sign(d)*5.67,c,m));
  }
  add(45.21,4.48,white,0,1);add(64.79,4.58,white,0,-1);
  for(const [s,c,m,d] of [[89.45,grey,0,1],[95.31,dark,0,-1],[104.2,white,0,-1],
    [110.26,dark,2,-1],[118.79,white,0,1]])add(s,-4.334,c,m,d);
  for(const [s,c] of [[202.64,dark],[210.79,silver],[217.83,grey]])add(s,4.52,c,0,-1);
  const move=new Map(old.map((row,i)=>[row,cars[i]]));
  const items=D.items.filter(([x,z,k])=>k>2||!northClear({x:x/10,z:z/10,k}))
    .map(row=>move.get(row)??row).concat(cars.slice(old.length));
  return {...D,items,bays,parkingMouth,yihuDrive:{...D.yihuDrive,paint},yihuNorth:{cars}};
}
