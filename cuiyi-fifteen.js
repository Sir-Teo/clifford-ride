// 绿怡十五街. The east approach and its western exit face a north parking row.
// See docs/cuiyi-fifteen.md.
import {courtEntrances} from './cuiyi-sixteen-gates.js';
import {fifteenSigns} from './fifteen-signs.js';
import {luyi25} from './luyi-25.js';
import {compactCuiyiPairs} from './cuiyi-east.js';

const before='-1300,-4306,992,-4297';
const line=[-1300,-4306,-1245,-4306,-1160,-4311,-140,-4311,-40,-4318,882,-4318,
  903,-4316,929,-4309,958,-4300,974,-4297,992,-4297];
export const street597=B=>B.join()===before?line:B;
const key=line.map(v=>v/10).join();
export const isFifteenStreet=r=>r?.n==='绿怡十五街'&&r.w===4.6&&r.p.join()===key;
export function fifteenAxis(x){
  let i=2;
  while(i<line.length-2&&x*10>line[i])i+=2;
  return (line[i-1]+(line[i+1]-line[i-1])*(x*10-line[i-2])/(line[i]-line[i-2]))/10;
}
const owners=[[844,845],[846,868],[847,862],[848,859],[849,858],[850,860],[851,861],
  [852,863],[854,866],[855,864],[856,867],[857,865]];
let blocked=()=>false;
export const atFifteenDoor=t=>blocked(t);
export function compactFifteen(W,tops){
  if(!isFifteenStreet(W.roads[597])){blocked=()=>false;return}
  blocked=compactCuiyiPairs(W,tops,owners,[-126,110,-478,-392]);
  courtEntrances(W,fifteenAxis,fifteenEdge,597);
  if(W.D.luyi25){
    const p=W.pts(W.D.luyi25[4]);
    if(!tops.some(t=>t.name==='绿怡十五街25号'&&t.p.join()===p.join()))return;
    W.tops.push({p,...luyi25(W,p)});
    for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
  }
}
export function cuiyiFifteenSite(D){
  if(D.fifteen||D.roads?.[597]?.[5].join()!==before||D.roads[597][4]!=='绿怡十五街'||!D.items)return D;
  // Move the old line of trees and shrubs to the two outer verges.
  // Keep each side of the original paired stair openings clear.
  const items=D.items.map(t=>{
    const [X,Z,k]=t;
    if(X< -1210||X>929||k!==0&&k!==2||Z< -4344||Z> -4330)return t;
    let x=X/10;
    const trees=k===0;
    const centers=trees?south:north;
    for(const q of centers){
      if(Math.abs(x-q)<2.08)x=q+(x<q?-2.21:2.21);
    }
    if(X===-1197)x=-115.5;
    if(X===922)x=89.7;
    const z=fifteenAxis(x)+(trees?2.8:-Math.max(2.6,fifteenEdge(x))-.62);
    return [Math.round(x*10),Math.round(z*10),k,t[3]];
  });
  return {...D,fifteen:true,items};
}
const north=[-98,-73.9,-45.8,-17.45,13.7,45.8,77.8];
const south=[-102,-74.35,-46.15,-17.8,13.4,45.45,77.5];
const left=-121,right=90;
export function fifteenEdge(x){
  const bay=6.45-1.32*Math.min(1,Math.max(0,(x+22)/18));
  // Jog around the last two treads at No. 25.
  return Math.min(bay,5.85+.44*Math.max(0,Math.abs(x+98)-1.6),2.34+Math.min(x-left,right-x)*1.1);
}
export function fifteenCut(x,z,i){
  return i===597&&x>=left&&x<=right&&
    (z<fifteenAxis(x)||south.some(X=>Math.abs(x-X)<1.22));
}
export function fifteenLift(x,z){
  if(x<left||x>right||z< -440||z> -428)return 0;
  const u=fifteenAxis(x)-z;
  return u>=2.24&&u<=fifteenEdge(x)?.13:0;
}
export function fifteenGarden(x,z,X,Z){
  return Math.min(x,X)>=-113&&Math.max(x,X)<=92&&Math.abs(z-Z)<.3&&
    (z<=-438.9&&z>=-441||z>=-427.4&&z<=-424.5);
}
export function cuiyiFifteen(W,compact){
  if(!isFifteenStreet(W.roads[597]))return [];
  if(!compact)courtEntrances(W,fifteenAxis,fifteenEdge,597);
  fifteenSigns(W);
  shoulder(W);
  details(W);
  return [...parking(),...canopy()];
}

function shoulder({buf,ground,lin,drawDrain}){
  const at=(x,u,h)=>{
    const z=fifteenAxis(x)-u;
    return [x,ground(x,z)+h,z];
  };
  const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
  const slab=lin('#c8cacf'),side=lin('#918b7e'),top=lin('#cac4b2');
  // Sample the surface at half-metre intervals so the concrete drains
  // with the roadway, including the change in width near the stairs.
  for(let x=left;x<right;x+=.5){
    const X=x+.5,a=fifteenEdge(x),b=fifteenEdge(X),z=fifteenAxis(x)-4;
    const lane=buf('lane',x,z),curb=buf('plain',x,z);
    const P=(u,v,k)=>at(u,2.24+(v-2.24)*k/4,k?.13:.122);
    for(let j=0;j<4;j++){
      const q=[P(x,a,j),P(X,b,j),P(X,b,j+1),P(x,a,j+1)];
      lane.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),slab);
    }
    curb.quad(at(x,a,.13),at(X,b,.13),at(X,b,-.095),at(x,a,-.095),[0,0,-1],uv,side);
    if(north.some(g=>Math.abs(x+.25-g)<1.29))continue;
    const h=.216;
    curb.quad(at(x,a-.012,h),at(X,b-.012,h),at(X,b+.122,h),at(x,a+.122,h),up,uv,top);
    for(const u of [-.012,.122]){
      const pts=[at(x,a+u,h),at(X,b+u,h),at(X,b+u,-.06),at(x,a+u,-.06)];
      curb.quad(...(u<0?pts.reverse():pts),[0,0,-Math.sign(u)],uv,side);
    }
  }
  for(const x of [-115.25,-82.4,-38,5.5,37.2,66.4,88.15]){
    const u=fifteenEdge(x)-.42;
    drawDrain(buf('kerb',x,-435),(a,b)=>at(x+a,u-b,.145));
  }
}

function parking(){
  const blue=[.084,.14,.21],silver=[.442,.457,.463],white=[.826,.826,.776],black=[.019,.02,.022];
  const cars=[
    [-115.45,0,blue],[-111.03,1,black],[-106.61,2,silver],[-102.19,3,black],
    [-93.53,1,white],[-89.1,0,silver],[-84.67,2,black],[-80.24,0,blue],
    [-69.22,2,white],[-64.79,0,[.181,.073,.042]],[-60.36,0,silver],[-55.93,3,silver],[-51.5,1,black],
    [-41.09,1,white],[-36.66,0,blue],[-32.23,1,white],[-27.8,2,black],[-23.37,0,silver],
    [-11.46,0,silver],[-5.09,1,black],[1.28,2,white],[7.65,0,blue],
    [18.7,0,silver],[25.04,0,white],[31.38,1,black],[37.72,1,silver],
    [50.49,0,black],[56.83,2,white],[63.17,5,black],[69.51,1,black],[82.8,0,[.21,.018,.025]]
  ].map(([x,parkModel,c],i)=>{
    const west=x< -21;
    return {x,z:fifteenAxis(x)-(west?3.77:3.2),s:(west?-.99:-1.229)+.007*(i%3-1),k:4,parkModel,c};
  });
  for(const [x,c] of [[73.64,black],[74.78,[.096,.114,.159]]]){
    cars.push({x,z:fifteenAxis(x)-3.86,k:5,s:-.12,c});
  }
  return cars;
}

function details({box,cyl,solid,ground}){
  for(const [x,z,c] of [[-117.5,-428.05,'#204e94'],[62.38,-428.88,'#275b40']]){
    const y=ground(x,z);
    box('white',x,y+.086,z,.532,.79,.53,c);
    box('white',x,y+.851,z,.571,.077,.589,c);
    box('white',x,y+.928,z,.591,.042,.613,c,0,.032);
    box('white',x,y+.462,z-.269,.186,.123,.014,'#dadcd9');
    for(const s of [-1,1])box('metal',x+.211*s,y,z+.176,.09,.19,.17,'#181917');
    solid(x,z,.58,.56);
  }
  for(const [x,d] of [[-119.32,.08],[-118.74,1.23],[91.31,.319]]){
    const z=fifteenAxis(x)+d,y=ground(x,z);
    cyl('plain',x,y+.115,z,.421,.027,'#a4a094',18);
    cyl('metal',x,y+.142,z,.36,.012,'#56524a',18);
    for(let i=-3;i<=3;i++)box('metal',x,y+.154,z+i*.076,2*Math.sqrt(.091-i*i*.0057),.005,.012,'#74746d');
  }
  // Blue umbrella above the near scooter in the eastern panorama.
  const x=74.78,z=fifteenAxis(x)-3.86,y=ground(x,z);
  for(const d of [-1,1])cyl('metal',x+d*.255,y+.93,z+.38,.018,1.01,'#626465',6);
  cyl('white',x,y+1.91,z,.872,.241,'#1d468c',8,.073);
  cyl('white',x,y+1.862,z,.872,.048,'#23396b',8);
}

// Dense upper foliage in the aerial and both end views. These estimates
// leave gaps opposite the gates and clear the paved strip and projections.
function canopy(){
  return [-116.7,-109.4,-101.4,-90.1,-82.3,-69.5,-60.7,-51.4,-41.7,
    -32.1,-22.5,-12.6,-2.6,7.2,18.9,28.7,37.1,42.3,53.2,61.6,70.9,81.6,89.76]
    .map((x,i)=>({x,z:fifteenAxis(x)-fifteenEdge(x)-.49,k:0,s:.871+.073*(i%4),crown:1,
      azimuth:i*4.27,stretch:1.03+.051*(i%3),c:[.604,.682,.555]}));
}
