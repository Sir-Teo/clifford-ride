// 迎风阁 and 倚云居 garden courts. First contour is the existing mapped
// water area (world.areas[143]). Other shores, steps and relative levels
// are estimates from overhead imagery and photographs of the gardens.
import * as T from './lib/three.module.min.js';

const tau=Math.PI*2,clamp=t=>Math.max(0,Math.min(1,t));
const mix=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)];
const distance=([x,z],[X,Z])=>Math.hypot(X-x,Z-z);
const smooth=p=>p.flatMap((a,i)=>[.2,.8].map(t=>mix(a,p[(i+1)%p.length],t)));
const frame=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)];
const crossing=frame(-1118,519,-.29);
const bridgeV=(x,z)=>(x+1118)*Math.sin(.29)+(z-519)*Math.cos(.29);

export const breezePools=[
  [[-1078,328.8],[-1074.5,326.2],[-1070.2,325.4],[-1066,326.6],[-1062.7,329.4],
   [-1060.9,333.4],[-1061.1,337.7],[-1063.2,341.6],[-1060.4,345.4],[-1059.2,349.9],
   [-1059.8,354.5],[-1062,358.6],[-1062.1,363.2],[-1059.2,367],[-1054.7,368.2],
   [-1050.4,366.3],[-1048,362.4],[-1043.7,358.7],[-1038.4,356.7],[-1032.7,356.8],
   [-1027.4,358.8],[-1023.1,362.5],[-1017.5,365.5],[-1011.2,365.9],[-1005.2,363.5],
   [-1000.9,358.9],[-998.8,352.9],[-1000.5,318.3],[-1031.7,301.6],[-1075.5,300.8],
   [-1080.3,302.4],[-1084.3,305.5],[-1087.1,309.7],[-1088.2,321.7],[-1085.3,328],
   [-1080,332.5]],
  smooth(smooth([[-1139.8,468.7],[-1124.3,470.3],[-1119.4,477],[-1117.2,487.3],
    [-1109.7,500.5],crossing(7.5,-1.1),crossing(-7.5,-1.1),[-1132.4,507.6],
    [-1132.4,498.9],[-1140.4,490.5],[-1133.7,477.7]])),
  smooth(smooth([crossing(-7.1,1.1),crossing(7.1,1.1),[-1106.2,527.5],
    [-1100.7,542],[-1096.5,551],[-1108,555.7],[-1109.8,564],[-1107,572],
    [-1118.5,574.2],[-1122,569.4],[-1122.3,559.1],[-1115.2,547.8],[-1123.3,536.2]])),
  smooth([[-1088,340.5],[-1078,339],[-1073,344.5],[-1064.8,343.8],[-1060.2,350],
    [-1062,356.5],[-1068,361],[-1081,359],[-1089,352]])
];

// Only displace the submerged grid and its immediate rim. Retain terrain
// triangles under the two ring roads and the existing tower plinths.
const levels=[31.62,29.63,31.5,31.62];
const cut=[
  [296,-1090,-1066,31],[308,-1090,-1018,31],[320,-1090,-994,31],
  [332,-1090,-994,31],[344,-1090,-994,31],[356,-1090,-994,31],[368,-1090,-994,31],
  [464,-1138,-1126,29.1],[476,-1138,-1126,29.1],[488,-1150,-1126,29.1],
  [500,-1138,-1126,29.1],[512,-1126,-1126,29.1],[524,-1126,-1114,29.25],
  [536,-1126,-1114,30.9],[548,-1126,-1114,30.9],[560,-1126,-1102,30.9],
  [572,-1126,-1102,30.9],[584,-1126,-1102,31.6]
];
export function breezeBasin({H,nx,nz,step},box){
  if(step!==12)return;
  for(const [z,left,right,h] of cut){
    const j=(z-box[2])/step;
    if(j<0||j>=nz||!Number.isInteger(j))continue;
    for(let x=left;x<=right;x+=step){
      const i=(x-box[0])/step;
      if(i>=0&&i<nx&&Number.isInteger(i))H[j*nx+i]=h;
    }
  }
}

function on(r,x,z,extra=0){
  let hit=false;
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
    if(!extra)continue;
    const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((x-a-t*dx)**2+(z-b-t*dz)**2<=extra*extra)return true;
  }
  return hit;
}
function normals(r){
  const edges=r.map(([x,z],i)=>{
    const [X,Z]=r[(i+1)%r.length],len=Math.hypot(X-x,Z-z);
    return [(Z-z)/len,(x-X)/len];
  });
  return r.map(([x,z],i)=>{
    const [u,v]=edges[i],[a,b]=edges[(i+r.length-1)%r.length],w=1+u*a+v*b;
    return d=>[x+(a+u)*d/w,z+(b+v)*d/w];
  });
}

const outline=(p,w,d)=>[p(-w,-d),p(w,-d),p(w,d),p(-w,d)];
const circle=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(tau*i/n),z+r*Math.sin(tau*i/n)]);
const neck=outline(frame(-1084.4,335.5,-.05),7.2,2.89);
const plaza=outline(frame(-1091.4,335.5,0),3.9,9.2);
const island=circle(-1070.3,335,9.28);
const southern=circle(-1105.3,562.5,5.25);
const bridge=outline(crossing,10.9,1.98);
const gazebos=[
  {p:frame(-1009,326,.04),a:.04,dir:1,i:0},
  {p:frame(-1120.7,532,-.075),a:-.075,dir:-1,i:2}
];
const flags=[
  [island,neck,plaza], [bridge], [southern,bridge], []
];
for(const g of gazebos){
  const {p,dir}=g;
  flags[g.i].push(outline(p,4.6,4.6),[p(0,-1.9),p(dir*9.4,-1.9),p(dir*9.4,1.9),p(0,1.9)]);
}
const rings=breezePools.map((p,i)=>i?p:[...p].reverse());
const rims=rings.map(normals);
const widths=rings.map((p,i)=>p.map(([x,z])=>{
  if(i===3)return x>-1065?.36:1.03;
  if(i===0&&x<-1058&&z>=325&&z<359)return .55;
  if(i===1||i===2)return Math.abs(bridgeV(x,z))<3?.72:1.95;
  return 2.2;
}));
const decks=rims.map((r,i)=>r.map((f,j)=>f(widths[i][j])));
const inCourt=(x,z)=>x>-1113&&x<-984&&z>291&&z<378||x>-1159&&x<-1087&&z>454&&z<591;
const paved=(i,x,z,r)=>on(decks[i],x,z,r)||flags[i].some(p=>on(p,x,z,r));
const deckY=(i,x,z)=>levels[i]+.34+(i===1?1.87*clamp((bridgeV(x,z)+16)/13):0);

// The separate brick promenade follows grade. Two connecting arms take
// up the difference to the level bridge and western tree court.
const promenade=[[-1149,465],[-1144.5,477],[-1146.3,489],[-1141,498],
  [-1137.2,507],[-1135.9,524.35],[-1135.2,533],[-1133.8,547],[-1129.2,559],[-1129.2,574]];
const stepping=[[-1129.2,574],[-1125,578],[-1118,579.5],[-1108,579],[-1102,574],[-1100,568],[-1100.15,562.5]];
const tracks=[
  ...promenade.slice(1).map((b,i)=>[promenade[i],b,1.59]),
  [promenade[5],crossing(-10.74,0),1.48,31.89,13],
  [[-1099.7,516.18],crossing(10.74,0),1.48,31.89,24],
  [[-1111,335.5],[-1095.15,335.5],2,32.025],
  [[-1135.2,533],gazebos[1].p(-9.35,0),1.5,31.905,10],
  ...stepping.slice(1).map((b,i)=>[stepping[i],b,.71,null,0,true])
];
function pathY([a,b,w,target,stairs],x,z,t,ground){
  if(!target)return ground(x,z)+.13;
  if(stairs)t=Math.min(1,(Math.floor(t*stairs)+1)/stairs);
  return (ground(...a)+.13)*(1-t)+target*t;
}
export function breezeLift(x,z,ground){
  if(!inCourt(x,z))return 0;
  const g=ground(x,z);
  let y=g;
  for(const [i,p] of flags.entries()){
    if(on(decks[i],x,z))y=Math.max(y,deckY(i,x,z));
    if(p.some(q=>on(q,x,z)))y=Math.max(y,on(bridge,x,z)?31.89:levels[i]+.405);
  }
  for(const line of tracks){
    const [a,b,w]=line,d=distance(a,b);
    const t=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(d*d);
    if(t>=0&&t<=1&&distance([x,z],mix(a,b,t))<w)y=Math.max(y,pathY(line,x,z,t,ground));
  }
  return y-g;
}

function besidePath(x,z,r){
  return tracks.some(([a,b,w])=>{
    const t=clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/distance(a,b)**2);
    return distance([x,z],mix(a,b,t))<w+r;
  });
}
export function breezeBlocked({x,z,k,s}){
  if(k>=3||!inCourt(x,z))return false;
  const r=k===2?1.25:Math.min(4.2,2.8*(s||1));
  return besidePath(x,z,r)||decks.some((_,i)=>paved(i,x,z,r+1.6));
}

const plants=[
  {x:-1070.3,z:335,k:0,s:1.35,y:levels[0]+.87},
  {x:-1105.3,z:562.5,k:0,s:1.01,y:levels[2]+.87}
];
for(const [i,r] of rims.entries()){
  for(let j=0;j<r.length;j++){
    const palm=(i===0?j%2===0:j%4===1);
    const [x,z]=r[j](widths[i][j]+(palm?2.32:1.82));
    for(const dx of (palm?[0,-.8,.68]:[-.39,.49])){
      const u=x+dx,k=dx?2:1,e=dx?.84:1.65;
      if(!inCourt(u,z)||besidePath(u,z,e)||decks.some((_,n)=>paved(n,u,z,e)))continue;
      if(k===1&&plants.some(t=>t.k===1&&distance([t.x,t.z],[u,z])<4))continue;
      const c=j%6===3?[1.82,.82,.68]:[.9,1.26,.72];
      plants.push({x:u,z,k,s:(dx?.77:1.04)+.15*Math.sin(i+j+dx),...(dx?{c}:{})});
    }
  }
}
export const breezePlants=()=>plants;

const stone='#c5b99e',ash='#968d80',iron='#333940',cream='#eee8d5',red='#a96556';
function tools(env){
  const {buf,walls,lin,box,cyl}=env;
  function bar(a,b,y,w,h,c,m='white',Y=y){
    const d=distance(a,b),[x,z]=mix(a,b,.5);
    box(m,x,(y+Y-h)/2,z,Math.hypot(d,Y-y)+.004,h,w,c,
      Math.atan2(a[1]-b[1],b[0]-a[0]),0,Math.atan2(Y-y,d));
  }
  function flat(r,y,c,m='pave'){
    const b=buf(m,...r[0]),k=b.nv,color=lin(c);
    for(const [x,z] of r)b.v(x,y,z,0,1,0,x*.35,z*.35,...color);
    for(const t of T.ShapeUtils.triangulateShape(r.map(q=>new T.Vector2(...q)),[]))b.tri(...t.map(i=>i+k));
  }
  function face(p,y,c,n=[0,1,0],m='pave'){
    const heights=Array.isArray(y)?y:[y,y,y,y];
    const q=p.map(([x,z],j)=>[x,heights[j],z]);
    buf(m,...p[0]).quad(...q,n,p.map(([x,z],j)=>[n[1]?x*.4:(x+z)*.41,n[1]?z*.4:heights[j]*.43]),lin(c));
  }
  function skirt(a,b,y,Y,low,c){
    const d=distance(a,b);
    face([a,b,b,a],[y,Y,low,low],c,[(b[1]-a[1])/d,0,(a[0]-b[0])/d]);
  }
  function chain(a,b,y,Y=y,step=2.45,cap=true){
    const n=Math.max(1,Math.round(distance(a,b)/step));
    walls.push([...a,...b]);
    for(let k=0;k<=n;k++){
      const [x,z]=mix(a,b,k/n),h=y+(Y-y)*k/n;
      if(k<n||cap){
        cyl('white',x,h-.025,z,.145,.93,stone,8,.136);
        cyl('white',x,h+.905,z,.15,.061,cream,8);
      }
      if(k===n)break;
      for(let j=0;j<4;j++){
        const l=(k+j/4)/n,r=(k+(j+1)/4)/n;
        const H=(u,t)=>y+(Y-y)*u+.778-.195*Math.sin(Math.PI*t/4);
        bar(mix(a,b,l),mix(a,b,r),H(l,j),.034,.034,iron,'metal',H(r,j+1));
      }
    }
  }
  return {...env,bar,face,flat,skirt,chain};
}

function shore(e,i){
  const {flat,skirt,face,ground,chain,walls,bar,cyl}=e;
  const p=rings[i],level=levels[i],edge=decks[i];
  flat(breezePools[i],level,['#68b3bf','#5b9fb9','#56a3b9','#70b7cd'][i],'yueWater');
  for(let j=0;j<p.length;j++){
    const k=(j+1)%p.length,a=p[j],b=p[k],A=edge[j],B=edge[k];
    const y=deckY(i,...a),Y=deckY(i,...b);
    const c=rims[i][j](.29),d=rims[i][k](.29);
    skirt(b,a,Y,y,level-.13,'#798b8f');
    face([a,b,d,c],[y+.019,Y+.019,Y+.019,y+.019],cream);
    face([c,d,B,A],[y,Y,deckY(i,...B),deckY(i,...A)],i===3?'#b89785':'#d1c8af');
    const low=Math.min(ground(...A),ground(...B),ground(...mix(A,B,.5)))-.49;
    skirt(A,B,deckY(i,...A),deckY(i,...B),low,'#948f82');
    // Skip runs beneath the timber crossing, pavilion and its shore access.
    const count=Math.ceil(distance(a,b)/2.55);
    for(let l=0;l<count;l++){
      const u=mix(a,b,l/count),v=mix(a,b,(l+1)/count),mid=mix(u,v,.5);
      if(flags[i].some(q=>on(q,...mid,.3)))continue;
      if(i===0&&distance(mid,[-1070.3,335])<10.25)continue;
      if(i===3||i===0&&mid[0]<-1059&&mid[1]>342&&mid[1]<359){
        walls.push([...u,...v]);
        if(i===3&&mid[0]>-1065)continue;
        for(let m=0;m<3;m++){
          const [x,z]=mix(u,v,(m+.5)/3);
          const r=.5+.14*Math.sin(m+j*5);
          cyl('white',x,level-.15,z,r,.39+r*.6,m===1?ash:'#d0bb91',6,.52*r);
        }
      }else chain(u,v,deckY(i,...u),deckY(i,...v),2.55,false);
    }
  }
  // Fountain manifolds, without assuming the pumps are running.
  if(i!==3){
    const [x,z]=[[-1035,333],[-1124.5,498],[-1111.7,538]][i];
    const loop=circle(x,z,i===0?4:2.55,16);
    for(const [k,a] of loop.entries()){
      bar(a,loop[(k+1)%16],level+.05,.066,.062,'#829190','metal');
      if(!(k%2))cyl('metal',a[0],level-.04,a[1],.065,.21,'#ad9364',6,.044);
    }
    cyl('metal',x,level-.02,z,.19,.38,ash,10,.07);
  }
}

function paths(e){
  const {face,skirt,ground,bar,chain,box}=e;
  for(const line of tracks){
    const [a,b,w,target,stairs,stones]=line,d=distance(a,b),n=stairs||Math.ceil(d/(stones?.64:1.42));
    const p=frame(...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
    if(stairs)for(const s of [-1,1]){
      const v=s*(w-.12),h=ground(...a)+.13;
      const u=p(.11,v),q=p(d-.12,v);
      bar(u,q,h+1,.071,.075,iron,'metal',target+.94);
      e.walls.push([...u,...q]);
      const posts=Math.ceil(d/1.65);
      for(let j=0;j<=posts;j++){
        const [x,z]=mix(u,q,j/posts),y=h+(target-h)*j/posts;
        box('metal',x,y-.06,z,.065,1.03,.065,iron);
      }
    }
    for(let k=0;k<n;k++){
      const t=k/n,u=(k+1)/n;
      if(stairs||stones){
        const mid=(t+u)/2,[x,z]=p(mid*d,0),Y=pathY(line,x,z,mid,ground);
        const low=Math.min(ground(...p(d*t,-w)),ground(...p(d*u,w)),ground(x,z))-.42;
        box(stones?'white':'pave',x,low,z,d/n*(stones?.82:1.002),Y-low,2*w,k%2?stone:'#cebeac',
          Math.atan2(a[1]-b[1],b[0]-a[0]));
        continue;
      }
      const q=[p(d*t,-w),p(d*u,-w),p(d*u,w),p(d*t,w)];
      const y=q.map(([x,z],i)=>pathY(line,x,z,i===0||i===3?t:u,ground));
      face(q,y,red);
      for(const [i,j] of [[0,1],[2,3]]){
        skirt(q[i],q[j],y[i],y[j],Math.min(y[i],y[j],ground(...q[i]),ground(...q[j]))-.26,ash);
        bar(q[i],q[j],y[i],.15,.08,cream,'white',y[j]);
      }
    }
  }
  // Difference in estimated water levels is hidden by a stone sill
  // under the low crossing instead of pitching either water surface.
  const h=31.89;
  box('white',-1118,27.1,519,21.8,h-27.32,2.27,'#797d7a',.29);
  box('plain',-1118,h-.24,519,21.8,.21,3.96,'#564137',.29);
  for(let j=0;j<94;j++){
    const [x,z]=crossing((j-46.5)*21.8/94,0);
    box('plain',x,h-.043,z,21.8/94-.006,.043,3.96,j%3?'#926c58':'#835f52',.29);
  }
  for(const side of [-1,1])chain(crossing(-7.6,side*1.78),crossing(7.6,side*1.78),h,h,2.1);
}

function treeCourt(e,i){
  const {flat,skirt,bar,cyl,chain,walls}=e;
  const west=i===0,r=west?island:southern,c=west?[-1070.3,335]:[-1105.3,562.5];
  const [x,z]=c,R=west?9.28:5.25,h=levels[i]+.405;
  if(west)for(const [n,q] of [plaza,neck].entries()){
    flat(q,h-.015+n*.007,red);
    for(let k=0;k<4;k++)skirt(q[k],q[(k+1)%4],h-.015+n*.007,h-.015+n*.007,29.9,ash);
  }
  flat(r,h,west?'#d7bcb1':'#d2c8b7');
  for(let j=0;j<40;j++){
    const a=r[j],b=r[(j+1)%40];
    skirt(a,b,h,h,levels[i]-.82,ash);
    bar(a,b,h+.015,.15,.045,cream);
    if(j%2)continue;
    if(west?j===18||j===20:j>=36||j<6)continue;
    chain(a,r[(j+2)%40],h,h,4,false);
  }
  const motif=(u,v,rad,start,end,n=24)=>{
    const at=t=>[x+u+rad*Math.cos(t),z+v+rad*Math.sin(t)];
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
      bar(at(a),at(b),h+.012,.175,.015,west?red:'#8498a8');
    }
  };
  motif(0,0,R-.49,0,tau,48);
  if(west)for(let j=0;j<4;j++){
    const t=tau*j/4;
    motif(Math.cos(t)*4.14,Math.sin(t)*4.14,4.13,t-1.57,t+1.57,16);
  }
  const radius=west?2.62:1.61;
  cyl('white',x,h,z,radius,.46,'#8e7969',28);
  cyl('white',x,h+.46,z,radius+.085,.104,cream,28);
  cyl('plain',x,h+.56,z,radius-.16,.018,'#514331',28);
  const edge=circle(x,z,radius,10);
  for(const [k,p] of edge.entries())walls.push([...p,...edge[(k+1)%10]]);
}

function pavilion(e,{i,p,a,dir}){
  const {box,bar,chain,walls,face}=e,h=levels[i]+.405;
  function block(u,y,v,w,H,d,c,m='white'){
    const [x,z]=p(u,v);
    box(m,x,h+y,z,w,H,d,c,-a);
  }
  block(0,-2.9,0,9.2,2.81,9.2,'#928c80');
  block(0,-.09,0,9.22,.09,9.22,'#ddcfae','pave');
  block(dir*7,-2.9,0,4.8,2.9,3.8,stone,'pave');
  for(const side of [-1,1]){
    chain(p(-dir*4.38,side*4.38),p(dir*4.38,side*4.38),h,h,2.15);
    chain(p(dir*4.38,side*4.38),p(dir*4.38,side*1.92),h,h,2.15);
    for(const sign of [-1,1]){
      const u=sign*2.53,v=side*2.53;
      block(u,0,v,.9,.22,.9,ash);
      block(u,.22,v,.73,3.35,.73,'#ded2b8');
      block(u,3.37,v,.89,.22,.89,cream);
      walls.push([...p(u-.35,v),...p(u+.35,v)]);
      for(const q of [p(u-sign*1.26,v),p(u,v-side*1.26)])
        bar(p(u,v),q,h+2.83,.21,.16,cream,'white',h+3.76);
    }
    block(0,3.54,side*2.53,7.4,.31,.3,cream);
    block(side*2.53,3.54,0,.3,.31,7.4,cream);
    block(dir*6.15,2.96,side*1.73,6.4,.25,.22,stone);
    for(const t of [4.09,8.88]){
      block(dir*t,0,side*1.73,.36,2.98,.36,stone);
      walls.push([...p(dir*t-.18,side*1.73),...p(dir*t+.18,side*1.73)]);
    }
    block(0,.35,side*3.1,2.9,.12,.52,ash);
    walls.push([...p(-1.44,side*3.1),...p(1.44,side*3.1)]);
    for(const t of [-1,1])block(t,0,side*3.1,.16,.36,.38,stone);
  }
  chain(p(-dir*4.38,-4.38),p(-dir*4.38,4.38),h,h,2.15,false);
  for(let j=0;j<12;j++)block(dir*(3.38+.54*j),3.21,0,.16,.21,4.28,'#978969');
  block(0,3.78,0,7.6,.17,7.6,cream);
  // Four shallow tiled slopes and the little lighter cap above the hips.
  for(let j=0;j<4;j++){
    const edge=t=>outline(p,t,t),n=(j+1)%4;
    const angle=a+(j-1)*Math.PI/2,normal=[Math.cos(angle)*.326,.945,Math.sin(angle)*.326];
    for(let k=0;k<11;k++){
      const r=3.86-k*.34,u=edge(r),v=edge(r-.348),Y=h+3.96+.117*k;
      face([u[j],u[n],v[n],v[j]],[Y,Y,Y+.138,Y+.138],k>7?'#66877c':k%2?'#736d61':'#787267',normal,'plain');
    }
    bar(edge(3.86)[j],edge(.11)[j],h+4.01,.128,.105,stone,'white',h+5.29);
  }
  block(0,5.22,0,.32,.13,.32,stone);
}

export function makeBreezePools(env){
  env.mats.yueWater??=new T.MeshStandardMaterial({normalMap:env.waterMat?.normalMap??null,
    normalScale:new T.Vector2(.14,.14),roughness:.11,metalness:.14,vertexColors:true});
  const e=tools(env);
  for(let i=0;i<4;i++)shore(e,i);
  paths(e);
  for(const i of [0,2])treeCourt(e,i);
  for(const gazebo of gazebos)pavilion(e,gazebo);
  return breezePlants();
}

export const breezeMap={decks,flags,tracks};
