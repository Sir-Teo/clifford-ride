// Footways reaching the kerb under the trees on the inside of road 13.
// Both bends join their straights tangentially. The west leads into 二街.
import {wheelie,lantern} from './shan-walk-kit.js';
import {bankLift} from './shan-utility.js';
import {seg} from './navigation.js';

function bend(A,B,C,D,n){
  return Array.from({length:n+1},(_,i)=>{
    const t=i/n,s=1-t;
    return A.map((a,j)=>a*s**3+3*B[j]*t*s*s+3*C[j]*t*t*s+D[j]*t**3);
  });
}

const west=bend([-1279.27,2.25],[-1275.8,6.1],[-1276.48,13.5],[-1273,13.5],21);
const rear=bend([-1237.35,-35.91],[-1235.74,-29],[-1234.55,-26.5],[-1229,-26.5],18);
for(let i=1;i<=32;i++)rear.push([-1229+i*36.25/32,-26.5]);

function course(p,width,margin){
  const edge=p.map(([x,z],i)=>{
    const a=i===p.length-1?[x-1,z]:p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];
    const u=b[0]-a[0],v=b[1]-a[1],n=Math.hypot(u,v);
    const w=width+(p===west?.55*Math.max(0,1-i/7)**2:0);
    const at=d=>[x-v*d/n,z+u*d/n];
    return {at,w,offset:[-w,-w+margin,w-margin,w].map(at)};
  });
  // End cuts meet the two road tangents with 4 cm under the kerb.
  // The remaining end is flush with the long, east-going 二街 walk.
  if(p===west){
    for(const q of edge[0].offset){
      const z=q[1],a=42.9/40.2,b=16.2/20.4;
      q[0]=Math.max(-1239.3-(z+38.6)*a+2.71*Math.hypot(1,a),
        -1282.2-(z-1.6)*b+2.71*Math.hypot(1,b));
    }
  }else{
    const a=.9/49.1,b=1.3/144.4;
    for(const q of edge[0].offset)q[1]=-38.6+(q[0]+1239.3)*a+2.71*Math.hypot(1,a);
    for(const q of edge.at(-1).offset)q[0]=-1190.2+(q[1]+37.7)*b-2.71*Math.hypot(1,b);
  }
  return {p,edge};
}
export const northRuns=[course(west,1.6,.215),course(rear,.83,.11)];

const right=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])<1e-7;
function near(x,z,r){
  if(x< -1283-r||x> -1192+r||z< -37-r||z>16+r)return false;
  const {p,edge}=northRuns[z> -6?0:1];
  if(z> -6?(x> -1273+r||z< -r):(z> -25+r))return false;
  for(let i=1;i<p.length;i++){
    if(!r){
      const a=edge[i-1].offset,b=edge[i].offset;
      if(right(a[3],b[3],x,z)&&right(b[3],b[0],x,z)&&
         right(b[0],a[0],x,z)&&right(a[0],a[3],x,z))return true;
      continue;
    }
    const [d,,,t]=seg(x,z,p[i-1],p[i]);
    if(d<=edge[i-1].w*(1-t)+edge[i].w*t+r)return true;
  }
  return false;
}

// The two new paths have three kerb entries between them. On the
// southeast inside of the 90° turn, the two offset kerbs would cross.
export function northCut(x,z){
  return x> -1193.14&&x< -1189.8&&z> -37.9&&z< -34.88||
    x> -1193.25&&x< -1192.4&&Math.abs(z+26.5)<1.04||
    x> -1238.71&&x< -1236.08&&z> -36.27&&z< -35.51||
    x> -1280.94&&x< -1277.15&&z>.44&&z<4.22;
}

export function northLift(x,z,ground){
  return near(x,z,0)?.16:bankLift(x,z,ground);
}
export function northBlocked({k,s=1,x,z}){
  if(k>=3||x< -1306||x> -1191||z< -39||z>57)return false;
  const r=k===2?s:.48*s;
  return near(x,z,r+.23)||
    (x> -1303.2&&x< -1277&&z>27&&z<53)||
    Math.hypot(x+1271.6,z-6.45)<1.7+r;
}

function floor({ground,mats,buf,lin},{p,edge}){
  const at=([x,z])=>[x,ground(x,z)+.16,z];
  for(let i=1;i<p.length;i++){
    const start=edge[i-1].offset.map(at),end=edge[i].offset.map(at);
    for(let j=0;j<3;j++){
      const A=start[j+1],B=end[j+1],C=end[j],D=start[j],points=[A,B,C,D];
      const ux=B[0]-A[0],uz=B[2]-A[2],uy=B[1]-A[1];
      const vx=D[0]-A[0],vz=D[2]-A[2],vy=D[1]-A[1];
      const sx=uy*vz-uz*vy,sy=uz*vx-ux*vz,sz=ux*vy-uy*vx,n=Math.hypot(sx,sy,sz);
      const mid=j===1&&p===west,m=mid&&mats.shanWeave?'shanWeave':'plain';
      buf(m,A[0],A[2]).quad(...points,[sx/n,sy/n,sz/n],points.map(([x,,z])=>[x*.46,z*.46]),
        lin(mid?'#bdafa3':j===1?'#c0b9a9':'#adaeab'));
      const side=(a,b)=>{
        const foot=([x,y,z])=>[x,y-.34,z];
        const tx=b[0]-a[0],tz=b[2]-a[2],l=Math.hypot(tx,tz);
        buf('plain',a[0],a[2]).quad(b,a,foot(a),foot(b),[-tz/l,0,tx/l],
          [[0,1],[1,1],[1,0],[0,0]],lin('#918e7c'));
      };
      if(!j)side(C,D);
      if(j===2)side(A,B);
      if(i===1)side(D,A);
      if(p===rear&&i===p.length-1)side(B,C);
    }
    if(p===west&&(i===7||i===14)){
      const [a,b]=start.slice(1,3),[c,d]=end.slice(1,3);
      const mix=(a,b,t)=>a.map((u,j)=>u+(b[j]-u)*t+(j===1?.007:0));
      const panel=[mix(b,d,.21),mix(b,d,.55),mix(a,c,.55),mix(a,c,.21)];
      buf('plain',a[0],a[2]).quad(...panel,[0,1,0],[[0,0],[1,0],[1,1],[0,1]],lin('#bfbdb7'));
    }
  }
}

// A low circular rim with a stepped centre appears to the left of the
// path. The imagery doesn't establish that it held water.
function roundel({ground,box,walls}){
  const x=-1271.6,z=6.45,y=ground(x,z),n=24;
  const at=(r,t)=>[x+r*Math.sin(t),z+r*Math.cos(t)];
  for(let i=0;i<n;i++){
    const t=2*Math.PI*i/n,[X,Z]=at(1.31,t);
    box('pave',X,y-.23,Z,.366,.467,.154,'#b1a48c',t);
    box('plain',X,y+.237,Z,.38,.073,.208,'#d5c6ab',t);
    walls.push([...at(1.31,t-Math.PI/n),...at(1.31,t+Math.PI/n)]);
  }
  for(const [i,w] of [1.31,1.053,.76,.55].entries())
    box('pave',x,y+(i?i*.113:-.14),z,w,i?.113:.253,w,'#b4ab99');
}

// The service box above the blue bin has a loop of dark cable on
// the road side. The low leaves turn up, then droop under the box.
function secondVerge({buf,box,ground,lin},x,z,edge){
  const y=ground(x,z),iron=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const face=(batch,a,b,c,d,tint)=>{
    const [u,v,w]=b.map((t,i)=>t-a[i]),[U,V,W]=c.map((t,i)=>t-a[i]);
    const n=[v*W-w*V,w*U-u*W,u*V-v*U],l=Math.hypot(...n);
    batch.quad(a,b,c,d,n.map(t=>t/l),uv,lin(tint));
    batch.quad(d,c,b,a,n.map(t=>-t/l),uv,lin(tint));
  };
  box('metal',x-.187,y+2.144,z+.033,.136,.252,.236,'#6b7476');
  const at=(i,r)=>{
    const a=i*Math.PI/8,u=r*Math.cos(a);
    return [x-.079+.8*u,y+1.853+r*Math.sin(a),z-.104-.6*u];
  };
  for(let i=0;i<16;i++)
    face(iron,at(i,.122),at(i,.214),at(i+1,.214),at(i+1,.122),i%4?'#21232a':'#30333a');
  const bed=buf('white',x,z);
  for(let j=0;j<16;j++){
    const [X,Z]=edge[3+j%4].at(2.71+.087*(j%3)),angle=j*2.4;
    const h=.62+.17*Math.sin(j*11),u=Math.cos(angle),v=Math.sin(angle),base=ground(X,Z);
    const p=(d,w,H)=>[X+u*d+v*w,base+h*H,Z+v*d-u*w];
    let a=p(0,-.021,-.14),b=p(0,.021,-.14);
    for(const [d,w,H] of [[.14,.087,.79],[.321,.072,.94],[.617,.004,.39]]){
      const c=p(d,w,H),e=p(d,-w,H);
      face(bed,a,b,c,e,j%3?'#346327':'#66883d');a=e;b=c;
    }
  }
  // This cover is on the raised brick entrance, above the road slab.
  const [A,B]=edge[1].at(-.21);
  const lid=(u,v)=>[A+u,ground(A+u,B+v)+.173,B+v];
  buf('laneIron',A,B).quad(lid(-.37,-.37),lid(-.37,.37),lid(.37,.37),lid(.37,-.37),
    [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[1.22,1.1,.97]);
}

export function makeShanNorth(env){
  const {box,ground,walls}=env;
  for(const run of northRuns)floor(env,run);
  const {edge}=northRuns[0];
  for(const q of [-2.11,-1.218,1.218]){
    const [x,z]=edge[2].at(q),y=ground(x,z);
    box('metal',x,y-.054,z,.075,1.082,.075,'#a8a79f',.42);
    box('metal',x,y+1.028,z,.089,.043,.089,'#cecac0',.42);
    walls.push([x-.046,z,x+.046,z]);
  }
  wheelie(env,...edge[2].at(2.36),'blue',-1,-.76);
  wheelie(env,...edge[3].at(2.06),'ink',-1,-.76);
  const [x,z]=edge[4].at(2.13),y=ground(x,z);
  secondVerge(env,x,z,edge);
  box('metal',x,y-.097,z,.118,4.1,.118,'#babbb6');
  box('metal',x,y+2.036,z,.311,.46,.381,'#989994');
  box('metal',x,y+2.061,z+.126,.33,.41,.086,'#c0c0b7');
  walls.push([x-.06,z,x+.06,z]);
  lantern(env,...edge[7].at(2.43));
  wheelie(env,-1238.87,-34.4,'blue',-1,-1.04);
  wheelie(env,-1239.38,-33.93,'ink',-1,-1.04);
  roundel(env);

  // Small gaps behind parked cars take trunks. On the bank the trees
  // start on the new grass surface, not the lower original DEM.
  const shade=[
    [-1199.8,-28.36],[-1211.73,-28.42],[-1221.36,-28.56],[-1232.29,-28.77],
    [-1240.52,-24.32],[-1253.51,-11.88],[-1258.54,-6.74],[-1266.16,.73],
    [-1270.27,3.74],[-1279.58,14.53],[-1283.7,19.3],[-1289.59,26.64],
    [-1297.03,32.45],[-1299.12,39.26],[-1299.86,45.92],[-1296.54,51.44]
  ];
  const plants=shade.map(([x,z],i)=>({x,z,k:0,s:.74+i%4*.048,lift:bankLift(x,z,ground),
    stretch:1.36+i%3*.055,azimuth:i*2.42,c:[.77,1.02,.85]}));
  for(let i=0;i<13;i++){
    const x=-1297.62-.522*i,z=31.01+1.014*i;
    plants.push({x,z,k:2,s:.72+.14*Math.sin(i),lift:bankLift(x,z,ground),azimuth:i*2.34,c:[.79,1.03,.75]});
  }
  return plants;
}
