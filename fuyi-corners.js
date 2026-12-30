// Outer pavement station, side street station, direction away from
// 福怡路 and side of the street. The last pair uses the second junction
// of 461 and 649, at the far end of the same drive.
export const fuyiCorners=[
  [649,956.889,6,213.955,-1,-1],[649,968.085,6,213.846,-1,1],
  [224,755.518,6,241.98,1,-1],[224,743.338,6,241.95,1,1],
  [649,738.445,20,1941.284,-1,-1],[649,747.815,20,1941.276,-1,1],
  [224,1427.038,67,300.477,-1,-1],[224,1437.041,67,300.589,-1,1],
  [649,994.321,461,6.492,1,-1],[649,984.291,461,5.546,1,1],
  [649,1223.207,461,265.478,-1,-1],[649,1230.846,461,264.717,-1,1]
];

// Vehicle lines cross the median. Pedestrians join the nearest outer
// corner and use a reserved crossing to reach the opposite pavement.
export const fuyiArms=[];
for(const [,,i,t,out,side] of fuyiCorners){
  const ends=fuyiArms[i]??=[];
  ends[(out>0?2:0)+(side>0?1:0)]=t;
}
export function onFuyiArm(i,d,side){
  const ends=fuyiArms[i],k=side>0?1:0;
  if(!ends)return true;
  if(i===6)return d<=ends[k]||d>=ends[k+2];
  return d<=(ends[k]??Infinity)&&d>=(ends[k+2]??0);
}
