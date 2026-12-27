// The glazed link over the internal north-south drive between the two
// towers. Road 612 is offset a few metres from the panorama centres.
// Keep its full width open and register the two ends to the mapped wings.
import {at,roadCell} from './road-surface.js';
const west=-306.54,east=-297.26,north=-717.43,south=-707.96;
const ivory='#f6f4ed',stone='#e2ded3',bronze='#26343c',plinth='#262728';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
export const underLink=(x,z)=>x> -315&&x< -293&&z> -723.2&&z< -694.6;
export function linkLift(x,z){
  if(!underLink(x,z))return 0;
  if(x< -304.59&&x> -307.05&&z> -717.5&&z< -706.6)return .18;
  if(x> -299&&x< -296.5&&z> -717.5&&z< -695.4)return .154;
  return 0;
}

// Soft reflected bands from the neighbouring tower, steel rail along
// the gallery floor and a second rail at the intermediate landing.
function glazing(W){
  const glass=W.mats.clinicTransom.clone();
  const [sheet,g]=W.cv(256,384);
  const sky=g.createLinearGradient(0,0,24,384);
  sky.addColorStop(0,'#65899e');sky.addColorStop(.42,'#567689');
  sky.addColorStop(.66,'#3a5462');sky.addColorStop(1,'#223231');
  g.fillStyle=sky;g.fillRect(0,0,256,384);
  for(const [x,d] of [[0,11],[63,16],[197,22],[232,11]]){
    g.fillStyle='rgba(195,192,160,.12)';
    g.beginPath();g.moveTo(x,0);g.lineTo(x+d,0);g.lineTo(x+d+9,384);g.lineTo(x+8,384);g.fill();
  }
  for(let j=0;j<9;j++){
    const y=83+j*33;
    g.fillStyle='rgba(25,47,51,.19)';
    g.beginPath();g.moveTo(0,y);g.lineTo(256,y-62+j*8);g.lineTo(256,y-58+j*8);g.lineTo(0,y+4);g.fill();
  }
  for(const y of [161,372]){
    g.fillStyle='#1a333f';g.fillRect(0,y-5,256,12);
    g.fillStyle='#476976';g.fillRect(0,y-3,256,7);
    g.fillStyle='#243e44';g.fillRect(0,y-23,256,2);
    for(let x=2;x<256;x+=6)g.fillRect(x,y-21,1,17);
  }
  const map=W.tx(sheet);
  glass.map=map;glass.emissiveMap=map;
  glass.emissive.set('#d3e5dd');
  W.mats.clinicLink=glass;W.night.push([glass,.58]);
}

// Consecutive chords of the two returns. Face normals point out from
// the slab. All dimensions here use the same datum as the arch spring.
function face(W,A,B,y,Y,count=1,depth=0){
  const [x,z]=A,[u,v]=B,L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L;
  const P=(s,h,d)=>[x+dx*s-dz*d,h,z+dz*s+dx*d],n=[-dz,0,dx];
  const out=W.buf('plain',x,z),light=W.buf('clinicLink',x,z);
  const panel=(a,b,h,H,d,c)=>out.quad(P(a,h,d),P(b,h,d),P(b,H,d),P(a,H,d),n,uv,W.lin(c));
  const block=(s,h,d,w,t,b,c)=>W.box('plain',...P(s,h,d),w,t,b,c,Math.atan2(-dz,dx));
  const span=L/count;
  // Backing follows the chord; close the volume down to the soffit.
  if(depth)block(L/2,y,-depth/2,L,Y-y,depth,ivory);
  panel(0,L,y,Y,.017,ivory);
  block(L/2,y,.095,L+.17,.24,.31,stone);
  block(L/2,y+.21,.07,L+.15,.34,.3,ivory);
  block(L/2,Y-.38,.17,L+.42,.38,.6,ivory);
  block(L/2,Y-.57,.13,L+.29,.18,.46,'#b8b09d');
  block(L/2,Y-3.87,.075,L+.18,.16,.38,stone);
  for(let j=0;j<count;j++){
    const s=(j+.5)*span,r=.368*span,spring=Y-2.52,foot=y+.93,head=.998;
    const pts=(u,a=0)=>P(s+u*r,spring+head*Math.sqrt(Math.max(0,1-u*u))+a,.091);
    const h=u=>spring+head*Math.sqrt(Math.max(0,1-u*u));
    const opening=[.91,1.03,1.14];
    light.quad(P(s-r,foot,.078),P(s+r,foot,.078),P(s+r,spring,.078),P(s-r,spring,.078),
      n,[[0,0],[1,0],[1,.93],[0,.93]],opening);
    const N=W.compact?8:12;
    for(let i=0;i<N;i++){
      const a=-1+2*i/N,b=-1+2*(i+1)/N;
      const uv=(q,y)=>[(q+1)/2,.93+.07*(y-spring)];
      light.quad(P(s+a*r,spring,.079),P(s+b*r,spring,.079),pts(b),pts(a),n,
        [uv(a,spring),uv(b,spring),uv(b,h(b)),uv(a,h(a))],opening);
      out.quad(pts(a,-.086),pts(b,-.086),pts(b,.08),pts(a,.08),n,[[0,0],[1,0],[1,1],[0,1]],W.lin(bronze));
    }
    for(const t of [-1,-.71,-.32,.32,.71,1]){
      const a=s+r*t;
      panel(a-.065,a+.065,foot,h(t),.123,bronze);
    }
    for(const f of [0,.13,.268,.425,.56,.641,.702,.77,1]){
      const h=foot+f*(spring-foot);
      panel(s-r,s+r,h-.069,h+.069,.137,bronze);
    }
    block(s,Y-3.93,.21,r*2+.33,.39,.33,ivory);
    block(s,foot-.22,.14,2*r+.26,.21,.37,stone);
    for(const side of [-1,1]){
      const a=s+side*span*.442;
      block(a,y+.5,.13,.36,Y-y-1.11,.32,ivory);
      block(a,Y-3.9,.19,.61,.18,.4,stone);
    }
  }
}

function connector(W,y,Y){
  const {box,solid,ground,lin,buf}=W;
  // Straight centre above the lane, with a narrower arched light at
  // the western landing. The west foot backs onto the curved No. 1 wing.
  box('plain',-304.69,y,(north+south)/2,23.62,Y-y,south-north,ivory);
  for(const z of [north,south]){
    const front=(a,b,n)=>face(W,[z===north?b:a,z],[z===north?a:b,z],y,Y,n);
    front(-313.68,west,1);
    front(west,east,1);
  }
  const low=ground(west,south)-1;
  box('plain',west-4.03,low,(north+south)/2,8.06,y-low,south-north,'#cfcac0');
  solid(west-4.03,(north+south)/2,8.06,south-north);
  box('plain',west-.51,low,(north+south)/2,1.12,1.97,south-north+.07,plinth);
  for(const z of [north+.35,south-.35]){
    box('plain',west,low,z,.62,y-low,.66,ivory);
    box('plain',west,low,z,.71,1.97,.75,plinth);
  }
  // Four faceted windows turn out towards the eastern undercroft.
  const edge=[[east,north],[east,south],[-297.13,-701.21],[-295.99,-695.58],[-293.19,-693.53]];
  for(let i=1;i<edge.length;i++){
    const [x,z]=edge[i-1],[X,Z]=edge[i];
    face(W,[x,z],[X,Z],y,Y,1,4.64);
    const p=ground(x,z)-.32;
    box('plain',x,p,z,.87,y-p,.88,ivory);
    box('plain',x,p,z,.96,1.21,.98,plinth);
    solid(x,z,.96,.98);
    if(i>1)box('plain',x,y+.3,z,.42,Y-y-.7,.66,ivory);
  }
  face(W,[-293.16,north],[east,north],y,Y);
  face(W,[east,south],[-293.16,south],y,Y);
  // A dark shadow at each bearing helps read the open, flat soffit.
  const b=buf('plain',west,north);
  const point=(x,z)=>[x,y-.026,z],N=14;
  const tint=i=>.85-.55*Math.exp(-Math.min(i,N-i)*.58);
  for(let k=0;k<N;k++){
    const x=west+k*(east-west)/N,X=x+(east-west)/N;
    b.quad(point(x,north),point(X,north),point(X,south),point(x,south),[0,-1,0],uv,
      lin('#e8e0cf'),undefined,[tint(k),tint(k+1),tint(k+1),tint(k)]);
  }
}

export function hospitalLink(W,tower){
  const westTower=W.tops.find(t=>t.st===8&&t.name==='一号楼'&&t.floors===4);
  if(!westTower)return;
  const base=18.14,top=Math.min(westTower.top,tower.lo+23.74);
  glazing(W);
  connector(W,base,top);
  undercroft(W,base);
  notices(W);
  shrubs(W);
  face(W,westTower.p[22],westTower.p[23],base,top,2);
}

// Apply the broad patch of shade directly to this lane's road ribbon.
// Seat the white centre dashes and two broken drain covers on exactly
// the same triangles that carry the bike.
export function hospitalLane({buf,lin,ground},r,{batch,first,cols,stations},height){
  const concrete=buf('kerb',west,north),sun=z=>.51+.49*Math.min(1,Math.max(0,Math.abs(z+712.65)-3.4)/3.3);
  for(let j=first;j<batch.nv;j++){
    const z=batch.P[3*j+2];
    if(z< -720||z> -705)continue;
    for(let k=0;k<3;k++)batch.C[j*4+k]*=sun(z);
  }
  const half=r.w/2,point=(u,v)=>{const [x,z,dx,dz]=at(r,u);return [x-v*dz,z+v*dx]};
  for(const mid of stations){
    if(mid<39||mid>72)continue;
    const from=(u,v)=>point(mid+1.5+u,v);
    const cell=roadCell(from,r.w,ground,cols.length===2);
    const mark=(a,b,v,w,c,d=.014)=>{
      const q=[[a,v],[b,v],[b,w],[a,w]].map(([u,v])=>cell(u,v,height+d));
      concrete.quad(...q,up,uv,lin(c),undefined,q.map(p=>sun(p[2])));
    };
    if(mid!==51&&mid!==63)mark(-.83,.83,-.065,.065,'#e7e7db');
    if(mid===51||mid===63){
      const h=mid===51?-.48:-1.03;
      mark(h-.17,h+.17,-half,half,'#232729');
      const count=68;
      for(let i=0;i<count;i++){
        const v=-half+(i+.12)*r.w/count;
        mark(h-.15,h+.15,v,v+.031,'#959690',.024);
      }
    }
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const d=mid+.75*i,z=from(-1.5+.75*i,0)[1];
      if(z> -696.2)continue;
      const P=(t,v,h)=>{const [x,z]=point(t,v*side);return [x,ground(x,z)+h,z]};
      const c=lin(i%2?'#353732':'#dea82b').map(x=>x*sun(z));
      const edge=half-.038,inner=half+.22;
      concrete.quad(P(d,edge,.112),P(d+.75,edge,.112),P(d+.75,edge,.273),P(d,edge,.273),[side,0,0],uv,c);
      concrete.quad(P(d,edge,.273),P(d+.75,edge,.273),P(d+.75,inner,.273),P(d,inner,.273),up,uv,c);
      concrete.quad(P(d,inner,-.025),P(d+.75,inner,-.025),P(d+.75,inner,.273),P(d,inner,.273),[-side,0,0],uv,c);
    }
  }
}

function undercroft(W,y){
  const {box,ground,buf,solid,lin}=W;
  const pave=buf('pave',west,north);
  for(const [x,X,z,Z,h] of [[-307.03,-304.59,-717.53,-706.63,.18],[-298.96,-296.51,-717.49,-695.4,.154]]){
    const N=Math.ceil((Z-z)/1.4);
    for(let i=0;i<N;i++){
      const a=z+(Z-z)*i/N,b=z+(Z-z)*(i+1)/N;
      const q=[[x,a],[X,a],[X,b],[x,b]].map(([x,z])=>[x,ground(x,z)+h,z]);
      pave.quad(...q,up,q.map(([x,,z])=>[x*.66,z*.66]),[.55,.53,.49]);
    }
  }
  // The November 2019 south view shows the short stair, planting under
  // the gallery, a cluster of red risers and the small blue parking sign.
  const stair=-704.6;
  for(const [a,b] of [[-717,-705.82],[-703.38,-696.8]]){
    const n=Math.ceil((b-a)/1.22);
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*(b-a)/n,x=-296.54+Math.max(0,z+701)*.142;
      box('hedge',x,ground(x,z)-.21,z,1.13,1.01,(b-a)/n+.025,[.54,.72,.39]);
      box('hedge',-298,ground(-298,z)+.07,z,1.08,.54,(b-a)/n+.035,[.86,.97,.47]);
    }
  }
  // Dark stone cladding in three courses stops at the stair landing.
  // The high white panels above it return into the window recesses.
  for(const [start,end] of [[-717.29,-705.73],[-703.44,-695.89]]){
    const x=-293.72,z=(start+end)/2,L=end-start,b=ground(x,z)-.69;
    box('plain',x,b,z,.57,15.36-b,L,'#3c3736');
    box('plain',x,15.36,z,.52,y-15.36,L,'#a0967f');
    for(const h of [13.42,14.35,15.28])
      box('plain',x-.3,h,z,.045,.029,L,'#1c1c20');
    for(let i=1;i<Math.floor(L/1.33)+1;i++)
      box('plain',x-.297,b,start+1.33*i,.031,15.32-b,.022,'#292727');
  }
  box('plain',-293.66,14.73,stair,.25,3.23,2.32,'#1f2730');
  for(const z of [stair-.99,stair,stair+.99])box('metal',-293.81,14.74,z,.11,3.17,.094,'#706454');
  box('plain',-293.85,17.92,stair,.56,.142,2.43,stone);
  for(const z of [-714.6,-709.42,-703.64,-698.22]){
    box('plain',-295.67,y-.131,z,.42,.15,.46,'#756f62');
    box('clinicLight',-295.67,y-.144,z,.29,.032,.34,'#fff6e6');
  }
  for(let i=0;i<10;i++){
    const x=-297.39+.34*i,b=ground(x,stair)-.29,Y=13.29+i*.16;
    box('plain',x,b,stair,.343,Y-b,2.24,'#b09c87');
    box('plain',x-.01,Y,stair,.36,.042,2.24,'#d0bbaa');
  }
  solid(-295.84,stair,3.4,2.24);
  for(const z of [stair-1.09,stair+1.09]){
    for(let i=0;i<10;i++)box('metal',-297.39+.34*i,13.29+i*.16,z,.052,.93,.052,'#746b5f');
    box('metal',-295.86,14.87,z,3.71,.068,.061,'#91806b',0,0,Math.atan2(.16,.34));
  }
  box('plain',-293.88,13.13,stair,.44,1.663,2.26,'#a8947d');
  for(let i=0;i<4;i++){
    const z=-701.54+i*.36,b=ground(-295,z);
    box('plain',-295,b-.14,z,.105,1.55,.12,'#b33725');
    box('plain',-295,b+.94,z,.176,.16,.165,'#b74239');
    box('metal',-295.02,b+1.31,z,.153,.07,.26,'#8b847b');
    box('plain',-295,b+.54,z,.123,.165,.133,'#c48f76');
  }
  const x=-298.72,z=-698.67,h=ground(x,z);
  box('metal',x,h+.13,z,.069,2.12,.069,'#8f8779');
  box('plain',x,h+1.76,z,.92,.66,.083,stone,-.64);
  W.sign('P →',x-.036,h+2.13,z+.049,-.64,.847,.53,{bg:'#28529c',fg:'#ffffff',fill:.77,glow:.27});
  // Recessed panel on the enclosed west stair tower.
  const b=ground(west,-712);
  box('plain',west+.075,b+.46,-712,.058,2.47,1.55,'#827e74');
  for(let i=0;i<14;i++)box('plain',west+.113,b+.59+i*.16,-712,.051,.069,1.43,'#b7b3a9');
}

// At the north end the two circular signs share one post. The 2019
// frame shows the no-horn symbol directly above the 20 km/h limit.
function notices(W){
  const x=-297.8,z=-721.41,y=W.ground(x,z);
  W.cyl('metal',x,y,z,.044,2.99,'#878684',8);
  const draw=horn=>(g,w,h)=>{
    const s=Math.min(w,h);
    g.save();g.translate(w/2,h/2);g.scale(s,s);
    g.beginPath();g.arc(0,0,.49,0,Math.PI*2);
    g.fillStyle='#a51c20';g.fill();
    g.beginPath();g.arc(0,0,.417,0,Math.PI*2);
    g.fillStyle='#fffdf0';g.fill();
    g.fillStyle=g.strokeStyle='#1f292d';
    if(horn){
      g.beginPath();g.moveTo(-.33,-.052);g.lineTo(-.12,-.052);g.lineTo(.16,-.19);
      g.lineTo(.16,.19);g.lineTo(-.12,.052);g.lineTo(-.33,.052);g.fill();
      g.lineWidth=.029;
      for(const radius of [.13,.203]){
        g.beginPath();g.arc(.14,0,radius,-.88,.88);g.stroke();
      }
      g.strokeStyle='#ab161b';g.lineWidth=.069;
      g.beginPath();g.moveTo(-.33,-.33);g.lineTo(.33,.33);g.stroke();
    }else{
      g.font='bold .53px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('20',0,.025,.74);
    }
    g.restore();
  };
  for(const horn of [false,true]){
    const h=y+(horn?2.83:2.09),yaw=-.39;
    W.sign('',x-.04,h,z+.087,yaw,.695,.695,{draw:draw(horn),pixelsPerMetre:100});
  }
  W.solid(x,z,.13,.13);
}

function shrubs(W){
  const rng=W.rng(91961);
  for(const [x,z,n] of [[-307.9,-707.1,7],[-311.7,-707.5,6],[-311,-720.4,5]]){
    for(let i=0;i<n;i++){
      const X=x+.92*Math.cos(i*2.35),Z=z+.62*Math.sin(i*2.35),r=.28+.16*rng();
      W.ball('hedge',X,W.ground(X,Z)+r*.72,Z,r,[.89,1.03,.76],.93);
    }
    const h=W.ground(x,z),r=x===-307.9?.51:.68;
    W.cyl('plain',x,h-.06,z,.039,.57,'#554738',6);
    W.ball('hedge',x,h+.51,z,r,[1.13,1.06,.84],.81);
  }
  // Several small topiary islands soften the hard edge below the piers.
  for(let i=0;i<44;i++){
    const z=-716.83+i*.462;
    if(Math.abs(z+704.6)<1.41)continue;
    const x=-297.03+.48*Math.sin(i*1.13),h=W.ground(x,z);
    W.ball('hedge',x,h+.7,z,.26+.14*rng(),[.74+rng()*.45,.83+rng()*.46,.44],.86);
  }
}
