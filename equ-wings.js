// 翠湖居 · apartments around a shared stair. The plan distinguishes
// twin wings, the deeper light court and a shorter pair toward the lake.
// Recesses follow the mapped parapets. Balcony details, room finishes
// and planting vary by household and are inferred from the estate photos.
import {wallSeed} from './architecture.js';
import {hupanEnv} from './hupan-kit.js';

const profile={
  H:[.66,-.13,.18,.87],
  J:[.55,-.26,.15,.89],
  Q:[.54,-.16,.13,.78]
};
const floor=2.98,ivory='#f6f3eb',trim='#d7d4ca',shade='#b8b5aa';
const iron='#323333',aluminium='#bcc4bd',tile='#b3664c';
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tints=[[.036,.087,.081],[.05,.098,.104],[.06,.114,.10],[.036,.076,.084]];
const point=(s,u,v)=>[s.x+Math.cos(s.a)*u-Math.sin(s.a)*v,s.z+Math.sin(s.a)*u+Math.cos(s.a)*v];

// The building turns around a through corridor. Approaches can meet
// either threshold without crossing a balcony or an outer wing.
export function cuihuDoors(s){
  const [cut,lo,hi]=profile[s.k],v=(lo+hi)*s.d/4;
  return [-1,1].map(side=>{
    const u=side*cut*s.w/2,[x,z]=point(s,u,v);
    return {u,v,side,x,z,y:s.base+.32,width:1.62};
  });
}

// Rotation into a wall frame: positive depth projects outward. A corner
// pane shares the same room ID as the other two faces of its bay.
function face(local,s,u,v,nx,nz){
  const {quad,point,fits}=local;
  const P=(x,y,d)=>[u+nz*x+nx*d,y,v-nx*x+nz*d];
  const edge=(l,d,r,D,y,Y,c,m='plain',tex,id)=>quad(m,
    [P(l,y,d),P(r,y,D),P(r,Y,D),P(l,Y,d)],c,tex,id);
  const strip=(l,r,d,y,Y,c,m='metal',tex,id)=>edge(l,d,r,d,y,Y,c,m,tex,id);
  const plate=(l,r,d,D,y,c,m='plain')=>quad(m,
    [P(l,y,d),P(l,y,D),P(r,y,D),P(r,y,d)],c);
  const ac=(x,h)=>{
    const yaw=Math.atan2(nx,nz)-s.a;
    fits?.push([3,...point(...P(x,h,.014)),yaw,1,1,[.84,.86,.81]]);
  };
  const grade=(u,v)=>{
    const [X,,Z]=point(...P(u,0,v));
    return local.ground(X,Z)-s.base;
  };
  const clearance=(x,w,d)=>Math.max(...[-.5,0,.5].map(t=>grade(x+w*t,d)));
  function light(x,y,w,h,id,n=2){
    if(y<2){
      const rise=Math.max(0,clearance(x,w,.1)+.32-y);
      y+=rise;h-=rise;
    }
    const l=x-w/2,r=x+w/2,c=id%8===0?'#667574':aluminium;
    strip(l,r,.016,y,y+h,c);
    strip(l+.055,r-.055,.035,y+.059,y+h-.056,tints[id%4],'dquPane',room,id);
    for(let i=1;i<n;i++){
      const X=l+i*w/n;
      strip(X-.022,X+.022,.049,y,y+h,c);
    }
    if(h>1.3)strip(l,r,.051,y+h-.38,y+h-.342,c);
    plate(l-.046,r+.046,0,.113,y-.008,trim);
    strip(l-.046,r+.046,.113,y-.064,y-.008,shade,'plain');
  }
  return {P,edge,strip,plate,light,ac,clearance};
}

function canted(f,s,x,w,key,top){
  const {edge,P}=f,t=Math.min(w*.23,.44),l=x-w/2,r=x+w/2;
  const span=[[l,0],[l+t,.47],[r-t,.47],[r,0]];
  const low=Math.min(-.18,f.clearance(x,w,.47)-.94);
  const sill=Math.max(.50,f.clearance(x,w,.47)+.34);
  const frame=s.seed%4===1?'#667878':'#b7bdb7';
  for(let i=1;i<span.length;i++){
    const [a,d]=span[i-1],[b,D]=span[i],segment=Math.hypot(b-a,D-d);
    edge(a,d,b,D,low,top+.09,ivory,'plain',uv(segment/2,6));
    for(let j=0;j<s.floors;j++){
      const id=wallSeed(s.seed,key,j),y=j?j*floor+.5:sill,Y=j*floor+2.473;
      const U=(b-a)*.045/segment,V=(D-d)*.045/segment;
      edge(a,d+.017,b,D+.017,y,Y,frame,'metal');
      edge(a+U,d+.033+V,b-U,D+.033-V,y+.055,Y-.052,tints[id%4],'dquPane',room,id);
      for(const h of [y+.328,Y-.374])edge(a,d+.052,b,D+.052,h,h+.036,frame,'metal');
      edge(a,d+.055,b,D+.055,y-.075,y+.005,shade);
    }
    // A projecting cornice at the base of the upper storeys.
    for(const y of [floor*2,top-.11]){
      const ledge=h=>[P(a,h,d),P(a,h,d+.08),P(b,h,D+.08),P(b,h,D)];
      edge(a,d+.08,b,D+.08,y-.071,y+.036,trim);
      f.quad('plain',ledge(y+.036),ivory);
      f.quad('plain',ledge(y-.071).reverse(),shade);
    }
  }
  const cap=y=>[P(l,y,0),P(l+t,y,.47),P(r-t,y,.47),P(r,y,0)];
  f.quad('plain',cap(top+.09),trim);
  f.quad('plain',cap(low).reverse(),shade);
}

// The two garden balconies bow just past a pair of straight shoulders.
// The folded apron, handrail and turned metal screen share each bend.
function balcony(f,x,w,y,last,seed){
  const {quad,strip,edge,P,plate}=f;
  const a=w/2,l=x-a,r=x+a;
  const path=[[-1,1.17],[-.68,1.17],[-.34,1.42],[0,1.50],[.34,1.42],[.68,1.17],[1,1.17]];
  function rail(l,d,r,D){
    edge(l,d,r,D,y+.07,y+1.064,iron,'walkupIron',uv(Math.hypot(r-l,D-d)/.91));
    edge(l,d,r,D,y+1.039,y+1.103,'#2b3030','metal');
  }
  for(let i=1;i<path.length;i++){
    const [p,d]=path[i-1],[q,D]=path[i],L=x+a*p,R=x+a*q;
    const plane=h=>[P(L,h,0),P(L,h,d),P(R,h,D),P(R,h,0)];
    quad('plain',plane(y),'#cdc4b4');
    quad('plain',plane(y-.203).reverse(),'#d1cec3');
    edge(L,d,R,D,y-.203,y+.081,ivory);
    edge(L,d+.016,R,D+.016,y-.094,y-.038,'#999689');
    edge(L,d+.038,R,D+.038,y-.047,y+.041,trim);
    rail(L,d-.055,R,D-.055);
  }
  for(const sign of [-1,1]){
    const u=x+a*sign,d=sign<0?0:1.17;
    edge(u,d,u,1.17-d,y-.203,y+.081,ivory);
    rail(u,d*.95,u,(1.17-d)*.95);
  }
  // A shallow recessed light in the soffit.
  plate(x-.119,x+.119,.81,.573,y-.211,'#b3ab90','metal');
  const rand=f.rng(seed);
  if(rand()<.32&&!last){
    const h=y+2.36;
    strip(l+.18,r-.18,.66,h,h+.027,iron);
    for(const X of [l+.20,r-.20])strip(X-.01,X+.01,.66,h,y+floor-.203,iron);
    for(let j=0;j<3;j++){
      const X=x+(j-1)*.56,lo=h-.62-rand()*.34,t=(rand()*4|0)/4;
      const color=['#91acc5','#e2c9b4','#7d8392','#a96864'][rand()*4|0];
      strip(X-.235,X+.235,.673,lo,h+.02,color,'cloth',[[t,.002],[t+.25,.002],[t+.25,.998],[t,.998]]);
    }
  }
  if(rand()<.32){
    const X=x+Math.sign(x)*a*.59;
    strip(X-.295,X+.295,.92,y,y+.44,'#a56e54','plain');
    for(const a of [-1,1]){
      const x=X+a*.295;
      edge(x,a>0?.92:.59,x,a>0?.59:.92,y,y+.44,'#8d604b');
    }
    plate(X-.295,X+.295,.59,.92,y+.44,'#605241');
    for(let j=0;j<6;j++){
      const k=(rand()*8)|0,u=k%4/4,v=k<4?.5:0;
      const A=X+rand()*.4-.2,Z=.75+rand()*.11;
      const dx=.13*Math.cos(j*2.4),dz=.13*Math.sin(j*2.4);
      edge(A-dx,Z-dz,A+dx,Z+dz,y+.428,y+.91+rand()*.38,[1,1,1],'dquFoliage',
        [[u+.002,v+.002],[u+.248,v+.002],[u+.248,v+.498],[u+.002,v+.498]]);
    }
  }
}

function portal(f,s){
  const {quad,P,edge,strip,plate}=f;
  strip(-.947,.947,.024,.31,2.78,'#615e51');
  for(const dir of [-1,1]){
    const x=dir*.423;
    strip(x-.398,x+.398,.047,.37,2.45,'#696964');
    strip(x-.352,x+.352,.066,.63,2.391,'#b9c7b6','foyer');
    strip(dir*.084-.018,dir*.084+.018,.10,1.12,1.69,'#b9a471');
    const k=dir*.981;
    strip(k-.115,k+.115,.2,.302,2.77,trim,'pave');
    for(const h of [-1,1]){
      const a=k+.115*h;
      edge(a,h<0?0:.2,a,h<0?.2:0,.302,2.77,'#cbc6b9');
    }
  }
  strip(-.808,.808,.05,2.47,2.694,'#9aada6','foyer');
  const a=1.138;
  plate(-a,a,1.21,0,2.76,trim);
  plate(-.26,.26,.79,.46,2.743,'#f5e2b2','white');
  strip(-a,a,1.21,2.76,2.87,ivory,'plain');
  quad('tile',[P(-a,3.19,0),P(-a,2.87,1.21),P(a,2.87,1.21),P(a,3.19,0)],tile,uv(1.6,.9));
  for(const dir of [-1,1]){
    const x=a*dir;
    const side=[P(x,2.76,1.21),P(x,2.76,0),P(x,3.19,0),P(x,2.87,1.21)];
    quad('plain',dir===1?side:side.reverse(),ivory);
  }
  for(let j=1;j<s.floors;j++)f.light(0,floor*j+.82,1.36,1.61,wallSeed(s.seed,27+f.side,j));
}

// The wings have orthogonal returns. Split the roof at each change in
// depth and span only the intervals inside the building. This leaves both
// side courts open to the sky, including the extra northern notch on J.
function shell(local,s,top){
  const {quad,block,ground}=local,c=Math.cos(s.a),sn=Math.sin(s.a);
  const clean=n=>Math.round(n*1e5)/1e5;
  const loop=s.p.map(([x,z])=>[clean(c*(x-s.x)+sn*(z-s.z)),clean(c*(z-s.z)-sn*(x-s.x))]);
  const low=Math.min(...s.p.map(([x,z])=>ground(x,z)),s.base)-s.base-.68;
  const levels=[...new Set(loop.map(p=>p[1]))].sort((a,b)=>a-b);
  for(let j=1;j<levels.length;j++){
    const v=levels[j-1],V=levels[j],mid=(v+V)/2;
    const spans=loop.filter(([,z],i)=>(z>mid)!==(loop[(i+1)%loop.length][1]>mid))
      .map(p=>p[0]).sort((a,b)=>a-b);
    for(let k=0;k<spans.length;k+=2){
      const l=spans[k],r=spans[k+1];
      quad('plain',[[l,top,v],[l,top,V],[r,top,V],[r,top,v]],'#aaa89e',
        [[l,v],[l,V],[r,V],[r,v]].map(([a,b])=>[a/3,b/3]));
    }
  }
  const pale=['#faf7ef','#efeee7','#f7f6ef','#f5f4ef'][s.seed%4];
  const wall=loop.map(([u,v],i)=>{
    const [U,V]=loop[(i+1)%loop.length],[x,z]=loop[(i+loop.length-1)%loop.length];
    const nx=Math.sign(V-v)+Math.sign(v-z),nz=-Math.sign(U-u)-Math.sign(u-x);
    return (y,d=0)=>[u+nx*d,y,v+nz*d];
  });
  for(const [i,A]of wall.entries()){
    const B=wall[(i+1)%wall.length];
    const [x,,z]=A(0),[X,,Z]=B(0),w=Math.hypot(X-x,Z-z);
    const strip=(y,h,o,p,tint,m='plain')=>quad(m,[B(y,o),A(y,o),A(h,p),B(h,p)],tint,
      uv(w/(m==='tile'?1.18:3),Math.hypot(h-y,o-p)/(m==='tile'?.79:3)));
    strip(low,.26,0,0,'#c4bdae','pave');
    strip(.26,top-.24,0,0,pale);
    strip(top-.24,top-.14,0,.097,shade);
    strip(top-.14,top+.03,.097,.097,ivory);
    strip(top+.03,top+.08,.097,.184,trim);
    strip(top+.08,top+.23,.184,.184,ivory);
    strip(top+.23,top+.25,.184,.134,shade);
    strip(top+.25,top+.91,.134,-.254,tile,'tile');
    strip(top+.91,top+.97,-.254,-.282,'#a45340');
    strip(top+.97,top+.97,-.282,-.396,'#994c39');
    strip(top+.97,top,-.396,-.396,trim);
  }
  // Keep vents on the broad parts of the wings, clear of the stair court.
  for(const dir of [-1,1]){
    block(.56*dir*s.w/2,top,.6*s.d/2,.84,.47,.71,trim);
    block(.56*dir*s.w/2,top+.47,.6*s.d/2,.96,.078,.81,ivory);
  }
}

export function cuihuWings(env,s){
  const a=s.w/2,b=s.d/2,top=s.floors*floor;
  const local=hupanEnv(env,{...s,fx:-Math.sin(s.a),fz:Math.cos(s.a)});
  const {quad,rng,block}=local;
  const view=(u,v,nx,nz)=>({...face(local,s,u,v,nx,nz),quad,rng,side:nx});
  const [,lo,hi,back]=profile[s.k],south=view(0,b,0,1);
  shell(local,s,top);
  for(const {u,v,side}of cuihuDoors(s))portal(view(u,v,side,0),s);
  const B=(f,x,w,k)=>canted(f,s,x,w,k,top);
  const win=(f,x,j,w,y,h,k,n=2)=>f.light(x,j*floor+y,w,h,wallSeed(s.seed,k,j),n);
  // The garden side has two adjacent bowed balconies. These are
  // flanked by projecting bedroom bays with a stacked condenser recess.
  // Along 绿怡南路 the balconies look north over the street.
  const turned=s.tag==='M1',garden=turned?view(0,-b,0,-1):south,outer=turned?view(0,-b*back,0,-1):south;
  for(const side of [-1,1]){
    const key=60+side*20;
    const centre=side*.231*a,width=.341*a;
    const north=d=>view(0,-b*d,0,-1);
    const northOuter=turned?south:north(back);
    const northInner=turned?south:north(s.k==='Q'?.90:1);
    B(garden,side*(turned?.545:.613)*a,.202*a,key);
    B(outer,side*.857*a,.207*a,key+1);
    B(northOuter,side*.839*a,.213*a,key+2);
    if(s.k==='J')B(northOuter,side*.55*a,.175*a,key+3);
    else B(northInner,side*.497*a,.208*a,key+3);
    const end=view(side*a,0,side,0),backroom=view(0,b*lo,0,1),service=view(0,b*hi,0,-1);
    for(let j=0;j<s.floors;j++){
      const h=floor*j,id=wallSeed(s.seed,key+4,j);
      win(garden,centre,j,width-.48,j?.09:1.06,j?2.30:1.37,key+4,4);
      if(j)balcony(garden,centre,width,h,j===s.floors-1,id);
      if(j&&id%5!==0)(turned?outer:south).ac(side*(turned?.73:.458)*a,h+1.52);
      if(s.k==='J'){
        win(northInner,side*.269*a,j,.177*a,.733,1.59,key+5,3);
        win(view(0,-.34*b,0,-1),side*.063*a,j,1.01,1.07,1.15,key+6);
      }else{
        win(turned?south:north(1),side*.167*a,j,.232*a,.675,1.67,key+5,3);
      }
      // End windows follow the two broad wings. The short faces
      // flanking the breezeway have frosted service windows.
      win(end,side*.66*b,j,1.74,j?.74:1.24,j?1.64:1.16,key+7,3);
      win(end,side*.38*b,j,.88,1.32,1.02,key+8);
      win(end,-side*.78*b,j,1.84,j?.795:1.23,j?1.55:1.12,key+9,3);
      win(end,-side*.49*b,j,.91,1.32,.98,key+10);
      if(j&&id%4)end.ac(-side*.608*b,h+1.42);
      win(backroom,.823*side*a,j,1.26,1.31,.98,key+11);
      win(service,-.763*side*a,j,1.14,1.24,1.01,key+12);
      if(j&&id%3)end.ac(.497*side*b,h+1.53);
    }
    if(turned&&!env.compact){
      // Grey sheet over the garden doors, with washing on a pole below.
      block(centre,2.66,-b-.5,width+.9,.05,1.05,'#8f938f');
      for(let i=0;i<6;i++){
        const k=wallSeed(s.seed,key,i),h=.45+.1*(k%4);
        block(centre-width*.42+i*width*.16,2.5-h,-b-.62,.34+.05*(k%3),h,.03,['#b8c4cf','#8d2f33','#e4e2da','#37506f','#d8a7a0','#6d7a5c'][k%6]);
      }
    }
    // Pipe stacks on the returns behind the balconies.
    for(const v of [-.719*b,.942*b]){
      const low=env.ground(...point(s,side*a,v))-s.base-.12;
      block(side*(a+.046),low,v,.084,top-.13-low,.084,trim,'metal');
    }
  }
  for(let j=0;j<s.floors;j++)win(south,0,j,.917,1.06,1.1,107);
}
