// The garden behind 六街2栋. See docs/qingyi-garden-bed.md for
// the view east from the stone paving and the limits of the fit.
import {SphereGeometry} from './lib/three.module.min.js';

const path=[-209.84,-205.48,-289.13,-287.54];
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const tree=[-199.02,-288.56];
export const bedTree=()=>({x:tree[0],z:tree[1],k:0,s:1.13,stretch:1.087,azimuth:.346,c:[.76,.846,.67]});
export const marker=[-204.67,-286.16];
export const gardenStones=(x,z)=>x>=path[0]&&x<=path[1]&&z>=path[2]&&z<=path[3] ? .041 : 0;

export function rearGarden(D,x,z,X,Z){
  return !!D?.qingyiBays&&!!D.avenuePalms&&x===-196.2&&z===-280.5&&Math.abs(X+208.8)<.001&&Z===z;
}

// Open grass north of the mound, from the lamp to the playground.
export const gardenLawn=(x,z)=>x>=-205.5&&x<=-188&&z>=-291.3&&z<=-289.76&&
  (x-tree[0])**2+(z-tree[1])**2>1.6;

export function gardenBed(W,compact=false){
  if(!W.D.avenuePalms||!W.D.qingyiBays)return;
  stones(W);
  lamp(W);
  rearRail(W);
  bed(W,compact);
  roots(W);
}

function stones({ground,buf,lin,rng}){
  const [x,X,z,Z]=path,m=buf('pave',x,z),seed=rng(409);
  const height=(a,b,h)=>[a,ground(a,b)+h,b];
  const grout=lin('#918670');
  const colours=['#c2ad8d','#cdbda5','#c9ba9c','#ad9e88','#b5ad9c','#d8be9a'].map(lin);
  const points=Array.from({length:6},(_,j)=>Array.from({length:13},(_,i)=>{
    const a=(i+(i&&i<12?(seed()-.5)*.73:0))/12;
    const b=(j+(j&&j<5?(seed()-.5)*.62:0))/5;
    return [x+a*(X-x),z+b*(Z-z)];
  }));
  // Fit the bedding locally. One flat sheet pokes above the stone
  // faces where this part of the garden changes slope.
  // Each bedding corner belongs to up to four flags. Keep one UV
  // across the pad so the texture no longer restarts in every joint.
  const base=m.nv;
  for(const row of points)for(const [u,v] of row)
    m.v(...height(u,v,.033),...up,u*.52,v*.52,...grout);
  for(let j=0;j<5;j++)for(let i=0;i<12;i++){
    const k=base+j*13+i;
    m.tri(k,k+13,k+14,k,k+14,k+1);
  }
  function flag(poly){
    const [a,b]=poly.reduce(([s,t],[u,v])=>[s+u/poly.length,t+v/poly.length],[0,0]);
    const p=poly.map(([u,v])=>height(u*.936+a*.064,v*.936+b*.064,.041));
    const tint=colours[Math.floor(seed()*colours.length)],k=m.nv;
    for(const [u,h,v] of p)m.v(u,h,v,...up,u*.52,v*.52,...tint);
    m.tri(k,k+1,k+2);
    if(poly.length===4)m.tri(k,k+2,k+3);
  }
  for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    const a=points[j][i],b=points[j+1][i],c=points[j+1][i+1],d=points[j][i+1];
    const t=seed();
    if(t<.24){flag([a,b,d]);flag([d,b,c])}
    else if(t<.52){flag([a,b,c]);flag([a,c,d])}
    else flag([a,b,c,d]);
  }
}

function lamp({cyl,put,at,ground,solid}){
  const [x,z]=marker,y=ground(x,z),dark='#282b29';
  cyl('metal',x,y-.036,z,.064,.166,dark,12);
  cyl('metal',x,y+.097,z,.086,.283,'#454641',14);
  for(let j=0;j<9;j++)cyl('metal',x,y+.106+j*.031,z,.104,.018,dark,14,.101);
  // The photograph shows a projecting collar below the dark dome.
  // Its skirt meets the last rib. The buried lower hemisphere is omitted.
  cyl('metal',x,y+.36,z,.112,.023,'#494a45',14,.101);
  put('metal',new SphereGeometry(.099,14,5,0,2*Math.PI,0,Math.PI/2),
    at(x,y+.383,z,0,0,0,[1,.86,1]),dark,true);
  solid(x,z,.189,.189);
}

function rearRail({box,ground,solid,buf,lin}){
  const iron='#322e29',stone='#e5e2d5',z=-282.2,x=-196.2;
  const metal=buf('metal',x,z),col=lin(iron);
  // Metal is double-sided. Two crossed strips keep the narrow bars
  // visible along the rail and from the lawn. Offset the wider collars
  // slightly towards the garden to avoid coplanar faces.
  function bar(x,y,h,w,d,offset=0){
    const a=x-w,b=x+w,l=z-d,r=z+d,t=y+h,u=x+offset,v=z-offset;
    metal.quad([a,y,v],[a,t,v],[b,t,v],[b,y,v],[0,0,-1],uv,col);
    metal.quad([u,y,l],[u,t,l],[u,t,r],[u,y,r],[1,0,0],uv,col);
  }
  for(let i=0;i<=4;i++){
    const u=x-i*3.15,h=ground(u,z);
    box('plain',u,h-.142,z,.337,1.903,.353,stone);
    for(const [d,w,l] of [[1.761,.382,.089],[1.85,.447,.056],[1.906,.408,.054]])
      box('plain',u,h+d,z,w,l,w,stone);
    if(!i)continue;
    const a=u+1.575,y=ground(a,z);
    box('plain',a,y-.188,z,3.15,.554,.228,stone);
    box('plain',a,y+.366,z,3.15,.093,.268,'#b6aa95');
    for(const v of [.474,1.349,1.524])box('metal',a,y+v,z,2.844,.043,.041,iron);
    for(let k=-7;k<=7;k++){
      const b=a+k*.186;
      bar(b,y+.431,1.162,.011,.013);
      if(k%2)continue;
      bar(b,y+1.187,.058,.024,.024,.005);
      bar(b,y+.674,.046,.0205,.0205,.005);
      const diamond=[[b-.074,y+1.437,z],[b,y+1.368,z],[b+.074,y+1.437,z],[b,y+1.503,z]];
      metal.quad(...diamond.reverse(),[0,0,-1],uv,col);
    }
  }
  solid(x-6.3,z,12.94,.348);
  // Small terracotta pots behind the lower rail on the garden side.
  for(const [u,r] of [[-197.68,.107],[-197.41,.082],[-196.91,.094]]){
    const y=ground(x-1.575,z)+.459;
    box('plain',u,y,z+.038,r*1.47,r*1.32,r*1.47,'#a45332');
    box('plain',u,y+r*1.32,z+.038,r*1.81,.031,r*1.81,'#c5794a');
    box('plain',u,y+r*1.32+.031,z+.038,r*1.32,.006,r*1.32,'#47352a');
  }
}

// A shallow mound of broad, variegated ground cover with a scalloped
// border. Follow the slope under the foliage up to the garden wall.
function bed({buf,lin,rng,ground},compact){
  const x=-198.28,z=-285.94,green=buf('hedge',x,z),m=buf('plain',x,z),rand=rng(628);
  const point=(t,r,h)=>{
    const d=(1+.073*Math.sin(5*t)+.054*Math.cos(7*t))*r;
    const a=x+5.14*Math.cos(t)*d,b=z+(2.96*Math.sin(t)+.18*Math.cos(t))*d;
    return [a,ground(a,b)+h,b];
  };
  const colours=['#547239','#79944a','#436036','#718b41','#94a75d'].map(lin);
  const edge=i=>point(i*Math.PI/16,1,.217+.046*Math.sin(i*2.8));
  const surface=(p,n)=>green.quad(...p,n,p.map(([a,y,b])=>[a*.69,b*.69+y*.56]),[.582,.703,.611]);
  for(let i=0;i<32;i++){
    const t=i*Math.PI/16,u=(i+1)*Math.PI/16;
    const a=edge(i),b=edge(i+1),c=point(t,.47,.284),d=point(u,.47,.284);
    surface([a,c,d,b],up);
    surface([c,point(t,0,.265),point(u,0,.265),d],up);
    surface([point(t,1.066,-.052),a,b,point(u,1.066,-.052)],[.8*Math.cos(t),.6,.8*Math.sin(t)]);
  }
  // Folded shoots over the hedge and around the open edge.
  for(let i=0;i<(compact?290:468);i++){
    const t=rand()*2*Math.PI,r=i<89?1.022:Math.sqrt(rand());
    const [a,y,b]=point(t,r,r>.91?.168:.216);
    for(let j=0;j<4;j++){
      const w=t+1.57*j,l=.114+.121*rand(),h=.074+rand()*.083;
      const p=(d,s,k)=>[a+Math.cos(w)*d+Math.sin(w)*s,y+k,b+Math.sin(w)*d-Math.cos(w)*s];
      const tint=colours[Math.floor(rand()*colours.length)];
      m.quad(p(0,0,0),p(l*.53,.061,h),p(l,0,h*.78),p(l*.57,-.049,h),
        [-.6*Math.cos(w),.8,-.6*Math.sin(w)],uv,tint,undefined,[.36,1.37,.72,1.07]);
    }
  }
  // Each folded blade comes to a single point. The previous second
  // quad made a triangle at the tip that was only four mm across.
  const gold=['#b2ab62','#dfd18a','#9fa562','#bec58b'].map(lin);
  for(let i=0;i<49;i++){
    const x=-205.06+.214*i,z=-284.16+.71*Math.sin(i*.18-.92)+.73*rand(),y=ground(x,z);
    for(let j=0;j<(compact?12:20);j++){
      const t=j*2.4+i*.909,r=.08+.373*rand(),h=.36+.233*rand()-r*.38;
      const p=(d,s,k)=>[x+Math.cos(t)*d+Math.sin(t)*s,y+k,z+Math.sin(t)*d-Math.cos(t)*s];
      const tint=(i%7<4?gold:colours)[Math.floor(rand()*4)];
      const n=[.6*Math.cos(t),.8,.6*Math.sin(t)];
      m.quad(p(0,-.016,-.035),p(0,.016,-.035),p(r*.57,.014,h),p(r*.57,-.014,h),n,uv,tint,undefined,[.21,.21,1.1,1.04]);
      const k=m.nv;
      m.v(...p(r*.57,-.014,h),...up,0,0,...tint);
      m.v(...p(r*.57,.014,h),...up,0,1,...tint);
      m.v(...p(r,0,h-.132),...up,1,.5,...tint);
      m.tri(k,k+1,k+2);
    }
  }
}

// Buttresses flare into the low planting. The tree uses the ordinary
// canopy and collider. Only its foot differs from the other lawn trees.
function roots({buf,lin,ground}){
  const [x,z]=tree,m=buf('plain',x,z);
  for(let i=0;i<7;i++){
    const a=i*.898+.115*Math.sin(i*2.16),c=Math.cos(a),s=Math.sin(a);
    const tint=lin(['#504234','#574837','#463c2e'][i%3]);
    const ring=(d,h,w,y)=>{
      const u=x+d*c,v=z+d*s;
      return [-1,-.62,0,.62,1].map(t=>{
        const X=u-s*t*w,Z=v+c*t*w;
        return [X,ground(X,Z)+y+h*(1-t*t),Z];
      });
    };
    let row=ring(.071,.914,.113,.021);
    for(const next of [ring(.304,.605,.153,.07),ring(.428,.347,.166,.045),
      ring(.645,.193,.12,.032),ring(.78+.199*Math.sin(i*2),.043,.068,-.05)]){
      for(let j=0;j<4;j++){
        const f=.53*(j-1.5),v=Math.sqrt(.91-f*f);
        m.quad(row[j],row[j+1],next[j+1],next[j],[.3*c-s*f,v,.3*s+c*f],uv,tint);
      }
      row=next;
    }
  }
}
