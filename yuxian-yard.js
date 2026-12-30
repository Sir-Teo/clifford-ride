// Compare the two 19/227769/427198 aerials in docs/yuxian-evidence.md.
// The diagonal boundary cuts the red playing surface behind the gate.
export const yardCourts=[[1116.2,269,1126.3,285.1],[1116.2,288.4,1126.3,304.1],
  [1132.5,269,1142.4,285.1]];

// The return round the east wing reaches the covered gallery. The
// diagonal road outside the bank has no verified entrance here.
function rearDrive(x,z){
  if(x<1026.5||x>1091.5||z<276.07||z>344)return false;
  if(z<=326)return x>=1083.6;
  if(x<=1076)return z>=333.3;
  return x>=1083.6-(z-326)*7.6/7.3&&x<=1091.5-(z-326)*15.5/18;
}

// Only the hard surfaces between the bays and the sliding grille.
// The east courts and the pedestrian strip by the pitch stay off limits.
export function yuxianDrive(x,z){
  if(x<1026.5||x>1168||z<256.72||z>344)return false;
  if(z>=276.07)return rearDrive(x,z);
  if(x>=1145)return z>=263&&z<=272.92;
  if(z>266.22)return x>=1080.45&&x<=1095.5;
  return x>=1087.6;
}

export function yardSurface(x,z){
  if(x>=1143.6&&x<1145&&z>=256.72&&z<=266.22)return true;
  if(x>=1145&&x<=1164&&z>=263&&z<=272.92)return x<=1161.96||z<267.2;
  if(x<1026.5||x>1145||z<266.22||z>344)return false;
  if(x>=1113)return x+z<=1431;
  return rearDrive(x,z);
}

export function yuxianYard({buf,lin,ground}){
  const fill=(xz,col,h=.092,m='plain')=>{
    const p=xz.map(([x,z])=>[x,ground(x,z)+h,z]);
    buf(m,p[0][0],p[0][2]).quad(...p,[0,1,0],xz.map(([x,z])=>[x/5,z/5]),lin(col));
  };
  const rect=(x,z,X,Z,c,h,m)=>fill([[x,z],[x,Z],[X,Z],[X,z]],c,h,m);
  fill([[1113,266.22],[1113,318],[1145,286],[1145,266.22]],'#a65545');
  for(const [x,z,X,Z] of yardCourts){
    rect(x,z,X,Z,'#416e5d',.108);
    for(const v of [z+.42,(z+Z)/2,Z-.49])rect(x+.43,v,X-.43,v+.068,'#ced1b9',.126);
    for(const u of [x+.42,X-.49])rect(u,z+.42,u+.069,Z-.42,'#ced1b9',.126);
  }
  const grey='#b5b0a7';
  // Follow the change in grade at x=1154 under the entrance canopy.
  rect(1143.6,256.72,1145,266.22,grey,.092,'lane');
  rect(1145,263,1154,272.92,grey,.092,'lane');
  rect(1154,263,1161.96,272.92,grey,.092,'lane');
  rect(1161.96,263,1164,267.2,grey,.092,'lane');
  rect(1083.6,276.07,1091.5,326,grey,.092,'lane');
  rect(1026.5,333.3,1076,344,grey,.092,'lane');
  fill([[1083.6,326],[1076,333.3],[1076,344],[1091.5,326]],grey,.092,'lane');
  for(let j=0;j<=13;j++)rect(1033+j*2.73,333.6,1033.086+j*2.73,338.48,'#ede5cc',.111);
  return [0,1,3,4,7,9,10,12].map((j,i)=>({x:1034.4+j*2.73,z:335.95,k:4,
    s:i%3?Math.PI:0,c:i%3?lin('#e8e6dc'):lin('#494b4b'),parkModel:i%3}));
}
