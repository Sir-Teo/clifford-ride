// Photo 1, western lawn looking towards the boat landing and 倚湖湾.
// The seven gold panels in the photo give the bearing and focal length.
import {lawnTrees} from './lake-planting.js';
import {lightShelters} from './lake-lighting.js';
import {westLookout} from './lake-walk.js';
import {lakeCanopy,yihuPlan} from './lake-towers.js';

export function lakeLook(hash,ground){
  if(hash!=='#lakeview')return;
  const d=36,yaw=-1.889,p=-.164;
  const x=280-d*Math.sin(yaw)*Math.cos(p),z=739.6-d*Math.cos(yaw)*Math.cos(p);
  return {x,z,d,yaw,p,focus:20.24-ground(x,z)-Math.sin(p)*d,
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
      box('plain',u,y+.12,v,.293,.862,.293,'#c2ac8f');
      box('plain',u,y+.982,v,.36,.071,.36,stone);
    }
    for(const h of [.396,.795])box('metal',a,y+h,b,w,.085,d,'#70574a');
    solid(a,b,w+.24,d+.24);
  }
}

function westLawn({items,box},level){
  for(let j=0;j<36;j++){
    items.push({x:284.76+.039*(17.85-j*.51),z:730+j*.51,y:level+.49,k:2,
      s:.71+.047*Math.sin(j),stretch:.68,a:1,c:[.71,.65,.45]});
  }
  // A second, lower line of shoots closes the little daylight gaps
  // between bushes without losing the uneven upper outline.
  for(let j=0;j<23;j++)items.push({x:284.58,z:737+j*.399,k:2,y:level+.47,
    s:.51+.058*Math.sin(j*2.8),stretch:.75,c:[.46,.51,.39],a:1,azimuth:j*2.37});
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
  // Keep the small hip roofs beside the promenade clear of trunks.
  const southZ=(x,z)=>Math.abs(x-437.5)<4?Math.min(z,814.9):
    Math.abs(x-329)<4.6?Math.min(z,813.9):z;
  // Keep the line of sight between the two close trees. The far row
  // screens the tower bases but leaves the two shelters open.
  items.push({x:410.1,z:817.71,k:0,s:1.86,stretch:.84,crown:0,c:[.51,.61,.52]},
    {x:399.91,z:817.58,k:0,s:1.12,crown:0,c:[.66,.74,.64]});
  // The bank visible beneath the taller trees, partly screening
  // the right hand sail and the low roofs across the landing.
  for(const [x,z,s] of [[367,809,1.13],[370,811,1.16],[395,812,.87],[428,817,1.54],
      [457,819,1.73],[481,819,1.91],[533,815,1.31],[570,799,1.44],[574,799,1.26],
      [577,798,1.33],[581,797,1.48],[579,794,1.26],[579,787,1.34]]){
    items.push({x,z,k:0,s,stretch:.74,azimuth:x*.47,crown:0,c:[.45,.54,.43]});
  }
  // Mature trees close the gaps between the two shelters. Use a lower
  // second row beside the water. Offset the plantings from the jetty.
  for(let j=0;j<51;j++){
    const x=322+4.44*j;
    if(Math.abs(x-384)<11||x>543)continue;
    const z=x<404?811.4:southZ(x,814.6+1.31*Math.sin((x-404)*.026));
    items.push({x,z,k:0,s:1.09+.33*Math.cos(2.1*j),stretch:.89,
      azimuth:j*2.4,crown:1,c:[.38,.48,.41]});
  }
  for(let j=0;j<19;j++){
    const z=700+4.78*j;
    const x=z>785?581:587+3*Math.sin(.58*j);
    items.push({x,z,k:0,s:1.41+.42*Math.sin(1.7*j),stretch:.92,
      azimuth:j*2.4,crown:0,c:[.42,.49,.4]});
  }
  for(let j=0;j<32;j++){
    const x=321+j*7.3;
    if(Math.abs(x-384)<11)continue;
    items.push({x,z:southZ(x,818+Math.sin(j*2.1)*3),k:0,s:1.72+.31*Math.cos(j*.7),growth:1.09,c:[.43,.59,.53]});
  }
  for(let j=0;j<19;j++){
    const z=690+j*5.86;
    if(z>784)continue;
    items.push({x:z>782?579:585+Math.sin(j*1.3)*5,z,k:0,s:1.93+.41*Math.cos(j*1.51),growth:1.14,c:[.47,.62,.56]});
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
  lightShelters(site,level,local=>{
    landing(local,level);
    shade(local,level);
    westLookout(local,level);
  });
  westLawn(site,level);
  lawnTrees(site,level);
}
