import {bicycle} from './cuiyi-south-details.js';
// Inside the 福宁路 fork, from the no-horn plate to the parking near
// Sixth Street. Survey references and estimates in docs/funing-inner.md.
import {noEntry} from './garden-traffic.js';
import {speed20} from './aqu-corner.js';
import {innerCars,innerPoint,innerStart,innerEnd} from './funing-inner-plan.js';

const steel='#a6afab',green='#295c47';
function hardstanding({buf,lin,ground}){
  const grey=lin('#b2b1ac'),cap=lin('#c7c5bb'),up=[0,1,0];
  const P=(d,t,h)=>{
    const [x,z]=innerPoint(d,t);
    return [x,ground(x,z)+h,z];
  };
  const deck=buf('lane',971,-440),kerb=buf('kerb',971,-440);
  const n=Math.ceil((innerEnd-innerStart)/.88);
  // One concrete apron across the row. Keep the tyre sampling grid
  // and its diagonals, sharing eight points at each station.
  for(let i=0;i<=n;i++){
    const d=innerStart+(innerEnd-innerStart)*i/n;
    for(let j=0;j<=7;j++){
      const k=deck.v(...P(d,4.19+.83*j,j?.151:.143),...up,j*.36,d/3,...grey);
      if(i&&j)deck.tri(k-9,k-1,k,k-9,k,k-8);
    }
    // Keep separate normals at the two sharp edges of the kerb.
    const edge=(t,h,T,H,normal,color)=>{
      const k=kerb.v(...P(d,t,h),...normal,0,d/3,...color);
      kerb.v(...P(d,T,H),...normal,.36,d/3,...color);
      if(i)kerb.tri(k-6,k,k+1,k-6,k+1,k-5);
    };
    edge(10,.135,10,.251,[-.93,0,.367],grey);
    edge(10,.251,10.96,.251,up,cap);
    edge(10.96,.251,10.96,-.055,[.93,0,-.367],grey);
  }
  // Join both pavements behind the parked vehicles and wrap the bins.
  const uv0=[[0,0],[0,1],[1,1],[1,0]];
  for(const [start,end,left] of [[40.65,innerStart,6.37],[innerStart,48.6,10.96],[innerEnd,93.35,6.37]]){
    const n=Math.ceil((end-start)/.8),m=Math.ceil((11.97-left)/.8);
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      for(let j=0;j<m;j++){
        const t=left+(11.97-left)*j/m,T=left+(11.97-left)*(j+1)/m;
        kerb.quad(P(a,t,.251),P(b,t,.251),P(b,T,.251),P(a,T,.251),up,uv0,cap);
      }
      kerb.quad(P(a,11.97,.251),P(b,11.97,.251),P(b,11.97,-.04),P(a,11.97,-.04),[.93,0,-.367],uv0,grey);
    }
    for(const [d,s] of [[start,-1],[end,1]]){
      if(d===innerStart&&s<0)continue;
      const endT=d===innerStart||d===innerEnd?10.96:11.97;
      const [t,T]=s>0?[left,endT]:[endT,left];
      kerb.quad(P(d,t,-.04),P(d,T,-.04),P(d,T,.251),P(d,t,.251),[.367*s,0,.93*s],uv0,grey);
    }
  }
  for(const d of [innerStart,innerEnd]){
    const s=d===innerStart?-1:1;
    // Lower the two ends of the existing pavement into the forecourt.
    // The retained kerb stops at stations 42 and 93 in both profiles.
    const ramp=(t,k,h)=>P(d+s*k*(s<0?2.2:2.5),t,h);
    const uv=[[0,0],[0,1],[1,1],[1,0]];
    for(let j=0;j<3;j++){
      const a=j/3,b=(j+1)/3;
      const A=.151+.107*a,B=.151+.107*b;
      const face=(t,T,Y,H,n)=>kerb.quad(ramp(t,a,A),ramp(t,b,B),ramp(T,b,H),ramp(T,a,Y),n,uv,grey);
      face(4.24,6.37,A,B,up);
      face(4.24,4.24,.115,.115,[-.93,0,.367]);
      face(6.37,6.37,-.02,-.02,[.93,0,-.367]);
    }
    for(const [t,T,h] of [[4.19,10,.151],[10,10.96,.251]]){
      const [a,b]=s>0?[t,T]:[T,t];
      kerb.quad(P(d,a,-.035),P(d,b,-.035),P(d,b,h),P(d,a,h),[.367*s,0,.93*s],
        [[0,0],[1,0],[1,1],[0,1]],grey);
    }
  }
}

function round(g,r,col){
  g.fillStyle=col;g.beginPath();g.arc(50,50,r,0,2*Math.PI);g.fill();
}
function fork(g,w,h){
  g.scale(w/100,h/100);
  round(g,50,steel);round(g,48,'#164888');
  g.fillStyle='#f6f5ef';
  g.beginPath();
  for(const [x,y] of [[43,86],[43,54],[37,47],[30,47],[30,56],[10,40],[30,23],[30,33],
    [41,33],[50,41],[59,33],[70,33],[70,23],[90,40],[70,56],[70,47],[63,47],[57,54],[57,86]])g.lineTo(x,y);
  g.closePath();g.fill();
}
function quiet(g,w,h){
  g.scale(w/100,h/100);
  const red='#c12624';
  round(g,50,steel);round(g,49,red);round(g,42,'#f9f7f2');
  g.beginPath();g.moveTo(22,35);g.lineTo(44,44);g.lineTo(74,44);
  g.arc(74,50,6,-Math.PI/2,Math.PI/2);
  g.lineTo(44,56);g.lineTo(22,65);g.closePath();
  g.strokeStyle='#1b201d';g.lineWidth=5;g.stroke();
  g.beginPath();g.moveTo(19,17);g.lineTo(81,83);g.strokeStyle=red;g.lineWidth=8;g.stroke();
}

function warnings(W){
  const {ground,sign,solid,cyl,box}=W,turn=2.87,s=Math.sin(turn),c=Math.cos(turn);
  for(const [x,z,top] of [[949.91,-465.08,fork],[948.86,-465.37,quiet]]){
    const y=ground(x,z);
    cyl('metal',x,y-.1,z,.039,2.79,green,8);
    solid(x,z,.092,.092);
    for(const [h,draw] of [[2.52,top],[1.748,top===fork?speed20:null]]){
      if(!draw){
        box('metal',x+s*.053,y+1.903,z+c*.053,.886,.268,.05,steel,turn);
        sign('请勿开远光灯',x+s*.083,y+2.037,z+c*.083,turn,.865,.251,
          {bg:'#20457d',fg:'#f6f4e8',fill:.56,day:.04,glow:.09,pixelsPerMetre:178});
        continue;
      }
      const X=x+s*.05,Z=z+c*.05,Y=y+h,w=.74;
      sign('',X+s*.015,Y,Z+c*.015,turn,w,w,{draw,day:.045,glow:.12,pixelsPerMetre:174});
      const b=W.buf('metal',x,z),base=b.v(X,Y,Z,-s,0,-c,0,0,...W.lin(steel)),tint=W.lin(steel);
      for(let i=0;i<=32;i++){
        const a=i*Math.PI/16,u=Math.cos(a)*w/2;
        const k=b.v(X-c*u,Y+Math.sin(a)*w/2,Z+s*u,-s,0,-c,0,0,...tint);
        if(i)b.tri(base,k-1,k);
      }
    }
  }
  const x=951.6,z=-457.53,y=ground(x,z);
  cyl('metal',x,y-.08,z,.038,2.56,green,8);
  noEntry(W,x+.068,y+2.238,z,Math.PI/2);
  solid(x,z,.09,.09);
  const bin=ground(x-1,z+.28),blue='#265489';
  box('plain',x-1,bin,z+.28,.625,.91,.59,blue);
  box('plain',x-1,bin+.9,z+.28,.68,.078,.67,'#203f73');
  box('plain',x-1,bin+.82,z+.601,.28,.048,.046,'#222e3b');
  solid(x-1,z+.28,.68,.67);
  const red='#a72f24',X=966.57,Z=-417.51,h=ground(X,Z);
  for(const [y,r,H] of [[0,.167,.119],[.119,.105,.54],[.535,.15,.072],[.666,.12,.121]])
    cyl('metal',X,h+y,Z,r,H,red,9);
  box('metal',X,h+.367,Z,.43,.146,.141,red);
  solid(X,Z,.33,.33);
}

// The silver mirror at the head of the parking row has a shallow bulging
// face. Use the same environment lighting as the other street fittings.
function mirror({ground,buf,lin,cyl,solid}){
  const [x,z]=innerPoint(45.59,10.46),y=ground(x,z),B=buf('metal',x,z);
  cyl('metal',x,y+.18,z,.036,1.84,green,9);
  solid(x,z,.09,.09);
  const points=[[0,.135,'#c8cdcd'],[.188,.1,'#b7bdbf'],[.33,.037,'#9babb0'],
    [.346,.054,'#ecf2f0'],[.356,.016,'#bfc5bf'],[.328,-.03,'#7a7974'],[0,-.09,'#777976']];
  for(let i=0;i<=24;i++){
    const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
    for(const [j,[r,h,colour]] of points.entries()){
      const nx=j<4?Math.sqrt(1-r*r*5):-1;
      const k=B.v(x-h,y+2.03+r*s,z+r*c,-nx,2.23*r*s,2.23*r*c,0,0,...lin(colour));
      if(i&&j)B.tri(k-8,k-7,k,k-8,k,k-1);
    }
  }
}

function service(W){
  const {ground,box,cyl,solid}=W;
  function bin(x,z,y,a,col){
    box('plain',x,y,z,.5,.83,.525,col,a);
    box('plain',x,y+.825,z,.56,.083,.578,col,a);
    box('plain',x+.27*Math.sin(a),y+.522,z+.27*Math.cos(a),.285,.202,.017,'#c9cebf',a);
    solid(x,z,.52,.54,a);
  }
  const yaw=-1.195;
  for(const [s,col] of [[44.613,'#313740'],[45.208,'#285a92']]){
    const [x,z]=innerPoint(s,10.45);
    bin(x,z,ground(x,z)+.248,yaw,col);
  }
  bin(949.88,-457.25,ground(949.88,-457.25),.06,'#363e45');
  bicycle(W,952.02,-457.19);
  for(const s of [44.57,45.45])W.drawDrain(W.buf('kerb',969,-455),(u,v)=>{
    const [x,z]=innerPoint(s+u,10-v);
    return [x,ground(x,z)+.163,z];
  });
  for(const t of [4.93,8.91]){
    const [x,z]=innerPoint(44.58,t),y=ground(x,z)+.151;
    cyl('plain',x,y,z,.205,.059,'#252b33',8);
    for(let i=0;i<5;i++)
      cyl('plain',x,y+.059+i*.105,z,.155-.023*i,.106,i%2?'#e3e7dd':'#283036',8,.132-.023*i);
    solid(x,z,.31,.31);
  }
  mirror(W);
  const [x,z]=innerPoint(44.94,6.877);
  const items=[{x,z,k:5,s:1.946,c:[.794,.735,.639]}];
  // The corner is dense with low groundcover under large tree crowns.
  for(const [a,b,z] of [[939.8,950.5,-458.86],[940.5,948.4,-464.26],[960.1,965.83,-417.3]])
    for(let x=a;x<=b;x+=.65)
      items.push({x,z,k:2,c:[.62,.93,.47],s:.86+.13*Math.cos(x*7),azimuth:x*1.17,stretch:1.14});
  return items;
}

export function innerFuning(W){
  hardstanding(W);warnings(W);
  return [...innerCars(),...service(W)];
}
