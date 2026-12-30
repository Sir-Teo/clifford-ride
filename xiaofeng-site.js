import {xiaofengEntrance,xiaofengParking,xiaofengApron,approachHeight,compactPorticos} from './xiaofeng-entry.js';
// 晓峰园. Aerial offsets account for the lean of the five tall buildings.
// This order starts on the north lobby edge and goes west then south.
const trace=[[-7.7,-21],[7.7,-21],[7.7,-14],[5,-11.7],[5,-8],[8.5,-8],[8.5,-5.5],[12,-5.5],[12,-8.5],[22,-8.5],[22,-3.8],[18,-3.8],[18,1],[22,1],[22,6.5],[9,6.5],[9,4],[5,4],[5,11],[7.7,11],[7.7,19.5],[-7.7,19.5],[-7.7,11],[-5,11],[-5,5],[-8.5,5],[-8.5,9.5],[-22,9.5],[-22,3],[-17.8,3],[-17.8,-.3],[-22,-.3],[-22,-5.1],[-12,-5.1],[-12,-3],[-7.7,-3],[-7.7,-5],[-5,-5],[-5,-11],[-7.7,-13]]
const ring=[trace[1],trace[0],...trace.slice(2).reverse()];
const levels=[[-665.3,893.8,45],[-591.5,893.1,34],[-543,891.6,26],
  [-570.5,960.3,33],[-615.4,1005.2,41]];
export const xiaofengSites=levels.map(([x,z,y])=>({x,z,y,p:ring.map(([u,v])=>
  [Math.round((x+u)*10)/10,Math.round((z+v)*10)/10])}));
const hash=r=>r?.reduce((h,v)=>Math.imul(h,31)+v|0,0);
export function xiaofengModel(d){
  if(d.xiaofeng||hash(d.roads?.[20]?.[5])!==-424115899||
    hash(d.roads?.[648]?.[5])!==-1021085514||!d.buildings)return d;
  for(const [,,,,p] of d.buildings){
    for(let j=0;j<p.length;j+=2)if(p[j]>=-6940&&p[j]<=-5180&&p[j+1]>8640&&p[j+1]<10300)return d;
  }
  const plan=xiaofengSites.map(({p})=>[2,31,1,'',p.flat().map(v=>Math.round(v*10)),2]);
  return {...d,xiaofeng:{plan}};
}

// Benches are inferred. Never change the grid cells supporting road 20.
export function xiaofengTerraces(d,g,box){
  if(!d.xiaofeng||g?.step!==12||box?.[0]!==-2350||box?.[2]!==-1900)return;
  function row(z,x,heights){
    let k=(z-box[2])/12*g.nx+(x-box[0])/12;
    for(const h of heights)g.H[k++]=h;
  }
  //      -694   -682   -670   -658   -646   -634   -622   -610   -598   -586   -574   -562   -550   -538   -526   -514
  for(const z of [872,884,896,908])
    row(z,-694,[45,45,45,45,45,36+(z-872)/12,36+(z-872)/12,32,34,34,31,24.5,26,26,26,26]);
  row(860,-694,[45,45,45,45]);
  // Ease the abrupt drop from the round court towards the southeast
  // entrance. Leave the pool bench and all five thresholds in place.
  row(920,-682,[45,45,43,41,39,39,36.65,34.5,33.5,33,32,27,27]);
  row(932,-658,[44,41,40,40,37,34.45,33,33,33,32]);
  for(const z of [944,956,968])
    row(z,-658,[43,41,41,41,z===968?39.8:38+(z-944)/10,z===968?33.7:33,33,33,33,33]);
  row(980,-658,[44,41,41,41,41,37.8,35.6,33,33,33]);
  for(const z of [992,1004,1016,1028])
    row(z,-646,[41,41,41,41,41,z===992?39.25:41,36]);
}
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]],arc=(x,z,a,b=a,wiggle=0)=>
  Array.from({length:48},(_,i)=>{
    const t=-Math.PI*i/24,k=1+wiggle*(Math.cos(3*t)+Math.sin(5*t)*.52);
    return [x+a*Math.cos(t)*k,z+b*Math.sin(t)*k];
  });
const segment=(a,b,r)=>{
  const u=b[0]-a[0],v=b[1]-a[1],f=r/Math.hypot(u,v);
  return [[a[0]-v*f,a[1]+u*f],[b[0]-v*f,b[1]+u*f],
    [b[0]+v*f,b[1]-u*f],[a[0]+v*f,a[1]-u*f]];
};
const beds=[[-645,879,1.3,4],[-620,874,1.7,9],[-635,902,1.3,6],
  [-649,917,4,2.5],[-598,920,5,2.4],[-556,929,6,3.8],[-644,974,3.8,3],
  [-607,967,2,4],[-604,989,1.5,3],[-559,866,5.6,2],[-578,864,4,2],
  [-652,865,5,2],[-678,862,3,2]].map(q=>arc(...q));
const pool=arc(-634.8,952,9.4,10.4,.104);
const court=arc(-628,920,10.5);
const drive=rect(-631.4,852.35,-624.6,919);
// The drive meets the widened shoulder of road 20 below the booth.
// Leave the side barrier, tower paths and the pool garden off the route.
export function xiaofengDrive(x,z){
  if(z<851||z>930.5||x< -638.5||x> -617.5)return false;
  return x>=-631.4&&x<=-624.6&&z<=919||(x+628)**2+(z-920)**2<10.5**2;
}
const walks=[drive,segment([-619,921],[-570.5,930],1.64),
  segment([-628,928],[-619,944],1.62),segment([-619,944],[-615.4,977],1.62),
  segment([-636,927],[-650,945],1.15),segment([-650,945],[-648,963],1.15),
  segment([-648,963],[-616,976],1.15)];
// Paired outside and inside edges of the red-brown apron. The wide
// southwest shoulder is visible in both vertical views. See docs/xiaofeng.md.
const returnEdges=[
  [-637.5,966.9,-633,968.7],[-639,979,-634.5,980],[-645.5,992,-640,993],
  [-644,1014,-640,1013],[-641,1022,-636.2,1016],[-633,1028,-629,1021],
  [-625,1030,-624,1025.5],[-606,1030,-606.5,1025.5],[-597,1026,-600,1021],
  [-587.5,1016,-592,1014],[-586.5,993,-591,994],[-587.5,981,-592,984],
  [-593,976,-595,980.5],[-604,974.5,-604,979],[-616,974.6,-616,979]
];
const apron=returnEdges.slice(1).map(([x,z,u,v],i)=>{
  const [a,b,c,d]=returnEdges[i];
  return [[a,b],[x,z],[u,v],[c,d]];
});
const starts=[848.4,853,853.38,929,975];
const landings=xiaofengSites.map(({x,z},i)=>rect(x-2.65,starts[i],x+2.65,z-20.9));
const trees=[[-645,879],[-620,874],[-635,902],[-649,917],[-598,920],[-556,929],
  [-644,974],[-607,967],[-604,989],[-559,866],[-578,864],[-652,865],[-678,862],
  [-649,872],[-639,865],[-620,891],[-638,889],[-642,912],[-605,911],[-577,910],
  [-556,908],[-530,908],[-534,919],[-545,925],[-559,937],[-585,935],[-596,943],
  [-631,967],[-641.3,964],[-622,952],[-625,939],[-641,940],[-620,965],[-649,980],
  [-633.8,988],[-628,990],[-603,1020],[-629,1018],[-634,1017],[-582,994],[-585,984],
  [-653,909],[-680,876],[-691,881],[-631,981],[-523,874],[-539,862],[-569,860],
  [-586,860],[-601,861],[-614,860],[-684,855]].map(([x,z],i)=>({x,z,k:i%4?0:1,s:.71+i%5*.091}));
export const xiaofengMap={decks:[...walks,...landings,...apron],beds,pools:[pool],courts:[court],trees};
export function xiaofengBlocked({x,z,k}){
  if(x< -697||x> -513||z>1032||z<846)return false;
  if(z>=966&&k<3&&x>=-647&&x<=-585&&apron.some(p=>inside(p,x,z)))return true;
  if(z<855&&k>=3)return false;
  if(z<851)return x< -645||Math.abs(x+628)<5;
  return x>=-697+Math.max(0,Math.min(46,(z-894)*.77))&&
    x<=-513-Math.max(0,(z-905)*.56);
}
function inside(p,x,z){
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))yes=!yes;
  }
  return yes;
}
function pad(i,x,z,ground){
  const s=xiaofengSites[i],y=ground(x,z)+.11;
  const f=Math.min(1,Math.max(0,(z-starts[i])/(s.z-25-starts[i])));
  return Math.max(y,y+(s.y+.12-y)*f);
}
export function xiaofengLift(x,z,ground){
  if(x< -669||x> -540||z<848||z>1030)return 0;
  for(let i=0;i<5;i++)if(inside(landings[i],x,z))return pad(i,x,z,ground)-ground(x,z);
  if(Math.hypot(x+628,z-920)<10.5)return .132;
  if(inside(drive,x,z))return approachHeight(x,z,ground)-ground(x,z);
  if(inside(xiaofengParking,x,z)||inside(xiaofengApron,x,z))return .08;
  for(let j=1;j<walks.length;j++)if(inside(walks[j],x,z))return .08+j*.007;
  if(z>=966&&apron.some(p=>inside(p,x,z)))return .077;
  return 0;
}

const kerb='#bcae93',sand='#e3d4ba';
// Split each convex surface on the terrain triangles, including their diagonals.
// Even a steep, cambered paving strip then follows the exact ride surface.
function clip(p,f){
  const out=[];
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],s=f(...a),t=f(...b);
    if(s>=0)out.push(a);
    if(s*t<0)out.push([a[0]+(b[0]-a[0])*s/(s-t),a[1]+(b[1]-a[1])*s/(s-t)]);
  }
  return out;
}
function fill(W,p,h,color,mat='pave'){
  if(p.length<3)return;
  const B=W.buf(mat,...p[0]),c=W.lin(color);
  const ids=p.map(([x,z])=>B.v(x,h(x,z),z,0,1,0,x*.36,z*.36,...c));
  for(let i=2;i<ids.length;i++)B.tri(ids[0],ids[i-1],ids[i]);
}
function surface(W,p,lift,color,mat){
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]),h=(x,z)=>W.ground(x,z)+lift;
  for(let x=Math.floor((Math.min(...xs)+2350)/12)*12-2350;x<Math.max(...xs);x+=12){
    const strip=clip(clip(p,u=>u-x),u=>x+12-u);
    for(let z=Math.floor((Math.min(...zs)+1900)/12)*12-1900;z<Math.max(...zs);z+=12){
      const cell=clip(clip(strip,(_,v)=>v-z),(_,v)=>z+12-v);
      for(const side of [1,-1])fill(W,clip(cell,(u,v)=>side*(x+z+12-u-v)),h,color,mat);
    }
  }
}
function border(W,a,b,y,Y,depth,h,col){
  const [x,z]=a,u=b[0]-x,v=b[1]-z,l=Math.hypot(u,v);
  W.box('plain',x+u*.5,(y+Y)*.5-h,z+v*.5,Math.hypot(l,Y-y)+.01,h,depth,col,
    Math.atan2(-v,u),0,Math.atan2(Y-y,l));
}
function edges(p,f){
  p.forEach((a,i)=>f(a,p[(i+1)%p.length],i));
}
function landing(W,p,i){
  const {x,z}=xiaofengSites[i],y=(u,v)=>pad(i,u,v,W.ground),a=x-2.65,b=x+2.65;
  const n=Math.ceil((z-20.9-starts[i])/.65);
  for(let j=0;j<n;j++){
    const step=(z-20.9-starts[i])/n,t=starts[i]+step*j;
    for(let k=0;k<4;k++)fill(W,rect(a+1.325*k,t,a+1.325*(k+1),t+step),y,sand);
    for(const u of [a,b])border(W,[u,t],[u,t+step],y(u,t)+.035,y(u,t+step)+.035,.14,2.8,kerb);
  }
}
export function makeXiaofengGrounds(W){
  if(!W.D.xiaofeng)return [];
  const plants=trees.map(t=>({...t})),g=W.ground;
  walks.forEach((p,j)=>{if(j)surface(W,p,.08+j*.007,'#dbceba')});
  for(let z=852.35;z<919;){
    const Z=Math.min(919,z<860?Math.min(860,z+.5):z+(z<882?.5:1));
    for(let i=0;i<8;i++){
      const x=-631.4+i*.85;
      fill(W,rect(x,z,x+.85,Z),(u,v)=>approachHeight(u,v,g),'#c0bab8','road');
    }
    z=Z;
  }
  for(const p of apron)surface(W,p,.077,'#be9581');
  surface(W,xiaofengApron,.08,'#b1aeaa');
  compactPorticos(W,xiaofengSites);
  surface(W,xiaofengParking,.08,'#afb3bd');
  xiaofengEntrance(W,plants,border);
  surface(W,court,.132,'#dbc5ac');
  for(const r of [3,5.2,8.7,10.25]){
    edges(arc(-628,920,r),(a,b)=>border(W,a,b,g(...a)+.147,g(...b)+.147,.17,.028,'#a28975'));
  }
  landings.forEach((p,i)=>landing(W,p,i));
  beds.forEach(p=>{
    surface(W,p,.158,'#658245','plain');
    edges(p,(a,b,j)=>{
      border(W,a,b,g(...a)+.24,g(...b)+.24,.145,.39,kerb);
      if(!(j%2))plants.push({x:a[0],z:a[1],k:2,s:.61+.07*Math.sin(j),lift:.16});
    });
  });
  // A pale turquoise clearing, modelled as a shallow ornamental basin.
  const water=41.19;
  fill(W,pool,()=>water,'#599ea1','plain');
  edges(pool,(a,b,j)=>{
    border(W,a,b,water+.16,water+.16,.36,2.8,sand);
    W.walls.push([...a,...b]);
    if(j%3===1){
      const x=a[0]+(a[0]+634.8)*.09,z=a[1]+(a[1]-952)*.09;
      plants.push({x,z,k:2,s:.69+.19*Math.cos(j)});
      W.ball('plain',a[0],water+.18,a[1],.34+.11*Math.sin(j),'#968771',.64);
    }
  });
  return plants;
}
