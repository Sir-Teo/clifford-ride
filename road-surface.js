// Pure road and elevation queries shared by the game and the map-only build.
import {edgeHeight} from './terrain-edge.js';
import {reservoirGrade} from './reservoir-grade.js';
import {crossingGrade} from './crossing-grade.js';
import {lakeClimb,forecourtBank} from './lake-climb.js';

let terr,box,climb,bands;
const band=x=>Math.floor((x-box[0])/16);
export let cause=[];
export function setSurface(terrain,bounds,causeways,path){
  climb=lakeClimb(path);
  terr=terrain;
  box=bounds;
  // Low causeways carry streets over water above the coarse ground grid.
  cause=(causeways||[]).map(([w,p])=>{
    const bank=reservoirGrade({w,p});
    if(bank)return {w,p,bank,x0:-2120,x1:-1500,z0:1310,z1:1590};
    const crossing=crossingGrade(w,p);
    if(crossing)return {w,p,...crossing};
    return {w,p,x0:Math.min(...p.map(a=>a[0]))-w,x1:Math.max(...p.map(a=>a[0]))+w,z0:Math.min(...p.map(a=>a[1]))-w,z1:Math.max(...p.map(a=>a[1]))+w};
  });
  // Keep the exported causeways intact. Each band narrows the plain
  // segment loop. Shaped banks use their own height lookup.
  bands=[];
  for(const c of cause){
    const stop=c.bank?2:c.p.length;
    for(let i=1;i<stop;i++){
      const lo=c.bank?c.x0:Math.min(c.p[i-1][0],c.p[i][0])-c.w;
      const hi=c.bank?c.x1:Math.max(c.p[i-1][0],c.p[i][0])+c.w;
      for(let j=band(lo);j<=band(hi);j++){
        const row=bands[j]??=[],last=row.at(-1);
        if(last?.c===c)last.end=i;
        else row.push({c,start:i,end:i});
      }
    }
  }
  if(climb&&terr.step===12&&box[0]===-2350&&box[2]===-1900)
    terr.fanBank=forecourtBank(grid,ground);
}
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function ground(x,z){
  let y=grid(x,z);
  // Combined extent of the local corrections in patched() below.
  if(x> -1330&&x< -70&&z> -568&&z<596)y=patched(x,z,y);
  if(terr.coach&&x>254&&x<278&&z>-304&&z<-172)y+=terr.coach.offset(x,z);
  if(climb&&x>=394&&x<585&&z>=605&&z<826)y=climb(x,z,y,terr.fanBank);
  const row=bands[band(x)];
  return row?raised(row,x,z,y):y;
}
function raised(row,x,z,y){
  for(const {c,start,end} of row){
    if(x<=c.x0||x>=c.x1||z<=c.z0||z>=c.z1)continue;
    if(c.bank){y=Math.max(y,c.bank.height(x,z));continue}
    for(let i=start;i<=end;i++){
      const a=c.p[i-1],b=c.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz;
      const t=((x-a[0])*dx+(z-a[1])*dz)/L;
      if(t<-.15||t>1.15)continue;
      const k=clamp(t,0,1);
      if(Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k)<=c.w)y=Math.max(y,a[2]+(b[2]-a[2])*k);
    }
  }
  return y;
}
function patched(x,z,y){
  if(terr.porches&&x> -106&&x< -70&&z> -568&&z< -484)
    y+=terr.porches[z< -532?2:x< -90?0:1].offset(x,z);
  if(terr.sixth&&x> -886&&x< -790&&z>296&&z<320)y+=terr.sixth.offset(x,z);
  if(terr.qingyi&&x> -205&&x< -172&&z> -563.5&&z< -530.5)y+=terr.qingyi.offset(x,z);
  if(terr.third&&x> -1306&&x< -1186&&z>44&&z<68)y+=terr.third.offset(x,z);
  if(terr.ninth&&x> -1246&&x< -1186&&z>344&&z<368)y+=terr.ninth.offset(x,z);
  if(terr.eighth&&x> -1306&&x< -1282&&z>248&&z<284)y+=terr.eighth.offset(x,z);
  if(terr.star&&x> -1330&&x< -1294&&z>44&&z<152){
    const patch=z>=104?terr.star:x< -1318&&z>=92?terr.star.parking:terr.star.climb[z>=68?1:0];
    y+=patch.offset(x,z);
  }
  if(terr.forecourt&&x> -946&&x< -934&&z>104&&z<128)y+=terr.forecourt.offset(x,z);
  if(terr.campus&&x> -1114&&x< -934&&z>128&&z<224)y+=terr.campus.offset(x,z);
  if(terr.breeze&&x> -1102&&x< -982&&z>284&&z<392)y+=terr.breeze.offset(x,z);
  if(terr.garden&&x> -1150&&x< -1078&&z>452&&z<596)y+=terr.garden.offset(x,z);
  return y;
}
export function grid(x,z){
  const g=terr,fx=clamp((x-box[0])/g.step,0,g.nx-1.001),fz=clamp((z-box[2])/g.step,0,g.nz-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,H=g.H,o=j*g.nx+i;
  const a=H[o],d=H[o+1],b=H[o+g.nx],c=H[o+g.nx+1];
  const edge=g.edge;
  if(edge&&i===edge.i&&j>=edge.j&&j<edge.j+edge.rows.length)return edgeHeight(edge,j-edge.j,u,v,d,c);
  const y=u+v<=1?a+u*(d-a)+v*(b-a):c+(1-u)*(b-c)+(1-v)*(d-c);
  return terr.bend&&terr.bend.field.contains(x,z)?y+terr.bend.offset(x,z):y;
}
export const pts=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push([r[i]/10,r[i+1]/10]);return o};
export function at(r,d,out){d=clamp(d,0,r.len);const L=r.L,n=L.length-1;let k=1;if(n>10){let lo=1,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(L[m]<d)lo=m+1;else hi=m}k=lo}else while(k<n&&L[k]<d)k++;const a=r.p[k-1],b=r.p[k],l=L[k]-L[k-1]||1,t=(d-L[k-1])/l,dx=b[0]-a[0],dz=b[1]-a[1];if(out){out[0]=a[0]+dx*t;out[1]=a[1]+dz*t;out[2]=dx/l;out[3]=dz/l;return out}return[a[0]+dx*t,a[1]+dz*t,dx/l,dz/l]}

// Interpolate a three-metre cell of the road ribbon, including its diagonal.
// A single broad strip replaces the usual narrower columns in compact mode.
export function roadCell(point,width,surface,compact){
  const n=compact?1:Math.ceil(width/2.6),span=width/n;
  const row=u=>Array.from({length:n+1},(_,i)=>surface(...point(u,i*span-width/2)));
  const a=row(-1.5),b=row(1.5);
  return (u,v,h)=>{
    const [x,z]=point(u,v),t=u/3+.5,p=(v+width/2)/span,i=Math.min(n-1,Math.floor(p)),s=p-i;
    const y=a[i]*(1-Math.max(t,s))+b[i+1]*Math.min(t,s)+(s<t?b[i]*(t-s):a[i+1]*(s-t));
    return [x,y+h,z];
  };
}
