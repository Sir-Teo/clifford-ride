// The rear of Clifford School along 福荫路: clipped ficus and railings in
// front of a tree belt, 3号门 with its booth and concertina gate, the
// theatre's windowless drum above the kitchen dock, and the service lane.
import {parkedMix} from './car-mix.js';
import {CircleGeometry,CylinderGeometry,SphereGeometry,TorusGeometry} from './lib/three.module.min.js';
import {clippedHedge} from './street-hedge.js';
import {studyWindows} from './school-windows.js';
import {skew,northEnd,southEnd,fenceX,kerbX,paveX,bayLift,gate,nursery,terrace,drum,dock,
  annex,pumps,lane,path,inGate,inNursery,backLift} from './academy-back-plan.js';

const ivory='#e9e6dd',cap='#c9c5b8',iron='#1f2422',blue='#b3cbe4',white='#eeece6';
const green=[.47,.69,.38],low=[.4,.58,.32],up=[0,1,0];
const uv=[[0,0],[1,0],[1,1],[0,1]];

// An upright panel. Seen from outside it runs left to right from a to b.
function panel(W,m,a,b,y,Y,c,s=1/3,shade){
  const n=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Y-y;
  W.buf(m,a[0],a[1]).quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],
    [(a[1]-b[1])/n,0,(b[0]-a[0])/n],[[0,0],[n*s,0],[n*s,h*s],[0,h*s]],W.lin(c),undefined,shade);
}
// Shift a wall line outwards by d, trimming u at the start and v at the end.
function along(a,b,d=0,u=0,v=0){
  const n=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/n,z=(b[1]-a[1])/n;
  return [[a[0]+x*u-z*d,a[1]+z*u+x*d],[b[0]-x*v-z*d,b[1]-z*v+x*d]];
}
function floor(W,m,x,X,z,Z,lift,c,s=.21){
  const p=[[x,z],[x,Z],[X,Z],[X,z]];
  W.buf(m,x,z).quad(...p.map(([a,b])=>[a,W.ground(a,b)+(typeof lift==='number'?lift:lift(a,b)),b]),
    up,p.map(([a,b])=>[a*s,b*s]),W.lin(c));
}

// ---- angled bays, kerb and the planted edge
const gaps=[[gate.n-4.6,-141.2],[-86.6,-77.9],[nursery.n-.6,nursery.s+.6]];
const openBay=z=>!gaps.some(([a,b])=>z>a&&z<b);
function bays(W){
  const {ground}=W;
  for(let z=northEnd;z<southEnd-.01;z+=3){
    const Z=Math.min(z+3,southEnd),q=(x,z,h)=>[x+skew(z),ground(x+skew(z),z)+h,z];
    for(const [a,b] of [[kerbX,407],[407,411.2]]){
      const p=[q(a,z,bayLift),q(a,Z,bayLift),q(b,Z,bayLift),q(b,z,bayLift)];
      W.buf('lane',a,z).quad(...p,up,p.map(([x,,z])=>[x*.21,z*.21]),W.lin('#cbc9c2'));
    }
  }
  // Slanted lines. Alternate separators have almost worn away.
  let i=0;
  for(let z=northEnd+5.4;z<southEnd-.6;z+=3.45,i++){
    if(!openBay(z)||!openBay(z-4.4))continue;
    const q=(u,v)=>{const x=u+skew(v);return [x,ground(x,v)+bayLift+.007,v]};
    const tone=['#dedcd1','#b9b7af','#d2d0c6'][i%3];
    for(const [s,e] of i%3===1?[[0,.37],[.52,.78]]:[[0,1]])
      W.buf('plain',kerbX,z).quad(q(kerbX+.1+4.3*s,z-4.1*s),q(kerbX+.1+4.3*s,z-4.1*s+.15),
        q(kerbX+.1+4.3*e,z-4.1*e+.15),q(kerbX+.1+4.3*e,z-4.1*e),up,uv,W.lin(tone));
  }
}
function runs(){
  // North bank, booth to nursery, nursery to terrace, terrace to mart.
  return [[northEnd,gate.n-.2],[gate.booth[1]+.15,nursery.n-.2],[nursery.s+.2,terrace.n],[terrace.s,southEnd-.1]];
}
const dome=new SphereGeometry(.105,7,5,0,Math.PI).rotateY(Math.PI/2);
const flare=w=>new CylinderGeometry((w+.42)*Math.SQRT1_2,(w-.02)*Math.SQRT1_2,.17,4,1,true).rotateY(Math.PI/4);
const pierCap=flare(.36),gateCap=flare(.5);
function pier(W,x,z,w=.36,tall=2.42){
  const y=W.ground(x,z);
  W.box('plain',x,y-.12,z,w,tall+.12,w,ivory);
  W.put('plain',w>.4?gateCap:pierCap,W.at(x,y+tall+.085,z),cap);
  W.box('plain',x,y+tall+.17,z,w+.46,.085,w+.46,ivory);
  W.put('metal',dome,W.at(x+w/2,y+(w>.4?2.27:2.1),z),'#4d453b');
  W.solid(x,z,w,w);
}
function earth({ground,buf,lin},a,b){
  // Earth behind the kerb, a skirt of low leaves and the kerbstones.
  for(let z=a;z<b-.01;z+=3){
    const Z=Math.min(z+3,b),p=(u,v,h)=>[u+skew(v),ground(u+skew(v),v)+h,v];
    const q=[p(fenceX+.1,z,bayLift+.09),p(fenceX+.1,Z,bayLift+.09),p(kerbX-.1,Z,bayLift+.06),p(kerbX-.1,z,bayLift+.06)];
    buf('plain',fenceX,z).quad(...q,up,q.map(([x,,z])=>[x*.6,z*.6]),lin(['#6b5f45','#5f5a3c','#756446'][Math.abs(Math.round(z*7))%3]));
    const t=[p(kerbX-.1,z,bayLift+.13),p(kerbX-.1,Z,bayLift+.13),p(kerbX+.04,Z,bayLift+.13),p(kerbX+.04,z,bayLift+.13)];
    buf('plain',kerbX,z).quad(...t,up,uv,lin('#b3aea1'));
    const f=[p(kerbX+.04,Z,-.05),p(kerbX+.04,z,-.05),p(kerbX+.04,z,bayLift+.13),p(kerbX+.04,Z,bayLift+.13)];
    buf('plain',kerbX,z).quad(...f,[1,0,0],uv,lin('#989488'));
  }
}
export function beltRow(W,a,b,seed=0){
  const {ground,buf,lin,walls,box}=W,n=Math.max(1,Math.round((b-a)/4.5)),s=(b-a)/n;
  const X=z=>fenceX+skew(z);
  for(let i=0;i<=n;i++)pier(W,X(a+i*s),a+i*s);
  for(let i=0;i<n;i++){
    const z=a+i*s,Z=z+s,x=X(z),x2=X(Z),m=(z+Z)/2,y=ground(x,z),y2=ground(x2,Z);
    const q=buf('rail',x,m);
    q.quad([x2,y2+.45,Z],[x,y+.45,z],[x,y+1.98,z],[x2,y2+1.98,Z],[1,0,0],
      [[0,0],[s*.85,0],[s*.85,1],[0,1]],lin(iron));
    const ym=(y+y2)/2,tilt=Math.atan2(y-y2,s);
    box('plain',X(m),ym-.3,m,.24,.77,s-.3,'#d5d1c5',0,tilt);
    box('plain',X(m),ym+1.98,m,.25,.1,s-.3,cap,0,tilt);
    // Each block is clipped separately. A few have grown into the next.
    const k=i+seed,h=1.98+.16*Math.sin(k*2.7),l=Math.min(s-.1,2.5+.55*Math.sin(k*4.1));
    const c=m+.38*Math.sin(k*1.9),axis=z=>X(z)+.86;
    if(k%11!==7)clippedHedge(W,axis,c-l/2,c+l/2,1.08,h+.25,green,.62);
    if(k%5===3)clippedHedge(W,axis,Z-.55,Z+.62,.96,h-.02,green,.58);
  }
  walls.push([X(a),a,X(b),b]);
  earth(W,a,b);
  clippedHedge(W,z=>X(z)+1.62+.1*Math.sin(z*.8),a+.1,b-.1,.72,.86,low,.2);
}

// ---- service lane
function paving(W){
  const concrete=['#bdbab1','#b3b0a8','#c3bfb5'];
  for(let z=northEnd,i=0;z<-56.9;z+=3.9,i++){
    const Z=Math.min(z+3.9,-56.8),[a]=lane(z+.01),[c]=lane(Z-.01),b=lane((z+Z)/2)[1],m=lane((z+Z)/2)[0];
    const nurse=z>-73;
    const l=Math.min(Math.abs(a-c)>3?Math.min(a,c):m,b-3);
    const tone=nurse?'#8e9ca6':concrete[i%3];
    // Narrow strips follow the ground, so no turf shows through.
    const n=Math.ceil((b-l)/2.6),h=(z+Z)/2;
    for(let k=0;k<n;k++)for(const [u,v] of [[z,h],[h,Z]])
      floor(W,nurse?'plain':'lane',l+(b-l)*k/n,l+(b-l)*(k+1)/n,u,v,.05,tone);
    // Construction joint. The longitudinal one follows the middle.
    if(!nurse)floor(W,'plain',l,b,z,z+.035,.064,'#75726a');
  }
  // Drives rise to the bays through both gates.
  for(const [n,s,c] of [[gate.n,-147.3,'#bab6ac'],[nursery.n,nursery.s,'#9ea3a6']]){
    const e=lane((n+s)/2)[1],steps=3,end=kerbX+skew(n);
    for(let i=0;i<steps;i++){
      const a=e+(end-e)*i/steps,b=e+(end-e)*(i+1)/steps;
      floor(W,'lane',a,b,n,s,(x,z)=>.05+(bayLift-.05)*Math.min(1,Math.max(0,(x-e)/(end-e))),c);
    }
  }
  for(let z=path.n;z<path.s-.1;z+=3.2)
    floor(W,'pave',path.w,path.e,z,Math.min(z+3.2,path.s),.05,'#d9cfba',.5);
}

// ---- 3号门
function gatehouse(W){
  const {box,ground,buf,lin,solid,fits}=W,o=skew(-150);
  const e=gate.x+o,[n,s]=gate.booth,w=e-2.9,cz=(n+s)/2,cx=(w+e)/2,y=ground(e,cz)+.16;
  box('plain',cx,y-.5,cz,e-w,3.5,s-n,white);
  solid(cx,cz,e-w,s-n);
  // Corner piers and a recessed panel with the sliding window.
  for(const z of [n+.2,s-.2])box('plain',e+.045,y-.5,z,.12,3.5,.43,ivory);
  const glass=buf('foyer',e,cz),zc=cz+.1,wx=e+.05;
  glass.quad([wx,y+.98,zc+.8],[wx,y+.98,zc-.8],[wx,y+2.42,zc-.8],[wx,y+2.42,zc+.8],[1,0,0],uv,[.5,.58,.56]);
  for(const [v,h] of [[.93,.06],[1.72,.045],[2.4,.06]])box('metal',e+.07,y+v,zc,.05,h,1.66,'#8c9492');
  for(const d of [-.8,0,.8])box('metal',e+.07,y+.95,zc+d,.05,1.48,.045,'#8c9492');
  // The side towards the wicket has a door and the guard's wall light.
  panel(W,'foyer',[e-.45,n-.012],[e-1.35,n-.012],y-.02,y+2.06,'#86948f',1);
  // Yard side: a high strip window and a service box. Not seen in 2017.
  panel(W,'foyer',[w-.02,cz-.75],[w-.02,cz+.75],y+1.5,y+2.3,'#7f8f8a',1);
  box('metal',w-.02,y+1.45,cz,.07,.05,1.6,'#8c9492');box('metal',w-.02,y+2.3,cz,.07,.05,1.6,'#8c9492');
  box('metal',w-.06,y+.5,s-.6,.12,.6,.42,'#a9afad');
  // Deep fascia, widest at the top.
  const roof=buf('plain',cx,cz),under=lin('#c9c8be');
  const X=[w-.5,w-.95,e+.75,e+1.35],Z=[n-.45,n-1.0,s+.35,s+.9],b=y+2.98,t=y+3.66;
  const B=[[X[0],b,Z[0]],[X[0],b,Z[2]],[X[2],b,Z[2]],[X[2],b,Z[0]]];
  const T=[[X[1],t-.3,Z[1]],[X[1],t-.3,Z[3]],[X[3],t-.3,Z[3]],[X[3],t-.3,Z[1]]];
  const ns=[[-.8,-.6,0],[0,-.6,.8],[.8,-.6,0],[0,-.6,-.8]];
  for(let i=0;i<4;i++){const j=(i+1)%4;roof.quad(B[i],B[j],T[j],T[i],ns[i],uv,under)}
  roof.quad(B[3],B[2],B[1],B[0],[0,-1,0],uv,under);
  box('plain',(X[1]+X[3])/2,t-.3,(Z[1]+Z[3])/2,X[3]-X[1],.33,Z[3]-Z[1],'#e6e3da');
  // Stains below the gutter, in two weak tones.
  for(let i=0;i<7;i++){
    const v=Z[1]+.35+i*.62,d=.16+.09*Math.sin(i*5);
    roof.quad([X[3]+.004,t-.02-d,v+.05],[X[3]+.004,t-.02-d,v],[X[3]+.004,t-.01,v],[X[3]+.004,t-.01,v+.06],[1,0,0],uv,lin('#bdb9ad'));
  }
  fits?.push([3,e-.55,t+.03,cz+.55,Math.PI/2,1,1,[.84,.84,.8]]);
  W.canopyLamps?.push({x:e+.35,z:cz,h:b-.03-ground(e+.35,cz)});
  // Wicket, left open for the walk, under a small lean-to sheet.
  const px=e+.05,pz=gate.pier;
  pier(W,px,pz,.5,2.56);
  const leaf=(x,z,X,Z)=>{
    const q=buf('rail',x,z),h=ground(x,z)+.2,l=Math.hypot(X-x,Z-z);
    q.quad([x,h,z],[X,h,Z],[X,h+2.05,Z],[x,h+2.05,z],[(z-Z)/l,0,(X-x)/l],[[0,0],[l*.85,0],[l*.85,1],[0,1]],lin(iron));
    const yaw=-Math.atan2(Z-z,X-x);
    for(const d of [0,.98,1.72,2.02])box('metal',(x+X)/2,h+d,(z+Z)/2,l,.045,.05,iron,yaw);
    W.walls.push([x,z,X,Z]);
  };
  leaf(e-.1,n-.1,e-1.42,n-.35);
  box('metal',e-.1,y+2.5,(n+pz)/2,1.9,.045,2.3,'#4b7464',0,0,-.07);
  W.put('metal',new CircleGeometry(.225,24).rotateY(Math.PI/2),W.at(px+.284,ground(px,pz)+1.79,pz),'#1f5a9c');
  W.put('metal',new CircleGeometry(.19,24).rotateY(Math.PI/2),W.at(px+.289,ground(px,pz)+1.79,pz),'#f2f4f2');
// Two open rings make the figure, so it stays sharp on phones.
  for(const v of [.062,-.058])W.put('metal',new TorusGeometry(.062,.017,4,11,Math.PI*1.34).rotateZ(-Math.PI*.67).rotateY(Math.PI/2),
    W.at(px+.292,ground(px,pz)+1.79+v,pz),'#1f5a9c');
  // Paper notices, without invented wording.
  const sheet=(v,h,c)=>box('plain',px+.256,ground(px,pz)+v,pz,.012,h,.3,c);
  sheet(1.09,.4,'#e7c9c6');sheet(.66,.36,'#cfe0cc');
  concertina(W,px,pz-.42,gate.n+.1);
  boards(W,e,s);
  earth(W,-147.25,s+.15);
}
// Stainless trellis, stretched across the drive. The drive head is at the
// south end beside ③ and the last frame meets the clipped ficus.
function concertina(W,x,a,b){
  const {box,ground,solid}=W,n=20,s=(a-.55-b)/n,steel='#c9cdcd',dark='#6c7172';
  const h=z=>ground(x,z)+backLift(x,z);
  box('metal',x,h(a-.2),a-.2,.5,1.42,.42,'#9b9f9d');
  box('metal',x+.26,h(a-.2)+.95,a-.2,.02,.36,.3,'#203a33');
  box('metal',x+.26,h(a-.2)+.62,a-.2,.02,.2,.3,'#d9dfb9');
  box('metal',x+.26,h(a-.2)+.12,a-.2,.02,.22,.16,'#8d2b2a');
  for(let i=0;i<=n;i++){
    const z=a-.55-i*s,y=h(z);
    for(const d of [-.17,.17])box('metal',x+d,y+.07,z,.05,1.62,.05,steel);
    box('metal',x,y+1.66,z,.44,.09,.085,steel);
    box('metal',x,y+.05,z,.5,.045,.05,dark);
    if(i===n)break;
    const l=Math.hypot(s,1.1),t=Math.atan2(1.1,s);
    for(const k of [-1,1])
      box('metal',x+.17*k,y+.98-.018,z-s/2,.03,.036,l,steel,0,k*t);
    box('metal',x+.19,y+.28,z-s/2,.02,.03,Math.hypot(s,.3),steel,0,(i%2?1:-1)*Math.atan2(.3,s));
  }
  // The rail it runs on, and small ramp plates along the gutter.
  for(const d of [-.2,.2])box('metal',x+d,h((a+b)/2)-.008,(a+b)/2,.045,.02,a-b,dark,0,Math.atan2(h(b)-h(a),a-b));
  solid(x,(a+b)/2,.5,a-b);
}
// Loose concrete covers over the gutter in front of each vehicle gate.
function plates(W,n,s,u){
  const k=Math.round((s-n)/.82),l=(s-n)/k;
  for(let i=0;i<k;i++){
    const z=n+i*l,x=u+skew(z)+.05*Math.sin(i*4),y=(a,b)=>W.ground(a,b)+backLift(a,b)+.016;
    const p=[[x-.5,z+.03],[x-.5,z+l-.03],[x+.5,z+l-.03],[x+.5,z+.03]];
    W.buf('plain',x,z).quad(...p.map(([a,b])=>[a,y(a,b),b]),up,uv,W.lin(['#aaa79d','#9b988f','#b3b0a6'][i%3]));
    for(const v of [z,z+l-.03])floor(W,'plain',x-.5,x+.5,v,v+.03,(a,b)=>backLift(a,b)+.013,'#4d4b45');
  }
}
function boards(W,e,s){
  const {box,ground,solid}=W,board=(x,z,ry,w,h,c)=>{
    const y=ground(x,z)+bayLift+.08,sx=Math.sin(ry),cz=Math.cos(ry);
    box('metal',x,y+.24,z,w,h,.04,'#8f9494',ry,-.1);
    const put=(u,v,W2,H,col)=>box('plain',x+u*cz+.032*sx,y+.24+v,z-u*sx+.032*cz,W2,H,.014,col,ry,-.1);
    put(0,.03,w-.08,h-.06,c[0]);
    put(0,h*.66,w-.08,h*.26,c[1]);
    for(let i=0;i<4;i++)put((i%2?1:-1)*w*.21,h*(.12+.25*(i>>1)),w*.34,h*.19,c[2+i%2]);
    for(const k of [-1,1])box('metal',x+k*w*.46*cz-.1*sx,y-.08,z-k*w*.46*sx-.1*cz,.035,h+.3,.035,'#85898a',ry,.1);
    solid(x,z,w,.18,ry);
  };
  board(e+1.25,s-1.25,1.35,1.0,1.42,['#dfe8ef','#2a7fc4','#f0d9dd','#cfe1ee']);
  board(e+2.05,s+.85,1.85,.95,1.3,['#3f93cf','#1f5fa8','#9ccbe6','#e9e2a5']);
  clippedHedge(W,z=>e+.62,s-3.1,s+.3,.62,.95,green,.1);
  // Start of term, August 2022: fat steel bollards in a close group by a
  // drive with the same yellow box. Their place along the kerb is inferred.
  for(const [x,z] of [[404.16,-146.86],[404.2,-146.4],[404.15,-145.95],[404.18,-144.55]]){
    const u=x+skew(z),y=ground(u,z)+backLift(u,z)-.01,r=.122,n=W.compact?10:16;
    W.cyl('metal',u,y,z,r+.035,.022,'#8b8f90',n);
    W.cyl('metal',u,y,z,r,.79,'#c6cacb',n,r);
    W.cyl('metal',u,y+.79,z,r,.014,'#dfe2e2',n,r-.018);
    for(const h of [.44,.655])W.cyl('plain',u,y+h,z,r+.0025,.062,'#d3ea2c',n,r+.0025);
    solid(u,z,.25,.25);
  }
  // Flexible posts and cones guard the corner of the hatched box.
  for(const [x,z] of [[405.1,-140.9],[406.7,-140.6],[405.3,-160.5]]){
    const y=ground(x,z)+bayLift;
    W.cyl('plain',x,y,z,.05,.86,'#dd6a27',8);
    for(const h of [.3,.62])W.cyl('plain',x,y+h,z,.053,.08,'#f1b43b',8);
    W.cyl('plain',x,y,z,.11,.05,'#35322f',8);
  }
  for(const [x,z] of [[405.9,-140.7],[406.1,-160.6],[405.6,-161.1]]){
    const y=ground(x,z)+bayLift;
    box('plain',x,y,z,.4,.045,.4,'#2b2a29');
    W.cyl('plain',x,y+.045,z,.155,.24,'#c03a2e',10,.115);
    W.cyl('plain',x,y+.285,z,.115,.16,'#e9e7df',10,.085);
    W.cyl('plain',x,y+.445,z,.085,.25,'#c03a2e',10,.04);
  }
}
function hatching(W){
  const {ground,buf,lin}=W,n=gate.n-.2,s=-147.6,a=kerbX+.3,b=411.1,c=lin('#b8923c');
  const q=(u,v)=>{const x=u+skew(v);return [x,ground(x,v)+bayLift+.009,v]};
  const stroke=(u,v,U,V,w=.13)=>{
    const l=Math.hypot(U-u,V-v),x=(V-v)/l*w/2,z=-(U-u)/l*w/2;
    buf('plain',u,v).quad(q(u-x,v-z),q(U-x,V-z),q(U+x,V+z),q(u+x,v+z),up,uv,c);
  };
  for(const [u,v,U,V] of [[a,n,a,s],[b,s,b,n],[b,n,a,n],[a,s,b,s]])stroke(u,v,U,V,.17);
  const clip=(k,sgn)=>{
    // Lines u+sgn*v=k within the box.
    const at=v=>k-sgn*v,pts=[];
    for(const v of [n,s]){const u=at(v);if(u>=a&&u<=b)pts.push([u,v])}
    for(const u of [a,b]){const v=(k-u)*sgn;if(v>n&&v<s)pts.push([u,v])}
    if(pts.length>1){
      let [p,r]=pts;
      if(p[0]>r[0])[p,r]=[r,p];
      stroke(...p,...r);
    }
  };
  for(let i=-8;i<9;i++){clip(408+(n+s)/2+i*1.9,1);clip(408-(n+s)/2+i*1.9,-1)}
}

// ---- theatre and dock
export function theatreBack(W,t){
  const {box,buf,lin}=W,lo=t.lo,roof=lo+13.15,rim=lo+13.72,soffit=lo+4.72;
  const south=[382,-126],step=drum[0],north=[385.2,-172.1];
  const ring=[south,[386.35,-142.7],...drum,north];
  // White frame with recessed pale blue fields and one dark line above.
  for(let i=0;i+1<drum.length;i++){
    const a=drum[i],b=drum[i+1],n=Math.hypot(b[0]-a[0],b[1]-a[1]);
    panel(W,'plain',a,b,soffit,rim,white,1/3,[.86,.86,1,1]);
    const wide=i===1,f=along(a,b,.022,wide?.52:.4,wide?.52:.4);
    panel(W,'plain',...f,lo+6.05,lo+11.72,blue,1/3,[.93,.93,1,1]);
    panel(W,'plain',...along(a,b,.02),lo+12.72,lo+12.79,'#a5b2ba');
    // Short water marks below the coping and across the field.
    for(let j=0;j<9;j++){
      const u=n*(j+.35+.3*Math.sin(j*7+i))/9,h=.35+.55*Math.abs(Math.sin(j*3.7+i*2));
      const s=along(a,b,.027,u,n-u-.05-.06*(j%3));
      panel(W,'plain',...s,rim-.1-h,rim-.03,j%2?'#d3d3cd':'#dcdbd5');
    }
    if(wide)for(const u of [.14,n-.92]){
      const v=along(a,b,.05,u,n-u-.78);
      panel(W,'metal',...v,lo+11.1,lo+11.7,'#8b9295');
      for(let j=0;j<5;j++)panel(W,'metal',...along(a,b,.07,u+.05,n-u-.73),lo+11.15+j*.11,lo+11.2+j*.11,'#cfd4d4');
    }
  }
  // Lower south-east flank: pale blue between white uprights.
  const S=[south,ring[1]],L=Math.hypot(S[1][0]-S[0][0],S[1][1]-S[0][1]);
  panel(W,'plain',...along(...S,.06),lo-.7,lo+12.75,white,1/3,[.72,.72,1,1]);
  for(const [u,v] of [[4.1,8.1],[8.75,L-.35]])
    panel(W,'plain',...along(...S,.082,u,L-v),lo+.1,lo+11.6,'#bdd1e5',1/3,[.84,.84,1,1]);
  panel(W,'metal',...along(...S,.1,11,L-12.3),lo+5.1,lo+5.7,'#9aa1a3');
  for(let j=0;j<4;j++)panel(W,'metal',...along(...S,.12,11.05,L-12.25),lo+5.17+j*.13,lo+5.23+j*.13,'#dde0de');
  panel(W,'plain',ring[1],step,lo-.3,rim,white);
  panel(W,'plain',...along(...S),lo+12.7,rim-.4,white);
  // North flank faces the pool court.
  const N=[north,[380,-191]];
  panel(W,'plain',drum.at(-1),north,soffit,rim,white);
  panel(W,'plain',...along(...N,.04),lo+11.2,rim,white);
  panel(W,'plain',[361,-185],[361,-133.3],lo+11.3,rim,'#e2e1da');
  panel(W,'plain',[380,-191],[361,-185],lo+11.2,rim,white);
  panel(W,'plain',[362,-133.6],south,lo+11.2,rim-.4,white);
  for(const u of [3.2,11.6]){const q=along(...N,.1,u,19-u)[0];box('metal',q[0],lo-.4,q[1],.1,13.2,.1,'#c9cbc6',.26)}
  // Roof of the drum, inside its parapet.
  const R=buf('plain',375,-155),tone=lin('#77776f'),poly=[[361,-133.3],south,...ring.slice(1),[380,-191],[361,-185]];
  const hub=[372,-157];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    R.quad([hub[0],roof,hub[1]],[a[0],roof,a[1]],[b[0],roof,b[1]],[hub[0],roof,hub[1]],up,uv,tone);
    // Inner face of the parapet, for the views from the villas.
    if(i&&i<poly.length-1)panel(W,'plain',b,a,roof,i===1?rim-.4:rim,'#c6c5bd');
  }
  for(const [x,z,w,d] of [[370,-176,3.1,1.2],[374,-168,1.3,3.4],[379,-151,2.4,1.5],[372,-147,1.4,2.9],[376,-139,3,1.1]]){
    box('metal',x,roof,z,w,1.1,d,'#b6b9b4');box('metal',x,roof+1.1,z,w*.7,.08,d*.7,'#4e5557');
  }
  // Shadowed underside and the three round dock columns' beam line.
  const under=lin('#b9b9b2');
  const inner=[[385.25,-141.6],[387,-146.4],[387.45,-150.35],[383.2,-150.35],[383.2,-158.7],[387.55,-158.7],[387,-164.8],[385.9,-170.3],[385,-172]];
  const fan=(a,b,c,d)=>R.quad(...[a,d,c,b].map(([x,z])=>[x,soffit,z]),[0,-1,0],uv,under);
  fan(drum[0],drum[1],inner[2],inner[0]);
  fan(drum[1],drum[2],inner[5],inner[2]);
  fan(inner[2],inner[5],inner[4],inner[3]);
  fan(drum[2],drum[3],inner[6],inner[5]);
  fan(drum[3],drum[4],inner[7],inner[6]);
  box('plain',387.6,soffit-.42,(dock.n+dock.s)/2,.34,.42,dock.s-dock.n,'#e1dfd8');
  kitchenDock(W,lo,soffit);
  annexBlock(W,lo);annexCourt(W);
  steelStair(W,S,lo+4.02);
}
function kitchenDock(W,lo,soffit){
  const {box,ground,solid,fits,buf,lin}=W,{n,s,back,h}=dock,y=ground(390,-154)+.05,z=(n+s)/2,L=s-n,e=388.35;
  // Raised slab with a worn timber buffer, level with a van tailgate.
  box('plain',(back+e)/2,y-.3,z,e-back,h+.3,L,'#c9c6bc');
  box('plain',e+.03,y+h-.2,z,.1,.2,L-.1,'#5f4231');
  for(let i=0;i<5;i++)box('metal',e+.07,y+.42,n+.7+i*(L-1.4)/4,.1,.5,.2,'#24292a');
  solid((back+e)/2,z,e-back,L);
  for(const v of [n-.02,s+.02])box('plain',387.72,y-.2,v,.52,soffit-y+.2,.52,white);
  // Dark back wall, steel door, tiled dado and a strip lamp.
  const w=buf('plain',back+.02,z);
  w.quad([back+.02,y+h,s],[back+.02,y+h,n],[back+.02,soffit,n],[back+.02,soffit,s],[1,0,0],
    [[0,0],[L/3,0],[L/3,1],[0,1]],lin('#a7a8a2'),undefined,[.5,.5,.38,.38]);
  box('metal',back+.06,y+h,z+.35,.08,2.15,1.15,'#22282a');
  box('metal',back+.09,y+h+2.15,z+.35,.1,.08,1.35,'#767b79');
  for(const [v,c] of [[-2.9,'#90938d'],[2.7,'#8a8e88']])box('metal',back+.32,y+h,z+v,.55,1.75,.9,c);
  box('metal',back+.2,soffit-.35,z,.3,.06,2.4,'#e9e6d2');
  W.canopyLamps?.push({x:386.6,z,h:soffit-.05-ground(386.6,z)});
  W.canopyLamps?.push({x:388.9,z:-146.6,h:soffit-.05-ground(388.9,-146.6)});
  W.canopyLamps?.push({x:388.9,z:-164.2,h:soffit-.05-ground(388.9,-164.2)});
  // Kitchen crates. Red and white on the yard, yellow inside.
  const crate=(x,v,b,k,c,t=0)=>{for(let i=0;i<k;i++){
    box('plain',x,b+i*.255,v,.4,.235,.56,c,t+.05*Math.sin(i*9+v));
    box('plain',x,b+i*.255+.235,v,.34,.02,.5,'#4b4742',t+.05*Math.sin(i*9+v));
  }};
  const Y=y+h;
  crate(385,-151.6,Y,4,'#d9ab2c');crate(385,-152.25,Y,3,'#d9ab2c');crate(384.5,-152.9,Y,5,'#d9ab2c');
  crate(386.1,-151.5,Y,1,'#e2dfd5');crate(384.3,-157.8,Y,4,'#c8c4b8');
  crate(389.4,-160.2,y,6,'#c5352c');crate(389.4,-160.85,y,5,'#c5352c');crate(389.9,-161.5,y,4,'#ddd9ce');
  crate(389.35,-161.55,y,5,'#ddd9ce');crate(389.9,-160.3,y,2,'#2e5fa5');crate(389.95,-160.95,y,3,'#c5352c');
  solid(389.65,-160.85,1.1,2);
  // Outdoor units and a caged bulkhead lamp on the recessed piers.
  for(const [x,h,v] of [[387.1,2.35,-162.2],[386.75,3.1,-166],[387.35,3.2,-148.4]])
    fits?.push([3,x+.02,y+h,v,Math.PI/2+.12,1,1,[.8,.8,.76]]);
  for(const v of [-149.3,-159.6])box('metal',387.9,y+3.55,v,.2,.16,.22,'#e4e1d2');
  // Steps up to the dock from the south.
  for(let i=0;i<5;i++)box('plain',388.75,y-.05,-149.9+i*.3,.95,h-.05-i*.21,.3,'#b8b5ab');
  solid(388.75,-149.3,.95,1.5);
}
// Blank store beyond the dock, with a low loading canopy.
function annexBlock(W,lo){
  const {box,ground,solid}=W,{w,e,n,s}=annex,x=(w+e)/2,z=(n+s)/2,y=ground(e,z),t=lo+7.05;
  panel(W,'plain',[e,s],[e,n],y-.2,t,'#e8e9e8',1/3,[.72,.72,1,1]);
  panel(W,'plain',[w,s],[e,s],y-.2,t,'#e4e6e6',1/3,[.72,.72,1,1]);
  panel(W,'plain',[e,n],[w,n],y-.2,t,'#dfe2e4',1/3,[.72,.72,1,1]);
  box('plain',x,t-.35,z,e-w+.16,.35,s-n+.16,'#d8d6ce');
  box('plain',x,t-.001,z,e-w-.3,.012,s-n-.3,'#8b8a82');
  solid(x,z,e-w,s-n);
  for(const v of [s-.35,n+.45]){
    box('metal',e+.06,y-.1,v,.09,t-y-.1,.09,'#c7c6bf');
    for(let j=0;j<3;j++)box('metal',e+.07,y+.8+j*2.2,v,.12,.05,.2,'#8f918c');
  }
  box('metal',e+.35,y+3.55,s-2.4,1.5,.09,3.1,'#7b7467',0,0,-.13);
  for(const v of [s-3.7,s-1.1])box('metal',e+.45,y+3.1,v,.05,.06,1.1,'#5d6160',Math.PI/2,0,0);
  box('metal',e+.03,y+.02,s-2.4,.06,2.35,1.5,'#9fb0b3');
  box('metal',e+.05,y+2.37,s-2.4,.08,.09,1.7,'#6f7674');
  W.canopyLamps?.push({x:e+.6,z:s-2.4,h:3.38});
}
// Small service court between the store and the pool plant: a lean-to, a
// pair of doors and stacked bins. Only its roofs show in the overheads.
function annexCourt(W){
  const {box,ground,solid}=W,{w,e,n}=annex,y=ground(390,n-1)+.05;
  floor(W,'lane',386,394.2,-190.8,n+.02,.05,'#b3b0a8');
  box('metal',(w+e)/2-.4,y+2.75,n-1.2,5.6,.07,2.6,'#8ba0a8',0,-.1);
  for(const x of [387.3,392.3])box('metal',x,y,n-2.35,.07,2.66,.07,'#6c7473');
  for(const x of [388.2,391.1]){box('metal',x,y,n-.03,1.05,2.15,.06,'#8796a0');box('metal',x,y+2.15,n-.05,1.2,.08,.09,'#5f6868')}
  for(const [x,c] of [[389.4,'#2f6845'],[390.05,'#2f6845'],[392.9,'#3b3f40']]){
    box('plain',x,y+.06,n-.42,.55,.86,.55,c);box('plain',x,y+.92,n-.42,.6,.07,.6,c);solid(x,n-.42,.6,.6);
  }
  for(const x of [387.3,392.3])solid(x,n-2.35,.1,.1);
  W.canopyLamps?.push({x:389.7,z:n-.8,h:2.66});
}
// The escape stair drops north along the flank, with a pale green guard.
function steelStair(W,S,top){
  const {ground,box,walls}=W,n=24,tread=.27;
  const L=Math.hypot(S[1][0]-S[0][0],S[1][1]-S[0][1]),dx=(S[1][0]-S[0][0])/L,dz=(S[1][1]-S[0][1])/L;
  const at=(u,d)=>[S[0][0]+dx*u-dz*d,S[0][1]+dz*u+dx*d],yaw=-Math.atan2(dz,dx);
  const foot=ground(...at(9.8,1)),rise=(top-foot)/n,rail='#b8d3cb';
  const slab=(u,d,y,l,h,w,c,m='plain')=>{const [x,z]=at(u,d);box(m,x,y,z,l,h,w,c,yaw)};
  slab(2.35,.74,top-.16,2.3,.16,1.3,'#d5d3ca');
  slab(1.7,.12,top,1.05,2.1,.07,'#5b6d72','metal');
  for(let i=0;i<n-1;i++){
    const u=3.5+tread*(i+.5),y=top-rise*(i+1);
    slab(u,.74,y-.05,tread+.03,.05,1.2,'#c4c2b9');
    slab(u-tread/2,.74,y,.02,rise,1.2,'#a9a79e');
  }
  // Sloping stringers and two rails, drawn as thin bars.
  const run=tread*(n-1),len=Math.hypot(run,top-foot-rise),pitch=Math.atan2(top-rise-foot,run),m=3.5+run/2;
  for(const [d,h,t,w] of [[.12,-.3,.3,.05],[1.36,-.3,.3,.05],[1.36,.94,.05,.05],[1.36,.52,.035,.035]]){
    const [x,z]=at(m,d);
    box('metal',x,(top+foot)/2+h,z,len,t,w,rail,yaw,0,-pitch);
  }
  for(let i=0;i<=8;i++)slab(3.5+run*i/8,1.36,top-(top-foot-rise)*i/8-.1,.035,1.06,.035,rail,'metal');
  for(const h of [.5,.95]){slab(2.35,1.36,top+h,2.3,.045,.045,rail,'metal');slab(1.2,.74,top+h,.045,.045,1.24,rail,'metal')}
  for(const u of [1.25,2.3,3.4])slab(u,1.36,top,.04,1,.04,rail,'metal');
  for(const u of [1.35,3.35])slab(u,1.28,foot-.1,.14,top-foot-.06,.14,'#d5d3ca');
  const a=at(1.2,1.42),b=at(3.5+run,1.42),c=at(3.5+run,.05);
  walls.push([...a,...b],[...b,...c],[...at(1.2,.05),...a]);
}

// ---- pump room in the trees and the two lane lamps
function pumpRoom(W){
  const {box,ground,solid,buf,fits}=W,{w,e,n,s}=pumps,x=(w+e)/2,z=(n+s)/2,y=ground(x,z);
  box('plain',x,y-.3,z,e-w,3.75,s-n,white);
  box('plain',x,y+3.42,z,e-w+1.1,.16,s-n+1.1,'#dfddd4');
  box('plain',x,y+3.58,z,e-w+.7,.1,s-n+.7,'#8f8d84');
  solid(x,z,e-w,s-n);
  const glass=buf('foyer',e,z);
  for(const v of [-1.85,.15,1.95]){
    const c=z+v,X=e+.03;
    glass.quad([X,y+1.95,c+.58],[X,y+1.95,c-.58],[X,y+2.95,c-.58],[X,y+2.95,c+.58],[1,0,0],uv,[.34,.4,.4]);
    for(const h of [1.92,2.42,2.93])box('metal',X+.02,y+h,c,.05,.045,1.24,'#dfe2df');
    for(const d of [-.6,.6])box('metal',X+.02,y+1.92,c+d,.05,1.05,.045,'#dfe2df');
    if(v<1)for(let j=0;j<7;j++)box('metal',X+.03,y+.75+j*.125,c,.07,.05,1.1,'#d3d6d3',0,0,.5);
  }
  panel(W,'foyer',[x-.55,s+.02],[x+.5,s+.02],y,y+2.1,'#68716f',1);
  fits?.push([3,e+.02,y+1.0,z+1.95,Math.PI/2,1,1,[.82,.82,.77]]);
  box('metal',e+.05,y-.1,s-.25,.08,3.5,.08,'#b9b7ae');
}
function cctv(W,x,z,h=5.2){
  const {ground,box,cyl,solid}=W,y=ground(x,z)+bayLift+.06;
  cyl('metal',x,y-.1,z,.075,h,'#9aa2a4',8,.06);
  box('metal',x,y+h-.35,z-.65,.055,.055,1.35,'#9aa2a4');
  for(const d of [-.55,-1.2]){box('metal',x+.05,y+h-.25,z+d,.13,.12,.32,'#d4d8d8',.5*Math.sign(d+.8));}
  box('metal',x+.02,y+1.9,z+.16,.28,.46,.2,'#c2c7c5');
  solid(x,z,.15,.15);
}
function roadSigns(W){
  const {ground,box,sign,solid}=W,x=404.05+skew(-173),z=-173,y=ground(x,z)+bayLift;
  for(const d of [-.52,.52])box('metal',x+d,y,z,.055,2.75,.055,'#2b6a50');
  box('metal',x,y+1.72,z,1.02,.86,.035,'#1f5e47');
  for(const s of [-1,1])sign(['学校路段','车辆慢行'],x,y+2.15,z+s*.021,s>0?0:Math.PI,.96,.78,
    {streetPlate:true,bg:'#1f5e47',fg:'#eef3ea',fill:.82,glow:.03});
  solid(x,z,1.1,.08);
  const X=403.9+skew(-176),Z=-176.3,Y=ground(X,Z)+bayLift;
  box('metal',X,Y,Z,.05,2.5,.05,'#2b6a50');
  const t=W.buf('plain',X,Z),c=W.lin('#dca42d'),q=W.lin('#2e2a22');
  for(const s of [-1,1]){
    const p=(u,v,d)=>[X+u*s,Y+v,Z+s*(.03+d)];
    t.quad(p(-.4,1.9,0),p(.4,1.9,0),p(.02,2.58,0),p(-.02,2.58,0),[0,0,s],uv,c);
    t.quad(p(-.07,2,.004),p(.07,2,.004),p(.05,2.28,.004),p(-.05,2.28,.004),[0,0,s],uv,q);
  }
}

// ---- kindergarten gate, old terrace and parcel lockers
function nurseryGate(W){
  const {ground,buf,lin,box,walls}=W,{n,s}=nursery,x=nursery.x+skew(-64),m=(n+s)/2;
  for(const [a,b] of [[n,m-.03],[m+.03,s]]){
    const y=ground(x,a)+backLift(x,a+.1)+.07,c=(a+b)/2,l=b-a;
    buf('rail',x,c).quad([x,y,b],[x,y,a],[x,y+2.02,a],[x,y+2.02,b],[1,0,0],[[0,0],[l*.9,0],[l*.9,1],[0,1]],lin('#1d2b28'));
    for(const h of [0,.95,1.98])box('metal',x,y+h,c,.055,.06,l,'#1d2b28');
    for(const z of [a+.03,b-.03])box('metal',x,y-.03,z,.075,2.08,.075,'#1d2b28');
  }
  walls.push([x,n,x,s]);
}
// Tall glazed ground floor below teal spandrels, with plain white piers that
// hold one tiny window each. Read from five street views through the trees.
function nurseryWall(W,t){
  const E=studyWindows(W,.3),{lo,top}=t,{box,fits}=W,frame='#d9dedb',teal='#2b9390';
  const wall=(line,a,b)=>{
    // The plan leans a little, so every bay takes its own offset.
    let x=line((a+b)/2);
    // z runs from the south end to the north end.
    const glass=E.buf('foyer',x,(a+b)/2),bars=W.buf('metal',x,(a+b)/2),plain=W.buf('plain',x,(a+b)/2);
    const face=(B,d,z,Z,y,Y,c,s=1/3)=>B.quad([x+d,y,z],[x+d,y,Z],[x+d,Y,Z],[x+d,Y,z],[1,0,0],
      [[0,0],[(z-Z)*s,0],[(z-Z)*s,(Y-y)*s],[0,(Y-y)*s]],W.lin(c));
    const window=(z,w,y,h,cols,rows)=>{
      glass.quad([x+.05,y,z+w/2],[x+.05,y,z-w/2],[x+.05,y+h,z-w/2],[x+.05,y+h,z+w/2],[1,0,0],uv,[.6,.7,.7]);
      for(let i=0;i<=cols;i++){const v=z+w*(i/cols-.5);face(bars,.085,v+.024,v-.024,y,y+h,frame)}
      for(let i=0;i<=rows;i++)face(bars,.09,z+w/2,z-w/2,y+h*i/rows-.022,y+h*i/rows+.022,frame);
      box('plain',x+.09,y-.11,z,.24,.09,w+.2,'#d5d5cd');
    };
    const n=Math.max(1,Math.round((a-b)/7.45)),s=(a-b)/n;
    for(let i=0;i<n;i++){
      const q=a-i*s,g=q-s*.3,w=3.55,p=q-s*.79;
      x=line(q-s/2)+.045;
      if(x<390&&i===n-1){
        // End bay: one low strip window behind a steel stair, no teal.
        window(q-s*.5,4.5,lo+.95,1.5,5,1);window(g,2.5,lo+6.05,1.6,3,2);window(g,2.5,lo+9.05,1.55,3,2);
        box('plain',x+.07,lo+5.55,(q-s+q)/2,.14,.2,s,'#f1efe9');
        box('plain',x+.07,lo-.5,q-s*.06,.14,top-lo+.35,.42,'#f1efe9');
        W.canopyLamps?.push({x:x+.5,z:q-.5,h:lo+3.5-W.ground(x+.5,q-.5)});
        steelStair(W,[[x,q+.7],[x,q-12]],lo+3.72);
        continue;
      }
      window(g,w,lo+.55,3.45,5,4);
      // The teal field carries a slight shade under its projecting sill.
      plain.quad([x+.07,lo+4.14,g+w/2],[x+.07,lo+4.14,g-w/2],[x+.07,lo+5.72,g-w/2],[x+.07,lo+5.72,g+w/2],
        [1,0,0],uv,W.lin(teal),undefined,[1,1,.82,.82]);
      window(g,w,lo+5.86,1.62,4,2);
      window(g,w,lo+9.0,1.55,4,2);
      for(const f of [1.9,5.95,9.1])window(p,.62,lo+f,.72,2,2);
      box('plain',x+.07,lo-.5,q-s*.06,.14,top-lo+.35,.42,'#f1efe9');
      box('plain',x+.07,lo-.5,q-s*.54,.14,top-lo+.35,.42,'#f1efe9');
      if(i%3===1)fits?.push([3,x+.02,lo+4.55,p,Math.PI/2,1,1,[.84,.85,.81]]);
      if(i%2)box('metal',x+.07,lo-.5,q-s*.97,.09,top-lo,.09,'#cfd1cb');
    }
    x=line((a+b)/2)+.1;
    box('plain',x+.05,lo+8.28,(a+b)/2,.1,.14,a-b,'#d8d7cf');
    box('plain',x+.56,top-.34,(a+b)/2,1.5,.2,a-b+.6,'#eceae3',0,0,.09);
  };
  wall(z=>385.9+.2*(z+79)/52.7,-26.5,-78.9);wall(z=>393.5+.1*(z+26.4)/17.4,-9.1,-26.3);
  panel(W,'plain',[393.55,-26.48],[386.1,-26.38],lo+.1,top,'#eceae4');
}
function oldTerrace(W){
  const {ground,box,buf,lin,walls,solid}=W,{n,s,back,front,h}=terrace,o=skew(15);
  const y=(x,z)=>ground(x,z)+bayLift;
  // Tiled slab left from a cleared shop front, entered by three steps.
  for(let z=n;z<s-.01;z+=3.55){
    const Z=Math.min(s,z+3.55),c=(z+Z)/2,a=back+o,b=front+o;
    const p=[[a,z],[a,Z],[b,Z],[b,z]];
    buf('pave',a,z).quad(...p.map(([u,v])=>[u,y(u,v)+h,v]),up,p.map(([u,v])=>[u*.45,v*.45]),lin('#cfccc4'));
    for(let i=0;i<3;i++){
      const x=b+.085+.17*i;
      box('plain',x,y(x,c)-.25,c,.17,h*(3-i)/3.02+.25,Z-z,i%2?'#a8a59b':'#b5b2a8');
    }
  }
  for(const z of [n,s])box('plain',(back+front)/2+o,y(402,z)-.4,z,front-back,h+.4,.16,'#aaa79d');
  // Cream ribbed hoarding along the back.
  const x=back+o+.1,b=buf('metal',x,15),base=y(x,15)+h;
  const end=19.1;
  for(let z=n+.1,i=0;z<end-.1;z+=.38,i++){
    const Z=z+.27,Q=z+.38,c=lin(i%7===3?'#d2c594':'#dccf9f'),d=lin('#a99c70');
    b.quad([x+.045,base,Z],[x+.045,base,z],[x+.045,base+1.95,z],[x+.045,base+1.95,Z],[1,0,0],uv,c);
    b.quad([x,base,Q],[x+.045,base,Z],[x+.045,base+1.95,Z],[x,base+1.95,Q],[.9,0,.4],uv,d);
  }
  box('metal',x+.02,base+1.95,(n+end)/2,.09,.06,end-n,'#c9bd90');
  walls.push([x,n,x,end],[x,n,front+o-.05,n],[x,s,front+o-.05,s]);
  // Orange lockers on the same slab, drawn as one cabinet with seams.
  const X=back+o+1.35,z0=19.3,z1=24.9,Y=y(X,22)+h,face=buf('metal',X,22),orange='#cf5d22';
  box('metal',X-.3,Y,(z0+z1)/2,.6,2.16,z1-z0,orange);
  solid(X-.3,(z0+z1)/2,.62,z1-z0);
  const mark=(a,c,b2,d,col)=>face.quad([X+.006,Y+b2,c],[X+.006,Y+b2,a],[X+.006,Y+d,a],[X+.006,Y+d,c],[1,0,0],uv,lin(col));
  for(let i=1;i<12;i++)mark(z0+i*(z1-z0)/12-.008,z0+i*(z1-z0)/12+.008,.08,2.1,'#7c3715');
  for(let j=1;j<9;j++)mark(z0+.06,z1-.06,.08+j*.225,.092+j*.225,'#8e4019');
  mark(z1-1.3,z1-.72,1.1,1.55,'#1b2226');mark(z1-1.2,z1-.82,1.62,1.75,'#e8e4da');
  // Four bins and a length of barrier left by the hoarding.
  for(const [z,c] of [[12.1,'#2d6a42'],[12.75,'#2d6a42'],[13.5,'#27598d'],[14.15,'#27598d']]){
    const q=x+.62,g=y(q,z)+h;
    box('plain',q,g+.07,z,.52,.83,.5,c);box('plain',q,g+.9,z,.58,.07,.54,c);solid(q,z,.55,.5);
  }
  W.canopyLamps?.push({x:X+.25,z:22.1,h:bayLift+h+2.2});
}

// A parked car under a silver sheet. Several stood here in 2017.
function shroud(W,x,z){
  const yaw=-Math.PI*.243,f=[Math.sin(yaw),Math.cos(yaw)],y=W.ground(x,z)+bayLift,c=W.lin('#a3a8ab');
  const B=W.buf('metal',x,z),S=[[-2.3,.62,.72],[-2.05,1,.84],[-1.15,1.38,.8],[.35,1.43,.8],[1.25,1.02,.86],[2.1,.86,.84],[2.32,.5,.72]];
  const at=(u,v,h)=>[x+f[0]*u+f[1]*v,y+h,z+f[1]*u-f[0]*v];
  const side=(s,n)=>[f[1]*s*n,.25,-f[0]*s*n];
  for(let i=0;i+1<S.length;i++){
    const [u,h,w]=S[i],[U,H,Q]=S[i+1],e=Math.hypot(U-u,H-h),k=-(H-h)/e;
    B.quad(at(u,-w*.8,h),at(U,-Q*.8,H),at(U,Q*.8,H),at(u,w*.8,h),[f[0]*k,(U-u)/e,f[1]*k],uv,c);
    for(const s of [-1,1]){
      const p=[at(u,s*w*1.06,.14),at(U,s*Q*1.06,.14),at(U,s*Q*.8,H),at(u,s*w*.8,h)];
      B.quad(...s<0?p:[p[1],p[0],p[3],p[2]],side(s,1),uv,c,undefined,[.7,.7,1,1]);
    }
  }
  for(const s of [-1,1]){
    const [u,h,w]=S[s<0?0:S.length-1],p=[at(u,-w*1.06,.14),at(u,w*1.06,.14),at(u,w*.8,h),at(u,-w*.8,h)];
    B.quad(...s>0?p:[p[1],p[0],p[3],p[2]],[f[0]*s,0,f[1]*s],uv,c,undefined,[.7,.7,1,1]);
  }
  W.solid(x,z,1.75,4.6,yaw);
}

export function schoolBack(W){
  const t=W.tops.find(t=>t.academy===5777),items=[];
  if(!W.D?.academy||!t)return items;
  bays(W);hatching(W);paving(W);
  runs().forEach(([a,b],i)=>beltRow(W,a,b,i*17));
  gatehouse(W);theatreBack(W,t);pumpRoom(W);roadSigns(W);plates(W,gate.n+.3,-150,403.9);plates(W,nursery.n+.6,nursery.s-.6,403.6);
  const nurseryBlock=W.tops.find(t=>t.academy===767);
  if(nurseryBlock)nurseryWall(W,nurseryBlock);
  nurseryGate(W);oldTerrace(W);
  cctv(W,404.1+skew(-106),-106);cctv(W,404.15,3.1,5.6);cctv(W,404+skew(-236),-236);
  // The belt. Crowns meet over the fence and hide most of the lane.
  const clear=z=>z>gate.n-2.2&&z<gate.booth[1]+1.6||z>nursery.n-2.4&&z<nursery.s+2.4||z>terrace.n-1&&z<terrace.s+.6;
  for(let z=northEnd+2.2,i=0;z<southEnd-3;z+=4.35,i++){
    const v=z+.8*Math.sin(i*2.3);
    if(clear(v))continue;
    const s=1.04+.13*Math.sin(i*1.71);
    const edge=(lane(v)?.[1]??0)+.45;
    items.push({x:Math.max(edge,fenceX+skew(v)-1.15-.35*Math.sin(i*3.1)),z:v,k:0,crown:i%3?0:1,s,
      stretch:(1.32+.13*Math.cos(i*2.9))/s,azimuth:i*2.4,c:[.6+.07*Math.sin(i),.74+.06*Math.cos(i*1.3),.5],lift:.12});
  }
  items.push({x:390.1,z:-74.6,k:0,crown:1,s:.82,stretch:1.05,azimuth:1.2,c:[.55,.66,.5],lift:.1});
  // Angled parking: most noses face the hedge, a few point out.
  const light=[.83,.82,.79],cars=[ink,light,light,silver,ink,[.022,.051,.135],[.39,.04,.045],light,[.16,.1,.08],silver];
  let n=0;
  for(let z=northEnd+5.4,i=0;z<southEnd-4;z+=3.45,i++){
    if(!openBay(z+.5)||!openBay(z-4.4)||!openBay(z-6)||(i*7+(i>>2)*3)%5>1){
      if((i===18||i===47)&&openBay(z+.5)&&openBay(z-4.4)&&openBay(z-6))shroud(W,kerbX+2.4+skew(z-3.77),z-3.77);
      continue;
    }
    const c=z-2.05-1.72,x=kerbX+2.4+skew(c),out=(i*5)%7<2;
    items.push({x,z:c,k:4,s:out?Math.PI*.757:-Math.PI*.243+.03*Math.sin(i*9),c:cars[(n++*7+i)%10],parkModel:parkedMix[i*7%parkedMix.length]});
  }
  return items;
}
const ink=[.017,.021,.028],silver=[.55,.58,.61];
