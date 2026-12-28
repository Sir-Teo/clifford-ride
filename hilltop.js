// 祈福半山幼儿园, uphill from 晋景路. See docs/hilltop.md for the
// projected roofs and the inferred height of the smaller return.
import * as T from './lib/three.module.min.js';
import {forecourt} from './yuxiu-grade.js';
import {wallSeed} from './architecture.js';

const name='祈福半山幼儿园',rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const main=[[-1006,88],[-1006,103],[-968,103],[-968,98],[-958,98],
  [-958,105],[-942,105],[-942,80],[-958,80],[-958,78],[-984,78],[-984,88]];
const wing=rect(-1006,58,-985,69);
const hash=a=>a?.reduce((h,v)=>Math.imul(h,31)+v|0,0);
export function hilltopModel(data){
  const poi=data.pois?.[50];
  if(data.hilltop||poi?.[0]!=='半山幼儿园'||poi[2]!==-986||poi[3]!==83||
    hash(data.buildings?.[5772]?.[4])!==-1736997752||
    hash(data.roads?.[20]?.[5])!==-424115899||hash(data.roads?.[474]?.[5])!==-959827168)return data;
  const plan=[main,wing].map((p,i)=>[7,i?2:3,1,i?'':name,p.flat().map(v=>v*10),2]);
  return {...data,hilltop:{plan}};
}

const entry=forecourt+1.01,upper=28.15;
const slabs=[
  [-1010,17,-984,37,23.3],[-1010,39,-982,56,26.65],
  [-1006,69,-984,88,entry],[-1010,88,-1006,103,entry],
  [-1010,103,-958,112,entry],[-968,98,-958,103,entry],
  [-958,105,-941,112,entry],[-942,80,-941,105,entry],
  [-983,72,-958,78,28.12],[-958,72,-941,80,27.2]
];
const beds=[[-1004.8,110.5,-971,111.58],[-966,110.5,-943,111.58],
  [-1009.7,89,-1008.7,103],[-957,73,-943,74.8]];
const courts=[rect(-1009,18,-985,36),rect(-1009,40,-983,55)];
const trees=[[-1013,17],[-1014,26],[-1013,37],[-1014,47],[-1012,55],[-1010,64],
  [-1011,77],[-1014,88],[-1015,96],[-980,23],[-976,34],[-978,48],[-976,60],
  [-968,67],[-956,66],[-946,66],[-937,73],[-935,82],[-936,92],[-935,102]]
  .map(([x,z],i)=>({x,z,k:0,s:.96+.13*(i%4)}));
const approach=rect(-1009.6,112,-1005.8,114.94);
export const hilltopMap={decks:[...slabs.map(p=>rect(...p)),approach],
  beds:beds.map(p=>rect(...p)),courts,trees};

export function hilltopBlocked({x,z}){
  return (x>=-1016&&x<=-975&&z>=13&&z<64)||
    (x>=-1017&&x<=-933&&z>=64&&z<=Math.min(116,97.5+.17*(x+1114)));
}
const stepY=[.15,.30,.45,.60,.73,.85].map(d=>entry-d);
export function hilltopLift(x,z,ground){
  if(x< -1010||x> -941||z<17||z>114.94)return 0;
  for(const [a,b,c,d,y] of slabs)if(x>=a&&x<=c&&z>=b&&z<=d)return y-ground(x,z);
  if(z>112&&x>=-1009.6&&x<=-1005.8){
    const i=Math.floor((z-112)/.33);
    if(i<stepY.length)return stepY[i]-ground(x,z);
    const w=(114.94-z)/(114.94-112-.33*stepY.length);
    return .095+Math.max(0,stepY.at(-1)-.105-ground(x,z))*w;
  }
  return 0;
}

const white='#f4f3ee',ink='#343337',trim='#dfded8',iron='#373a3b',stone='#b6b4a8';
const colours=['#b6745a','#68a1c1','#698c78','#cbb075'];
const uv=(u,v)=>[[0,0],[u,0],[u,v],[0,v]];
const pane=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
function elevation(e,a,b){
  const [x,z]=a,[X,Z]=b,w=Math.hypot(X-x,Z-z);
  const dx=(X-x)/w,dz=(Z-z)/w,angle=Math.atan2(-dz,dx);
  const pos=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
  const slab=(u,y,t,l,h,d,c,m='plain')=>e.box(m,...pos(u,y,t),l,h,d,c,angle);
  function panel(u,y,t,l,h,c,key='plain',id){
    const left=u-l/2,right=u+l/2;
    e.buf(key,x,z).quad(pos(left,y,t),pos(right,y,t),pos(right,y+h,t),pos(left,y+h,t),
      [-dz,0,dx],key==='rail'?uv(l*.88,1):id===undefined?uv(l*.42,h*.42):pane,e.lin(c),id);
  }
  return {w,pos,panel,slab};
}

function frame(f,u,y,w,c,id,ac,door=false){
  const {panel,slab}=f,h=door?2.87:2.22,base=door?y:y+.76;
  if(!door)panel(u,y-.21,.03,w,.96,c);
  panel(u,base,.031,w,h,ink);
  panel(u,base+.04,.052,w-.08,h-.08,id%4?'#536468':'#748085','dquPane',id);
  const count=Math.max(2,Math.round(w/.88));
  for(let k=0;k<=count;k++){
    const q=u+w*(k/count-.5);
    panel(q,base,.082,.059,h,trim);
    if(k<count)panel(q+w/count/2,base+h-.55,.086,w/count,.058,trim);
  }
  slab(u,base+h,.05,w+.12,.085,.205,trim);
  if(door)return;
  slab(u,base-.074,.095,w+.09,.071,.25,trim);
  if(!ac)return;
  // Off-white condensers suspended on paired angles in the photograph.
  slab(u+.32,y-.058,.243,.93,.581,.404,'#d4d3c9','metal');
  panel(u+.23,y,.451,.629,.46,'#465256');
  for(let j=0;j<7;j++)panel(u+.23,y+.027+j*.061,.466,.626,.018,trim);
  for(const side of [-1,1])slab(u+.32+side*.31,y-.118,.24,.064,.061,.5,iron,'metal');
}

function block(e,record,index){
  const p=index?wing:main,floors=record[1],base=index?upper:entry,pitch=3.65;
  const roof=base+pitch*floors,top=roof+.81;
  const low=Math.min(...p.map(a=>e.ground(...a)))-1.2;
  const b=e.buf('plain',...p[0]),start=b.nv;
  for(const [x,z] of p)b.v(x,roof,z,0,1,0,x/2,z/2,...e.lin('#a29c8f'));
  for(const tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
    b.tri(...tri.map(j=>start+j));
  for(const [i,a] of p.entries()){
    const end=p[(i+1)%p.length],f=elevation(e,a,end),{panel,slab,w,pos}=f;
    e.walls.push([...a,...end]);
    panel(w/2,low,0,w,base-low,'#aaa99d');
    panel(w/2,base,0,w,roof-base,white);
    slab(w/2,roof,-.098,w,.722,.2,trim);
    slab(w/2,roof+.722,-.098,w+.044,.088,.284,white);
    for(let level=1;level<floors;level++)panel(w/2,base+pitch*level-.26,.014,w,.027,stone);
    // The hillside falls away along the north and east returns.
    for(let h=base-3.25;h>low;h-=3.25){
      slab(w/2,h,.036,w,.186,.13,stone);
      for(let j=2;j<w-1.8;j+=4.2){
        const [x,,z]=pos(j,h,.04);
        if(e.ground(x,z)>h+.38)continue;
        panel(j,h+.46,.024,2.6,1.95,'#535956');
        for(let k=0;k<9;k++)panel(j,h+.51+.217*k,.06,2.67,.109,'#858b84');
      }
    }
    if(!index&&i===0){
      for(let j=0;j<3;j++)frame(f,4.2,base+j*pitch,1.85,colours[(j+1)%4],wallSeed(8500,i,j));
      const z=98.25;
      e.sign(name,-1006.075,base+8.69,z,-Math.PI/2,7.6,1.15,{fg:ink,fill:.91});
      e.sign('CLIFFORD HILLTOP KINDERGARTEN',-1006.073,base+7.68,z,-Math.PI/2,7.56,.54,{fg:ink,fill:.9});
      continue;
    }
    if(w<4)continue;
    const frontage=!index&&i===1,n=frontage?8:Math.max(1,Math.floor(w/4.78));
    for(let k=0;k<n;k++){
      const u=(k+.5)*w/n;
      if(frontage&&k===2){
        for(const level of [1,2])panel(u,base+level*pitch+1.88,.018,2.51,.54,'#6a7778');
        continue;
      }
      for(let h=0;h<floors;h++){
        // The uphill shelter floor sits above the return's lower sill.
        if(index&&i===1)continue;
        const door=!h&&((frontage&&k===0)||(!index&&i===3));
        frame(f,u,base+h*pitch,Math.min(3.41,w/n-1.18),h?colours[(h+k)%4]:trim,
          wallSeed(8500+index,i,k*4+h),h&&w>8&&k%3!==1,door);
      }
    }
  }
  e.tops.push({p,lo:base,top,floors,st:7,hilltop:true,name:record[3]});
}

function fence(e,x,z,X,Z,y,h=1.22){
  const a=[x,z],b=[X,Z],{panel,slab,w}=elevation(e,a,b),n=Math.ceil(w/3.9);
  e.walls.push([...a,...b]);
  panel(w/2,y+.1,0,w,h-.1,iron,'rail');
  slab(w/2,y,0,w,.18,.22,stone);
  slab(w/2,y+h,0,w,.054,.089,ink,'metal');
  for(let i=0;i<=n;i++){
    slab(i*w/n,y,0,.29,h+.13,.29,white);
    slab(i*w/n,y+h+.13,0,.35,.08,.35,trim);
  }
}
function yards(e){
  const {box}=e;
  for(const [i,[x,z,X,Z,y]] of slabs.entries()){
    const low=Math.min(...rect(x,z,X,Z).map(a=>e.ground(...a)))-1.24;
    box('plain',(x+X)/2,low,(z+Z)/2,X-x,y-low-.166,Z-z,stone);
    box('pave',(x+X)/2,y-.166,(z+Z)/2,X-x,.166,Z-z,i<2?'#aa987b':'#cec6b0');
    if(i<2){
      for(const [a,b,c,d] of [[x,z,x,Z],[x,z,X,z],[X,z,X,Z],[x,Z,X,Z]])
        fence(e,a,b,c,d,y,1.78);
    }
  }
  fence(e,-1009.9,88,-1009.9,111.91,entry,1.69);
  fence(e,-1009.9,88,-1006.1,88,entry);
  fence(e,-985,69,-984,69,entry);
  fence(e,-1005.45,111.91,-941,111.91,entry,1.69);
  fence(e,-941,111.91,-941,80,entry);
  fence(e,-984,69,-984,78,entry);
  fence(e,-1006,69,-1006,88,entry);
  fence(e,-983,72,-958,72,28.12);
  fence(e,-958,72,-941,72,27.2);
  fence(e,-983,72,-983,78,28.12);
  fence(e,-958,72,-958,78,28.12);
  fence(e,-941,72,-941,80,27.2);
  // Curved shade above the west court, sprung from the outer pair
  // of long beams. The pale roof, not the supports, is visible overhead.
  const q=e.buf('plain',-997,79);
  for(let k=0;k<18;k++){
    const a=k*Math.PI/18,b=(k+1)*Math.PI/18;
    const at=(t,z)=>[-997-8.52*Math.cos(t),entry+3.35+2.96*Math.sin(t),z];
    if(k%3===0){
      const [x,y]=at(a,69.2);
      e.box('metal',x,y-.041,78.5,.069,.118,18.68,trim);
    }
    q.quad(at(a,69.2),at(a,87.8),at(b,87.8),at(b,69.2),
      new T.Vector3(-2.96*Math.cos((a+b)/2),8.52*Math.sin((a+b)/2),0).normalize().toArray(),
      uv(6,.48),e.lin(k===8||k===9?'#d1b995':'#ecd8b8'));
  }
  for(const x of [-1005.52,-988.48]){
    box('metal',x,entry+3.13,78.5,.21,.25,18.7,trim);
    for(const z of [70,75.7,81.3,87])box('metal',x,entry,z,.19,3.15,.19,trim);
  }
  const stamp=(x,y,z,w,d,c)=>box('plain',x,y,z,w,.011,d,c);
  stamp(-997,23.301,27,24,18,'#81b391');
  stamp(-996,26.651,47.5,26,15,'#508757');
  for(let i=0;i<5;i++)stamp(-1007.7+i*5.2,26.663,47.5,2.6,15,'#598f5e');
  for(const x of [-1007,-996,-985])stamp(x,26.68,47.5,.08,13,white);
  for(const z of [41,54])stamp(-996,26.68,z,22,.08,white);
  for(const side of [-1,1])e.schoolGoal(-996+side*11,26.695,47.5,side,0,2.4,1.51);
  for(let k=0;k<4;k++)stamp(-997,23.316,19.3+k*.85,22,.062,white);
  for(let k=0;k<9;k++)e.cyl('plain',-1005.8+k*1.24,23.319,31+(k%2)*.83,.49,.023,colours[k%4],16);
}

function path(e){
  const left=-1009.6,right=-1005.8;
  stepY.forEach((y,i)=>{
    e.box('pave',-1007.7,entry-1.85,112+(i+.5)*.33,3.8,y-entry+1.85,.33,'#d5cec1');
    e.box('plain',-1007.7,y,112+(i+.91)*.33,3.8,.009,.06,white);
  });
  const vert=(x,z)=>[x,e.ground(x,z)+hilltopLift(x,z,e.ground),z];
  const p=e.buf('pave',left,114);
  for(let i=0;i<4;i++){
    const a=113.98+i*.24,b=a+.24;
    p.quad(vert(left,a),vert(left,b),vert(right,b),vert(right,a),[0,1,0],uv(.16,1.9),e.lin('#d5cec1'));
  }
  for(const x of [left,right]){
    for(const k of [0,2,4,6])e.box('metal',x,entry-.16-.145*k,112+.33*k,.064,1.08,.064,iron);
    e.box('metal',x,entry+.468,112.99,.07,.07,2.17,iron,0,.411);
    e.walls.push([x,112,x,114]);
  }
}
export function makeHilltop(e,site){
  site.plan.forEach((b,i)=>block(e,b,i));
  yards(e);
  path(e);
  const plants=trees.map(t=>({...t}));
  for(const [i,[x,z,X,Z]] of beds.entries()){
    const y=i===3?27.2:entry,n=Math.ceil(Math.max(X-x,Z-z)/.74);
    e.box('plain',(x+X)/2,y,(z+Z)/2,X-x,.31,Z-z,'#968568');
    e.walls.push([x,z,X,Z]);
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,u=i===2?(x+X)/2:x+(X-x)*t,v=i===2?z+(Z-z)*t:(z+Z)/2;
      plants.push({x:u,z:v,k:2,s:.72+.06*(k%3),lift:y+.31-e.ground(u,v)});
    }
  }
  return plants;
}
