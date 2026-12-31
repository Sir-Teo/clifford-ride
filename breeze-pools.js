import {annexClears} from './breeze-annex.js';
// 迎风阁 and 倚云居 garden courts. First contour is the existing mapped
// water area (world.areas[143]). Other shores, steps and relative levels
// are estimates from overhead imagery and photographs of the gardens.
import {landing} from './breeze-landing.js';
import * as T from './lib/three.module.min.js';

const tau=Math.PI*2,clamp=t=>Math.max(0,Math.min(1,t));
const mix=([x,z],[X,Z],t)=>[x+t*(X-x),z+t*(Z-z)];
const distance=([x,z],[X,Z])=>Math.hypot(X-x,Z-z);
const smooth=p=>p.flatMap((a,i)=>[.2,.8].map(t=>mix(a,p[(i+1)%p.length],t)));
const frame=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)];
// From the two bins, the walk lines up with the staggered deck.
// Positive u points to the club, positive v towards the tree island.
const spanX=-1119.65,spanZ=513.5;
const crossing=frame(spanX,spanZ,-.29);
const bridgeU=(x,z)=>(x-spanX)*Math.cos(.29)-(z-spanZ)*Math.sin(.29);
const bridgeV=(x,z)=>(x-spanX)*Math.sin(.29)+(z-spanZ)*Math.cos(.29);

export const breezePools=[
  [[-1078,328.8],[-1074.5,326.2],[-1070.2,325.4],[-1066,326.6],[-1062.7,329.4],
   [-1060.9,333.4],[-1061.1,337.7],[-1063.2,341.6],[-1060.4,345.4],[-1059.2,349.9],
   [-1059.8,354.5],[-1062,358.6],[-1062.1,363.2],[-1059.2,367],[-1054.7,368.2],
   [-1050.4,366.3],[-1048,362.4],[-1043.7,358.7],[-1038.4,356.7],[-1032.7,356.8],
   [-1027.4,358.8],[-1023.1,362.5],[-1017.5,365.5],[-1011.2,365.9],[-1005.2,363.5],
   [-1000.9,358.9],[-998.8,352.9],[-1000.5,318.3],[-1031.7,301.6],[-1075.5,300.8],
   [-1080.3,302.4],[-1084.3,305.5],[-1087.1,309.7],[-1088.2,321.7],[-1085.3,328],
   [-1080,332.5]],
  smooth(smooth([[-1138.59,468.7],[-1124.3,470.3],[-1119.4,477],[-1117.2,487.3],
    [-1112.1,499.3],crossing(7.5,-1.1),crossing(-7.5,-1.1),[-1134.1,502.1],
    [-1134.1,496.9],[-1139.28,490.5],[-1133.7,477.7]])),
  smooth(smooth([crossing(-7.1,1.1),crossing(7.1,1.1),[-1107.3,527.5],
    [-1102.4,542],[-1098.7,551],[-1108,555.7],[-1109.8,564],[-1107,572],
    [-1118.5,574.2],[-1122,569.4],[-1122.3,559.1],[-1115.2,547.8],[-1123.3,536.2]])),
  smooth([[-1088,340.5],[-1078,339],[-1073,344.5],[-1064.8,343.8],[-1060.2,350],
    [-1062,356.5],[-1068,361],[-1081,359],[-1089,352]])
];

// Only displace the submerged grid and its immediate rim. Retain terrain
// triangles under the two ring roads and the existing tower plinths.
export const poolLevel=27.37;
export const breezeLevel=29.77;
const levels=[breezeLevel,poolLevel,poolLevel,breezeLevel],spanY=poolLevel+.39;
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
const borders=[[326.3,332.45],[336.75,344.7]].map(([a,b])=>
  outline(frame(-1096.19,(a+b)/2,0),.89,(b-a)/2));
const island=circle(-1070.3,335,9.28);
const southern=circle(-1105.3,562.5,5.25);
const half=1.78,shift=.55;
const bridge=[[-10.9,-half+shift],[0,-half+shift],[0,-half-shift],[10.9,-half-shift],
  [10.9,half-shift],[0,half-shift],[0,half+shift],[-10.9,half+shift]].map(q=>crossing(...q));
export const onYiyunBridge=(x,z)=>on(bridge,x,z);
const gazebos=[
  {p:frame(-1009,326,.04),a:.04,dir:1,i:0},
  {p:frame(-1120.7,532,-.075),a:-.075,dir:-1,i:2}
];
const flags=[
  [island,neck,plaza,...borders], [bridge], [southern,bridge], []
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
const deckY=i=>levels[i]+.34;

// The separate brick promenade follows grade. Two connecting arms take
// up the difference to the level bridge and western tree court.
const promenade=[[-1147.2,465],[-1145.3,477],[-1146.1,489],[-1142.7,498],
  [-1139,507],[-1136.3,518.46],[-1135.2,533],[-1133.8,547],[-1129.2,559],[-1129.2,574]];
// Adjacent paving strips meet on the angle bisector at each bend.
const walkEdges=promenade.map(([x,z],i)=>{
  const normal=j=>{
    const a=promenade[j],b=promenade[j+1],d=distance(a,b);
    return [(a[1]-b[1])/d,(b[0]-a[0])/d];
  };
  const [a,b]=normal(Math.max(0,i-1)),[c,d]=normal(Math.min(i,promenade.length-2));
  const m=1+a*c+b*d;
  return v=>[x+v*(a+c)/m,z+v*(b+d)/m];
});
const paving=walkEdges.slice(1).map((b,i)=>(t,v)=>mix(walkEdges[i](v),b(v),t));
const walk=paving.map((q,i)=>[promenade[i],promenade[i+1],1.59]);
const stepping=[[-1129.2,574],[-1125,578],[-1118,579.5],[-1108,579],[-1102,574],[-1100,568],[-1100.15,562.5]];
// Start each stair at the edge of the brick walk. Starting the rail
// at its centre used to block the northbound bicycle at the pavilion.
const westStair=(a,b,w,target,n)=>[mix(a,b,1.54/distance(a,b)),b,w,target,n];
const tracks=[
  ...walk,
  westStair(promenade[5],crossing(-10.74,0),1.12,spanY,4),
  [[-1103.09,508.95],crossing(10.74,0),1.13,spanY],
  [[-1103.92,334.6],[-1095.17,334.6],1.91,breezeLevel+.39],
  westStair(promenade[6],gazebos[1].p(-9.35,0),1.5,levels[2]+.405,3),
  ...stepping.slice(1).map((b,i)=>[stepping[i],b,.71,null,0,true])
];
function pathY([a,b,w,target,stairs],x,z,t,ground){
  if(!target)return ground(x,z)+.13;
  if(stairs)t=Math.min(1,(Math.floor(t*stairs)+1)/stairs);
  const approach=target===spanY&&!stairs;
  return (ground(...a)+(approach?.18:.13))*(1-t)+target*t;
}
export function breezeLift(x,z,ground){
  if(!inCourt(x,z))return 0;
  const g=ground(x,z);
  let y=g;
  for(const [i,p] of flags.entries()){
    if(on(decks[i],x,z))y=Math.max(y,deckY(i,x,z));
    if(p.some(q=>on(q,x,z))){
      const top=i!==0?levels[i]+.405:
        on(island,x,z)?breezeLevel+.405:on(neck,x,z)?breezeLevel+.397:
          on(plaza,x,z)?breezeLevel+.39:breezeLevel+.383;
      y=Math.max(y,on(bridge,x,z)?spanY:top);
    }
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
  if(k<3&&z<260&&annexClears(x,z))return true;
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
// Mixed-height groups behind the pool walk, with gaps to the stairs,
// the pavilion steps and the return arm of the stepping-stone path.
for(const [i,point] of paving.entries())for(const side of [1,-1]){
  const [a,b]=walk[i],n=Math.ceil(distance(a,b)/.83);
  for(let j=0;j<n;j++){
    const tall=side>0&&j===5||side<0&&j===8;
    const [x,z]=point((j+.5)/n,side*(tall?3.53:2.59)+.24*Math.sin(2*j+i));
    if(x< -1144&&z>502||besidePath(x,z,tall?1.42:.65)||[1,2].some(i=>paved(i,x,z,tall?1.45:.69)))continue;
    if(tall){
      if(plants.some(p=>p.k!==2&&Math.hypot(p.x-x,p.z-z)<4.84))continue;
      plants.push({x,z,k:i%3===1?0:1,s:.86+.15*Math.cos(i),stretch:1.09,azimuth:i});
    }else plants.push({x,z,k:2,s:1.18+.191*Math.sin(i+j),azimuth:j,c:i%3?[.86,1.34,.68]:[1.12,1.59,.5]});
  }
}
// Burgundy and lime rows behind the bus shelter, with a clear path
// across the beds from the zebra and two irregular lines of palms.
for(const [a,b] of [[318.2,331.38],[337.89,350.18]]){
  for(let i=0;i<18;i++){
    const z=a+(i+.5)*(b-a)/18;
    for(const [x,c] of [[-1101.86,[.95,.42,.44]],[-1100.62,[1.13,1.43,.51]]]){
      if(!besidePath(x,z,.95)&&!paved(0,x,z,1))plants.push({x,z,k:2,s:1.26+.1*Math.sin(i),c,azimuth:i});
    }
    if(i%6===2){
      const x=-1099.23+Math.sin(i*3);
      plants.push({x,z,k:1,s:.95+.08*Math.sin(i),stretch:1.04,azimuth:i});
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
    // The middle three edges of each shore open into the passage.
    if((i===1||i===2)&&underSpan(a)&&underSpan(b))continue;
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

const underSpan=q=>Math.abs(bridgeV(...q))<2;
function flatWater(e){
  // Share actual shoreline vertices so there is no seam or second water plane.
  const side=i=>rings[i].filter(underSpan).sort((a,b)=>bridgeU(...a)-bridgeU(...b));
  const a=side(1),b=side(2);
  e.flat([...a,...b.slice().reverse()],poolLevel,'#5b9fb9','yueWater');
  for(const j of [0,a.length-1]){
    e.skirt(a[j],b[j],spanY-.16,spanY-.16,poolLevel-.25,ash);
  }
}

// Warm, faceted stones gathered at both abutments.
function granite({buf,lin},x,z,r,seed){
  const b=buf('plain',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const ring=(j,t,w,h)=>{
    const a=(j%7)*tau/7+seed+t*.2,L=w*r*(1+.222*Math.cos(3*a+t));
    return [x+L*Math.cos(a)+t*r*.114,poolLevel+h*r+r*.16*Math.sin(2*a),z+L*.88*Math.sin(a)];
  };
  for(let j=0;j<7;j++){
    const a=ring(j,0,1,-.43),d=ring(j+1,0,1,-.43);
    const u=ring(j,1,.76,.65),v=ring(j+1,1,.76,.65);
    const top=[x+.15*r,poolLevel+r*.94,z];
    const angle=(j+.5)*tau/7+seed;
    b.quad(a,d,v,u,[.9*Math.cos(angle),.435,.9*Math.sin(angle)],uv,lin(j%2?'#b78c59':'#ad8254'));
    b.quad(u,v,top,top,[.4*Math.cos(angle),.916,.4*Math.sin(angle)],uv,lin(j%3?'#cba370':'#b9905e'));
  }
}
function timber(e){
  const {box,chain}=e,h=spanY;
  flatWater(e);
  // The photographs show two offset runs over a short line of piers.
  for(const u of [-5.8,0,5.8]){
    const [x,z]=crossing(u,0);
    box('white',x,h-.82,z,.78,.664,2.25,'#58544c',.29);
  }
  for(const dir of [-1,1]){
    const v=-dir*shift,[x,z]=crossing(dir*5.45,v);
    box('plain',x,h-.166,z,10.9,.128,2*half,'#4c3429',.29);
    for(let j=0;j<47;j++){
      const [a,b]=crossing(dir*(j+.5)*10.9/47,v);
      box('plain',a,h-.043,b,10.9/47-.006,.043,2*half,j%3?'#7e5644':'#714a38',.29);
    }
    for(const side of [-1,1]){
      const t=v+side*(half-.139);
      chain(crossing(0,t),crossing(dir*6.85,t),h,h,2.2);
      for(let i=0;i<4;i++){
        const [X,Z]=crossing(dir*(6.35+.62*i),t+side*(.71+.58*Math.sin(3*i+dir)));
        const r=.5+.18*Math.sin(2*i-dir);
        granite(e,X,Z,r,i+dir+side);
      }
    }
  }
}
function paths(e){
  const {face,skirt,ground,bar,box}=e;
  for(const [i,line] of tracks.entries()){
    const [a,b,w,target,stairs,stones]=line,d=distance(a,b),n=stairs||Math.ceil(d/(stones?.64:1.42));
    const p=paving[i]?(u,v)=>paving[i](u/d,v):frame(...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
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
      face(q,y,target===spanY?'#bcb5a4':'#a17c65');
      for(const [i,j] of [[0,1],[2,3]]){
        skirt(q[i],q[j],y[i],y[j],Math.min(y[i],y[j],ground(...q[i]),ground(...q[j]))-.26,ash);
        bar(q[i],q[j],y[i],.15,.08,cream,'white',y[j]);
      }
    }
  }
  timber(e);
}

function treeCourt(e,i){
  const {flat,skirt,bar,cyl,chain,walls}=e;
  const west=i===0,r=west?island:southern,c=west?[-1070.3,335]:[-1105.3,562.5];
  const [x,z]=c,R=west?9.28:5.25,h=levels[i]+.405;
  if(west)for(const [n,q] of [plaza,neck].entries()){
    flat(q,h-.015+n*.007,'#cba6a0');
    for(let k=0;k<4;k++)skirt(q[k],q[(k+1)%4],h-.015+n*.007,h-.015+n*.007,levels[i]-.61,ash);
  }
  flat(r,h,west?'#d6ccc7':'#d2c8b7');
  if(west)landing(e,x,z,h,R);
  for(let j=0;j<40;j++){
    const a=r[j],b=r[(j+1)%40];
    skirt(a,b,h,h,levels[i]-.82,ash);
    bar(a,b,h+.015,.15,.045,cream);
    if(west||j%2||j>=36||j<6)continue;
    chain(a,r[(j+2)%40],h,h,4,false);
  }
  const motif=(u,v,rad,start,end,n=24)=>{
    // Adjacent arcs share their radial edges. These are coloured paving
    // inlays, so only the upper face is exposed.
    const at=(t,r)=>[x+u+r*Math.cos(t),z+v+r*Math.sin(t)];
    const inner=rad-.0875,outer=rad+.0875;
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
      e.face([at(a,inner),at(b,inner),at(b,outer),at(a,outer)],h+.008,
        west?red:'#8498a8',[0,1,0],'white');
    }
  };
  motif(0,0,R-.49,0,tau,48);
  if(west)for(let j=0;j<4;j++){
    const t=tau*j/4;
    motif(Math.cos(t)*4.14,Math.sin(t)*4.14,4.13,t-2.52,t+2.52,26);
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

export const breezeMap={decks,flags,tracks,walk,paving};
