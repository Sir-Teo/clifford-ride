// The garden path between 绿怡十二街 and 绿怡十三街. See docs/cuiyi-walk.md.
import {cuiyiHydrant} from './cuiyi-east.js';
const source='-1297,-3382,989,-3374';
export const garden578=[
  [-129.7,-338.2],[-123.6,-338.5],[-120.1,-338.5],[-107.7,-338.4],
  [-104.3,-338.7],[-101.2,-339.3],[-98.1,-339.9],[-94.5,-340.2],[-90.1,-339.6],
  [-88.1,-339.1],[-83.5,-338.9],[-38,-339.6],[-18,-338.9],[-4.5,-338.8],
  [8,-339.9],[19,-340.1],[30,-340.3],[51.2,-340.1],[55.6,-339.9],[62,-339.3],
  [71.7,-339.2],[83.3,-340.7],[87.8,-339.9],[91,-339.5],[94.8,-339.3],[98.9,-337.4]
];
export function cuiyiWalkSite(D){
  const r=D.roads?.[578];
  if(D.cuiyiWalk||r?.[5].join()!==source||r[0]!==7||r[1]!==4.6||r[4]||
    D.roads[8]?.[4]!=='祈福大道'||D.roads[580]?.[4]!=='绿怡东路'||!D.items)return D;
  // Keep the existing garden planting, moving the screen that crossed
  // the bends and the trees in the small pavilion's footprint.
  const items=D.items.map(t=>{
    const [X,Z,k]=t;
    if(k>2||X< -1230||X>924||Z< -3450||Z> -3320)return t;
    if(X===-977&&Z===-3413)return [-1001,-3434,k,t[3]];
    if(X===-929&&Z===-3342)return [-932,-3355,k,t[3]];
    let j=1;
    while(garden578[j][0]<X/10)j++;
    const [a,b]=garden578[j-1],[c,d]=garden578[j];
    const v=10*b+(X-10*a)*(d-b)/(c-a);
    const delta=Z-v;
    if(X> -1035&&X< -944&&Z> -3390)return [X,-3446,k,t[3]];
    if(Math.abs(delta)>=18)return t;
    return [X,Math.round(v+Math.sign(delta)*22),k,t[3]];
  });
  return {...D,items,cuiyiWalk:true};
}
export const cuiyiWalkCut=(x,z,i)=>i===8&&x> -128&&Math.abs(z+338.5)<3.4||
  i===580&&x<97&&Math.abs(z+339.5)<3.4;

// Both thresholds span a 2.13 m pavement. The three slabs at each
// opening drop continuously from the road lip to the garden tiles.
const ends=[[-124.4,-338.5,1],[94.4,-339.45,-1]];
function level(u,t){
  const rise=Math.min(1,Math.max(0,(Math.abs(t)-1.15)/1.76));
  return (.157-.053*u/2.16)*(1-rise)+.274*rise;
}
export function cuiyiWalkLift(x,z){
  if(z< -344||z> -334||x> -122&&x<92)return 0;
  const [X,Z,dir]=ends[x<0?0:1],u=(x-X)*dir;
  if(u>=-.035&&u<=2.16&&Math.abs(z-Z)<=4.2)return level(u,z-Z);
  return 0;
}
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
function thresholds({ground,lin,buf}){
  const stone=lin('#b2a995'),joint=lin('#7b7468');
  for(const [X,Z,dir] of ends){
    const b=buf('plain',X,Z);
    const p=(u,t,h=level(u,t))=>[X+dir*u,ground(X+dir*u,Z+t)+h,Z+t];
    for(let j=-7;j<7;j++){
      const a=j*.6,c=a+.6;
      for(const [l,r,col] of [[a,a+.018,joint],[a+.018,c,stone]])
        b.quad(p(-.035,l),p(2.16,l),p(2.16,r),p(-.035,r),up,uv,col);
      for(const u of [-.035,2.16])
        b.quad(p(u,a),p(u,c),p(u,c,-.014),p(u,a,-.014),[Math.sign(u)*dir,0,0],uv,joint);
    }
  }
}

function pavilion({ground,lin,box,buf,solid}){
  const x=-98.9,z=-336.07,y=ground(x,z);
  const posts='#6a3824',timber='#91532f';
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const a=x+1.79*i,b=z+1.71*j;
      box('plain',a,y-.25,b,.36,.55,.36,'#827b6c');
      box('plain',a,y+.3,b,.237,2.46,.237,posts);
      box('plain',a,y+2.39,b,.374,.126,.374,timber);
      box('plain',a,y+2.51,b,.482,.09,.482,'#ab7041');
      solid(a,b,.36,.36);
    }
    for(const [a,b,w,d] of [[x,z+1.71*i,4.35,.18],[x+1.79*i,z,.18,4.21]]){
      box('plain',a,y+2.57,b,w,.19,d,timber);
      box('plain',a,y+2.69,b,w+.08,.08,d+.08,'#ca9052');
    }
  }
  // Leave the front open towards the curve. A low timber seat closes
  // the back only. Each post has a matching collision footprint.
  for(const s of [-1,1])box('plain',x+s*1.43,y-.16,z+1.43,.14,.623,.37,posts);
  for(const t of [1.28,1.44,1.6])box('plain',x,y+.44,z+t,3.39,.075,.145,timber);
  solid(x,z+1.44,3.39,.46);
  box('plain',x,y+2.74,z,4.88,.13,4.88,'#63422d');
  const roof=buf('tile',x,z),cap=lin('#434c4d'),eave=lin('#333f43');
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const p=(u,v,h)=>[x+c*u+s*v,y+h,z+c*v-s*u];
    for(let j=0;j<8;j++){
      const b=2.49-.3*j,t=b-.313,h=2.89+.118*j;
      roof.quad(p(-b,b,h),p(b,b,h),p(t,t,h+.146),p(-t,t,h+.146),
        [s*.42,.907,c*.42],[[0,0],[b,0],[b-.156,.19],[.156,.19]],j%2?cap:eave);
      roof.quad(p(-b,b,h-.055),p(b,b,h-.055),p(b,b,h),p(-b,b,h),[s,0,c],uv,eave);
    }
  }
  box('plain',x,y+3.835,z,.245,.11,.245,'#45413b');
}

function lamp({box,cyl,ground,solid},x,z){
  const y=ground(x,z),c='#272d2c';
  cyl('metal',x,y-.08,z,.082,.31,c,8,.05);
  cyl('metal',x,y+.21,z,.041,1.88,c,8);
  cyl('metal',x,y+2.09,z,.061,.105,c,8,.15);
  box('white',x,y+2.19,z,.22,.31,.22,'#ede2c6');
  for(const a of [-.11,.11])for(const b of [-.11,.11])
    box('metal',x+a,y+2.18,z+b,.022,.326,.022,c);
  cyl('metal',x,y+2.5,z,.255,.126,c,8,.048);
  solid(x,z,.161,.161);
}

// Burgundy leaf beds on the south of the western path. Bright shoots
// grow out from a dark core, curving back towards the end wall.
function borders({buf,ground,rng,lin},compact){
  const rand=rng(578),leaves=buf('white',-115,-336);
  for(const [x,z,X,Z,h,col] of [
    [-120.8,-335.9,-114.1,-336.8,.31,'#9ca170'],
    [-120.8,-335.1,-113.8,-336.1,.45,'#793041'],
    [-113.8,-336.1,-111.5,-334.2,.41,'#893746'],
    [91.8,-344.8,91.8,-341.5,.32,'#84a64d'],
    [91.8,-341.5,88.6,-341.8,.27,'#7f9547'],
    [85.5,-345.8,82.6,-345.1,.41,'#743240']]){
    const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L;
    const n=Math.ceil(L*(compact?4:7)),tint=lin(col);
    for(let i=0;i<n;i++){
      const t=(i+rand())/n,U=x+(X-x)*t,V=z+(Z-z)*t,y=ground(U,V);
      const H=h+rand()*.085;
      const p=(a,b,f)=>[U+a*u-b*v,y+f,V+b*u+a*v];
      leaves.quad(p(-.23,-.34,H*.63),p(.23,-.34,H*.63),p(.23,.34,H*.63),p(-.23,.34,H*.63),up,uv,tint);
      for(const s of [-1,1])for(const j of [-.17,0,.17]){
        const b=(.26+rand()*.13)*s;
        leaves.quad(p(j-.18,b,.03),p(j+.18,b,.03),p(j+.13,b*.8,H*.91),p(j-.09,b*.66,H),
          [-v*s*.8,.6,u*s*.8],uv,tint,undefined,[.35,.45,1,.87]);
      }
    }
  }
}

// The wheeled canopy is parked across the pavement, on the south
// side of the east opening. The rider can pass to its north.
function scooter({box,ground,buf,lin}){
  const x=93.46,z=-337.51,y=ground(x,z)+cuiyiWalkLift(x,z);
  const hood=buf('white',x,z),blue=lin('#5684b3'),trim=lin('#c7d886');
  for(const side of [-1,1])
    box('metal',x+.39,y+.87,z+side*.316,.024,.963,.024,'#626b71');
  function arch(t){
    const a=t*Math.PI;
    return [x+.87*Math.cos(a),y+1.22+.737*Math.sin(a)];
  }
  for(let i=0;i<12;i++){
    const [a,h]=arch(i/12),[b,H]=arch((i+1)/12);
    const n=(i+.5)*Math.PI/12;
    for(const [u,v,col] of [[-.412,-.384,trim],[-.384,.384,blue],[.384,.412,trim]]){
      const q=[[a,h,z+u],[a,h,z+v],[b,H,z+v],[b,H,z+u]];
      for(const d of [1,-1])hood.quad(...(d>0?q:q.reverse()),[d*Math.cos(n),d*Math.sin(n),0],uv,col);
    }
  }
  return {x,z,k:5,s:Math.PI/2,c:[.02,.096,.164]};
}

function eastVerge({ground,box,cyl}){
  const x=91.89,z=-343.06,y=ground(x,z);
  cyl('plain',x,y-.1,z,.386,.19,'#aaa28f',16);
  cyl('metal',x,y+.09,z,.294,.017,'#686860',16);
  for(const [a,b] of [[89.8,-341.62],[86.68,-342.42]]){
    const h=ground(a,b);
    box('plain',a,h-.07,b,.84,.187,1.8,'#bfb6a1');
    for(const d of [-.42,.42])box('metal',a,h+.117,b+d,.72,.014,.75,'#788276');
  }
}

export function cuiyiWalk(W,compact){
  thresholds(W);
  pavilion(W);
  borders(W,compact);
  cuiyiHydrant(W,-121.54,-340.04,-1);
  lamp(W,-111.7,-336.71);
  lamp(W,83.9,-342.42);
  eastVerge(W);
  return [scooter(W)];
}
