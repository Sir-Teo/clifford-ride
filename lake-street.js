// The pale L south of 湖景一街. The two records are adjoining roof
// heights of one anonymous exterior. See docs/lake-street.md.
import {wallSeed} from './architecture.js';

const rect=(l,n,r,s)=>[[l,n],[l,s],[r,s],[r,n]];
const main=[[-209.5,867],[-209.5,879.8],[-198.5,879.8],[-198.5,914],
  [-188.5,914],[-188.5,867]];
const wing=rect(-209.3,879.8,-198.5,914.8);
const hash=r=>r?.reduce((h,v)=>Math.imul(h,31)+v|0,0);

export function lakeStreetModel(d){
  if(d.lakeStreet||!d.buildings||hash(d.estate?.[0])!==1780597349||
     hash(d.roads?.[647]?.[5])!==42969445||d.roads[647][1]!==8.5)return d;
  for(const [,,,,p] of d.buildings){
    let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    for(let j=0;j<p.length;j+=2){
      l=Math.min(l,p[j]);r=Math.max(r,p[j]);
      n=Math.min(n,p[j+1]);s=Math.max(s,p[j+1]);
    }
    if(l< -1650&&r> -2200&&n<9220&&s>8560)return d;
  }
  const plan=[main,wing].map((p,i)=>[5,2-i,1,'',p.flat().map(v=>Math.round(v*10)),2]);
  return {...d,lakeStreet:{plan}};
}

const decks=[],walks=[];
function walk(p,lift=.091){
  decks.push(p);
  walks.push({p,lift});
}
// The two curves are tangent to the long path between the grass strips.
function corner(z,start){
  const at=(i,r)=>[-186.5+r*Math.cos(start+i*Math.PI/24),z+r*Math.sin(start+i*Math.PI/24)];
  for(let i=0;i<12;i++)walk([at(i,7.25),at(i+1,7.25),at(i+1,10.75),at(i,10.75)]);
}
walk(rect(-214.6,859.75,-186.5,863.25));
corner(870.5,-Math.PI/2);
walk(rect(-179.25,870.5,-175.75,910));
corner(910,0);
walk(rect(-214.6,917.25,-186.5,920.75));
walk(rect(-214.6,863.25,-211.1,917.25));
walk(rect(-201.4,855.95,-196.6,859.75));
// The short northern connector lies close to the first of the four
// regular paths. Keep the southern one wholly on the tangent.
const crosses=[872.55,879.4,890.05,899.8,908.85];
for(const z of crosses){
  walk(rect(-188.5,z-1.15,-179.25,z+1.15));
  walk(rect(-175.75,z-1.15,-165.8,z+1.15));
}
const landing=rect(-201.4,863.25,-196.6,867);
decks.push(landing);
const beds=[[-208.8,863.47,-201.85,866.63],[-196.15,863.47,-189.2,866.63],
  [-217.6,869,-215.05,901],[-208.9,856.22,-202.1,859.43],[-195.9,856.22,-183,859.43]];
for(const [n,s,edge] of [[866.8,870.98,-180.7],[874.1,877.85],[881,888.45],[891.6,898.25],
  [901.35,907.3],[910.5,914.6,-181.15]]){
  beds.push([-187.7,n,edge??-179.9,s],[-175.12,n,-166,s]);
}
const trees=[[-206,857.3],[-193.5,857.6],[-186,857.5],[-216.4,872],[-216.4,885],
  [-216.4,898],[-170,869],[-171,887],[-169,905],[-182.8,884.7]]
  .map(([x,z],i)=>({x,z,k:i%4===1?1:0,s:i<3?.94:.74,lift:.084}));
export const lakeStreetMap={beds:beds.map(b=>rect(...b)),decks,trees,pools:[],courts:[]};
export function lakeStreetBlocked({x,z}){
  return x>=-219&&x<=-165.5&&z>=855.9&&z<=921.8;
}
const base=15.59,roof=24.12,lowRoof=21.46;
const rise=.175,tread=.34,first=863.62;
export function lakeStreetLift(x,z,ground){
  if(!lakeStreetBlocked({x,z}))return 0;
  if(Math.abs(x+199)<=2.4&&z>=863.25&&z<=867){
    const step=Math.max(0,Math.min(5,1+Math.floor((z-first+1e-8)/tread)));
    return Math.max(.091,base-(5-step)*rise-ground(x,z));
  }
  for(const {p,lift} of walks){
    let pos=false,neg=false;
    for(let i=0;i<4;i++){
      const [u,v]=p[i],[U,V]=p[(i+1)%4],d=(x-u)*(V-v)-(z-v)*(U-u);
      if(d>1e-7)pos=true;
      if(d< -1e-7)neg=true;
    }
    if(!(pos&&neg))return lift;
  }
  return 0;
}

const cream='#f2f0e7',sand='#d9d2c1',steel='#71817e',dark='#445458';
const square=[[0,0],[1,0],[1,1],[0,1]];
const pane=[[.003,.003],[.247,.003],[.247,.247],[.003,.247]];
function elevation(W,p,j,low){
  const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const P=(u,y,d)=>[x+dx*u-dz*d,y,z+dz*u+dx*d],yaw=Math.atan2(-dz,dx);
  const slab=(u,y,d,w,h,t,c,m='plain')=>W.box(m,...P(u,y,d),w,h,t,c,yaw);
  const face=(u,y,d,w,h,c,m='plain',id)=>W.buf(m,x,z).quad(
    P(u-w/2,y,d),P(u+w/2,y,d),P(u+w/2,y+h,d),P(u-w/2,y+h,d),
    [-dz,0,dx],m==='dquPane'?pane:square,W.lin(c),id);
  const shared=low?j>=2:j===1||j===2,top=low?lowRoof:roof;
  // Keep both adjoining lengths out of the exposed elevation.
  if(low&&shared){
    if(j===2){face(.4,15,0,.8,lowRoof-15,sand);W.walls.push([x,z,x,z-.8]);}
    return;
  }
  W.walls.push([x,z,X,Z]);
  if(shared)face(L/2,14,0,L,top-14,cream);
  else{
    face(L/2,14,0,L,top-14,low?'#e3e1d7':cream);
    face(L/2,14,.013,L,low?4.2:1.62,'#b3afa2');
    slab(L/2,top-.24,.04,L,.2,.21,sand);
    face(L/2,top-.32,.018,L,.072,steel);
  }
  if(!low){
    slab(L/2,top,-.126,L,.53,.25,sand);
    slab(L/2,top+.53,-.126,L+.04,.085,.345,cream);
  }
  if(shared)return;
  const n=Math.round(L/(low?5.5:4.15)),pitch=L/n;
  for(let k=0;k<n;k++){
    const u=(k+.5)*pitch;
    // A continuous datum for the upper lights. Omit lower windows
    // wherever the rising grade would bury the sill.
    for(let f=0;f<(low?1:2);f++){
      const door=!low&&j===5&&!f&&k===2;
      const [a,,b]=P(u,0,.23);
      const uphill=!door&&!low&&!f&&W.ground(a,b)>15.87;
      const y=low?18.88:door?base:f?20.78:uphill?18.17:16.54;
      const h=low?1.33:door?2.76:f?2.15:uphill?.86:1.97;
      const w=door?3.36:low?pitch*.52:pitch*.68;
      const id=wallSeed(9060+Number(low),j,k*2+f);
      face(u,y,.027,w,h,dark);
      face(u,y+.08,.05,w-.17,h-.16,id%3?'#839e9e':'#95a6a2','dquPane',id);
      const count=door?4:3;
      for(let i=0;i<=count;i++)slab(u+w*(i/count-.5),y,.068,.065,h,.085,steel,'metal');
      slab(u,y+h-.45,.074,w,.058,.08,steel,'metal');
      slab(u,y+h,.103,w+.32,.125,.32,sand);
      if(!door)slab(u,y-.105,.11,w+.23,.105,.32,cream);
      else for(const s of [-1,1])slab(u+s*.12,y+.72,.148,.044,.79,.07,cream,'metal');
    }
    if(k===0)continue;
    const t=k*pitch;
    slab(t,14,.048,.21,top-14.25,.147,low?sand:cream);
    if(k%4===0){
      const [a,,b]=P(t,0,.207);
      W.cyl('metal',a,14,b,.068,top-14,steel,10);
      for(let y=17.1;y<top;y+=2.8)slab(t,y,.2,.18,.07,.17,sand,'metal');
    }
  }
  if(!low)slab(L/2,19.51,.07,L,.17,.23,sand);
}
function roofs(W){
  const box=(...a)=>W.box('plain',...a);
  box(-199,roof-.16,873.4,21,.16,12.8,'#d5cbb9');
  box(-193.5,roof-.16,896.9,10,.16,34.2,'#d5cbb9');
  for(let z=871;z<914;z+=5.3)box(-193.5,roof,z,9.47,.019,.05,'#bdb4a3');
  box(-203.15,roof,872.2,5.1,1.43,3.24,cream);
  box(-203.15,roof+1.43,872.2,5.34,.16,3.48,sand);
  box(-203.15,roof+1.59,872.2,4.89,.047,3.08,'#cac3b5');
  // Lower pale silver roof with narrow raised seams and a folded drip edge.
  W.box('metal',-203.98,lowRoof-.17,897.37,10.96,.19,35.14,'#c6c8c0');
  for(let i=0;i<19;i++)W.box('metal',-209.35+i*.59,lowRoof+.02,897.37,.045,.055,35.14,cream);
  box(-209.42,lowRoof-.25,897.37,.15,.31,35.14,cream);
  box(-203.98,lowRoof-.25,914.92,10.96,.31,.16,cream);
}

// Clip each convex paving strip to the same triangular planes as ground().
function clip(p,test){
  const out=[];
  p.forEach((a,i)=>{
    const b=p[(i+1)%p.length],u=test(...a),v=test(...b);
    if(u>=0)out.push(a);
    if(u*v<0)out.push([a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)]);
  });
  return out;
}
function surface(W,p,lift,color,mat='pave'){
  const B=W.buf(mat,...p[0]),c=W.lin(color),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
  for(let x=Math.floor((Math.min(...xs)+2350)/12)*12-2350;x<Math.max(...xs);x+=12){
    const strip=clip(clip(p,u=>u-x),u=>x+12-u);
    for(let z=Math.floor((Math.min(...zs)+1900)/12)*12-1900;z<Math.max(...zs);z+=12){
      const cell=clip(clip(strip,(_,v)=>v-z),(_,v)=>z+12-v);
      for(const sign of [-1,1]){
        const poly=clip(cell,(u,v)=>sign*(x+z+12-u-v));
        if(poly.length<3)continue;
        const ids=poly.map(([a,b])=>B.v(a,W.ground(a,b)+lift,b,0,1,0,a*.41,b*.41,...c));
        for(let i=2;i<ids.length;i++)B.tri(ids[0],ids[i-1],ids[i]);
      }
    }
  }
}
// A continuous dark boundary separates the cross paths from the next
// parcel in the aerial. Its dark rail and pale support finishes are inferred.
function boundary(W){
  const ink=W.lin('#39453c'),panel=W.buf('rail',-166,890);
  const post=(x,z)=>{
    const y=W.ground(x,z);
    W.box('plain',x,y-.17,z,.285,1.98,.285,'#d5ccb9');
    W.box('plain',x,y+1.81,z,.371,.087,.371,cream);
    W.box('metal',x,y+1.897,z,.34,.039,.34,steel);
    return y;
  };
  const X=-165.59;
  for(let i=0;i<18;i++){
    const z=864+i*2.96,Z=z+2.96;
    const a=post(X,z),b=i===17?post(X,Z):W.ground(X,Z);
    W.walls.push([X,z,X,Z]);
    for(const [offset,height,w,c,m] of [[-.21,.57,.17,'#a9a699','plain'],[.34,.08,.22,cream,'plain'],
      [1.633,.064,.086,dark,'metal']]){
      W.box(m,X,(a+b)/2+offset,(z+Z)/2,Math.hypot(2.96,b-a),height,w,c,
        -Math.PI/2,0,Math.atan2(b-a,2.96));
    }
    panel.quad([X,a+.41,z],[X,b+.41,Z],[X,b+1.65,Z],[X,a+1.65,z],[-1,0,0],
      [[0,0],[2.92,0],[2.92,1],[0,1]],ink);
  }
}

function grounds(W){
  boundary(W);
  for(const {p,lift} of walks)surface(W,p,lift,'#dbd1bc');
  // Crossings have a pale concrete pad and a drain at the wall.
  for(const z of crosses){
    for(const x of [-188.35,-166.19]){
      surface(W,rect(x,z-.97,x+.27,z+.97),.103,'#ada596','plain');
      for(let j=0;j<18;j++){
        const t=z-.89+j*.1;
        surface(W,rect(x+.046,t,x+.223,t+.047),.111,'#494744','metal');
      }
    }
  }
  // Outline the curved walk with two slim red-brown paving courses.
  for(const {p,lift} of walks.slice(0,28)){
    const [a,b,c,d]=Math.abs(p[0][0]-p[2][0])>20?[p[1],p[2],p[3],p[0]]:p;
    const near=(x,y)=>x.map((u,i)=>u+(y[i]-u)*.046);
    for(const q of [[a,b,near(b,c),near(a,d)],[c,d,near(d,a),near(c,b)]])
      surface(W,q,lift+.009,'#b7997b');
  }
  const plants=trees.map(t=>({...t}));
  beds.forEach(([l,n,r,s],i)=>{
    const p=lakeStreetMap.beds[i];
    // Let the grass material remain visible between the planting and the
    // paths. A narrow dark strip of soil meets the inside of the kerbs.
    const inset=rect(l+.34,n+.34,r-.34,s-.34);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      surface(W,[p[j],p[k],inset[k],inset[j]],.028,'#726249','plain');
    }
    const leaves=W.buf('dquFoliage',l,n);
    const countLeaves=Math.floor((r-l)*7);
    for(let j=0;j<countLeaves;j++){
      const x=l+.21+(r-l-.42)*(j+.5)/countLeaves,z=n+.17+.08*Math.cos(j*2.4);
      const y=W.ground(x,z)+.01,t=i*37+j*2.37,dx=.2*Math.cos(t),dz=.15*Math.sin(t);
      const u=.25*((i+j)%4),v=(j+3*i)%7?.005:.505,H=y+.39+.09*Math.cos(j*7.32);
      leaves.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx+.09,H,z+dz],[x-dx+.09,H,z-dz],
        [-Math.sin(t),0,Math.cos(t)],[[u+.003,v],[u+.246,v],[u+.246,v+.49],[u+.003,v+.49]],
        [.72,.8,.61],undefined,[.26,.32,1,.9]);
    }
    for(let j=0;j<4;j++){
      const [x,z]=p[j],[X,Z]=p[(j+1)%4];
      const count=Math.ceil(Math.hypot(X-x,Z-z)/1.8);
      for(let k=0;k<count;k++){
        const dx=(X-x)/count,dz=(Z-z)/count;
        const u=x+dx*(k+.5),v=z+dz*(k+.5);
        const a=W.ground(u-dx*.5,v-dz*.5),b=W.ground(u+dx*.5,v+dz*.5);
        W.box('plain',u,(a+b)/2-.08,v,Math.hypot(dx,dz,b-a)+.008,.22,.122,sand,
          Math.atan2(-dz,dx),0,Math.atan2(b-a,Math.hypot(dx,dz)));
      }
    }
    const count=Math.ceil((i===2?s-n:r-l)/.89);
    for(let j=0;j<count;j++){
      const x=i===2?l+.74:l+(r-l)*(j+.5)/count;
      const z=i===2?n+(s-n)*(j+.5)/count:i<5?n+.7:n+.74+.35*Math.sin(j*.74);
      if(!trees.some(t=>Math.hypot(t.x-x,t.z-z)<.83))
        plants.push({x,z,k:2,s:.54+.14*Math.cos(i+j*1.14),lift:.072});
    }
  });
  return plants;
}

function porch(W){
  surface(W,rect(-201.4,863.25,-196.6,first),.091,'#dad0bc');
  for(let j=0;j<5;j++){
    const y=base-(4-j)*rise,z=first+j*tread,end=j===4?867:z+tread;
    W.box('plain',-199,14.43,(z+end)/2,4.8,y-14.43,end-z,sand);
    W.box('plain',-199,y-.045,z+.038,4.8,.047,.092,cream);
  }
  for(const s of [-1,1]){
    const x=-199+s*2.26;
    for(const z of [863.84,865.2,866.8]){
      const y=z<865?base-4*rise:base;
      W.box('metal',x,y,z,.065,.94,.065,steel);
    }
    W.box('metal',x,base+.9,866,.07,.07,1.67,steel);
    W.box('metal',x,base+.55,864.52,.07,.07,Math.hypot(1.36,4*rise)+.04,steel,
      0,-Math.atan2(4*rise,1.36));
    W.walls.push([x,863.84,x,866.8]);
  }
  // Pale tactile strips at the upper landing and contrast on the first
  // riser pick out the grade change from either approach.
  for(let i=0;i<5;i++)
    W.box('metal',-199,base-(4-i)*rise+.003,first+i*tread+.095,4.33,.006,.038,'#746d60');
  for(let i=-3;i<=3;i++)
    W.box('plain',-199+i*.56,base,865.45,.54,.012,.32,'#c19959');
  // A shallow canopy with slim brackets, soffit grid and slot lights.
  W.box('plain',-199,18.84,865.68,5.62,.23,2.64,cream);
  W.box('metal',-199,19.07,865.68,5.55,.046,2.54,steel);
  W.box('plain',-199,18.93,864.33,5.62,.051,.078,sand);
  for(let i=-2;i<=2;i++)W.box('metal',-199+i*1.12,18.765,865.68,.08,.084,2.62,steel);
  for(const s of [-1,1]){
    W.box('metal',-199+s*2.24,18.36,866.25,.09,.094,1.68,steel,0,.49);
    W.box('plain',-199+s*1.65,18.794,865.54,.18,.057,1.42,'#fff5db');
  }
}
export function makeLakeStreet(W){
  if(!W.D.lakeStreet)return [];
  for(const [i,p] of [main,wing].entries()){
    p.forEach((_,j)=>elevation(W,p,j,i===1));
    W.tops.push({p,st:5,name:'',floors:2-i,lo:base,top:i?lowRoof+.08:roof+1.637,lakeStreet:true});
  }
  roofs(W);
  porch(W);
  return grounds(W);
}
