import {pairedSouth,wideSouth} from './diewu-south.js';
import {westGallery} from './diewu-west.js';
import {hydrant,hydrantCoupling} from './lakeview-verges.js';
import {yueFringe} from './yue-banks.js';

// South edge of road 6, on the first bay divider east of the compact
// in the 2017 photograph. Use the existing bay pitch and slight road skew.
export function tenthHydrant(W){
  const x=-298.03+18.5*3.048;
  const kerb=88.7-(x+185.6)*1.5/291.3+10.72;
  const z=kerb+.362,y=W.ground(x,z)+.256;
  W.box('plain',x,y-.283,z,.686,.283,.522,'#b4a894');
  hydrant(W,x,z,.256);
  hydrantCoupling(W,x,y,z);
  // Burgundy planting behind lower green leaves. Leave the tree and the
  // pedestrian strip at the front of the bed uncovered.
  for(let i=0;i<10;i++){
    const u=x+(i-4.5)*.593;
    yueFringe(W,u,102.1+.049*Math.cos(i),2.73*i,.54,.664,true);
    if(i!==1)yueFringe(W,u,101.47+.051*Math.sin(i),1.21*i,.469,.423);
  }
}

// Four north-facing gardens of the twin plans beside 蝶舞十街.
// The order here runs from west to east in docs/diewu-ten.md.
const faces=[[1104,-285.2,105,-299.6,104.9],[1103,-262.2,104.7,-276.6,104.6],
  [1101,-239.5,104.5,-254,104.4],[1102,-216.6,104.2,-231,104.1]];

export function tenthRow(a,b){
  return faces.find(([,x,z,X,Z])=>x===a[0]&&z===a[1]&&X===b[0]&&Z===b[1])?.[0];
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const shade=[.391,.343,.284],stile=[.502,.49,.449],teal=[.025,.108,.101],ink=[.052,.059,.054];
const glass=[[.038,.094,.085],[.064,.137,.119],[.144,.177,.146]];
export function tenthGarden(id,{P,Q,n,trim,w,hi,count=4}){
  // Looking south, increasing u runs to the right, towards the west.
  const left=[-n[2],0,n[0]],right=[n[2],0,-n[0]],down=[0,-1,0],up=[0,1,0];
  const p=(u,v,d)=>P(u+(count-4)*w/2,hi+v,d);
  const quad=(a,b,c,d,N,col,M=Q)=>M.quad(a,b,c,d,N,uv,col);
  const front=(a,b,y,Y,d,col)=>quad(p(a,y,d),p(b,y,d),p(b,Y,d),p(a,Y,d),n,col);
  function slab(a,b,y,Y,d,D,c){
    front(a,b,y,Y,D,c);
    quad(p(a,Y,D),p(b,Y,D),p(b,Y,d),p(a,Y,d),up,c);
    quad(p(a,y,d),p(b,y,d),p(b,y,D),p(a,y,D),down,shade);
    quad(p(a,y,d),p(a,y,D),p(a,Y,D),p(a,Y,d),left,c);
    quad(p(b,y,D),p(b,y,d),p(b,Y,d),p(b,Y,D),right,c);
  }
  // Deep square returns beside the two scalloped slab edges, the
  // centre pier, a continuous lintel and the matching upper soffit.
  for(const u of [w,3*w])slab(u-.171,u+.171,-.44,18.57,.003,.641,trim);
  slab(2*w-.115,2*w+.115,-.35,18.57,.08,.69,trim);
  for(let i=1;i<=6;i++){
    const y=i*3.1;
    for(const j of [1,2])slab(j*w+.127,(j+1)*w-.127,y-.265,y-.051,0,.55,trim);
  }
  slab(w-.185,3*w+.185,18.22,18.46,0,1.28,trim);
  slab(w-.213,3*w+.213,18.46,18.52,0,1.31,stile);

  // Coloured glass and opaque sliding panels sit behind the garden
  // rails. The nearest garden wall is 1.70 m from the building.
  function porch(a,b,k,frame,tone){
    const d=1.273;
    slab(a,b,-.68,.166,.014,d,stile);
    slab(a,b,2.676,2.756,.02,d+.053,frame);
    slab(a,b,2.745,2.805,.02,d+.035,trim);
    for(const [u,v,N] of [[a,d,left],[b,-d,right]]){
      const l=v>0?.01:d,r=v>0?d:.01;
      quad(p(u,.168,l),p(u,.168,r),p(u,2.68,r),p(u,2.68,l),N,tone);
    }
    for(let i=0;i<=k;i++){
      const u=a+i*(b-a)/k;
      slab(u-.033,u+.033,.12,2.699,d-.04,d+.044,frame);
      if(i===k)continue;
      front(u,u+(b-a)/k,.163,2.69,d,tone===teal?glass[i%3]:tone);
    }
    for(const y of [.16,1.372,2.322])slab(a,b,y,y+.063,d+.004,d+.029,frame);
  }
  if(id===1079||id===1080||id===1105||wideSouth(id)||pairedSouth(id)){
    westGallery(id,{p,w,front,slab,quad,n,up,down,trim,stile,shade,teal,porch});
    if(!wideSouth(id))return;
  }
  if(id===1104){
    // Blue and ochre vertical blind with a darker lower screen.
    const l=2*w+.08,r=4*w-.412,step=(r-l)/31;
    for(let i=0;i<31;i++)front(l+step*i,l+step*(i+1),.974,2.644,1.241,i%2?teal:[.7,.432,.173]);
    slab(l,r,-.52,.991,.015,1.236,teal);
    slab(l,r,2.609,2.704,.026,1.298,stile);
    for(const u of [l,r])slab(u-.063,u+.063,-.56,2.64,1.166,1.257,ink);
    // Narrow canopy over the barred garden door on the other side.
    for(let i=0;i<7;i++){
      const u=1.127*w,v=1.873*w;
      const row=j=>[u+(v-u)*j/7,2.172+.312*Math.sin(j*Math.PI/7)];
      const [a,h]=row(i),[b,H]=row(i+1);
      const L=Math.hypot(b-a,H-h);
      quad(p(a,h,1.37),p(b,H,1.37),p(b,H,.04),p(a,h,.04),
        [-right[0]*(H-h)/L,(b-a)/L,-right[2]*(H-h)/L],ink);
      quad(p(a,h-.095,1.37),p(b,H-.095,1.37),p(b,H,1.37),p(a,h,1.37),n,stile);
    }
    for(let i=0;i<15;i++)slab(1.17*w+i*.17,1.17*w+i*.17+.04,-.224,2.178,1.047,1.081,ink);
  }else if(id===1103){
    porch(.17,2*w-.025,7,trim,teal);
    porch(2*w+.025,3*w+.068,4,[.335,.218,.121],[.231,.186,.132]);
    slab(3*w+.12,4*w-.09,-.611,1.09,.04,1.165,trim);
  }else if(id===1101){
    porch(w-.02,3*w+.02,8,[.346,.204,.106],[.177,.116,.066]);
    slab(w-.098,3*w+.103,2.704,2.819,1.125,1.421,stile);
    // Photo 2. Green canopy over the gap by the corner bay, with
    // narrow alternating folds hanging on its east edge.
    const green=[.112,.275,.074];
    slab(w-.86,w+.53,2.57,2.66,.46,1.44,green);
    for(const u of [w-.791,w-.186,w+.482])slab(u-.022,u+.022,2.517,2.571,.46,1.432,teal);
    // The skirt bows out between the header and the lower tie.
    // Each pleat shares its edge with the next, including the shadow.
    const foldPoint=(j,t)=>p(w-.79+j*.069-.058*(t===1),[2.57,1.976,1.293][t],
      1.341+.055*(j%2)+.039*(t===1));
    for(let j=0;j<8;j++)for(let t=0;t<2;t++)
      quad(foldPoint(j,t+1),foldPoint(j+1,t+1),foldPoint(j+1,t),foldPoint(j,t),n,
        j%2?stile:[.095,.034,.021]);
    // Small pale casing on a projecting shelf at the opposite end.
    slab(w+.076,w+.52,1.988,2.043,1.246,1.439,trim);
    slab(w+.103,w+.491,2.043,2.456,1.269,1.413,stile);
    front(w+.142,w+.432,2.091,2.392,1.414,shade);
    // White linen draped over the right-hand rail in the May view.
    const y=7.368,u=2.193*w;
    for(let i=0;i<10;i++){
      const edge=(j,h)=>p(u+j*.197,y+h-.039*Math.sin(j*Math.PI/10),1.327+(j%2)*.042);
      const fold=j=>p(u+j*.197,y-.421,.806);
      quad(edge(i,0),edge(i+1,0),fold(i+1),fold(i),up,trim);
      quad(edge(i,-1.51),edge(i+1,-1.51),edge(i+1,0),edge(i,0),n,i%2?[.655,.686,.728]:[.836,.867,.911]);
    }
  }else{
    // The outer sections have open pale sliding doors.
    for(const j of [1,2]){
      const s=j*w+.195,t=(j+1)*w-.195;
      slab(s,t,-.381,.067,0,.465,trim);
      for(let k=0;k<=3;k++){
        const x=s+(t-s)*k/3;
        slab(x-.044,x+.044,.031,2.62,.034,.148,trim);
        if(k<3)front(x,x+(t-s)/3,.052,2.529,.079,glass[k]);
      }
      slab(s,t,2.512,2.648,0,.152,stile);
    }
  }
}
