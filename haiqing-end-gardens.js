// At the two exposed ends on the east side of 457, the walled garden
// lies behind the bowed loggias, on the far side from garden walk 469.
import {frondBed} from './haiqing-fronds.js';

export const westCourt=s=>s.lane?.i===469&&s.lane.c===9&&s.type==='S'&&
  (s.index===17&&s.row==='B'&&s.dir===1||s.index===28&&s.row==='C'&&s.dir===-1);
export const gardenDepth=s=>s.index===17?3.363:3.656;
const chalk='#e3e1d7',rail='#433e36',lip='#a79f8d';

export function endGarden(local,s){
  if(!westCourt(s))return;
  const {block,quad,point,walls}=local;
  const a=s.width/2-.264,b=s.depth/2,north=s.index===17,d=gardenDepth(s);
  const top=north?.094:.121,h=top+.284;
  // Close the terrace against the two projecting ends. The rear
  // bedroom windows and condenser shelves remain above the garden.
  block(0,s.foundation,-b-d/2,2*a,top-s.foundation,d+.017,'#c7bfae');
  const edge=(u,v,U,V)=>{
    const p=point(u,0,v),q=point(U,0,V);
    walls.push([p[0],p[2],q[0],q[2]]);
  };
  const panel=(u,v,U,V)=>{
    const l=Math.hypot(U-u,V-v);
    block((u+U)/2,top-.046,(v+V)/2,u===U?.201:l,.33,v===V?.201:l,chalk);
    block((u+U)/2,h,(v+V)/2,u===U?.246:l,.057,v===V?.246:l,lip);
    const band=(m,y,H,c)=>quad(m,[[u,y,v],[U,y,V],[U,H,V],[u,H,v]],c,
      [[0,0],[l,0],[l,1],[0,1]]);
    band('walkupIron',h+.057,h+1.06,rail);
    band('metal',h+.911,h+.942,rail);
    band('metal',h+1.018,h+1.082,rail);
    edge(u,v,U,V);
  };
  panel(-a,-b,-a,-b-d);
  panel(-a,-b-d,a,-b-d);
  panel(a,-b-d,a,-b);
  for(let i=0;i<=4;i++){
    const x=(i/2-1)*a;
    // Both west corners show a short neck between two pale square bands.
    block(x,s.foundation,-b-d,.357,h+1.252-s.foundation,.357,chalk);
    block(x,h+.988,-b-d,.454,.094,.454,lip);
    block(x,h+1.252,-b-d,.476,.079,.476,chalk);
  }
  if(north)bank(local,a,b,d,edge);
  else canopy(local,a,b,d);
  border(local,s,north);
}

function bank({quad,point,ground},a,b,d,edge){
  // The short stone retaining wall rises behind the first stalls,
  // with a lawn ramp up to the corner post and an inset dark grate.
  const l=-a-1.98,r=-a+.031,v=-b-d,V=-2.21;
  const y=t=>.036-.121*t*t;
  const tone=[.832,.931,.674],at=(x,t)=>[x,y(t),v+(V-v)*t];
  const low=(x,z)=>{
    const [X,Y,Z]=point(x,0,z);
    return [x,ground(X,Z)-Y-.049,z];
  };
  for(let i=0;i<4;i++){
    const t=i/4,T=t+.25;
    quad('hedge',[at(l,t),at(l,T),at(r,T),at(r,t)],tone);
  }
  // At the turn the lawn slopes down towards the road. The stone
  // wall returns along the side of the first stall to hold it back.
  const lip=l-3.498,returnZ=v-1.275,toe=v-2.616;
  const H=y((returnZ-v)/(V-v));
  quad('hedge',[[l,H,returnZ],at(l,0),at(r,0),[r,H,returnZ]],tone);
  quad('hedge',[low(lip,toe),[lip,H,returnZ],[r,H,returnZ],low(r,toe)],tone);
  quad('plain',[low(lip,toe),low(lip,returnZ),[lip,H,returnZ],[lip,low(lip,toe)[1]+.026,toe]],'#998475');
  quad('plain',[low(r,toe),low(r,v),at(r,0),[r,H,returnZ]],'#998475');
  edge(r,v,r,toe);
  edge(r,toe,lip,toe);
  edge(lip,toe,lip,returnZ);
  // Vary the joints from one course to the next.
  function stone(x,z,X,Z,n){
    const P=low(x,z),Q=low(X,Z);
    edge(x,z,X,Z);
    const L=Math.hypot(X-x,Z-z);
    const p=(t,h,o=0)=>{
      const f=(z+(Z-z)*t-v)/(V-v),base=P[1]+(Q[1]-P[1])*t;
      return [x+(X-x)*t-(Z-z)*o/L,base+h*(y(f)-base),z+(Z-z)*t+(X-x)*o/L];
    };
    quad('plain',[p(0,0),p(1,0),p(1,1),p(0,1)],'#bda995');
    for(let j=0;j<3;j++){
      const count=n+j%2;
      for(let k=0;k<count;k++){
        const corner=(i,g,dx,dy)=>{
          const t=i/count+(i===0||i===count?0:.061*Math.sin(i*23+g*31)/L);
          const h=g/3+(g===0||g===3?0:.079*Math.sin(i*41+g*13));
          return p(t+dx*.009/L,h+dy*.018,.012);
        };
        quad('white',[corner(k,j,1,1),corner(k+1,j,-1,1),
          corner(k+1,j+1,-1,-1),corner(k,j+1,1,-1)],['#8d766b','#988073','#89766e'][(j*2+k)%3]);
      }
    }
    quad('plain',[p(0,.947,.019),p(1,.947,.019),p(1,1,.019),p(0,1,.019)],'#cebca9');
  }
  stone(lip,returnZ,l,returnZ,7);
  stone(l,returnZ,l,V,19);
  stone(l,V,r,V,4);
  // Follow the actual first planar strip of lawn. Offset the slots
  // from the plate so that the metal colour cannot overwrite them.
  const grate=(x,z,dy=.004)=>[l+x,y(0)+4*z*(y(.25)-y(0))+dy,v+z*(V-v)];
  quad('metal',[grate(.46,.06),grate(.46,.132),grate(1.17,.132),grate(1.17,.06)],'#b3aa94');
  for(let i=0;i<8;i++){
    const u=i*.078+.518;
    quad('metal',[grate(u,.065,.009),grate(u,.125,.009),grate(u+.048,.125,.009),grate(u+.048,.065,.009)],'#45443c');
  }
}

function canopy({quad,block},a,b,d){
  // Only the western end shows the pale covering and fine dark ribs.
  const l=2.638,r=a-.059,w=r-l,t=d-.421;
  const p=(u,v,h)=>[u,2.778-v*.066+h,-b-v];
  const rib=(u,v,U,V)=>quad('metal',[p(u,v,-.061),p(U,V,-.061),p(U,V,.009),p(u,v,.009)],rail);
  for(let i=0;i<7;i++){
    const x=l+w*i/7,X=l+w*(i+1)/7;
    quad('white',[p(x,.08,0),p(X,.08,0),p(X,t,0),p(x,t,0)],i%2?'#c7bf9b':'#cfc7a9');
    rib(x,0,x,t);
  }
  rib(r,0,r,t);
  for(let j=0;j<=4;j++)rib(l,.08+(t-.08)*j/4,r,.08+(t-.08)*j/4);
  for(const u of [l,r])block(u,.113,-b-t,.064,2.666-t*.066,.064,rail,'metal');
}

function border({buf,ground,rng,quad,point,block},s,north){
  const r=rng(s.seed+142),plants=frondBed(buf('dquFoliage',s.x,s.z),ground,r);
  plants(s.x-7.61,s.z,1.527,.946);
  const side=-s.dir;
  for(let i=0;i<4;i++){
    const v=(i-1.5)*.868,u=side*(8.152+.271*Math.cos(i)),[x,y,z]=point(u,0,v);
    block(u,ground(x,z)-y-.226,v,1.283,.932+.393*Math.sin(1+i),1.066,[.827,.891,.652],'hedge');
  }
  // Burgundy band below the windows beside the southern canopy.
  if(!north)for(let i=0;i<17;i++){
    const v=-6.772+i*.298,u=9.176+r()*.29,[x,y,z]=point(u,0,v);
    const h=ground(x,z)-y,H=h+.762+.27*r(),w=.239;
    quad('dquFoliage',[[u,h,v-w],[u,h,v+w],[u+.169,H,v+w],[u+.169,H,v-w]],
      [3.312,.356,1.775],[[.504,.005],[.746,.005],[.746,.495],[.504,.495]]);
  }
}
