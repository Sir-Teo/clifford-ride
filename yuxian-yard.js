// Compare the two 19/227769/427198 aerials in docs/yuxian-evidence.md.
// The diagonal boundary cuts the red playing surface behind the gate.
export const yardCourts=[[1116.2,269,1126.3,285.1],[1116.2,288.4,1126.3,304.1],
  [1132.5,269,1142.4,285.1]];

// A dead end on school grounds. The wider road beyond the bank has
// no verified break through the perimeter.
export function yardSurface(x,z){
  if(x<1026.5||x>1145||z<266.22||z>343)return false;
  if(x>=1113)return x+z<=1431;
  if(x>=1083.6&&x<=1091.5&&z>=276.07&&z<=326)return true;
  if(z>=333.3&&x<=1076)return true;
  return z>=326&&x>=1076&&x>=1083.6-(z-326)*7.6/7.3&&x<=1091.5-(z-326)*15.5/17;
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
  rect(1083.6,276.07,1091.5,326,grey,.092,'lane');
  rect(1026.5,333.3,1076,343,grey,.092,'lane');
  fill([[1083.6,326],[1076,333.3],[1076,343],[1091.5,326]],grey,.092,'lane');
  for(let j=0;j<=13;j++)rect(1033+j*2.73,333.6,1033.086+j*2.73,338.48,'#ede5cc',.111);
  return [0,1,3,4,7,9,10,12].map((j,i)=>({x:1034.4+j*2.73,z:335.95,k:4,
    s:i%3?Math.PI:0,c:i%3?lin('#e8e6dc'):lin('#494b4b'),parkModel:i%3}));
}
