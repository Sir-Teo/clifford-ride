// The inside of the fence west of the shut leaves. The trees, white
// piers and black rails stand behind the northern row of grass blocks.
import {shanParkingLift} from './shan-parking.js';

const first=[-1197.26,-46.38],last=[-1237.62,-47.98];
const span=10;
export const piers=Array.from({length:span+1},(_,i)=>{
  const t=i/span;
  return [first[0]+t*(last[0]-first[0]),first[1]+t*(last[1]-first[1])-.63*Math.min(1,i)*(1-t)];
});
// The three pale surrounds at the south kerb are separate from the
// pair on the far side. Use the actual triangulated pavement height.
export const collars=[[-1215.66,-34.56],[-1218.34,-32.08],[-1222.19,-34.39],
  [-1224.42,-42.07],[-1233.22,-41.91]];

function iron({buf,ground,lin}){
  for(const [x,z] of collars){
    const point=(u,v,h)=>{
      const a=x+u,b=z+v;
      return [a,ground(a,b)+shanParkingLift(a,b,ground)+h,b];
    };
    const ring=buf('plain',x,z);
    for(let i=0;i<20;i++){
      const p=(j,r)=>point(r*Math.cos(j*Math.PI/10),r*Math.sin(j*Math.PI/10),.011);
      ring.quad(p(i,.48),p(i,.29),p(i+1,.29),p(i+1,.48),[0,1,0],
        [[0,0],[0,.45],[.18,.45],[.18,0]],lin(i%3?'#c7bfaa':'#beb49d'));
    }
    const lid=(a,b)=>point(a*.383,b*.383,.019);
    buf('laneIron',x,z).quad(lid(-1,-1),lid(-1,1),lid(1,1),lid(1,-1),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],lin('#f7efe4'));
  }
}

export function northBoundary(env){
  const {box,ground,wall}=env,plants=[];
  iron(env);
  for(let i=1;i<=span;i++){
    // Start at the westernmost existing pier of the gate.
    const [x,z]=piers[i],[X,Z]=piers[i-1],y=ground(x,z);
    const yaw=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z);
    const H=ground(X,Z),pitch=Math.atan2(H-y,w),ink='#2c302d';
    wall(piers[i-1],piers[i]);
    box('plain',x,y-.19,z,.46,2.49,.46,'#dfdacf',yaw);
    for(const [h,d] of [[.12,.512],[2.01,.54],[2.285,.609]])
      box('plain',x,y+h,z,d,.098,d,'#eeeae1',yaw);
    for(const h of [.16,1.59,1.79])
      box('metal',(x+X)/2,(y+H)/2+h,(z+Z)/2,w,.049,.061,ink,yaw,0,pitch);
    for(let j=0;j<25;j++){
      const t=(j+2)/28,a=x+t*(X-x),b=z+t*(Z-z);
      box('metal',a,ground(a,b)+.014,b,.033,1.94,.039,ink,yaw);
    }
    // Trunks fit in the soil strip behind the parked cars. The gap
    // in the lattice leaves a deeper bed for the middle tree.
    if(i===1||i===3||i===4||i===7||i===9){
      const a=x+(X-x)*.51,b=z+(Z-z)*.51+.398;
      plants.push({x:a,z:b,s:.72+i*.012,stretch:1.42,k:0,c:[.77,.93,.72],azimuth:1.8*i});
    }
  }
  plants.push({x:-1211.49,z:-44.32,s:.81,k:0,stretch:1.57,c:[.72,1.07,.81],azimuth:3.8});
  return plants;
}
