// U runs across each frontage, V points at the street. Heights start at
// the threshold. The original Hupan plans use the reverse U convention.
import {wallSeed} from './architecture.js';

const square=[[0,0],[1,0],[1,1],[0,1]];
const paneUV=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
export function hupanEnv(env,site){
  const {buf,box,lin}=env,{front:f,base,x,z,seed}=site;
  const color=c=>typeof c==='string'?lin(c):c;
  const vx=site.fx??f,vz=site.fz??0,ux=site.fz??0,uz=site.fx===undefined?f:-site.fx;
  const angle=Math.atan2(vx,vz);
  const point=(u,y,v)=>[x+vx*v+ux*u,base+y,z+vz*v+uz*u];
  const block=(u,y,v,w,h,d,c,material='plain',yaw=0)=>
    site.fx===undefined?box(material,...point(u,y,v),d,h,w,color(c),-yaw):
      box(material,...point(u,y,v),w,h,d,color(c),angle+yaw);
  function quad(material,points,c,uv=square,id){
    const [a,b,t]=points;
    const U=b[0]-a[0],Y=b[1]-a[1],V=b[2]-a[2];
    const p=t[0]-a[0],q=t[1]-a[1],r=t[2]-a[2];
    const nv=U*q-Y*p,nu=Y*r-V*q,ny=V*p-U*r;
    const nx=vx*nv+ux*nu,nz=vz*nv+uz*nu;
    const l=Math.hypot(nx,ny,nz);
    if(l)buf(material,x,z).quad(...points.map(t=>point(...t)),[nx/l,ny/l,nz/l],uv,color(c),id);
  }
  let opening=0;
  // Use the same room atlas as the surrounding walk-ups. Separate panes
  // share a wall id to keep the interior lighting consistent across the bay.
  function windowBay(u,y,v,w,h,divisions,c='#344442',direction=1){
    const side=Math.abs(direction)===2,sign=Math.sign(direction);
    const at=(s,t,d)=>side?[u+sign*d,y+t,v+s]:[u+s,y+t,v+sign*d];
    const id=wallSeed(seed,opening++),frame=color(c);
    const n=side?[ux*sign,0,uz*sign]:[vx*sign,0,vz*sign];
    function panel(a,b,y0,y1,d,col,glass=false){
      buf(glass?'dquPane':'metal',x,z).quad(...[at(a,y0,d),at(b,y0,d),at(b,y1,d),at(a,y1,d)]
        .map(p=>point(...p)),n,glass?paneUV:square,col,glass?id:undefined);
    }
    const l=-w/2,r=w/2;
    panel(l,r,0,h,.024,frame);
    const m=Math.max(1,divisions|0),pitch=w/m;
    for(let i=0;i<m;i++){
      const a=l+i*pitch+(i?.023:.062),b=l+(i+1)*pitch-(i+1<m?.023:.062);
      const tint=[[.036,.103,.092],[.044,.109,.112],[.024,.074,.078]][wallSeed(seed,id,i)%3];
      panel(a,b,.059,h-.054,.035,tint,true);
    }
    if(h>1.39)panel(l,r,h-.412,h-.37,.046,frame);
    block(...at(0,-.055,.06),side?.16:w+.11,.065,side?w+.11:.16,'#e0dcca');
  }
  return {...env,block,point,quad,windowBay};
}
