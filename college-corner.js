// Booth, name plates and speed discs at the junction of
// 学院路 / 绿怡南路. See docs/college-road.md for photo locations.
import {CylinderGeometry} from './lib/three.module.min.js';
import {collegeJunction} from './college-road.js';
import {meadowsSign} from './sixteen-sign.js';
import {speed20} from './aqu-corner.js';

const pi=Math.PI,steel='#aeb6b8',green='#377766',red='#c4312f',ivory='#f2efe2';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];

export const collegePad=(x,z)=>x>=228.6&&x<=230.6&&z>=64&&z<=78.4;

function plates(W){
  const {ground,cyl,solid,sign,box}=W;
  meadowsSign(W,[227.3,100.1],1.79,'学院路');
  meadowsSign(W,[229.3,103.4],pi*.42,'学院路');
  meadowsSign(W,[246.9,74.9],-1.83,'学院路');
  for(const [x,z,a] of [[246.5,73.2,0],[230.2,108.5,pi],[246.3,98.7,-pi/2]]){
    const y=ground(x,z);
    cyl('metal',x,y+.14,z,.042,2.95,green,9);
    if(x!==246.3)box('metal',x,y+2.12,z,.5,.2,.033,'#2b5a9c',a);
    W.put('metal',new CylinderGeometry(.341,.341,.033,20),W.at(x+Math.sin(a)*.043,y+2.66,z+Math.cos(a)*.043,a,pi/2),steel);
    sign('',x+Math.sin(a)*.063,y+2.66,z+Math.cos(a)*.063,a,.674,.674,
      {draw:speed20,pixelsPerMetre:182,streetPlate:true,glow:.12});
    solid(x,z,.091,.091);
  }
}

// 绿怡花园一街 side entrance. The 20 faces east along the main
// road, unlike the no-entry disc across this narrower driveway.
function gardenDivider(W){
  const {ground,solid,box,cyl,beam,V}=W;
  const x=230.45,z=79,y=ground(x,z),a=1.43;
  cyl('metal',x,y-.03,z,.043,2.74,green,8);
  W.put('metal',new CylinderGeometry(.322,.322,.048,20),W.at(x+.059,y+2.431,z+.008,a,pi/2),green);
  W.sign('',x+.089,y+2.431,z+.013,a,.638,.638,
    {draw:speed20,pixelsPerMetre:182,streetPlate:true,glow:.12});
  solid(x,z,.094,.094);
  const X=230.95,Z=78.3,H=ground(X,Z),grey='#636766';
  cyl('metal',X,H-.07,Z,.094,6.56,grey,8,.064);
  beam('metal',V(X,H+6.41,Z),V(X+1.68,H+6.47,Z),.066,.076,grey);
  box('metal',X+1.93,H+6.415,Z,.578,.103,.226,grey);
  box('white',X+1.93,H+6.396,Z,.502,.022,.193,'#ebe9da');
  solid(X,Z,.189,.189);
  // The simple desk shows against the pale booth under the two-tier shade.
  const u=229.3,v=72.7,h=ground(u,v)+.14;
  box('plain',u,h+.042,v,.611,.657,.838,'#8a3524');
  box('plain',u,h+.699,v,.687,.061,.934,'#6b2b20');
  for(const d of [-.382,.382])box('metal',u-.304,h,v+d,.029,.686,.034,steel);
  solid(u,v,.687,.934);
}

function booth(W){
  const {ground,box,cyl,solid}=W;
  // Small cream booth and sunshade on the planted divider between
  // the two north arms. The barrier stays up and clear of the spur.
  const x=229.55,z=71,y=ground(x,z),w=.66;
  // A shallow pad joins the booth sill to the umbrella. Its east edge
  // disappears beneath the clipped bed, away from the walking route.
  const slab=W.buf('pave',x,z),P=(x,z)=>[x,ground(x,z)+.14,z];
  for(let a=64;a<78.3;a+=2.4){
    const b=Math.min(78.3,a+2.4);
    slab.quad(P(228.77,a),P(228.77,b),P(230.5,b),P(230.5,a),up,[[0,a*.35],[0,b*.35],[.6,b*.35],[.6,a*.35]],W.lin('#a9a79d'));
  }
  const panel=(a,h,b,W,H,d,c)=>box('plain',x+a*w,y+h*.9,z+b*w,W*(W>.1?w:1),H*.9,d*(d>.14?w:1),c);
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
  solid(x,z,1.28,1.4);
  const X=229.75,Z=74.4,H=ground(X,Z)+.1;
  cyl('metal',X,H-.045,Z,.035,2.56,steel,8);
  cyl('plain',X,H+2.1,Z,1.56,.4,'#b3a5a0',8,.5);
  cyl('plain',X,H+2.02,Z,1.56,.087,'#a3948f',8);
  cyl('plain',X,H+2.56,Z,.62,.22,'#b8aaa5',8,.06);
  solid(X,Z,.092,.092);
  const u=229.3,v=78.1,h=ground(u,v)+.14;
  box('metal',u,h-.18,v,.378,1.32,.38,'#dea536');
  solid(u,v,.38,.38);
  box('metal',u-.208,h+1.005,v,.193,.158,.155,steel);
  // The light face is visible from the southeast, over the shrubs.
  const m=231,M=78.8,Y=ground(m,M);
  cyl('metal',m,Y-.03,M,.039,2.05,steel,8);
  W.put('metal',new CylinderGeometry(.379,.379,.085,24),W.at(m,Y+2.084,M,.48,pi/2),steel);
  W.put('metal',new CylinderGeometry(.348,.348,.013,24),W.at(m+.023,Y+2.084,M+.043,.48,pi/2),'#cad3d0');
  solid(m,M,.092,.092);
  for(let i=0;i<8;i++){
    const t=.427*i;
    box('metal',u-.26-t*.245,h+1.055+t*.969,v,.109,.433,.091,i%2?ivory:red,0,0,.247);
  }
  gardenDivider(W);
}

export function collegeCorner(W){
  if(!collegeJunction(W.roads))return false;
  plates(W);
  booth(W);
  return true;
}
