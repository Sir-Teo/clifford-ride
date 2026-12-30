// Narrow shared stairs and projecting balconies on E区. Only the
// walk-ups use this elevation. Each stair keeps its own street level.
import {equPoint} from './equ-site.js';
import {rowDoors,stairSlot} from './equ-row.js';
import {glazedVerge,drawTerraceFences} from './equ-gardens.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const plaster='#faf9f1',sand='#d6d4ca',frame='#383d3c';

export function compactEquStairs(env,s){
  const {ground,buf,lin,box}=env;
  const doors=rowDoors(s,ground),a=s.w/(2*s.n),depth=s.d/2;
  if(glazedVerge(s))drawTerraceFences(env,s,doors);
  const c=Math.cos(s.a),t=Math.sin(s.a),v=s.side,n=[-v*t,0,v*c];
  const top=Math.round((Math.max(...doors.map(q=>q.base))+3.05*s.floors+.445)*100)/100;
  for(const [i,{u,base}] of doors.entries()){
    const [x,z]=equPoint(s,u,v*depth),B=buf('white',x,z);
    const P=(q,h,d)=>[x+c*q-v*t*d,base+h,z+t*q+v*c*d];
    const panel=(l,r,h,H,d,col,b=B,uvs=uv)=>
      b.quad(P(l,h,d),P(r,h,d),P(r,H,d),P(l,H,d),n,uvs,lin(col),undefined,[.72,.72,1,1]);
    const part=(q,h,d,w,H,D,col)=>box('white',...P(q,h,d),w,H,D,col,-s.a);
    if(s.k==='V'){
      // Paired clay-tiled hoods at the shared pier.
      buf('tile',x,z).quad(P(-.86,3.03,0),P(.86,3.03,0),P(.86,2.66,.85),P(-.86,2.66,.85),
        [n[0]*.4,.916,n[2]*.4],[[0,.5],[1.65,.5],[1.65,0],[0,0]],[1.12,.81,.68]);
      part(0,2.58,.83,1.73,.084,.09,sand);
      continue;
    }
    const h=top-base,level=(h+.06)/4;
    const left=P(-a,0,-1.41),right=P(a,0,-1.41);
    const floor=Math.min(-.5,ground(left[0],left[2])-base-.2,ground(right[0],right[2])-base-.2);
    panel(-a,a,floor,-.059,-1.41,'#b7b2a8');
    // Recesses between the end walls stop at the common roof slab.
    B.quad(P(-a,h-.12,0),P(a,h-.12,0),P(a,h-.12,-1.41),P(-a,h-.12,-1.41),
      [0,-1,0],uv,lin(sand));
    panel(-a,a,h-.12,h,0,plaster);
    if(!i)part(.06-a,floor,-.71,.12,h-floor,1.42,plaster);
    if(i===doors.length-1)part(a-.06,floor,-.71,.12,h-floor,1.42,plaster);

    // Square stepped entrance, open jambs and a narrow dark stair slot.
    for(const d of [-1,1]){
      part(d*1.01,floor,-.741,.18,2.56-floor,1.37,plaster);
      part(d*1.01,1.69,.004,.133,.276,.094,frame);
      if(d>0)panel(d*1.01-.047,d*1.01+.047,1.73,1.92,.057,'#ffe2a1');
    }
    panel(-.92,.92,floor,2.57,-.651,frame);
    const glass=buf('foyer',x,z);
    panel(-.855,.855,.29,2.26,-.63,'#65716c',glass);
    for(let j=-4;j<=4;j++)panel(.18*j-.012,.18*j+.012,.29,2.28,-.586,'#8a8880');
    part(0,.16,-.582,.061,2.22,.051,frame);
    for(const o of [-.081,.081])panel(o-.018,o+.018,.87,1.24,-.551,'#c5a16e');
    part(0,2.54,-.725,2.2,.23,1.385,plaster);
    part(0,2.77,-.66,2.49,.133,1.67,sand);
    part(0,2.89,-.826,2.18,h-2.91,1.13,plaster);
    if(glazedVerge(s)){
      panel(-.28,.28,3.03,h-.42,-.237,frame);
      panel(-.234,.234,3.073,h-.47,-.216,'#718087',glass,[[0,0],[1,0],[1,4],[0,4]]);
      stairSlot((p,col)=>{
        const [A,C,,D]=p;
        const dx=C[0]-A[0],dz=C[2]-A[2],dy=D[1]-A[1],rise=D[2]-A[2];
        const X=-dz*dy,Y=-dx*rise,Z=dx*dy,len=Math.hypot(X,Y,Z);
        if(v<0)p.reverse();
        B.quad(...p.map(q=>P(...q)),[(c*X-v*t*Z)/len,Y/len,(t*X+v*c*Z)/len],uv,lin(col));
      },-.261,h-.27);
    }else for(let j=0;j<6;j++){
      const y=3.17+j*level/2;
      panel(-.34,.34,y,y+.81,-.246,frame);
      panel(-.29,.29,y+.051,y+.751,-.226,'#88969a',glass);
    }
    for(const d of [-1,1]){
      const w=s.k==='L'?3.17:a-1.21,m=d*(a-.056-w/2);
      if(!glazedVerge(s))part(d*.65,3.01,-.208,.085,h-3.19,.129,sand);
      for(let j=1;j<=2;j++){
        const y=level*j-.061;
        // Return the parapet to the glazing on both sides, leaving
        // open air above the balcony instead of a painted black strip.
        part(m,y-.152,-.7,w,.152,1.401,sand);
        part(m,y,-.067,w,.815,.135,plaster);
        for(const k of [-1,1])part(m+k*(w/2-.072),y,-.777,.144,.815,1.281,plaster);
        part(m,y+.805,-.059,w+.04,.061,.192,sand);
      }
      part(m,level*3-.19,-.707,w+.039,.186,1.44,plaster);
      part(m,level*3-.021,-.691,w+.064,.084,1.53,sand);
    }
  }
}
