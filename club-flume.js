// Two open helices joined by their common internal tangent. The deck,
// chute, lip, collars and steelwork share a single arc-length coordinate.
import {Vector3} from './lib/three.module.min.js';

const pi=Math.PI,tau=2*pi;
const V=(x,y,z)=>new Vector3(x,y,z);
const [ax,az,bx,bz]=[708.3,-792.6,719.5,-800.4],ra=3.92,rb=3.36;
const theta=Math.atan2(bz-az,bx-ax)-Math.acos((ra+rb)/Math.hypot(bx-ax,bz-az));
const a0=pi/2,a1=theta+3*tau,b0=theta+pi,b1=.32-tau;
const arc=ra*(a1-a0),crossing=Math.sqrt((bx-ax)**2+(bz-az)**2-(ra+rb)**2);
const end=arc+crossing+rb*(b0-b1);
export const flumeLength=end+5.85;
const grade=10.12/(flumeLength-2.925);
export function flumeAt(d){
  const a=Math.min(a1,a0+d/ra),b=Math.max(b1,b0-(d-arc-crossing)/rb);
  const first=d<arc+crossing,t=first?a:b,straight=first?Math.max(0,d-arc):Math.max(0,d-end);
  const X=first?ax:bx,Z=first?az:bz,r=first?ra:rb;
  const dx=(first?-1:1)*Math.sin(t),dz=(first?1:-1)*Math.cos(t);
  const y=43.56-grade*(d-Math.max(0,d-end)**2/11.7);
  return {x:X+Math.cos(t)*r+dx*straight,y,z:Z+Math.sin(t)*r+dz*straight,dx,dz};
}

const cream='#f4f2e4',zinc='#b7c6c7';
const colors=['#e04149','#f98522','#ffd536','#1db484','#18b5dd','#3368bc','#a72c83'];
const point=(s,u=0,v=0)=>V(s.x-s.dz*u,s.y+v,s.z+s.dx*u);
function sectionShape(compact){
  // Keep an open trough in the phone view, using six points per section.
  if(compact)return [[-.8,.71],[-.34,0],[.34,0],[.8,.71],[.47,-.09],[-.47,-.09]];
  // A rolled rim on a U-shaped fibreglass section. The lining is
  // lighter at the water line. Keep the outside of the chute solid.
  const profile=[[-.812,.71],[-.771,.753],[-.705,.74],[-.675,.69]];
  for(let i=1;i<=12;i++){
    const t=i*pi/13;
    profile.push([-.675*Math.cos(t),.69-.69*Math.sin(t)]);
  }
  profile.push([.675,.69],[.705,.74],[.771,.753],[.812,.71]);
  for(let i=0;i<=12;i++){
    const t=i*pi/12;
    profile.push([.755*Math.cos(t),.67-.764*Math.sin(t)]);
  }
  return profile;
}

export function clubFlume(env){
  const {buf,lin,box,cyl,beam,compact}=env;
  const b=buf('white',ax,az),steps=compact?2:7;
  const outline=sectionShape(compact).map(([x,y],i,p)=>{
    const [a,c]=p[(i+p.length-1)%p.length],[u,v]=p[(i+1)%p.length];
    const nx=c-v,ny=u-a,n=Math.hypot(nx,ny);
    return [x,y,nx/n,ny/n];
  });
  function section(s,c,collar=false){
    const start=b.nv;
    for(const [i,[u,v,nx,ny]] of outline.entries()){
      const p=point(s,u+nx*(collar?.021:0),v+ny*(collar?.021:0));
      const shade=compact?(i<4?1.16:.78):i>19?.78:i>=3&&i<=16?1.17:1;
      b.v(p.x,p.y,p.z,-s.dz*nx,ny,s.dx*nx,0,0,c[0]*shade,c[1]*shade,c[2]*shade);
    }
    return start;
  }
  function join(a,d){
    const n=outline.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      b.tri(a+i,a+j,d+i,d+i,a+j,d+j);
    }
  }
  const segments=32;
  for(let i=0;i<segments;i++){
    const col=lin(colors[(i+4)%7]);
    let prev;
    for(let j=0;j<=steps;j++){
      const s=flumeAt(flumeLength*(i+j/steps)/segments);
      const row=section(s,col);
      if(j)join(prev,row);
      prev=row;
    }
    if(!compact&&i>0){
      const d=i*flumeLength/segments;
      join(section(flumeAt(d-.023),col,true),section(flumeAt(d+.023),col,true));
    }
  }
  const strut=(a,b,r=.085,c=cream)=>beam('white',a,b,r,r,c);
  const loops=[[ax,az,0,arc,ra],[bx,bz,arc+crossing,end,rb]];
  if(compact){
    const z=az+ra;
    for(const side of [-1,1])
      box('white',ax+3.28,33.12,z+side*1.09,.22,10.12,.22,cream);
    box('plain',ax+1.72,43.24,z,3.45,.23,2.47,'#eee3bc');
    beam('white',V(ax+2.44,43.37,z+1.21),V(ax+2.44,38.42,z+9.12),1.43,.19,cream);
    for(const [x,Z,start,stop,r] of loops){
      box('white',x,33.12,Z,.42,flumeAt(start).y+1.12-33.12,.42,cream);
      for(let d=start+.45;d<stop;d+=pi*r/2){
        const v=point(flumeAt(d),0,-.14);
        strut(V(x,v.y,Z),v,.16);
      }
    }
    for(const d of [arc,arc+crossing,end+1,end+4.76]){
      const {x,y,z}=flumeAt(d);
      box('white',x,33.12,z,.31,y-33.2,.31,cream);
    }
    return;
  }
  const column=(x,z,cap,r)=>{
    cyl('white',x,33.12,z,r,cap-33.12,cream,16);
    cyl('plain',x,33.145,z,r+.114,Math.min(.33,cap-33.145),'#d6cabb',16);
    cyl('metal',x,cap-.16,z,r+.038,.12,zinc,16);
  };
  // The two central masts carry a radial bracket at each quarter turn.
  for(const [x,z,d0,d1,r] of loops){
    column(x,z,flumeAt(d0).y+1.12,.225);
    for(let d=d0+.45;d<d1;d+=pi*r/2){
      const s=flumeAt(d),m=point(s,0,-.19);
      strut(V(x,m.y,z),m,.154);strut(V(x,m.y-1.2,z),m,.107);
      strut(point(s,-.59,-.155),point(s,.59,-.155),.108,zinc);
      cyl('metal',x,m.y-.104,z,.257,.21,zinc,12);
    }
  }
  // Two triangular web girders under the long straight span.
  const n=6;
  for(const side of [-1,1])for(let j=0;j<n;j++){
    const s=flumeAt(arc+crossing*j/n),e=flumeAt(arc+crossing*(j+1)/n);
    const p=point(s,.42*side,-.1),q=point(e,.42*side,-.1);
    const A=point(s,.42*side,-.59),B=point(e,.42*side,-.59);
    strut(p,q);strut(A,B);strut(j%2?p:q,j%2?B:A,.064);strut(A,p,.05);
    if(side===1&&(j===0||j===n-1)){
      const t=j===0?s:e;
      column(t.x,t.z,t.y-.11,.17);
      strut(point(t,-.54,-.54),point(t,.54,-.54),.124);
    }
  }
  // Open landing and stair from the south terrace. The launch faces west.
  const z=az+ra,y=43.47;
  box('plain',ax+1.72,y-.23,z,3.45,.23,2.47,'#eee3bc');
  const cx=ax+2.44,nSteps=28;
  for(const side of [-1,1]){
    for(const x of [ax+.17,ax+3.28]){
      column(x,z+side*1.09,y,.121);
      cyl('metal',x,y,z+side*1.12,.046,1.15,zinc,8);
    }
    const w=side<0?3.41:cx-.71-ax;
    if(side>0)cyl('metal',ax+w,y,z+1.12,.046,1.15,zinc,8);
    for(const h of [.31,.68,1.13]){
      box('metal',ax+w/2,y+h,z+side*1.12,w,.051,.051,zinc);
      box('metal',ax+3.28,y+h,z+side*.56,.048,.06,1.12,zinc);
    }
  }
  // Clear width 1.36 m beside the flume. The staircase lands above
  // the south walkway, clear of the loop by the time it descends.
  for(let j=0;j<nSteps;j++){
    const h=(y-38.48)/nSteps;
    box('plain',cx,y-h*(j+1)-.15,z+1.38+j*.282,1.43,.16,.291,cream);
  }
  for(const side of [-1,1]){
    const x=cx+side*.7;
    for(const h of [-.29,.54,1.065])
      strut(V(x,y+h,z+1.21),V(x,38.48+h,z+9.12),h<0?.158:.056,h<0?cream:zinc);
    for(let j=0;j<=7;j++)cyl('metal',x,y-(y-38.48)*j/7-.26,z+1.21+7.91*j/7,.033,1.35,zinc,7);
  }
  for(const d of [end+1,end+4.76]){
    const s=flumeAt(d);
    column(s.x,s.z,s.y-.09,.11);
  }
}
