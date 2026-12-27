// Photo 1, western lawn looking towards the boat landing and 倚湖湾.
// The seven gold panels in the photo give the bearing and focal length.
import {lawnTrees,nearHedge} from './lake-planting.js';
import {lightShelters,sailMasts} from './lake-lighting.js';
import {farBank} from './lake-bank.js';
import {westLookout} from './lake-walk.js';
import {lakeCanopy,yihuPlan} from './lake-towers.js';

export function lakeLook(hash,ground){
  if(hash!=='#lakeview')return;
  const d=36,yaw=-1.889,p=-.164;
  const x=280-d*Math.sin(yaw)*Math.cos(p),z=739.6-d*Math.cos(yaw)*Math.cos(p);
  return {x,z,d,yaw,p,focus:20.24-ground(x,z)-Math.sin(p)*d,
    // The waterline drops to the right in the handheld portrait.
    bankRoll:.047,fov:63.9,minHorizontalFov:50,minD:15};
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
  // Photo 1 shows a broad pale cornice, a short bright drum below the
  // red cap and a darker line around the eaves of the main roof.
  cyl('plain',x,y+4.82,z,5.41,.43,ivory,32);
  cyl('white',x,y+5.23,z,5.78,.13,'#eedfbe',40);
  cyl('plain',x,y+6.4,z,1.71,.96,'#a47459',24);
  for(const [h,r,R,H] of [[5.34,6.07,2.06,1.25],[7.42,2.58,.16,.84]]){
    cyl('plain',x,y+h-.04,z,r,.151,'#994630',40);
    cyl('tile',x,y+h+.11,z,r,H,'#d57451',40,R);
    cyl('plain',x,y+h+.09+H,z,R+.111,.105,'#edba92',40);
  }
  cyl('metal',x,y+8.39,z,.14,.63,'#b3894d',8,.02);
}

// Two fabric peaks over the water, following the existing platform.
function shade({box,cyl,solid,buf,mats},level){
  const x=384,z=806.175,y=level+.62;
  // The platform's north corner lines up with the last break in the
  // planting. A darker water course sits below the warm stone coping.
  box('plain',x,level-1.6,z,15,2.22,14.65,stone);
  box('plain',x,level-.24,z,15.06,.43,14.71,'#7f725c');
  box('plain',x,y,z,15.3,.15,14.95,'#cfb895');
  // Small triangles form one large sail. Keep the tips in the same
  // draw as the hem, including beyond the compact trim draw distance.
  mats.lakeCloth=mats.white;
  const cloth=buf('lakeCloth',x,z);
  // The two masts have unequal heights. Their panels share a single
  // saddle, with both edges meeting on exactly the same folded seam.
  const seam=(sailMasts[0][1]+sailMasts[1][1])*.5;
  for(const [u,v,H] of sailMasts){
    const side=v<seam?-1:1,span=side<0?4.62:3.88;
    const summit=level+H;
    cyl('white',u,y+.14,v,.134,summit-y-.14,ivory,10);
    cyl('metal',u,summit-.034,v,.159,.112,'#a79875',10,.068);
    solid(u,v,.4,.4);
    const rim=a=>{
      const dx=4.94*Math.cos(a),dz=Math.sin(a),inner=side*dz<0;
      const Z=v+(inner?4.22:span)*dz;
      const shared=side*(Z-seam)<0;
      const h=shared?.62*(1-(dx/3.87)**2):.068*Math.cos(12*a);
      return [u+dx,level+4.02+h,shared?seam:Z];
    };
    const point=([X,Y,Z],t,j)=>{
      const fold=.057*Math.cos(j*Math.PI*.5)*Math.sin(t*Math.PI);
      return [u+(X-u)*t,Y+(summit-Y)*(1-t)**1.89+fold,v+(Z-v)*t];
    };
    for(let j=0;j<48;j++){
      const A=rim(j*tau/48),B=rim((j+1)*tau/48);
      for(let k=0;k<8;k++){
        const t=k/8||.017,T=(k+1)/8;
        const a=point(A,t,j),b=point(B,t,j+1),c=point(B,T,j+1),d=point(A,T,j);
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
        const X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
        const n=[dy*Z-dz*Y,dz*X-dx*Z,dx*Y-dy*X],L=Math.hypot(...n);
        const tone=.88+.065*Math.cos((j+.5)*Math.PI*.5);
        cloth.quad(a,b,c,d,n.map(v=>v/L),uv,[tone,tone*.965,tone*.86]);
      }
      if(A[2]===seam&&B[2]===seam)continue;
      const dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz);
      cloth.quad(A,B,[B[0],B[1]-.126,B[2]],[A[0],A[1]-.126,A[2]],
        [dz/L,0,-dx/L],uv,[.53,.49,.392]);
    }
  }
  for(const [a,b,w,d] of [[x-7.3,z,.12,14.22],[x+7.3,z,.12,14.22],[x,z-7.11,14.6,.12]]){
    const count=Math.round(Math.max(w,d)/1.75);
    for(let k=d>w?1:0;k<=count;k++){
      const u=a+(k/count-.5)*(d>w?0:w),v=b+(k/count-.5)*(d>w?d:0);
      box('plain',u,y+.12,v,.319,.862,.319,'#c5ae97');
      box('plain',u,y+.982,v,.36,.071,.36,stone);
    }
    for(const h of [.396,.795])box('plain',a,y+h,b,w,.105,d,'#745549');
    solid(a,b,w+.24,d+.24);
  }
}

function westLawn({items,box},level){
  nearHedge(items,level);
  // Low planting and a masonry edge run beside the two landings.
  // Keep the existing volleyball court, jetty and platform clear.
  for(const [a,b] of [[403,499],[499,533],[533,551]]){
    const end=x=>x<499?811+(x-403)*.035:814.36-(x-499)*.18;
    const yaw=Math.atan2(end(a)-end(b),b-a),w=Math.hypot(b-a,end(a)-end(b));
    const z=(end(a)+end(b))/2;
    box('plain',(a+b)/2,level-.96,z,w,1.72,1.03,stone,yaw);
    box('plain',(a+b)/2,level+.76,z,w,.127,1.13,'#cfbfaa',yaw);
    box('plain',(a+b)/2,level+1.51,z,w,.086,.097,'#65564a',yaw);
    for(let i=0,n=Math.ceil(w/2.4);i<n;i++){
      const x=a+(b-a)*i/n;
      box('plain',x,level+.86,end(x),.124,.764,.124,'#746252',yaw);
    }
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
  farBank(site,level);
  lawnTrees(site,level);
}
