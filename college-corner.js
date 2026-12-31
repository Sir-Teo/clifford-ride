// Yellow hatching and short black posts on the residential side of
// 学院路 / 绿怡南路. See docs/college-road.md for photo locations.
import {CylinderGeometry,SphereGeometry} from './lib/three.module.min.js';
import {collegeJunction} from './college-road.js';
import {noEntry} from './garden-traffic.js';
import {meadowsSign} from './sixteen-sign.js';
import {speed20} from './aqu-corner.js';
import {clippedHedge} from './street-hedge.js';

const pi=Math.PI,steel='#aeb6b8',green='#377766',red='#c4312f',ivory='#f2efe2',black='#272929',gold='#efb527';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const planted=[.73,.98,.59];
const grade=(g,x,z)=>g(x,z)+.15;

export const collegePad=(x,z)=>x>=225.74&&x<=229.1&&z>=74.1&&z<=80.3;
// Move only the two crowns masking the booth and the bilingual plate.
export function collegeVerge(t){
  if(t.k!==0)return;
  if(t.x===231.4&&t.z===81.6){t.x=231.07;t.z=75.94;t.s=.76}
  if(t.x===231.1&&t.z===96.6){t.x=229.85;t.z=98.76;t.s=.8}
}

// The yellow shoulder steps in from a square foot. Share each ring
// between bands so the only horizontal face is the exposed top.
function drum({ground,buf,lin,solid,V},x,z){
  const y=grade(ground,x,z),B=buf('plain',x,z);
  const ring=(r,h)=>[[x-r,y+h,z+r],[x+r,y+h,z+r],[x+r,y+h,z-r],[x-r,y+h,z-r]];
  let a=ring(.178,-.04);
  for(const [r,h,c] of [[.178,.132,black],[.141,.233,gold],[.141,.392,black],[.141,.516,gold]]){
    const b=ring(r,h),paint=lin(c);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,o=V(...a[i]);
      const n=V(...a[j]).sub(o).cross(V(...b[i]).sub(o)).normalize();
      B.quad(a[i],a[j],b[j],b[i],n.toArray(),uv,paint);
    }
    a=b;
  }
  B.quad(...a,up,uv,lin(gold));
  solid(x,z,.356,.356);
}

function verge(W){
  const {buf,lin,ground,box,cyl,solid}=W;
  // Two dark covers by the north end of the zebra, before the table.
  const iron=buf('iron',252,88);
  for(const [x,z] of [[250.94,87.97],[252.72,87.86]]){
    const p=(u,v)=>[u,grade(ground,u,v)+.012,v];
    iron.quad(p(x-.42,z-.42),p(x-.42,z+.42),p(x+.42,z+.42),p(x+.42,z-.42),up,uv,[.8,.8,.8]);
  }
  const B=buf('plain',251,93);
  const line=(a,b,c,d,w,paint)=>{
    const n=-w/2/Math.hypot(c-a,d-b),dx=n*(b-d),dz=n*(c-a);
    const p=(x,z)=>[x,grade(ground,x,z)+.014,z];
    B.quad(p(a+dx,b+dz),p(a-dx,b-dz),p(c-dx,d-dz),p(c+dx,d+dz),up,uv,paint);
  };
  // The two interrupted edge strips leave all ten zebra bars unobstructed.
  for(const k of [-1,1]){
    const z=89.09+k*4.84,Z=z-k*.64;
    const x=250.43,step=(256.71-x)/4,paint=lin(k>0?'#d8a336':'#bca570');
    for(let i=0;i<4;i++){
      const a=x+i*step,b=a+step;
      for(const v of [z,Z])line(a,v,b,v,.059,paint);
      line(a,z,b,Z,.062,paint);
      line(a,Z,b,z,.062,paint);
    }
    for(const u of [245.55,251.07,256.5])drum(W,u,z-k*.23);
  }
  drum(W,245.96,93.72);
  drum(W,251.52,93.72);
  // Low black and yellow rail between the end stops, broken at the zebra.
  const z=93.68,h=x=>grade(ground,x,z)+.425;
  for(let i=0;i<7;i++){
    const x=251.57+i*.7;
    W.beam('metal',W.V(x,h(x),z),W.V(x+.7,h(x+.7),z),.052,.052,i%2?black:gold);
  }
  // The west-facing dome projects from the white post on the SE corner.
  const x=245.43,Z=95.54,y=ground(x,Z);
  cyl('metal',x,y+.15,Z,.076,4.864,ivory,8,.051);
  box('metal',x-.562,y+4.937,Z,1.195,.062,.062,ivory);
  box('metal',x,y+3.303,Z,.286,.443,.214,steel);
  cyl('metal',x-1.086,y+4.713,Z,.043,.255,ivory,8);
  cyl('plain',x-1.086,y+4.566,Z,.141,.178,ivory,10,.087);
  // The metal skirt hides the upper half. Seat the glass just inside it.
  W.put('metal',new SphereGeometry(.134,12,5,0,2*pi,pi/2,pi/2),
    W.at(x-1.086,y+4.57,Z,0,0,0,[1,.85,1]),'#313f45',true);
  solid(x,Z,.17,.17);
}

function plates(W){
  const {ground,cyl,solid,sign,box}=W;
  meadowsSign(W,[231.93,95.76],1.79,'学院路');
  meadowsSign(W,[246.34,80.51],-1.83,'学院路');
  for(const [x,z,a] of [[245.53,74.56,0],[232.16,108.51,pi]]){
    const y=ground(x,z);
    cyl('metal',x,y+.14,z,.042,2.657,green,9);
    box('metal',x,y+1.732,z,.408,.205,.033,green,a);
    W.put('metal',new CylinderGeometry(.341,.341,.033,20),W.at(x,y+2.355,z+Math.cos(a)*.043,0,pi/2),steel);
    sign('',x,y+2.355,z+Math.cos(a)*.063,a,.674,.674,
      {draw:speed20,pixelsPerMetre:182,streetPlate:true,glow:.12});
    solid(x,z,.091,.091);
  }
  // Hydrant below the palm on the SW corner.
  const x=231.91,z=94.82,y=ground(x,z);
  cyl('metal',x,y-.055,z,.105,.91,red,9);
  cyl('metal',x,y+.845,z,.145,.139,red,9,.048);
  box('metal',x,y+.574,z,.465,.141,.157,red);
  solid(x,z,.264,.238);
}

// 绿怡花园一街 side entrance. The 20 faces east along the main
// road, unlike the no-entry disc across this narrower driveway.
function gardenDivider(W){
  const {ground,solid,box,cyl,beam,V}=W;
  const x=227.48,z=81.33,y=ground(x,z),a=1.43;
  cyl('metal',x,y-.03,z,.043,2.74,green,8);
  W.put('metal',new CylinderGeometry(.322,.322,.048,20),W.at(x+.059,y+2.431,z+.008,a,pi/2),green);
  W.sign('',x+.089,y+2.431,z+.013,a,.638,.638,
    {draw:speed20,pixelsPerMetre:182,streetPlate:true,glow:.12});
  solid(x,z,.094,.094);
  const X=228.13,Z=80.57,H=ground(X,Z),grey='#636766';
  cyl('metal',X,H-.07,Z,.094,6.56,grey,8,.064);
  beam('metal',V(X,H+6.41,Z),V(X+1.68,H+6.47,Z),.066,.076,grey);
  box('metal',X+1.93,H+6.415,Z,.578,.103,.226,grey);
  box('white',X+1.93,H+6.396,Z,.502,.022,.193,'#ebe9da');
  solid(X,Z,.189,.189);
  // Fold the planted strip around the mirror. Keep the apron from
  // First Street to the desk open on the west side of the island.
  clippedHedge(W,()=>227.94,80.42,81.67,2.71,.647,planted);
  const arc=[[225.71,81.29],[225.86,81.64],[226.25,81.89],[226.88,82.01],
    [228.27,82.01],[229.04,81.93],[229.64,81.68],[229.91,81.39]];
  for(let i=1;i<arc.length;i++){
    const stone=([x,z])=>V(x,ground(x,z)+.157,z);
    beam('plain',stone(arc[i-1]),stone(arc[i]),.105,.13,i%2?'#aaa99b':'#b8b4a9');
  }
  // The simple desk shows against the pale booth under the pink shade.
  const u=226.7,v=77.72,h=ground(u,v)+.103;
  box('plain',u,h+.042,v,.611,.657,.838,'#89553d');
  box('plain',u,h+.699,v,.687,.061,.934,'#5e4533');
  for(const d of [-.382,.382])box('metal',u-.304,h,v+d,.029,.686,.034,steel);
  solid(u,v,.687,.934);
}

function booth(W){
  const {ground,box,cyl,solid}=W;
  // Small cream booth and sunshade on the planted divider between
  // the two north arms. The barrier stays up and clear of the spur.
  const x=227.54,z=75.5,y=ground(x,z);
  // A shallow pad joins the booth sill to the umbrella. Its east edge
  // disappears beneath the clipped bed, away from the walking route.
  const slab=W.buf('pave',x,z),P=(x,z,h)=>[x,ground(x,z)+h,z];
  for(let i=0;i<5;i++){
    const a=74.1+i*1.24,b=a+1.24;
    slab.quad(P(225.74,a,.103),P(225.74,b,.103),P(229.1,b,.103),P(229.1,a,.103),up,
      [[0,0],[0,.44],[1.2,.44],[1.2,0]],W.lin('#c3cfdf'));
    slab.quad(P(225.74,a,-.04),P(225.74,b,-.04),P(225.74,b,.103),P(225.74,a,.103),[-1,0,0],uv,W.lin(steel));
  }
  for(const [a,n] of [[74.1,-1],[80.3,1]])slab.quad(P(225.74,a,-.04),P(229.1,a,-.04),
    P(229.1,a,.103),P(225.74,a,.103),[0,0,n],uv,W.lin(steel));
  const panel=(u,h,v,w,H,d,c)=>box('plain',x+u,y+h,z+v,w,H,d,c);
  panel(0,-.48,0,1.935,1.636,2.123,'#d7d2bd');
  panel(0,1.152,0,1.821,1.016,2.01,'#435660');
  for(const k of [-1,1]){
    for(const v of [-1,0,1])panel(.916*k,1.14,v,.085,1.06,.097,ivory);
    panel(0,1.14,k,.053,1.06,.072,ivory);
    panel(0,1.112,k*1.058,1.95,.082,.139,ivory);
  }
  panel(0,2.11,0,1.928,.34,2.14,ivory);
  panel(0,2.426,0,2.151,.119,2.364,'#b7b6a5');
  panel(0,2.544,0,2.054,.068,2.266,ivory);
  solid(x,z,1.94,2.126);
  const X=226.78,Z=78.38,H=ground(X,Z);
  cyl('metal',X,H-.045,Z,.035,2.56,steel,8);
  cyl('plain',X,H+2.113,Z,1.557,.418,'#cc9b9a',10,.129);
  cyl('plain',X,H+2.029,Z,1.558,.087,'#c68991',10);
  cyl('metal',X,H+2.506,Z,.043,.145,steel,8);
  solid(X,Z,.092,.092);
  const u=225.96,v=81.23,h=ground(u,v);
  box('metal',u,h-.18,v,.378,1.32,.38,'#dea536');
  solid(u,v,.38,.38);
  box('metal',u-.208,h+1.005,v,.193,.158,.155,steel);
  // The light face is visible from the southeast, over the shrubs.
  const m=226.75,M=80.6,Y=ground(m,M);
  cyl('metal',m,Y-.03,M,.039,2.05,steel,8);
  W.put('metal',new CylinderGeometry(.379,.379,.085,24),W.at(m,Y+2.084,M,.48,pi/2),steel);
  W.put('metal',new CylinderGeometry(.348,.348,.013,24),W.at(m+.023,Y+2.084,M+.043,.48,pi/2),'#cad3d0');
  solid(m,M,.092,.092);
  for(let i=0;i<8;i++){
    const t=.427*i;
    box('metal',u-.26-t*.245,h+1.055+t*.969,v,.109,.433,.091,i%2?ivory:red,0,0,.247);
  }
  const A=219.67,C=81.44,G=ground(A,C);
  cyl('metal',A,G-.04,C,.041,2.537,steel,8);
  noEntry(W,A,G+2.09,C+.064);
  solid(A,C,.094,.094);
  // Narrow planting between the service gate and the school road.
  clippedHedge(W,()=>229.45,71.1,81.51,.778,.698,planted);
  clippedHedge(W,()=>230.88,80.18,81.51,2.16,.698,planted);
  gardenDivider(W);
}

export function collegeCorner(W){
  if(!collegeJunction(W.roads))return false;
  verge(W);
  plates(W);
  booth(W);
  return true;
}
