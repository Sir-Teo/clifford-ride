// The west drive flares into a wider paved apron around the ticket island.
// The road through the two open east bays retains its survey alignment.
import {roadProfile} from './road-wear.js';

export const boothX=-1124.61,gateZ=19.65;
const left=-1132.97,right=-1109.65,north=-1.5,south=37.5;
export const westGateHeight=.199;
export function onWestGate(x,z){
  return x>=left&&x<=right&&z>=north&&z<=south;
}
export function clearWestGate(t){
  if(!onWestGate(t.x,t.z))return;
  if(t.k===4){
    // Place the one vehicle alongside the west reader and keep the others
    // on the paved shoulder. The apartment side of the gate has two bays.
    // The 2017 view from the north looks at the boot of a silver saloon.
    if(t.x===-1115.8&&t.z===21.5)
      Object.assign(t,{x:-1128.25,s:0,parkModel:0,c:[.48,.48,.46],samplePaint:true});
    else if(t.x>=-1116&&t.x<=-1115.6)t.x=-1113.43;
    return;
  }
  if(t.k===3&&t.x===-1122.8&&t.z===26.5){t.z=41.33;return}
  if(t.k>2)return;
  if(t.x> -1118){
    t.x=t.k===0?-1107.3:-1108.6;
  }else{
    // Keep the old row of shrubs along the path. The tree between the
    // western tower and the columns moves to the back of the clearing.
    if(t.k===0){
      t.x=t.z>17?-1135.73:-1139.63;
      t.z=21.9+.541*t.z;
    }else{
      t.x=-1133.23;
      if(t.z<20)t.z=20+t.z*.85;
    }
  }
}

export function gateApron({buf,box,ground,lin,solid}){
  const lane=buf('lane',boothX,gateZ),paint=buf('white',boothX,gateZ);
  const level=(x,z)=>ground(x,z)+westGateHeight,pt=(x,z,y=0)=>[x,level(x,z)+y,z];
  const profile=roadProfile({w:right-left},0,true);
  const up=[0,1,0],v=[[0,0],[0,1],[1,1],[1,0]];
  const close=(p,q,n)=>lane.quad(p,q,[q[0],q[1]-.26,q[2]],[p[0],p[1]-.26,p[2]],
    n,v,[.43,.42,.41]);
  for(let x=left;x<right;x+=1.5)for(let z=north;z<south;z+=1.5){
    const X=Math.min(right,x+1.5),Z=z+1.5,c=[pt(x,z),pt(x,Z),pt(X,Z),pt(X,z)];
    lane.quad(...c,up,c.map(([x,,z])=>[x-(right+left)/2,z-north]),[.72,.71,.68],profile);
    if(x===left)close(c[0],c[1],[-1,0,0]);
    if(X===right)close(c[2],c[3],[1,0,0]);
    if(z===north)close(c[3],c[0],[0,0,-1]);
    if(Z===south)close(c[1],c[2],[0,0,1]);
  }
  const yellow='#e5a735',white='#f4f0e6',dark='#292a2b';
  function mark(x,z,X,Z,w,c){
    const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/.78),a=w*.5*(Z-z)/l,b=w*.5*(x-X)/l;
    const p=(i,t)=>pt(x+(X-x)*i/n+t*a,z+(Z-z)*i/n+t*b,.016);
    for(let i=0;i<n;i++)paint.quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),up,v,lin(c));
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const d=5.07+i*1.93,z=gateZ+s*d,a=2.37*(11.9-d)/(11.9-3.26);
      for(const k of [-1,1])mark(boothX+k*a,z,boothX,z+s*(.63+.47*a),.25,yellow);
    }
    mark(boothX,gateZ+11.9*s,boothX,gateZ+17.8*s,.154,yellow);
    for(const k of [-1,1])mark(boothX+2.37*k,gateZ+3.26*s,boothX,gateZ+11.9*s,.159,yellow);
    mark(-1118.58,gateZ+s*3.1,-1118.58,gateZ+s*6.25,.139,white);
    mark(-1118.58,gateZ+s*7.74,-1118.58,gateZ+s*10.9,.139,white);
    for(const x of [-1116.72,-1128.15])mark(x-1.59,gateZ+s*3.54,x+1.59,gateZ+s*3.54,.149,white);
  }
  for(const s of [-1,1])mark(boothX+2.37*s,gateZ-3.26,boothX+2.37*s,gateZ+3.26,.159,yellow);

  // A dark cover cuts the white lane dash on the north approach, in
  // both the 2017 view under the canopy and the 2022 reverse view.
  const lid=(u,v)=>pt(-1118.36+u,10.61+v,.026);
  buf('laneIron',boothX,gateZ).quad(lid(-.46,-.46),lid(-.46,.46),
    lid(.46,.46),lid(.46,-.46),up,v,[.88,.88,.88]);

  // Rounded black-and-yellow edging follows the grade at both noses.
  const x=boothX,z=gateZ;
  const edge=(u,d,U,D,i)=>{
    const X=(u+U)/2,Z=(d+D)/2;
    box('metal',X,level(X,Z)-.045,Z,Math.hypot(U-u,D-d)+.013,.195,.131,
      i%2?dark:yellow,-Math.atan2(D-d,U-u));
  };
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const p=j=>[x-1.85*Math.cos(j*Math.PI/12),z+s*(3+1.85*Math.sin(j*Math.PI/12))];
      edge(...p(i),...p(i+1),i);
      edge(x+1.85*s,z-3+.5*i,x+1.85*s,z-2.5+.5*i,i);
    }
    // Clipped chartreuse planting at the sign and the rear door.
    for(let j=s<0?0:3;j<7;j++){
      const Z=z+s*(2.29+j*.346),w=3.37*Math.sqrt(1-(Math.max(0,j-2)/4.89)**2);
      box('hedge',x,level(x,Z)-.07,Z,w,.428+.04*Math.cos(j),.406,
        s<0?[1.29,1.2,.61]:[.84,.92,.73]);
    }
    solid(x,z+s*3.27,2.81,2.2);
  }
  for(const x of [-1131.4,-1111.68]){
    for(let j=0;j<14;j++)for(const s of [-1,1]){
      const a=x+(j-7)*.164,b=z+(j-7)*.422;
      edge(x+1.15*s,b,x+1.15*s,b+.422,j);
      if(j%2===0)edge(a,z+2.956*s,a+.328,z+2.956*s,j/2);
    }
    solid(x,z,2.3,5.92);
  }
}
