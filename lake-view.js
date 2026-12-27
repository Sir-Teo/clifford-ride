// Photo 1, western lawn looking towards the boat landing and 倚湖湾.
// The seven gold panels in the photo give the bearing and focal length.
import {lakeCanopy,yihuPlan} from './lake-towers.js';

export function lakeLook(hash,ground){
  if(hash!=='#lakeview')return;
  const d=36,yaw=-1.887,p=-.16;
  const x=281.4-d*Math.sin(yaw)*Math.cos(p),z=740-d*Math.cos(yaw)*Math.cos(p);
  return {x,z,d,yaw,p,focus:ground(281.4,740)+2.19-ground(x,z)-Math.sin(p)*d,
    fov:63.9,minHorizontalFov:50,minD:15};
}

const ivory='#f5ebd4',stone='#ae9a80',tau=Math.PI*2;
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Keep the arched landing in front of the existing jetty. An open
// lantern and a second roof tier project above the tree line.
function landing({box,cyl,solid,beam,V},level){
  const x=562,z=795,y=level+.73;
  cyl('plain',x,level-2,z,6.26,2.73,stone,32);
  cyl('plain',x,y-.15,z,6.42,.21,ivory,32);
  const at=(a,r,h)=>V(x+r*Math.cos(a),y+h,z+r*Math.sin(a));
  for(let j=0;j<10;j++){
    const a=tau*j/10,q=at(a,5,0);
    cyl('plain',q.x,y,q.z,.39,.42,stone,10);
    cyl('white',q.x,y+.42,q.z,.243,4.69,ivory,10);
    cyl('white',q.x,y+3.17,q.z,.33,.22,ivory,10);
    solid(q.x,q.z,.66,.66);
    const A=at(a,5,3.4),B=at(a+tau/10,5,3.4);
    const arch=t=>A.clone().lerp(B,.5-.5*Math.cos(t)).add(V(0,1.26*Math.sin(t),0));
    for(let k=0;k<8;k++)beam('white',arch(k*Math.PI/8),arch((k+1)*Math.PI/8),.46,.36,ivory);
    const u=at(a,1.87,0);
    cyl('white',u.x,y+6.26,u.z,.14,1.22,ivory,8);
  }
  cyl('plain',x,y+4.82,z,5.41,.53,ivory,32);
  for(const [h,r,R,H] of [[5.34,6.07,2.06,1.18],[7.42,2.58,.16,1.01]]){
    cyl('plain',x,y+h-.09,z,r,.18,'#a25131',40);
    cyl('tile',x,y+h+.09,z,r,H,'#d26241',40,R);
    cyl('plain',x,y+h+.09+H,z,R+.16,.13,'#ffc79c',40);
  }
  cyl('metal',x,y+8.62,z,.14,.63,'#c49140',8,.02);
}

// Two fabric peaks over the water, following the existing platform.
function shade({box,cyl,solid,buf,mats},level){
  const x=384,z=803,y=level+.62;
  box('plain',x,level-1.6,z+.5,15,2.22,20,stone);
  box('plain',x,y,z+.5,15.3,.15,20.3,ivory);
  // Small triangles form one large sail. Keep the tips in the same
  // draw as the hem, including beyond the compact trim draw distance.
  mats.lakeCloth=mats.white;
  const cloth=buf('lakeCloth',x,z);
  for(const side of [-1,1]){
    const v=z+side*3.95;
    cyl('white',x,y+.14,v,.163,6.49,ivory,10);
    solid(x,v,.4,.4);
    const point=(a,t)=>{
      const r=.06+4.02*t;
      return [x+1.23*r*Math.cos(a),y+3.26+3.29*(1-t)**2+.16*Math.cos(8*a)*t**3,v+r*Math.sin(a)];
    };
    for(let j=0;j<48;j++){
      const a=j*tau/48,b=(j+1)*tau/48,mid=(a+b)/2;
      for(let k=0;k<8;k++){
        const t=k/8,u=(k+1)/8,s=1.63*(1-(t+u)/2),n=Math.hypot(1,s);
        const tone=.91+.08*Math.cos(8*mid);
        cloth.quad(point(a,t),point(b,t),point(b,u),point(a,u),
          [Math.cos(mid)*s/n,1/n,Math.sin(mid)*s/n],uv,[tone,tone,tone*.93]);
      }
      const p=point(a,1),q=point(b,1);
      cloth.quad(p,q,[q[0],q[1]-.16,q[2]],[p[0],p[1]-.16,p[2]],
        [Math.cos(mid),0,Math.sin(mid)],uv,[.64,.61,.55]);
    }
  }
  for(const [a,b,w,d] of [[x-7.3,z+.5,.12,20],[x+7.3,z+.5,.12,20],[x,z-9.3,14.6,.12]]){
    const count=Math.round(Math.max(w,d)/1.75);
    for(let k=0;k<=count;k++){
      const u=a+(k/count-.5)*w,v=b+(k/count-.5)*d;
      box('plain',u,y+.12,v,.36,1.12,.36,ivory);
      box('plain',u,y+1.24,v,.423,.079,.423,stone);
    }
    for(const h of [.46,.94])box('metal',a,y+h,b,w,.085,d,'#70574a');
    solid(a,b,w+.24,d+.24);
  }
}

function westLawn({buf,items,ground,box},level){
  // The terrain grid falls away behind the lake's retaining wall.
  // Bring the planted slope up to the coping, easing into grade inland.
  const grass=buf('hedge',282,740);
  const point=(u,v)=>{
    const x=273+u,z=726+v;
    const f=Math.min(1,v/5,(25-v)/3,Math.max(0,(u-7)/4));
    return [x,ground(x,z)*(1-f)+(level+.54)*f+.021,z];
  };
  for(let j=0;j<25;j++)for(let k=0;k<13;k++){
    grass.quad(point(k,j),point(k,j+1),point(k+1,j+1),point(k+1,j),[0,1,0],
      uv.map(([a,b])=>[(k+b)*1.24,(j+a)*1.24]),[.24,.29,.18]);
  }
  for(let j=0;j<36;j++){
    items.push({x:284.76+.039*(17.85-j*.51),z:730+j*.51,y:level+.41,k:2,s:.56+.085*Math.sin(j),a:1,c:[.56,.67,.47]});
  }
  // Low planting and a masonry edge run beside the two landings.
  // Keep the existing volleyball court, jetty and platform clear.
  for(const [a,b] of [[403,499],[499,533],[533,551]]){
    const end=x=>x<499?811+(x-403)*.035:814.36-(x-499)*.18;
    const yaw=Math.atan2(end(a)-end(b),b-a),w=Math.hypot(b-a,end(a)-end(b));
    box('plain',(a+b)/2,level-.96,(end(a)+end(b))/2,w,1.61,1.03,stone,yaw);
    for(let i=a+2;i<b;i+=4.4){
      const h=1.1+.63*Math.sin(i*1.27);
      box('hedge',i,level+.37,end(i)+1.77,4.57,h,2.46,'#899379',yaw);
    }
  }
  // Keep the line of sight between the two close trees. The far row
  // screens the tower bases but leaves the two shelters open.
  items.push({x:285.1,z:737.71,k:0,s:.57,stretch:.63,y:level+.38,crown:0,c:[.51,.61,.52]},
    {x:284.91,z:744.58,k:0,s:.42,y:level+.38,crown:0,c:[.66,.74,.64]});
  for(let j=0;j<32;j++){
    const x=321+j*7.3;
    if(Math.abs(x-384)<11)continue;
    items.push({x,z:818+Math.sin(j*2.1)*3,k:0,s:1.36+.34*Math.cos(j*.7),c:[.59,.75,.66]});
  }
  for(let j=0;j<19;j++){
    const z=690+j*5.86;
    if(z>784)continue;
    items.push({x:585+Math.sin(j*1.3)*5,z,k:0,s:1.48+.45*Math.cos(j*1.51),c:[.62,.69,.62]});
  }
}

// Compact walls have generic glazing. Carry the same openwork crowns,
// central shafts and gold diamonds as the full tower models.
export function compactCrowns({tops,box,buildings}){
  const outlines=buildings.slice(1124,1138);
  for(const t of tops){
    if(t.st!==2||t.floors!==30||!outlines.some(b=>b[3]===t.name&&b[4].length===t.p.length*2&&
      b[4].every((v,i)=>v===Math.round(t.p[i>>1][i%2]*10))))continue;
    lakeCanopy(t,box);
    const {P,dx,dz}=yihuPlan(t.p),yaw=Math.atan2(dz,-dx);
    const block=(u,v,y,w,h,d,c,roll=0)=>box('plain',...P([u,v],y),w,h,d,c,yaw,0,roll);
    block(0,27.98,t.lo,4.9,t.top-t.lo,.51,'#999f9e');
    for(const s of [-1,1])block(s*2.52,28.28,t.lo,.53,t.top-t.lo,.69,'#eeece7');
    for(let i=3;i<=23;i+=4)block(0,28.29,t.lo+i*3.1,5.1,.41,.49,ivory);
    block(0,28.39,t.top-6.2,5.4,6.2,.55,ivory);
    block(0,28.77,t.top-4.39,2.56,2.56,.28,'#b58a48',Math.PI/4);
  }
}

export function lakePromenade(site,level){
  landing(site,level);
  shade(site,level);
  westLawn(site,level);
}
