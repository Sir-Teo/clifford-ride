// Photo 1, western lawn looking towards the boat landing and 倚湖湾.
// The seven gold panels in the photo give the bearing and focal length.
import {lawnTrees,nearHedge} from './lake-planting.js';
import {sailPromenade,sailRail,sailFloor} from './lake-sails.js';
import {sailFountain} from './lake-sail-fountain.js';
import {landing} from './lake-landing.js';
import {lightShelters,sailMasts} from './lake-lighting.js';
import {clearLandingTrees} from './lake-plaza.js';
import {farBank} from './lake-bank.js';
import {westLookout} from './lake-walk.js';
import {bollardRun} from './lake-fittings.js';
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

const seam=(sailMasts[0][1]+sailMasts[1][1])*.5;
// Shared by the surface mesh and the two roof outlines on the vector map.
export function sailRim(u,v,level,a){
  const side=v<seam?-1:1,span=side<0?4.62:3.88;
  const dx=4.94*Math.cos(a),dz=Math.sin(a),inner=side*dz<0;
  const Z=v+(inner?4.22:span)*dz;
  const shared=side*(Z-seam)<0;
  const h=shared?.62*(1-(dx/3.87)**2):.068*Math.cos(12*a);
  return [u+dx,level+4.02+h,shared?seam:Z];
}

// Two fabric peaks over the water, following the existing platform.
function shade(site,level){
  const {box,cyl,solid,buf,mats,V,beam,ground}=site;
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
  for(const [u,v,H] of sailMasts){
    const summit=level+H;
    const base=sailFloor(u,v,ground,level);
    cyl('white',u,y+.14,v,.134,summit-y-.14,ivory,10);
    cyl('plain',u,base-.13,v,.218,.421,'#7b6c53',12,.183);
    cyl('plain',u,base+.291,v,.189,.062,'#d2bd9e',12);
    cyl('plain',u,level+3.865,v,.198,.135,'#968368',12);
    cyl('plain',u,level+3.635,v,.203,.101,'#907858',12);
    cyl('metal',u,summit-.034,v,.159,.112,'#a79875',10,.068);
    solid(u,v,.4,.4);
    const rim=a=>sailRim(u,v,level,a);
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
      // Metal spreaders below the fabric hold the long unsupported hem.
      // Leave an open centre beneath the shared valley.
      if(j%6===0&&A[2]!==seam){
        beam('plain',V(u,level+3.73,v),V(A[0],A[1]-.127,A[2]),.047,.061,'#b4a78e');
        const [X,Y,Z]=point(A,.52,j);
        beam('plain',V(u,level+3.73,v),V(X,Y-.034,Z),.038,.046,'#b4a78e');
      }
      if(A[2]===seam&&B[2]===seam)continue;
      const dx=B[0]-A[0],dz=B[2]-A[2],L=Math.hypot(dx,dz);
      cloth.quad(A,B,[B[0],B[1]-.126,B[2]],[A[0],A[1]-.126,A[2]],
        [dz/L,0,-dx/L],uv,[.53,.49,.392]);
    }
  }
  sailPromenade(site,level);
  sailRail(site,level);
  sailFountain(site);
}

function westLawn(site,level){
  const {items,box,V}=site;
  nearHedge(items,level);
  // Low planting and a masonry edge run beside the two landings.
  // Keep the existing volleyball court, jetty and platform clear.
  for(const [a,b] of [[403,499],[499,533],[533,551]]){
    const end=x=>x<499?811+(x-403)*.035:814.36-(x-499)*.18;
    const yaw=Math.atan2(end(a)-end(b),b-a),w=Math.hypot(b-a,end(a)-end(b));
    const z=(end(a)+end(b))/2;
    box('plain',(a+b)/2,level-.96,z,w,1.72,1.03,stone,yaw);
    box('plain',(a+b)/2,level+.76,z,w,.127,1.13,'#cfbfaa',yaw);
    // Pale wall, close-set posts and a dark rail, as seen across the water.
    bollardRun(site,[V(a,level+.876,end(a)),V(b,level+.876,end(b))],{pitch:1.24,bars:false,last:b===551});
    for(let i=a+2;i<b;i+=4.4){
      const h=1.1+.63*Math.sin(i*1.27);
      box('hedge',i,level+.37,end(i)+1.77,4.57,h,2.46,'#899379',yaw);
    }
  }
  // Keep the small roofs and the narrow path behind them clear of trunks.
  const southZ=(x,z)=>Math.abs(x-437.5)<4?Math.min(z,814.9):z;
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
  const southBeds={1:[328.3,811.56],2:[335.96,815.39],25:[503.5,820],
    28:[525.4,818.35],30:[540,819.4]};
  for(let j=0;j<32;j++){
    const [x,z]=southBeds[j]??[321+j*7.3,818+Math.sin(j*2.1)*3];
    if(Math.abs(x-384)<11)continue;
    items.push({x,z:southZ(x,z),k:0,s:1.72+.31*Math.cos(j*.7),growth:1.09,c:[.43,.59,.53]});
  }
  const eastBeds={9:[581.73,742.74],13:[580.53,768.16]};
  for(let j=0;j<19;j++){
    const [x,z]=eastBeds[j]??[j>=16?579:585+Math.sin(j*1.3)*5,690+j*5.86];
    if(z>784)continue;
    items.push({x,z,k:0,s:1.93+.41*Math.cos(j*1.51),growth:1.14,c:[.47,.62,.56]});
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
  const first=site.items.length;
  westLawn(site,level);
  farBank(site,level);
  clearLandingTrees(site.items,first);
  lawnTrees(site,level);
}
