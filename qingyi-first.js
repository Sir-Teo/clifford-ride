import {yueFringe} from './yue-banks.js';
// The four south-facing gardens on the west approach to the circle.
// The numbered apartment doors are on the other side. See docs/qingyi-first.md.
export const firstBlocks=[298,300,301,302];
export const firstAddress=q=>q?.street==='青怡一街'&&q.side==='south'&&
  /^一街[1357]栋$/.test(q.address)&&q.cx> -295&&q.cx< -210&&q.cz>51&&q.cz<65;
const ends=[[-236.6,69.3,-224.2,69.1],[-257.9,68.1,-238.1,68.1],
  [-279.7,68.1,-259.8,68.1],[-301.5,68.3,-281.7,68.3]];
export const firstGarden=(x,z,X,Z)=>ends.some(([a,b,c,d])=>a===x&&b===z&&c===X&&d===Z);

const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],down=[0,-1,0],cream='#f4f1e8';
// Quadratic arc through the two ends and the middle of the three surveyed
// chords. The slightly recessed edge of each deck overlaps the wall.
function arc(points,t,d){
  const [[x,z],[u,v],[a,b],[X,Z]]=points;
  const h=u+a-(x+X)/2,k=v+b-(z+Z)/2;
  const dx=(1-t)*(h-x)+t*(X-h),dz=(1-t)*(k-z)+t*(Z-k),r=Math.hypot(dx,dz);
  return [x*(1-t)**2+2*t*(1-t)*h+X*t*t-d*dz/r,
          z*(1-t)**2+2*t*(1-t)*k+Z*t*t+d*dx/r];
}
function gallery(W,base,points){
  const {buf,box,lin,ground}=W;
  const [x,z]=points[1],Q=buf('plain',x,z),R=buf('flowerRail',x,z),M=buf('metal',x,z);
  const pale=lin(cream),lip=lin('#c1b7a6'),ink=lin('#32302e'),brass=lin('#efc77f');
  const point=(t,d,y)=>{
    const [x,z]=arc(points,.093+.814*t,d);
    return [x,base+y,z];
  };
  const step=1/12;
  for(let j=0;j<12;j++){
    const t=j*step,T=t+step,A=point(t,1.08,0),B=point(T,1.08,0);
    const dx=B[0]-A[0],dz=B[2]-A[2],w=Math.hypot(dx,dz),n=[-dz/w,0,dx/w];
    const band=(y,Y,d,D,m,c,N=n,U=uv)=>m.quad(point(t,d,y),point(T,d,y),point(T,D,Y),point(t,D,Y),N,U,c);
    for(let i=1;i<=5;i++){
      const y=i*3.1;
      band(y-.215,y-.215,-.19,1.124,Q,lip,down);
      band(y-.215,y+.048,1.124,1.124,Q,pale);
      band(y+.048,y+.048,1.124,-.19,Q,pale,up);
      band(y-.132,y-.078,1.151,1.151,Q,lip);
      if(i===5)continue;
      band(y+.046,y+1.035,1.08,1.08,R,[.9,.9,.9],n,
        [[6*t,0],[6*T,0],[6*T,1],[6*t,1]]);
      band(y+1.018,y+1.062,1.095,1.095,M,ink);
      for(const f of [.3,.72]){
        const q=t+f*step;
        for(const h of [.57,.932])M.quad(point(q-.0038,1.115,y+h),point(q,1.115,y+h-.035),
          point(q+.0038,1.115,y+h),point(q,1.115,y+h+.035),n,uv,brass);
      }
    }
  }
  for(const t of [0,.5,1]){
    const [x,,z]=point(t,.47,0),[u,,v]=point(t,1.05,0);
    const yaw=Math.atan2(u-x,v-z);
    box('plain',x,base+3.09,z,.236,12.4,1.206,cream,yaw);
  }
  // Small planters behind the first two runs of ironwork.
  for(const [t,floor,H] of [[.093,1,.72],[.21,1,.45],[.67,1,1.08],[.8,2,.55]]){
    const [x,y,z]=point(t,.752,3.1*floor+.044);
    box('plain',x,y,z,.325,.31,.325,'#a45735',t);
    box('plain',x,y+.26,z,.362,.06,.362,'#c88052',t);
    yueFringe(W,x,z,t*31,.35,H,false,y+.30-ground(x,z));
  }
  // The slatted timber shade below the curved balcony turns with it.
  const wood='#55382e';
  for(let i=0;i<=15;i++){
    const t=i/15,[x,,z]=point(t,1.27,0),[X,,Z]=point(t,2.43,0);
    const angle=Math.atan2(X-x,Z-z);
    box('metal',x,base+2.695,z,.084,.147,2.61,wood,angle);
    if(i%5)continue;
    const bottom=ground(X,Z)-.09;
    box('metal',X,bottom,Z,.112,base+2.7-bottom,.112,wood,angle);
    if(i===15)break;
    const [a,,b]=point(t+1/3,2.43,0);
    box('metal',(X+a)/2,base+2.56,(Z+b)/2,Math.hypot(a-X,b-Z)+.12,.14,.127,wood,Math.atan2(Z-b,a-X));
  }
}

function enclosure({ground,box,walls,buf,lin},line){
  const black=lin('#2d302e'),brass=lin('#c7a35f');
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[X,Z]=line[j],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
    const n=[-dz/L,0,dx/L],a=Math.atan2(-dz,dx),count=Math.ceil(L/3.5),w=L/count;
    const h=(u,v)=>[x+dx*u+n[0]*v,z+dz*u+n[2]*v];
    const p=(t,y)=>{const [u,v]=h(t,0);return [u,ground(u,v)+y,v]};
    walls.push([x,z,X,Z]);
    for(let i=0;i<=count;i++){
      const t=i/count;
      if(i||j===1){
        box('plain',...p(t,-.19),.31,2.775,.31,cream,a);
        box('plain',...p(t,2.56),.37,.086,.37,'#d3cbbb',a);
        box('plain',...p(t,2.646),.415,.086,.415,cream,a);
      }
      if(!i)continue;
      const u=(i-1)/count,[cx,cy,cz]=p(t-.5/count,0);
      box('plain',cx,cy-.34,cz,w+.02,1.27,.246,'#d2c9b8',a);
      box('plain',cx,cy+.914,cz,w+.02,.1,.282,'#eee8dc',a);
      const R=buf('metal',cx,cz),bars=Math.round(w/.188);
      const rail=(s,T,y,Y,c)=>R.quad(p(s,y),p(T,y),p(T,Y),p(s,Y),n,uv,c);
      for(const y of [1.11,2.28,2.46])rail(u,t,y,y+.038,black);
      for(let k=1;k<bars;k++){
        const q=u+k/(count*bars);
        rail(q-.014/L,q+.014/L,.92,2.47,black);
        if(k%2)rail(q-.036/L,q+.036/L,1.49,1.56,brass);
      }
      const [U,V]=h(t-.5/count,.46);
      box('hedge',U,ground(U,V)-.12,V,w+.1,.81,.78,'#697e51',a);
    }
  }
}
export function firstRear(W,t){
  const {p,lo,qingyi:q}=t;
  if(!firstAddress(q))return;
  const i=q.shape==='angled'?21:0;
  const [x,z]=p[i],[X,Z]=p[i+1];
  if(!firstGarden(x,z,X,Z))return;
  const corner=q.shape==='angled',gap=corner?4.15:4.37;
  let line=[[x,z+gap],[X,Z+gap]];
  if(corner){
    const curve=[p[22],p[23],p[24],p[0]];
    gallery(W,lo,curve);
    line=[line[0],...[0,.25,.5,.75,1].map(t=>arc(curve,t,gap)),[-205,59.6]];
  }
  enclosure(W,line);
}
