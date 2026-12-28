import {insideSquare} from './shan-eighth-plan.js';
// Path from the 五街 roundel past 七街 to the 八街 court. The 2024 ride
// gives the finishes. The alignment through the trees is interpolated
// between the visible parts of the earlier aerials.
import {seg} from './navigation.js';
import {southWalks} from './shan-south-plan.js';
export const bank=[-1306,165.5,-1296.4,180.1],deckY=24.84;
export const turn=[-1325.4,211.7,-1320.2,216.9];
export const eighthTurn=[-1316.8,261.6,-1312,266.4];
const [x,n,,s]=southWalks[0].at(-1);
export const groveLines=[
  [[-1308,128],[-1308,160.5]],
  [[-1308,165.5],[-1308,177.4],[-1308.4,181],[-1310.1,184.2],
    [-1313.9,187.5],[-1318.77,191.2],[-1321.58,195],[-1322.8,201],[-1322.8,turn[1]]],
  [[turn[2],214.3],[-1312.7,214.3],[-1307,215.26],[-1301.1,217.8],[-1295.3,(n+s)/2],[x,(n+s)/2]],
  [[-1322.8,turn[3]],[-1322.8,226.3],[-1321.6,235.4],[-1319.9,242.8],
    [-1317.31,253.5],[-1314.4,259.9],[-1314.4,eighthTurn[1]]],
  [[eighthTurn[2],264],[-1305,264]]
];

export function sections(line,width){
  const dirs=line.slice(1).map(([x,z],i)=>{
    const u=x-line[i][0],v=z-line[i][1],l=Math.hypot(u,v);
    return [-v/l,u/l,l];
  });
  let d=0;
  return line.map(([x,z],i)=>{
    const a=dirs[i-1]??dirs[0],b=dirs[i]??a;
    if(i)d+=a[2];
    const scale=width/(1+a[0]*b[0]+a[1]*b[1]);
    return {x,z,d,u:scale*(a[0]+b[0]),v:scale*(a[1]+b[1])};
  });
}
export const strips=groveLines.map((p,i)=>sections(p,i===2?(s-n)/2:i===4?1.6:2));
const outlines=strips.map(p=>p.map(({x,z,u,v})=>[x+u,z+v]).concat(
  p.map(({x,z,u,v})=>[x-u,z-v]).reverse()));
const inRect=(x,z,[l,a,r,b],m=0)=>x>=l-m&&x<=r+m&&z>=a-m&&z<=b+m;
function paved(x,z,m=0){
  if(inRect(x,z,turn,m)||inRect(x,z,eighthTurn,m)||insideSquare(x,z,m))return true;
  for(const p of outlines){
    let hit=false;
    for(let j=p.length-1,i=0;i<p.length;j=i++){
      const [a,b]=p[j],[u,v]=p[i];
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
      if(seg(x,z,p[j],p[i])[0]<m+1e-7)return true;
    }
    if(hit)return true;
  }
  return false;
}
export function groveBlocked({x,z,k,s=1}){
  if(x< -1331||x> -1280||z<122||z>273)return false;
  const m=k===2?s+.15:k===4?3.4:.61;
  return inRect(x,z,bank,m)||paved(x,z,m);
}
export function groveLift(x,z,ground){
  if(x< -1326||x> -1286||z<128||z>269)return 0;
  if(inRect(x,z,bank)&&ground){
    // Blend the tyres up the three broad treads. The top of the first
    // step starts at the shared path edge, the last meets the terrace.
    const t=Math.min(1,(x-bank[0])/1.53);
    return (1-t)*(ground(bank[0],z)+.16)+t*deckY-ground(x,z);
  }
  return paved(x,z)?.16:0;
}
