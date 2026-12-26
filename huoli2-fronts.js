// 祈福活力花园二期. East and west have paired blank-ended gables,
// south has projecting square bays and dark inset balcony stacks.
import {wallSeed} from './architecture.js';
// Edge numbers refer to the exact vertex order in huoli-layout.js.
const signatures=[464031308,544837092];

export function huoli2Profile(index,b,zone){
  const expected=signatures[index-5787];
  if(!expected||zone!=='祈福新村活力花园二期'||b?.[0]!==2||b[1]!==33||b[2]!==1||
     b[3]!==''||b[4]?.reduce((h,x)=>Math.imul(h,31)+x|0,0)!==expected)return null;
  return Array.from({length:b[4].length/2},(_,edge)=>{
    const front=edge===7,back=edge===19,wing=[5,9,15,23].includes(edge);
    const service=[0,4,10,14].includes(edge);
    return {huoli2:true,index,edge,front,back,wing,service,
      nb:front?4:wing||back?3:1,u0:front?3:0};
  });
}

const pitch=3.1,floors=33,roof=pitch*floors;
const white='#f8f6ee',cream='#ebe9e4',frame='#323333',metal='#393b40';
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
function light(e,a,b,y,h,d,id){
  const {panel}=e;
  panel(a,b,y,y+h,d,frame,'metal');
  panel(a+.06,b-.06,y+.06,y+h-.06,d+.016,glass[id%5],'dquPane',room,id);
  const n=b-a>2.5?3:2;
  for(let j=1;j<n;j++){
    const u=a+(b-a)*j/n;
    panel(u-.032,u+.032,y+.052,y+h-.05,d+.027,frame,'metal');
  }
  if(h>2||y<14)panel(a+.05,b-.05,y+.42,y+.48,d+.031,frame,'metal');
}
function balcony(e,end,q,w,first){
  const {panel,box,slab}=e;
  const a=q*w+.18,b=(q+1)*w-.18;
  // Full-height party blades support each floor and shelter the returns.
  const low=first*pitch-.24;
  box(a,a+.16,low,roof+.18,0,1.43,white);
  box(b-.16,b,low,roof+.18,0,1.43,white);
  const l=a+.16,r=b-.16;
  for(let f=first;f<=floors;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,32*f+q);
    slab(l,r,0,1.4,y-.24,-1,'#cdc7bd');
    slab(l,r,0,1.4,y+.15,1,cream);
    panel(l,r,y-.24,y+.15,1.4,metal);
    panel(l,r,y-.21,y+.12,1.414,'#646268','rail',uv(4,1));
    if(f===floors)break;
    const closed=id%5===0;
    light(e,l+.025,r-.025,y+.155,2.7,closed?1.27:.034,id);
    panel(l,r,y+.15,y+1.15,1.342,frame,'rail',uv(3,1));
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
  const u=L*.5,dir=end.edge===0||end.edge===10?1:-1,m=u+dir*1.7;
  panel(u-.74,u+.72,first*pitch,roof,.009,'#817e7c');
  for(const a of [u-.93,u-.77])box(a-.04,a+.04,first*pitch,roof,0,.11,white);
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

// The square lift overrun is set diagonally on both roofs.
function core(env,p,hi){
  const x=(p[7][0]+p[8][0])/2,z=(p[1][1]+p[3][1])/2;
  const ring=[[x-5.4,z],[x,z+5.4],[x+5.4,z],[x,z-5.4]];
  const {L,box,panel}=face(env,ring,0,hi);
  box(0,L,roof,roof+4.53,-L,.01,cream);
  box(-.15,L+.15,roof+4.53,roof+4.76,-L-.15,.15,white);
  box(.21,L-.21,roof+4.76,roof+4.83,-L+.21,-.21,'#888581');
  panel(.95,2.12,roof+.01,roof+2.24,.04,metal);
  for(let j=0;j<6;j++)panel(3.9,6.47,roof+1.95+j*.17,roof+2.09+j*.17,.05,metal);
}
function bays(e,end,q,w,first,last=floors){
  const a=q*w+.31,b=(q+1)*w-.31,d=.45;
  for(let f=first;f<last;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,32*f+q);
    light(e,a,b,y+.49,2.21,d,id);
    for(const u of [a,b]){
      const s=u===a?0:d;
      e.side(u,s,u,d-s,y+.49,y+2.7,glass[id%5],'dquPane',room,id);
    }
    e.box(a-.08,b+.08,y+.25,y+.49,0,d+.1,white);
    e.box(a-.08,b+.08,y+2.7,y+2.82,0,d+.05,cream);
  }
}
// White risers in front of the recessed dark window stack in the
// gate photograph. Turn the same detailing around the opposing wing.
function shoulder(e,end,q,w){
  const m=(q+.5)*w,sign=q===0?-1:1;
  e.panel(m-w*.41,m+w*.41,2*pitch,roof,.012,metal);
  for(const offset of [.94,1.12,1.3]){
    const u=m+sign*offset;
    e.box(u-.05,u+.05,2*pitch,roof,.02,.13,white);
  }
  for(let f=2;f<floors;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,f*32+q);
    const u=m-sign*.24;
    light(e,u-.91,u+.91,y+.79,1.74,.036,id);
    e.panel(m-w*.4,m+w*.4,y+.04,y+.12,.016,'#515255');
  }
}
function plinth(e,end,k){
  const {L,panel,box}=e,cap=2*pitch;
  panel(0,L,k*pitch,cap,0,'#74645e');
  panel(0,L,cap,roof,0,cream);
  const n=Math.max(1,Math.round(L/3.7)),w=L/n;
  for(let j=0;j<n;j++){
    const m=(j+.5)*w;
    if(!k&&(end.wing||end.front||end.back||end.service)){
      panel(m-w*.33,m+w*.33,.11,2.93,.025,frame,'lobbyGlass');
      box(m-.045,m+.045,.11,2.93,0,.085,metal);
      panel(m-w*.33,m+w*.33,2.36,2.43,.062,metal);
      box(m-w*.37,m+w*.37,2.96,3.16,0,.32,'#5a4d46');
    }
    panel(m-w*.24,m+w*.24,3.68,5.56,.025,'#5e6365','lobbyGlass');
    panel(m-.04,m+.04,3.68,5.56,.055,frame);
    box(m-w*.26,m+w*.26,5.55,5.68,0,.18,'#564944');
    if(j)panel(j*w-.015,j*w+.015,k*pitch,cap-.3,.012,'#50453f');
  }
  box(.22,L-.22,cap-.3,cap-.08,0,.22,'#564944');
  box(.27,L-.27,cap-.08,cap,0,.27,'#92827a');
}
export function huoli2End(env,end,{p,hi,k,stacks}){
  const {front,back,wing,edge,nb,service}=end;
  const e=face(env,p,edge,hi),{L,box,panel}=e;
  plinth(e,end,k);
  if(front)core(env,p,hi);
  if(service){gable(e,end,2);return}
  const w=L/nb;
  if(front||back||wing){
    for(let q=0;q<nb;q++){
      if(q===1||front&&q===2){
        const start=Math.max(2,stacks.balcony(edge,nb,q,false));
        bays(e,end,q,w,2,Math.min(start,floors));
        if(start<floors){
          balcony(e,end,q,w,start);
          panel(q*w+.18,(q+1)*w-.18,roof+.15,roof+1.18,1.32,metal,'rail',uv(3,1));
        }
      }else if(wing&&q===(edge===5||edge===15?2:0)){
        shoulder(e,end,q,w);
      }else{
        bays(e,end,q,w,2);
        const m=q?w*q+.14:w-.14;
        box(m-.085,m+.085,2*pitch,roof+1.46,0,.26,white);
      }
    }
    return;
  }
  // Glazed shafts in the recesses. The white service pipes extend
  // the full length of the ribbed charcoal strip beside each shaft.
  const m=L/2;
  if([2,6,8,12,17,21].includes(edge)){
    panel(m-1.36,m+1.36,2*pitch,roof,.022,'#4a4b50');
    for(const d of [-1.12,-.93,-.74])box(m+d-.046,m+d+.046,2*pitch,roof,.035,.145,white);
  }
  for(let f=2;f<floors;f++){
    const y=f*pitch,id=wallSeed(end.index,edge,f*32);
    panel(m-.47,m+.72,y+.81,y+2.45,.043,glass[id%5],'dquPane',room,id);
    panel(m-.47,m+.72,y+1.94,y+2.01,.056,frame,'metal');
  }
}
