// 祈福名都 · Clifford Landmark. The addresses and wall order follow the
// clockwise mapped rings (© OpenStreetMap contributors, ODbL). Arrangement
// of openings follows Fang's views from the entrance and internal courts.
import {wallSeed} from './architecture.js';

// Building, ring signature, principal face, opposing face, secondary wings,
// gables carrying split ACs, party wall. 10/11 face opposite directions.
const plans=[
  [11,-666168685,22,10,[4,14],[5,9,15],21],
  [10,116219220,22,10,[4,14],[5,9,15],21],
  [6,-1561944913,14,2,[8,20],[1,13,15,21],7],
  [5,1406521113,9,21,[3,15],[2,8,10,22],16],
  [9,3776383,9,1,[17],[2,8,18]],
  [2,1695902188,10,2,[14],[3,9,15]],
  [1,1297653497,8,22,[2,14],[1,7,9,15]],
  [8,1649296243,19,5,[13,25],[12,18,20,26]],
  [7,-1095665157,8,22,[2,14],[1,7,9,15]],
  [4,1038328856,19,5,[13,25],[18,20,26],12],
  [3,-535793894,8,22,[2,14],[1,7,9],15]
];

// These returns abut the two-level retail runs. Suppress the dark
// arcade piers and low window sills that would disappear into shops.
const podiumWalls={
  1:[1,2,7,9,14,15],3:[1,2,7,9,14],4:[18,20,25],5:[8,10],6:[13,15,20,21]
};
export function mingduProfile(index,b,zone){
  const plan=plans[index-1154];
  if(!plan||zone!=='祈福名都'||b?.[0]!==2||b[1]!==32||b[2]!==1||
      b[3]!==plan[0]+'栋'||b[4]?.reduce((h,x)=>Math.imul(h,31)+x|0,0)!==plan[1])return null;
  const [number,,main,rear,wings,sides,shared]=plan;
  return Array.from({length:b[4].length/2},(_,edge)=>{
    const front=edge===main,back=edge===rear,wing=wings.includes(edge);
    const retail=[1,3,4,5,6].includes(number)&&(front||wing||sides.includes(edge));
    // On six-cell faces the middle two cells are clear for full-depth
    // stacks. The existing tower allocator may reserve clipped cells 0/4.
    return {mingdu:true,index,edge,front,back,wing,retail,party:edge===shared,
      gateWall:number===5&&edge===2||number===4&&edge===26,
      contact:!!podiumWalls[number]?.includes(edge),
      gable:sides.includes(edge),nb:front||back?6:wing?3:1,u0:front||back?2:0};
  });
}

const pitch=3.1,floors=32,roof=pitch*floors;
const white='#f8f6ee',cream='#efe9db',frame='#302f2f',metal='#454242';
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const glass=['#51616a','#495657','#59616a','#4b535b','#655f5b'];
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
function face({buf,lin,fits},p,edge,hi){
  const [x,z]=p[edge],[X,Z]=p[(edge+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L;
  const colours=Object.create(null),colour=c=>colours[c]??=lin(c);
  const point=(a,y,d)=>[x+a*dx-d*dz,hi+y,z+a*dz+d*dx];
  function side(a,d,b,D,y,Y,c,m='plain',t,id){
    const r=Math.hypot(b-a,D-d),s=(b-a)/r,v=(D-d)/r;
    buf(m,x,z).quad(point(a,y,d),point(b,y,D),point(b,Y,D),point(a,Y,d),
      [-dz*s-dx*v,0,dx*s-dz*v],t??uv(),colour(c),id);
  }
  const panel=(a,b,y,Y,d,...args)=>side(a,d,b,d,y,Y,...args);
  function slab(a,b,d,D,y,n,c){
    buf('plain',x,z).quad(point(a,y,d),point(a,y,D),point(b,y,D),point(b,y,d),[0,n,0],uv(),colour(c));
  }
  function box(a,b,y,Y,d,D,c){
    panel(a,b,y,Y,D,c);
    if(d!==0)panel(b,a,y,Y,d,c);
    side(a,d,a,D,y,Y,c);side(b,D,b,d,y,Y,c);
    slab(a,b,d,D,y,-1,c);slab(a,b,d,D,Y,1,c);
  }
  function condenser(u,y){
    fits?.push([3,...point(u,y,.012),Math.atan2(-dz,dx),1,1,[.87,.85,.81]]);
  }
  return {L,side,panel,slab,box,condenser};
}

// Black metal transoms, deep ribbon openings and occasional enclosed
// balconies. The room atlas supplies the individual lit interiors.
function light(e,a,b,y,h,d,id,ribbon=false){
  const {panel}=e;
  // The deep head recess sits above a thin ivory lintel in the
  // garden views. Let the frame backing supply the shadow band.
  panel(a,b,y,y+h+(ribbon?.37:0),d,frame,'metal');
  panel(a+.06,b-.06,y+.06,y+h-.06,d+.016,glass[id%5],'dquPane',room,id);
  const n=b-a>2.5?3:2;
  for(let j=1;j<n;j++){
    const u=a+(b-a)*j/n;
    panel(u-.032,u+.032,y+.052,y+h-.05,d+.027,frame,'metal');
  }
  if(ribbon)panel(a,b,y+h,y+h+.125,d+.035,white);
  else if(h>2||y<14)panel(a+.05,b-.05,y+h-.48,y+h-.42,d+.031,frame,'metal');
}
function windows(e,end,a,b,q,first,last=floors){
  const m=(a+b)/2,r=(b-a)*.422;
  const wrap=end.front&&(q===0||q===end.nb-1);
  for(let f=first;f<last;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,f*32+q);
    const corner=wrap&&(!end.retail||f>=3),d=corner?.47:.021;
    light(e,m-r,m+r,y+.68,1.98,d,id,!corner&&(end.front||end.wing));
    if(corner){
      // Shallow, square bedroom bays. The return and front glass share
      // one room seed so the lights always agree at night.
      for(const u of [m-r,m+r]){
        const t=u<m?0:d;
        e.side(u,t,u,d-t,y+.68,y+2.66,glass[id%5],'dquPane',room,id);
      }
      e.box(m-r-.075,m+r+.075,y+.46,y+.68,0,d+.09,white);
      e.box(m-r-.075,m+r+.075,y+2.66,y+2.78,0,d+.04,cream);
    }
    if(end.front||end.wing){
      e.panel(m-r,m+r,y+.68,y+1.11,d+.054,frame,'rail',uv(2,1));
    }
  }
}

function balcony(e,end,q,w,first){
  const {panel,box,slab}=e;
  const a=q*w+.18,b=(q+1)*w-.18;
  // Full-height party blades support each floor and shelter the returns.
  const low=first*pitch-.2;
  box(a,a+.16,low,roof+.18,0,1.43,white);
  box(b-.16,b,low,roof+.18,0,1.43,white);
  const l=a+.16,r=b-.16;
  for(let f=first;f<=floors;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,32*f+q);
    slab(l,r,0,1.4,y-.2,-1,'#cdc7bd');
    slab(l,r,0,1.4,y+.11,1,cream);
    panel(l,r,y-.2,y+.11,1.4,white);
    if(f===floors)break;
    const closed=id%7===0;
    light(e,l+.025,r-.025,y+.115,2.76,closed?1.27:.034,id);
    panel(l,r,y+.12,y+1.15,1.342,frame,'rail',uv(3,1));
    panel(l,r,y+1.12,y+1.19,1.36,metal,'metal');
    if(!closed&&id%5===1){
      panel(l+.01,r-.01,y+2.29,y+2.32,1.04,metal,'metal');
      for(let j=0;j<3;j++){
        const u=l+(r-l)*(j+.5)/3,v=(id+j)%4/4;
        panel(u-.24,u+.24,y+1.56-j*.105,y+2.3,1.055,
          ['#e0ddd7','#557382','#944443','#e8dfbd'][(id+j)%4],'cloth',
          [[v+.004,0],[v+.246,0],[v+.246,1],[v+.004,1]]);
      }
    }
  }
}

function gable(e,end,first){
  const {L,box,panel,side,condenser}=e;
  const u=L*.5,dir=end.edge%2?-1:1,m=u+dir*1.23;
  // Paired exposed runs behind the plant cages. These stay within
  // the lip of the tray and share one strip per side up the end wall.
  for(const s of [-1,1]){
    const x=u+s*.533;
    panel(x-.023,x+.023,first*pitch,roof,.043,'#a49a89');
  }
  for(let f=first;f<floors;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,f*32);
    panel(m-.45,m+.45,y+.7,y+2.46,.026,glass[id%5],'dquPane',room,id);
    panel(m-.47,m+.47,y+1.91,y+1.97,.05,frame,'metal');
    box(u-.61,u+.61,y-.13,y+.012,0,.61,cream);
    panel(u-.59,u+.59,y+.012,y+.68,.56,metal,'rail');
    if(f<10){
      side(u-.59,0,u-.59,.56,y+.012,y+.68,metal,'rail',uv(.5));
      side(u+.59,.56,u+.59,0,y+.012,y+.68,metal,'rail',uv(.5));
    }
    if(id%5&&f<=6)condenser(u,y+.36);
    else if(id%5)panel(u-.43,u+.43,y+.03,y+.6,.35,'#a39f97');
  }
}

// Repeated open frames at different heights over the paired stacks and
// the shoulders. Slim return bars are visible against the sky from below.
function screen({box},a,b,h){
  const back=-2.45;
  for(const d of [-.4,back]){
    for(const u of [a+.11,b-.11])box(u-.11,u+.11,roof+.05,h,d-.115,d+.115,cream);
    box(a-.08,b+.08,h,h+.22,d-.16,d+.16,white);
  }
  for(let i=0;i<=5;i++){
    const u=a+(b-a)*i/5;
    box(u-.064,u+.064,h+.22,h+.39,back-.19,.17,white);
  }
}
function crowns(e){
  const w=e.L/6;
  for(const q of [0,2,3,5])screen(e,q*w+.23,(q+1)*w-.23,roof+(q===0||q===5?3.38:4.83));
  const u=e.L/2;
  e.box(u-2.69,u+2.69,roof+.05,roof+3.28,-6.14,-3.19,cream);
  e.box(u-2.8,u+2.8,roof+3.28,roof+3.45,-6.25,-3.1,white);
  e.panel(u-1.25,u+1.25,roof+1.18,roof+2.69,-3.17,frame);
}

export function mingduEnd(env,end,{p,hi,k,stacks}){
  const {front,back,wing,edge,nb,party,gable:service,retail}=end;
  const e=face(env,p,edge,hi),{L,panel,box}=e;
  if(!k)panel(0,L,0,pitch,0,party?cream:'#676057');
  panel(0,L,pitch,roof,0,cream);
  if(party||L<2.8)return;
  if(!k&&!end.contact&&!end.gateWall&&L>5){
    // Dark recessed ground arcade behind square cladding piers. Keep
    // the tower lobby edge entirely clear for the main entrance model.
    const n=Math.floor(L/3.1),w=L/n;
    for(let j=0;j<n;j++){
      const a=j*w;
      panel(a+.48,a+w-.48,.12,pitch-.22,.014,'#32302e','lobbyGlass');
      box(a+.26,a+.48,0,pitch,0,.18,'#cabfb0');
    }
    box(L-.48,L-.26,0,pitch,0,.18,'#cabfb0');
  }
  const first=retail?3:1,trim=end.contact?3:1;
  if(service){gable(e,end,first);return}
  if(front||back||wing){
    const w=L/nb;
    for(let q=0;q<nb;q++){
      const a=q*w,b=a+w;
      if(wing?q===1:q===2||q===3){
        const start=Math.max(first,stacks.balcony(edge,nb,q,false));
        windows(e,end,a,b,q,trim,Math.min(start,floors));
        if(start<floors)balcony(e,end,q,w,start);
      }else{
        windows(e,end,a,b,q,trim);
        box(a+.016,a+.17,trim*pitch,roof+.1,0,.18,white);
      }
    }
    if(front)crowns(e);
  }else{
    const n=Math.max(1,Math.floor(L/3.65));
    for(let j=0;j<n;j++)windows(e,end,j*L/n,(j+1)*L/n,j,1);
  }
}
