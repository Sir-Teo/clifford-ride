// 1座. u follows the line of the stone arcade, d points to the street.
import {gardenRows,gardenLift} from './horizon-fern-plan.js';
const L=Math.hypot(8.1,20.4),a=8.1/L,b=20.4/L;
export const foot=(u,d)=>[1260.85+a*u-b*d,274.3+b*u+a*d];
export const local=(x,z)=>[a*(x-1260.85)+b*(z-274.3),a*(z-274.3)-b*(x-1260.85)];
const len=Math.hypot(2.9,15.9),r=2.9/len,s=15.9/len;
export const toe=u=>{
  const [x,z]=foot(u,0);
  return ((x-1253.8)*s-(z-274.3)*r-2.424)/(b*s+a*r);
};
export const south=8.71,half=.95,door=.194,lower=1.139,upper=1.492;
export function southernY(u,t,ground){
  const d=toe(u);
  if(t<lower)return ground(...foot(u,d-t))+.099+.092*Math.min(1,t/.425);
  const base=ground(...foot(u,d-lower))+.191;
  if(t<upper)return base+.137;
  return base+.274+(27.226-base-.274)*(t-upper)/(d-upper-door);
}

// A branch from the brick walk curls round the corner to the narrow
// side of the arbour's existing approach, below its first two risers.
const mouth=[1255.5336841937774,267.094793205265]; // 241 s=105.85
const street=[1250.7312332760318,251.89975507031403]; // s=90
const X=1258,Z=246.5,D=Math.hypot(street[0]-X,street[1]-Z);
const A=(street[0]-X)/D,B=(street[1]-Z)/D;
const junction=[X+A*7.174+B*1.112,Z+B*7.174-A*1.112];
const crossing=foot(-8.737,1.173),fork=foot(-14.521,-1.848);
function line(points,half,start,end,h,deck=false){
  const rows=gardenRows(points);
  if(start)[rows[0].u,rows[0].v]=start;
  if(end)[rows.at(-1).u,rows.at(-1).v]=end;
  for(const row of rows){
    const {p:[x,z],u,v,s}=row;
    row.at=d=>[x+u*d,z+v*d];
    row.left=row.at(-half);row.right=row.at(half);
    row.h=h(s);
    row.join=deck?Math.max(0,1-(rows.at(-1).s-s)/3.878):0;
  }
  return {rows,half};
}
const R=Math.hypot(4.3,15.6);
export const threshold=line([mouth,crossing,foot(-8.759,door)],.898,
  [4.3/R,15.6/R],[a,b],s=>Math.max(.067,.191-.098*s,.121-.026*s));
export const arbour=line([crossing,foot(-10.656,1.042),foot(-12.37,.276),fork,foot(-17.293,-2.817),
  foot(-20.062,-2.785),foot(-22.134,-1.946),junction],.674,null,[-A,-B],s=>.076+.04*Math.min(1,Math.max(0,s-.983)),true);
export const returnPath=line([fork,foot(-13.31,-4.342),foot(-13.121,-7.251),
  foot(-13.69,-9.572)],.759,null,null,()=>.106);
export const paths=[threshold,arbour,returnPath];
export function level(row,x,z,ground){
  return row.join&&ground?row.h+row.join*(ground(...street)+.191-ground(x,z)-row.h):row.h;
}
export function flagLift(x,z,ground){
  if(x<1251||x>1266||z<250||z>286)return 0;
  if(z<269)return gardenLift(paths,x,z,row=>level(row,x,z,ground));
  if(z<281||!ground)return 0;
  const [u,d]=local(x,z),t=toe(u)-d;
  if(Math.abs(u-south)>half+1e-7||t< -1e-6||d<door-1e-6)return 0;
  return southernY(u,t,ground)-ground(x,z);
}
export function flagClear(x,z){
  if(z>281&&z<287&&x>1257&&x<1266){
    const [u,d]=local(x,z);
    return Math.abs(u-south)<1.31&&d>=0&&d<=toe(u)+.16;
  }
  return !!flagLift(x,z);
}
