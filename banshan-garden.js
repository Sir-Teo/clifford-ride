// 祈福·半山臻品. Light perimeter walks and red paved returns read from
// overhead imagery. The connecting paths beneath the towers are inferred.
import {returnDecks,onReturn,returnHeight,eastReturn} from './banshan-return.js';
import {approachY,approachClear,approachDecks,northApproach} from './banshan-forecourt.js';
const tau=2*Math.PI,paths=[],links=[];
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const circle=(x,z,r)=>Array.from({length:20},(_,i)=>[x+r*Math.cos(tau*i/20),z+r*Math.sin(tau*i/20)]);
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const pale='#e0d4bf',rose='#bb7965',trim='#f2e5c8',bronze='#594536';
function route(w,colour,...line){
  const lift=.086+(links.length%6)*.006;
  links.push({line,w,colour,lift});
  for(let i=1;i<line.length;i++)paths.push([line[i-1],line[i],w,lift]);
}
// Two approaches from 福宁路. Keep the campus forecourt to the west clear.
route(2.28,pale,[1174.7,243],[1193,243]);
route(2.14,pale,[1183,243],[1183,255],[1176,270],[1172,274],[1168,274],[1168,288],[1176,300]);
route(1.37,pale,[1176,270],[1183.31,280.21]);
route(2.14,pale,[1183,255],[1191,259],[1205,258],[1223,274],[1223,282],[1209,301],[1199,307],[1176,300]);
route(1.95,pale,[1220,243],[1224,243],[1224,268],[1223,274]);
route(2.32,pale,[1209,301],[1220,303],[1237,316],[1237,324],[1228.3,337.15],[1216,349],[1209,349],[1183,331]);
route(1.94,pale,[1199,307],[1190,312],[1183,331],[1175,335]);
route(2.12,pale,[1176,300],[1164,313],[1141,336],[1130,346],[1129,357]);
route(2.04,rose,[1141,336],[1145,349],[1142,357],[1150,367],[1157,376]);
route(2.16,rose,[1142,357],[1152,361],[1166,352],[1175,335],[1183,331]);
route(1.83,rose,[1166,352],[1163,344],[1175,335]);
route(2.1,pale,[1157,376],[1147,387],[1131,406],[1119,406],[1104,390],[1104,382],[1116.1,369.3],[1129,357],[1142,357]);

const upper=rect(1193,230,1206,247),stairs=rect(1206,240,1214,246),lower=rect(1214,230,1220,247);
const exit=rect(1220,240,1222.8,246);
const pods=[
  [1178.5,237,2.16],[1189,250,2],[1204,251,2.42],[1218,253,2.06],
  [1228,293,2.92],[1234,305,2.68],[1227,347,2.25],
  [1169,320,2.94],[1175,328,2.26],[1181,342,2.22],[1160,350,2.12],
  [1152,346,2.75],[1136,350,2.36],[1155,365,2.11],[1131,364,1.95],
  [1148.7,378,2.1],[1110,365,2.15],[1101,397,1.95],[1139,405,1.98]
];
const fountain=[1199.5,235.4,2.77];
const shadeCourt=rect(1217.7,256.55,1230.3,264.45);
const inCourt=(x,z,r=0)=>Math.abs(x-1224)<=6.3+r&&Math.abs(z-260.5)<=3.95+r;
export const banshanMap={colours:links.flatMap(({line,colour})=>line.slice(1).map(()=>colour)),paths:paths.map(([a,b,w])=>[a,b,w]),decks:[upper,stairs,lower,exit,shadeCourt,...approachDecks,...returnDecks],beds:pods.map(p=>circle(...p))};
function near(x,z,[a,b],[c,d],r){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
  return (x-a-u*t)**2+(z-b-v*t)**2<=r*r;
}
const region=(x,z)=>x>=1094&&x<=1246&&z>=220&&z<417;
const paved=(x,z,r)=>paths.some(([a,b,w])=>near(x,z,a,b,w+r));
const basin=(x,z)=>dist([x,z],fountain)<=fountain[2];
const stepY=i=>32.81-i*.15;
const count=9;
function deck(x,z){
  if(x>1220&&x<=1222.8&&z>=240&&z<=246)return stepY(count)-.17*Math.min(4,Math.ceil((x-1220)/.7));
  if(z<230||z>247||x<1193||x>1220)return 0;
  if(x<=1206)return stepY(0);
  if(x>=1214)return stepY(count);
  if(z>=240&&z<=246)return stepY(Math.ceil((x-1206)*count/8));
  return 0;
}
export function banshanLift(x,z,ground){
  if(!region(x,z))return 0;
  if(z<=240){
    const north=approachY(x,z,ground,stepY(0));
    if(north)return north-ground(x,z);
  }
  const level=deck(x,z);
  if(level)return level-ground(x,z)+(basin(x,z)?.39:0);
  let y=inCourt(x,z)?.11:onReturn(x,z)?returnHeight(z):0;
  for(const [a,b,w,h] of paths)if(near(x,z,a,b,w))y=Math.max(y,h);
  for(const [a,b,r] of pods)if((x-a)**2+(z-b)**2<r*r)return bedTop(a,b,r,ground)-ground(x,z);
  return y;
}
export function banshanBlocked({x,z,k,s}){
  if(k>2||!region(x,z))return false;
  const r=k===2?1.08:Math.max(1.7,3.25*(s||1));
  return x>1192-r&&x<1221+r&&z>229-r&&z<248+r||
    approachClear(x,z,r)||onReturn(x,z,r)||inCourt(x,z,r)||paved(x,z,r)||pods.some(([a,b,w])=>(x-a)**2+(z-b)**2<(w+r)**2);
}
function bedTop(x,z,r,ground){return ground(x,z)+.38+.22*r}
const plants=[];
for(const [j,[x,z,r]] of pods.entries()){
  plants.push({x,z,k:j%3?1:0,s:.68+.08*(j%5),lift:.35+.22*r});
  for(let i=0;i<13;i++){
    const a=i*tau/13;
    plants.push({x:x+r*.69*Math.cos(a),z:z+r*.69*Math.sin(a),k:2,
      s:.62+.06*(i%4),lift:.28+.22*r,c:j%4===2?[1.38,.67,.63]:[1.07,1.35,.71]});
  }
}
export const banshanPlants=()=>plants;

// Miter the curves before sampling the sloping paving. The centre and
// both outer edges share the exact same section at a bend.
function paving({buf,ground,lin},{line,w,colour,lift}){
  const axis=(a,b)=>[(a[1]-b[1])/dist(a,b),(b[0]-a[0])/dist(a,b)];
  const N=line.map((p,i)=>{
    const a=axis(line[Math.max(0,i-1)],line[Math.max(i,1)]);
    const b=axis(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
    const den=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/den,(a[1]+b[1])/den];
  });
  const body=lin(colour),border=lin(colour===rose?'#ddab88':'#af9b83'),skirt=lin('#9e8c77');
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil(dist(a,b)/1.45);
    const row=j=>[-w,-w+.18,0,w-.18,w].map(s=>{
      const t=j/n;
      const [x,z]=a.map((v,k)=>v+(b[k]-v)*t+s*(N[i-1][k]*(1-t)+N[i][k]*t));
      return [x,ground(x,z)+lift,z];
    });
    let prev=row(0);
    const mat=buf('pave',...a);
    for(let j=1;j<=n;j++){
      const next=row(j);
      for(let k=0;k<4;k++){
        const q=[prev[k],prev[k+1],next[k+1],next[k]];
        mat.quad(...q,[0,1,0],q.map(([x,y,z])=>[x*.5,z*.5]),k===0||k===3?border:body);
      }
      for(const k of [0,4]){
        const [x,y,z]=prev[k],[u,h,v]=next[k],dir=(k?1:-1)/Math.hypot(v-z,u-x);
        mat.quad(prev[k],next[k],[u,h-.26,v],[x,y-.26,z],[(z-v)*dir,0,(u-x)*dir],
          [[0,0],[1,0],[1,.25],[0,.25]],skirt);
      }
      prev=next;
    }
  }
}

// One continuous brass surface for each figure instead of a stack of
// capped cylinders. Sections run from the tail, up the neck to the bill.
function swans({buf,lin,compact},x,y,z){
  const metal=buf('metal',x,z),n=compact?7:11;
  const sections=[
    [.81,.68,.015,.012],[.53,.48,.27,.27],[.16,.36,.34,.45],
    [-.15,.34,.38,.42],[-.39,.43,.26,.28],[-.46,.58,.165,.17],
    [-.39,.75,.12,.12],[-.25,.95,.095,.1],[-.23,1.16,.088,.096],
    [-.34,1.36,.108,.1],[-.49,1.425,.155,.145],[-.63,1.35,.117,.126],
    [-.69,1.27,.065,.096],[-.792,1.19,.02,.044]
  ];
  for(const dir of [-1,1]){
    const first=metal.nv;
    for(const [i,[u,v,r,w]] of sections.entries()){
      const a=sections[Math.max(0,i-1)],b=sections[Math.min(i+1,sections.length-1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
      const colour=lin(i>=12?bronze:i<=2?'#e9c67d':'#c6984b');
      for(let j=0;j<n;j++){
        const c=Math.cos(tau*j/n),s=Math.sin(tau*j/n),nx=-dir*c*dy/d,ny=c*dx/d;
        const k=metal.v(x+dir*(.87+u)+r*nx,y+v+r*ny,z+w*s,nx,ny,s,0,0,...colour);
        if(i){
          const l=first+i*n+(j+1)%n;
          if(dir>0)metal.tri(k-n,l-n,k,l-n,l,k);
          else metal.tri(k-n,k,l-n,l-n,k,l);
        }
      }
    }
  }
}

function arrival(env){
  const {box,cyl,sign,walls,solid}=env;
  // Two stone terraces and nine shallow steps below the timber screens.
  const U=stepY(0),L=stepY(count);
  for(const [x,w,h] of [[1199.5,13,U],[1217,6,L]]){
    box('pave',x,30.4,238.5,w,h-30.4,17,'#dccbb0');
    box('plain',x,h-.24,238.5,w+.06,.22,17.06,trim);
    for(const d of [-1,1]){
      const a=x+d*(w/2-.65);
      for(const z of [231.1,238.1]){
        box('plain',a,h,z,.35,3.86,.35,trim);
        solid(a,z,.35,.35);
      }
      box('plain',a,h+3.86,234.6,.27,.32,8.64,'#a27a50');
    }
    for(let i=0;i<=Math.round(w/.5);i++)
      box('plain',x-w/2+i*.5,h+3.86,234.55,.14,.18,8.73,'#ae895d');
    for(const z of [231.1,238.1])box('plain',x,h+3.64,z,w,.22,.35,bronze);
    // Guard the retaining faces, leaving both walk mouths and stairs open.
    for(const [a,b,c,d] of [[x-w/2,230,x+w/2,230],[x-w/2,247,x+w/2,247],
      [x-w/2,230,x-w/2,240],[x+w/2,230,x+w/2,240],
      [x-w/2,246,x-w/2,247],[x+w/2,246,x+w/2,247]]){
      if(a===c&&b===230&&(a===1206||a===1214))continue;
      const n=Math.ceil(Math.hypot(c-a,d-b)/1.5);
      walls.push([a,b,c,d]);
      box('metal',(a+c)/2,h+.99,(b+d)/2,Math.abs(c-a)+.066,.07,Math.abs(d-b)+.066,bronze);
      for(let j=0;j<=n;j++)cyl('metal',a+(c-a)*j/n,h,b+(d-b)*j/n,.034,1.01,bronze,8);
    }
  }
  for(let j=1;j<=count;j++){
    const x=1206+(j-.5)*8/count,h=stepY(j);
    box('pave',x,30.8,243,8/count,h-30.8,6,pale);
    box('plain',x+4/count-.046,h,243,.084,.012,6,trim);
  }
  for(const z of [240.07,245.93]){
    walls.push([1206,z,1214,z]);
    for(let i=0;i<=count;i++)cyl('metal',1206+8*i/count,stepY(i)-.18,z,.04,1.18,bronze,8);
    box('metal',1210,(U+L)/2+.963,z,Math.hypot(8,U-L),.07,.07,bronze,0,0,Math.atan2(L-U,8));
  }
  for(let j=1;j<=4;j++)box('pave',1219.65+j*.7,30.35,243,.7,L-j*.17-30.35,6,pale);
  const [x,z,r]=fountain;
  cyl('plain',x,U,z,r,.39,trim,40);
  cyl('metal',x,U+.392,z,r-.22,.01,'#40898f',40);
  const rim=circle(x,z,r);
  rim.forEach((p,i)=>walls.push([...p,...rim[(i+1)%rim.length]]));
  swans(env,x,U+.4,z);
  for(const v of [232.44,236.74])box('metal',1193.87,U+3.53,v,.074,.36,.074,bronze);
  box('metal',1193.87,U+2.57,234.6,.15,.96,5.31,bronze);
  sign('祈福·半山臻品',1193.78,U+3.05,234.6,-Math.PI/2,4.36,.66,{fg:'#f4db97',glow:.4});
}

// Pale outer bands on the approach to 1栋. The ground falls about a
// metre across the shelter, so only the overhead beams are level.
export function eastShade({box,cyl,buf,ground,solid,lin}){
  const X=1224,Z=260.5,h=ground(X,Z)+3.86;
  const floor=(x,z)=>ground(x,z)+.11;
  const b=buf('pave',X,Z),rim=lin('#b79677'),sand='#b59870',ivory='#f2f1e9';
  const across=[1.95,3.3,4.7,6.05,6.3],along=[-3.95,-3.7,-2.5,-1.25,0,1.25,2.5,3.7,3.95];
  const panel=(p,n,col)=>b.quad(...p,n,p.map(([x,y,z])=>[(x+y)*.54,(z+y)*.54]),col);
  for(const s of [-1,1]){
    // Keep the 3.90 m wide footpath and meet its brown edging flush.
    const p=(i,j)=>{
      const x=X+s*across[i],z=Z+along[j];
      return [x,floor(x,z),z];
    };
    const skirt=(a,b,n)=>panel([a,b,[b[0],b[1]-.24,b[2]],[a[0],a[1]-.24,a[2]]],n,rim);
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      const a=p(i,j),b=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j);
      const col=i===3||j===0||j===7?rim:lin((i+j)%2?'#c98970':'#cb9079');
      panel([a,b,c,d],[0,1,0],col);
      if(!j)skirt(a,d,[0,0,-1]);
      if(j===7)skirt(b,c,[0,0,1]);
      if(i===3)skirt(c,d,[s,0,0]);
    }
    for(const d of [2.66,5.78]){
      const x=X+s*d;
      for(const z of [Z-3.42,Z+3.42]){
        const y=floor(x,z);
        cyl('plain',x,y-.16,z,.23,h-y+.16,ivory,8);
        solid(x,z,.46,.46);
      }
      box('plain',x,h+.27,Z,.23,.19,7.98,sand);
    }
    const z=Z+3.42*s;
    box('plain',X,h,z,12.72,.27,.51,sand);
    box('plain',X,h+.46,z,12.72,.22,.94,sand);
  }
  for(let j=-6;j<=6;j++)box('plain',X,h+.46,Z+j*.45,12.55,.149,.177,'#c7aa83');
}

export function makeBanshanGarden(env){
  const {ground,cyl,walls}=env;
  // Plant lifts refer to the local unmodified ground at each stem.
  const raised=[];
  for(const [i,t] of plants.entries()){
    if(env.compact&&t.k===2&&i%14%2===0)continue;
    const [x,z,r]=pods[Math.floor(i/14)];
    // Use seven wider shrubs per planter on mobile.
    const s=env.compact&&t.k===2?t.s*1.25:t.s;
    raised.push({...t,s,lift:bedTop(x,z,r,ground)-ground(t.x,t.z)-.025});
  }
  for(const link of links)paving(env,link);
  arrival(env);
  northApproach(env,stepY(0));
  eastReturn(env);
  eastShade(env);
  for(const [x,z,r] of pods){
    const h=bedTop(x,z,r,ground);
    cyl('plain',x,h-r-1,z,r,r+.89,'#af926f',24);
    cyl('plain',x,h-.11,z,r+.06,.11,trim,24);
    cyl('plain',x,h,z,r-.18,.015,'#5d5a36',24);
    const rim=circle(x,z,r);
    rim.forEach((p,i)=>walls.push([...p,...rim[(i+1)%rim.length]]));
  }
  return raised;
}

// The map rider needs full widths. Continue over the open stair passage,
// ending the 1栋 approach at the apron instead of on the lobby steps.
export function banshanWalks(){
  const walks=links.map(({line,w})=>({p:line,w:2*w,c:8,foot:true,banshan:true}));
  walks[0].p=[links[0].line[0],links[4].line[0]];
  const fork=links[1].line;
  walks[1].p=fork.slice(2);
  walks[2].p=[...fork.slice(0,2),...links[2].line];
  walks[6].p=walks[6].p.slice(0,-1); // Last leg is shared with the rose walk.
  walks.push({p:[[1241.63,223.66],[1232,226.7],[1227.9,226.7],[1224,237],[1224,243]],
    w:2.6,c:8,foot:true,banshan:true});
  return walks;
}
