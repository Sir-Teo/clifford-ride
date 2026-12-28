// Inside 山泉居, from the turning square west of 八街 to 九街.
// A modest crossfall on a raised bed keeps the pavers and the tyres on
// the same surface above the old hillside. All dimensions are estimates.
import * as T from './lib/three.module.min.js';
import {spatialHash,seg} from './navigation.js';
import {sections,eighthTurn} from './shan-grove-plan.js';

export const ridgeLine=[
  [-1314.4,eighthTurn[3]],[-1314.4,268.7],[-1312.55,274],[-1306.65,291],
  [-1302.57,302],[-1298.8,314],[-1296,319.5],[-1292.2,324.8],
  [-1285,329.9],[-1277.2,335.1],[-1270.5,340.28],[-1266.85,345.18],
  [-1263.58,349.13],[-1255.4,355.12],[-1250.7,357],[-1244,357]
];
const spans=sections(ridgeLine,1.6);
spans[0].u=-2;
export const length=spans.at(-1).d;
const outside=(x,z,m=0)=>x< -1317-m||x> -1244+m||z<266.4-m||z>358.6+m;

export function ridgeBlocked({x,z,k,s=1}){
  if(outside(x,z,5))return false;
  const m=(k===2?s+.34:k===4?3.4:.78)+1.72;
  return ridgeLine.slice(1).some((b,i)=>seg(x,z,ridgeLine[i],b)[0]<m);
}

export function ridgePoint(d,t=0){
  let i=1;
  while(i+1<spans.length&&spans[i].d<d)i++;
  const a=spans[i-1],b=spans[i],k=(d-a.d)/(b.d-a.d);
  return [a.x+t*a.u+k*(b.x-a.x+t*(b.u-a.u)),a.z+t*a.v+k*(b.z-a.z+t*(b.v-a.v))];
}

function course(ground){
  const nodes=new Set(spans.map(p=>p.d)),pitch=length/22;
  for(let i=1;i<22;i++){
    nodes.add(i*pitch-.13);
    nodes.add(i*pitch+.13);
  }
  const ds=[...nodes].sort((a,b)=>a-b),rows=[];
  const sides=[-1,-.88,-.8,-.22,-.113,.113,.22,.8,.88,1];
  const exit=sides.map(t=>ground(...ridgePoint(length,t))+.16);
  function row(d){
    const p=sides.map(t=>ridgePoint(d,t));
    const [a,b]=[p[0],p.at(-1)].map(q=>ground(...q));
    // Rise slightly towards the wooded bank. Ease back onto the
    // existing landings at each end, including their original slopes.
    const meet=Math.min(1,d/5.8);
    const fall=Math.min(.024,Math.max(-.024,(b-a)/2));
    const y=Math.max(a+fall,b-fall)+.14+.02*Math.max(0,1-(length-d)/4);
    const xyz=p.map(([x,z],i)=>{
      const level=(ground(x,z)+.16)*(1-meet)+(y+fall*sides[i])*meet;
      // Fan the strips out vertically to the existing crossfall on 九街.
      // Blending against the falling hillside here doubled the end slope.
      return [x,Math.min(level,exit[i]+.239*(length-d)),z];
    });
    return {d,xyz};
  }
  rows.push(row(0));
  for(let i=1;i<ds.length;i++){
    const a=ds[i-1],b=ds[i],n=Math.ceil((b-a)/.91);
    for(let j=1;j<=n;j++)rows.push(row(a+(b-a)*j/n));
  }
  // Each strip stores its two true triangles. Only a few strips share
  // a query cell, even where the footpath makes a tight turn.
  const hash=spatialHash(3),faces=[];
  function face(a,b,c){
    const u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],s=c[2]-a[2],det=u*s-v*r;
    hash.put(Math.min(a[0],b[0],c[0]),Math.min(a[2],b[2],c[2]),
      Math.max(a[0],b[0],c[0]),Math.max(a[2],b[2],c[2]),
      {a,dy:b[1]-a[1],dh:c[1]-a[1],u:s/det,v:-r/det,r:-v/det,s:u/det});
  }
  for(let i=1;i<rows.length;i++){
    const A=rows[i-1].xyz,B=rows[i].xyz,mid=(rows[i-1].d+rows[i].d)/2;
    const band=Math.abs(mid-Math.round(mid/pitch)*pitch)<.131&&mid>1&&mid<length-1;
    for(let j=0;j<sides.length-1;j++){
      const p=[A[j+1],B[j+1],B[j],A[j]];
      face(p[0],p[1],p[2]);
      face(p[0],p[2],p[3]);
      const brick=!band&&[2,4,6].includes(j);
      const c=brick?'#e0c999':!band&&(j===0||j===8)?'#bcae9a':'#a8a7a1';
      faces.push({p,c,brick});
    }
  }
  return {hash,faces,rows};
}

let cache;
function surface(ground){
  if(cache?.ground!==ground)cache={ground,...course(ground)};
  return cache;
}
export const ridgeRows=ground=>surface(ground).rows;
export function ridgeLift(x,z,ground){
  if(!ground||outside(x,z,.01))return 0;
  for(const {a,u,v,r,s,dy,dh} of surface(ground).hash.get(x,z)){
    const X=x-a[0],Z=z-a[2],i=X*u+Z*v,j=X*r+Z*s;
    if(i>=-1e-7&&j>=-1e-7&&i+j<=1.0000001)return a[1]+dy*i+dh*j-ground(x,z);
  }
  return 0;
}

export function makeRidge(env){
  const {ground,quad,mats}=env;
  const {faces,rows}=surface(ground);
  for(const {p,c,brick} of faces)quad(brick&&mats.shanWeave?'shanWeave':'pave',p,c,[0,1,0],.59);
  for(let i=1;i<rows.length;i++){
    const A=rows[i-1].xyz,B=rows[i].xyz;
    for(const d of [-1,1]){
      const a=d<0?A[0]:A.at(-1),b=d<0?B[0]:B.at(-1);
      const u=b[0]-a[0],v=b[2]-a[2],L=Math.hypot(u,v);
      const foot=([x,,z])=>[x,ground(x,z)-.21,z];
      const edge=([x,y,z])=>[x,y-.086,z];
      const normal=[-v*d/L,0,u*d/L];
      quad('white',[a,b,edge(b),edge(a)],'#a6947f',normal);
      quad('pave',[edge(a),edge(b),foot(b),foot(a)],'#958575',normal);
    }
  }
  channel(env);
  // A small panel interrupts the two dark strips near the top of the rise.
  // Follow the slope of the pavers, including under the two lifting slots.
  function panel(d,t,l,w,h,c){
    const p=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>{
      const [x,z]=ridgePoint(d+l*a/2,(t+w*b/2)/1.6);
      return [x,ground(x,z)+ridgeLift(x,z,ground)+h,z];
    });
    quad('pave',p,c);
  }
  panel(92.56,0,.75,.75,.004,'#645945');
  panel(92.56,0,.678,.678,.009,'#bfb095');
  for(const d of [92.33,92.79])panel(d,0,.037,.118,.014,'#564c42');
}

// A grey slot and pale concrete edges run down the wooded side in the
// cycling stills. Let the outside lip follow the bank rather than the
// road surface. Separate removable slabs cross it near the red hydrant.
function channel({quad,ground,mesh,walls,box}){
  const edge=(d,u,h)=>{
    const [x,z]=ridgePoint(d,u/1.6);
    return [x,ground(x,z)+h,z];
  };
  const bands=[[1.89,.09],[1.97,.09],[1.97,.036],[2.26,.036],[2.26,.09],[2.34,.09]];
  const colours=['#c7bfaf','#6e685a','#433f36','#757361','#c6bbad'];
  const row=d=>bands.map(([u,h])=>edge(d,u,h));
  let A=row(6);
  for(let d=6.5;d<=115;d+=.5){
    const B=row(d);
    for(let i=0;i<5;i++){
      const upright=i===1||i===3;
      const u=B[i][0]-A[i][0],v=B[i][2]-A[i][2],k=(i===1?1:-1)/Math.hypot(u,v);
      quad('white',[A[i+1],B[i+1],B[i],A[i]],colours[i],upright?[-v*k,0,u*k]:[0,1,0]);
    }
    for(const [i,t] of [[0,-1],[5,1]]){
      const u=B[i][0]-A[i][0],v=B[i][2]-A[i][2],k=t/Math.hypot(u,v);
      const low=([x,y,z])=>[x,y-.25,z];
      quad('white',[A[i],B[i],low(B[i]),low(A[i])],'#918874',[-v*k,0,u*k]);
    }
    if(d>43&&d<=45||d>107&&d<=108.5){
      const a=d-.489,b=d-.011;
      quad('pave',[edge(a,2.36,.128),edge(b,2.36,.128),edge(b,1.87,.128),edge(a,1.87,.128)],'#bbb09e');
    }
    A=B;
  }
  const [x,y,z]=edge(46.5,2.97,0),red='#b92d26';
  for(const [h,r,H,R] of [[-.12,.15,.29,.15],[.17,.093,.55,.093],[.27,.119,.05,.119],
    [.70,.14,.066,.14],[.766,.136,.1,.054],[.866,.045,.051,.045]]){
    mesh(new T.CylinderGeometry(R,r,H,10),x,y+h+H/2,z,red);
  }
  box('metal',x+.11,y+.421,z,.18,.14,.15,red);
  box('metal',x+.21,y+.449,z,.035,.085,.09,'#bc583f');
  walls.push([x-.13,z,x+.21,z]);
}

export function ridgePlants(plants){
  const plant=(d,u,k,s,j)=>{
    const [x,z]=ridgePoint(d,u/1.6);
    const c=[[.84,1.08,.87],[.9,1.18,.79],[1.05,1.23,.74],[.78,1.02,.84]][j%4];
    plants.push({x,z,k,s,c,stretch:1+.08*Math.sin(d),azimuth:1.84*j});
  };
  for(const [j,[d,u,k,s]] of [
    [6,-4,0,.84],[15,-4.5,0,.95],[23,-4.75,1,1.16],[27,-5,1,1.24],
    [34,-4.5,0,.97],[30,3.12,1,1.09],[38,3.4,1,1.14],[48,-5.7,0,1.07],
    [56,-4.38,0,1.1],[68,-4.22,0,1.15],[78,-4.46,1,1.07],[86,-3.82,0,.76],
    [104,3.53,0,.8],[114,4.3,0,.87],[118,-4.34,1,1.09]
  ].entries())plant(d,u,k,s,j);
  for(let i=0;i<28;i++){
    const d=6.4+1.17*i;
    plant(d,3.37+.21*Math.cos(i*2.4),2,.73+.098*Math.sin(i),i);
    if(i>8&&i<26)plant(d+.35,4.64+.33*Math.sin(i),2,1.04+Math.cos(i*5)*.17,i+1);
  }
  for(let j=0;j<33;j++){
    const d=28+1.85*j;
    if(d<38||d>53)plant(d,-3.61+.23*Math.sin(j*2),2,1+.17*Math.cos(j*3),j);
  }
}
