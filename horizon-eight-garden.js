// The garden walk just past 8座. The five short silver posts, red
// disc, service covers and contrasting joints are visible from 241.
import {trail,rise,half,depth,right,west,vergeEdge} from './horizon-eight-path.js';
import {vergePoint as point} from './horizon-pergola-plan.js';
import {returnFace} from './horizon-returns.js';
import {kerbstone} from './road-wear.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const tip=(g,[x,z],h)=>[x,g(x,z)+h,z];
function walk({ground,buf}){
  const pos=(u,d,h=0)=>tip(ground,trail(u,d),rise(u,d)+h);
  const tile=buf('pave',...trail(0,9)),rim=buf('plain',...trail(0,9));
  const cols=[-half,-3.256,-1.54,0,1.54,3.256,half],line=[.337,.304,.285];
  const bars=[8.36,14.461,20.55,26.63,32.73,38.83];
  // Split the paving at each crossband. The diamond bond turns with
  // the bend and narrow darker stones frame both edges.
  const stops=[2.256,4.5,...bars.flatMap(d=>[d,d+.164]),depth];
  const row=d=>cols.map(u=>pos(u,d));
  const foot=([x,y,z])=>[x,y-.52,z];
  let prev=row(stops[0]);
  for(let k=1;k<stops.length;k++){
    const start=stops[k-1],end=stops[k],n=Math.ceil((end-start)/(start<26?1.22:.746));
    for(let j=0;j<n;j++){
      const d=start+(end-start)*j/n,D=start+(end-start)*(j+1)/n,next=row(D);
      for(let i=1;i<cols.length;i++){
        const a=cols[i-1],b=cols[i],q=[[a,d],[b,d],[b,D],[a,D]];
        const h=bars.includes(start)||i===1||i===6?line:[.69,.603,.54];
        tile.quad(prev[i-1],prev[i],next[i],next[i-1],up,q.map(([u,r])=>[(u+r)*.297,(r-u)*.297]),h);
      }
      for(const [a,b] of [[prev[0],next[0]],[next[6],prev[6]]]){
        const l=Math.hypot(a[0]-b[0],a[2]-b[2]);
        rim.quad(a,b,foot(b),foot(a),[(b[2]-a[2])/l,0,(a[0]-b[0])/l],uv,line);
      }
      prev=next;
    }
  }
  // Panel outlines just in front of the posts.
  for(const m of [-2.759,2.504]){
    for(const [w,d,h,c] of [[.454,.363,.009,[.132,.129,.116]],[.429,.339,.014,[.475,.441,.384]]]){
      const q=[pos(m-w,2.987-d,h),pos(m+w,2.987-d,h),pos(m+w,2.987+d,h),pos(m-w,2.987+d,h)];
      rim.quad(...q,up,uv,c);
    }
  }
}

function corners({ground,buf}){
  const brick=buf('yihuBond',...point(408,3)),concrete=buf('kerb',...point(405,3));
  const q=(s,d,h)=>tip(ground,point(s,d),h),edge=[.453,.426,.386];
  function span([a,t,u,r],[b,T,U,R]){
    const l=q(a,t,.211),L=q(b,T,.211),x=l[2]-L[2],z=L[0]-l[0],n=Math.hypot(x,z);
    const uv=(i,j)=>[[a,i],[b,i],[b,j],[a,j]];
    concrete.quad(l,L,q(b,T,.036),q(a,t,.036),[x/n,0,z/n],uv(.15,0),edge,kerbstone);
    concrete.quad(l,L,q(U,R,.211),q(u,r,.211),up,uv(.15,.33),edge,kerbstone);
  }
  const face=points=>{
    brick.quad(...points,up,points.map(([x,,z])=>[(x-1445)*.296,(z-396)*.296]),[.863,1.06,1.2]);
  };
  for(let i=1;i<west.length;i++){
    const a=west[i-1],b=west[i],n=Math.ceil((b-a)/.525);
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n,t=vergeEdge(s),T=vergeEdge(S);
      span([s,t,s,t+.17],[S,T,S,T+.17]);
      face([q(s,t+.17,.191),q(S,T+.17,.191),q(S,T+1.31,.191),q(s,t+1.31,.191)]);
    }
  }
  // Round back into the herringbone pavement already at 8座.
  const a=right+.607,b=2.863;
  const ring=i=>{
    const t=Math.PI*i/16,c=Math.cos(t),s=Math.sin(t);
    return [a-c*.607,b-s*.607,a-c*.437,b-s*.437];
  };
  for(let i=0;i<8;i++){
    const A=ring(i),B=ring(i+1);
    span(A,B);
    face([q(A[2],A[3],.191),q(B[2],B[3],.191),q(B[2],3.586,.191),q(A[2],3.586,.191)]);
  }
  const end=416.006;
  span(ring(8),[end,2.256,end,2.426]);
  span([right,3.586,right+.17,3.586],ring(0));
  face([q(a,2.426,.191),q(end,2.426,.191),q(end,3.586,.191),q(a,3.586,.191)]);
  concrete.quad(q(right,2.256,.14),q(a,2.256,.14),q(a,b,.14),q(right,b,.14),up,uv,[.413,.392,.364]);
}

// Red riser beside the wall and low planting round the inside turn.
function plants({box,ground,cyl,solid,walls,beam,V,buf}){
  const bed=[];
  const tree=(p,k,s,c)=>{
    const [x,z]=p;
    bed.push({x,z,k,s,...k===2?{c:c||[.239,.378,.114]}:{}});
  };
  for(const [s,d,v] of [[406.631,7.686,1.231],[406.186,15.64,1.034],[416.782,14.062,1.105],
    [416.471,18.342,1.086],[405.667,28.749,1.139],[409.427,36.773,.92],[423.53,42.33,1.14]])
    tree(point(s,d),0,v);
  for(let j=0;j<15;j++)tree(point(406.98-j*.54,8.622+.716*Math.sin(j)),2,.73+.073*Math.sin(j*.889));
  for(let i=0;i<22;i++)tree(trail(-4.054,9.124+i*.954),2,.736);
  // Shaded lamp on the right of the bend and the low square
  // block across from it, at the end of the raised garden.
  const [X,Z]=trail(4.013,21.22),[p,q]=trail(3.685,21.18),H=ground(X,Z);
  solid(X,Z,.125,.125);
  cyl('metal',X,H-.063,Z,.049,2.913,'#2a302a',8,.034);
  beam('metal',V(X,H+2.787,Z),V(p,H+2.601,q),.038,.037,'#282f28');
  cyl('metal',p,H+2.455,q,.203,.152,'#303831',10,.063);
  cyl('shoreLens',p,H+2.224,q,.079,.231,'#f3e4c1',10,.156);
  cyl('metal',p,H+2.205,q,.084,.034,'#a58e65',10);
  const [u,v]=trail(-3.663,20.12),y=ground(u,v);
  solid(u,v,.509,.47,.83);
  box('plain',u,y-.085,v,.511,.674,.466,'#877c6b',.83);
  box('plain',u,y+.581,v,.525,.052,.481,'#aea18c',.83);
  const [x,z]=point(415.48,8.89),h=ground(x,z);
  cyl('metal',x,h-.111,z,.044,1.293,'#c33e34',8);
  cyl('metal',x,h+1.12,z,.063,.097,'#903126',8);
  box('metal',x,h+1.102,z,.263,.073,.073,'#ab4137',.826);
  solid(x,z,.104,.104);
  // One clipped crown follows the bend. Share each cross section so
  // adjacent lengths meet without exposing box ends on the downhill side.
  const centres=Array.from({length:17},(_,i)=>trail(4.147,23.88+i*1.099));
  const hedge=buf('hedge',...centres[0]),tint=[.765,.845,.587];
  const side=(a,b,s=0,t=.717)=>{
    const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);
    const low=([x,y,z])=>[x,y-1.101,z];
    hedge.quad(low(a),low(b),b,a,[-z/l,0,x/l],
      [[s,0],[t,0],[t,1],[s,1]],tint,undefined,[.58,.58,1,1]);
  };
  let last;
  for(const [i,[x,z]] of centres.entries()){
    const [a,b]=centres[Math.max(0,i-1)],[c,d]=centres[Math.min(16,i+1)];
    const k=.3585/Math.hypot(c-a,d-b),h=ground(x,z)+.953;
    const l=[x+(d-b)*k,h,z-(c-a)*k],r=[2*x-l[0],h,2*z-l[2]];
    if(!i)side(l,r);
    else{
      const [L,R]=last;
      walls.push([...centres[i-1],x,z]);
      side(l,L,i,i-1);
      side(R,r,i-1,i);
      hedge.quad(L,R,r,l,up,[[0,i-1],[.717,i-1],[.717,i],[0,i]],tint);
    }
    if(i===16)side(r,l);
    last=[l,r];
  }
  return bed;
}
export function eightGarden(W){
  // Reuse the instanced frames and condenser on the short return.
  const p=W.pts(W.D.buildings[1143][4]);
  if(returnFace('8座',p,12)==='path'){
    const [x,z]=p[12],[X,Z]=p[13],angle=Math.atan2(z-Z,X-x);
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(u,h)=>[x+u*c+.02*s,h,z-u*s+.02*c,angle];
    W.fits.push([3,...at(4.069,19.52),1,1,[.889,.872,.843]]);
    for(const u of [1.41,5.73])W.fits.push([0,...at(u,19.326),2.022,1.556,[.828,.811,.762]]);
  }
  walk(W);
  corners(W);
  return plants(W);
}
