// Southern return of 山泉居. Paired points are the two ends of one
// cross-section. At the road they follow the actual outside ribbon.
import {seg} from './navigation.js';

export const southWalks=[
  [[-1191.78,216,-1193.29,220.77],[-1196,216.12,-1196,220.61],
    [-1200.4,216.37,-1200.4,220.27],[-1238,216.62,-1238,220.52],
    [-1266.3,216.14,-1266.3,220.04],[-1286.5,216.44,-1286.5,220.34]],
  [[-1186.68,207.93,-1183.8,205.19],[-1189.58,204.25,-1186.93,202.15],
    [-1192.74,200.22,-1190.02,198.64],[-1194.58,195.42,-1191.77,194.97],
    [-1195.11,188.1,-1192.46,188.1],[-1195.02,177.89,-1192.37,178.24],
    [-1192.67,165.5,-1190.02,165.5]],
  [[-1179.6,209.03,-1175.8,206.58],[-1177.29,211.22,-1175.14,208.58],
    [-1175.12,211.72,-1174.58,209.1],[-1171.85,211.72,-1171.85,209.13],
    [-1160.23,211.68,-1160.23,209.09]]
];

const tx=.84222,tz=-.53913;
const shoulder=(d,t)=>[-1182.21+d*tx-t*tz,207.433+d*tz+t*tx];
const band=(a,b,s)=>[a,b].map(d=>[...shoulder(d,2.74*s),...shoulder(d,5.75*s)]);
export const southPads=[band(1.12,11.7,-1),band(6.89,12.64,1)];
export function southCars(){
  return [[3.77,-1,0,[.1,.103,.12]],[8.98,-1,0,[.806,.799,.772]],[9.85,1,2,[.036,.044,.059]]]
    .map(([d,side,parkModel,c])=>{
      const [x,z]=shoulder(d,4.29*side);
      return {x,z,k:4,c,parkModel,s:Math.atan2(tx,tz)+(side>0?Math.PI:0)};
    });
}

// Keep the riding height, foliage clearance and kerb cuts on the same
// outline as the visible paving, including the tapered bends.
const outline=path=>path.map(([x,z])=>[x,z]).concat(path.map(([,,x,z])=>[x,z]).reverse());
const walks=southWalks.map(outline),pads=southPads.map(outline);
function covers(p,x,z,pad=0){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[u,v]=p[j];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
    if(pad&&seg(x,z,p[i],p[j])[0]<pad)return true;
  }
  return hit;
}
export function southOpening(x,z){
  if(z<193||z>222||x< -1195)return false;
  return walks.some(p=>seg(x,z,p[0],p.at(-1))[0]<.45)||
    pads.some(p=>seg(x,z,p[0],p[1])[0]<.45);
}
export function southLift(x,z){
  if(x< -1287||x> -1160||z<165.5||z>221)return 0;
  if(walks.some(p=>covers(p,x,z)))return .16;
  return pads.some(p=>covers(p,x,z))?.144:0;
}
export function southBlocked(x,z,k,s){
  if(x< -1291||x> -1156||z<162||z>228)return false;
  const m=k===4?3:k===2?s+.1:.58;
  return walks.some(p=>covers(p,x,z,m))||pads.some(p=>covers(p,x,z,m))||
    (x> -1188-m&&x< -1182+m&&z>198-m&&z<204+m)||
    (x> -1200-m&&x< -1193+m&&z>220-m&&z<224.4+m);
}
