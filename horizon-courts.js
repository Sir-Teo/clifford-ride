// Three pocket gardens on the inner side of 祈福天湖一街. Coordinates
// in each building's entrance frame. See docs/horizon-bend.md.
import {seatHeight,aisleEnds,aisleLift} from './horizon-thirteen.js';
import {forkClear,forkLift,link} from './horizon-fork.js';
import {joinedClear,joinedFloor} from './horizon-join.js';
import {segmentDistance} from './navigation.js';
import {cuiyiHydrant} from './cuiyi-east.js';

const plans={
  '13座':[12.45,19.32,-3.05,1.18,15.51],
  '12座':[12.48,18.38,3.62,8.32,16.85],
  '11座':[13.4,24.62,-1.16,3.56,19.12]
};
const stone='#aba48e',grass=[.29,.54,.19],trim='#d5c6a9';
const front=(e,u,d)=>[e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d];

export function courtOutline(e,road){
  const [l,r,a,b,m]=plans[e.name];
  const reach=u=>{
    let left=b,right=b+6;
    for(let j=0;j<16;j++){
      const d=(left+right)/2,p=front(e,u,d);
      if(road.p.some((q,k)=>k&&segmentDistance(...p,q,road.p[k-1])<road.w/2+.127))right=d;
      else left=d;
    }
    return left;
  };
  const walk=e.name==='12座'?[reach(20.876),reach(22.796)]:null;
  return {l,r,a,b,m,edge:[reach(m-.86),reach(m+.86)],walk};
}
export function courtClears({court:c,name},u,d){
  if(name==='13座'&&u>11.72&&u<20.87&&d> -13.3&&d<1.89)return true;
  if(name==='12座'&&(forkClear(u,d)||Math.hypot(u-21.836,d-8.302)<2.1||Math.abs(u-21.836)<1.24&&d>3.9&&d<14.4))return true;
  if(name==='11座'&&joinedClear(u,d))return true;
  if(name==='11座'&&Math.abs(u-8.445)<.75&&d>0&&d<6.7)return true;
  return c&&u>c.l-1.62&&u<c.r+1.62&&d>c.a-.7&&d<Math.max(...c.edge)+.35;
}
const limit=(c,u)=>c.edge[0]+(u-c.m+.86)/1.72*(c.edge[1]-c.edge[0]);
const walkEnd=(c,u)=>c.walk[0]+(u-20.876)/1.92*(c.walk[1]-c.walk[0]);
export function courtLift(e,x,z,ground){
  const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
  const c=e.court;
  if(e.name==='12座'&&Math.hypot((u-21.836)/.971,(d-8.302)/1.07)<=1.655)return .065;
  if(c.walk&&d<link){
    const h=forkLift(u,d);
    if(h)return h;
  }
  if(c.walk&&Math.abs(u-21.836)<=.96&&d>=link&&d<=walkEnd(c,u))return .044;
  if(e.name==='13座'&&d<c.a)return aisleLift(e,x,z,ground);
  if(e.name==='11座'&&d<c.a)return joinedFloor(e,u,d,ground);
  if(e.name==='11座'&&Math.abs(u-8.445)<=.447){
    const i=Math.round((d-.522)/.82);
    if(i>=0&&i<8&&Math.abs(d-.522-.82*i)<=.2315)return .067;
  }
  if(u<c.l||u>c.r||d<c.a||d>c.b&&(Math.abs(u-c.m)>.86||d>limit(c,u)))return 0;
  if(e.name==='13座'&&d<=c.b)return Math.max(.072,seatHeight(e,u,d,ground)-ground(x,z));
  return d>c.b?.072:Math.max(.072,ground(...front(e,u,c.b))+.072-ground(x,z));
}

export function towerCourt(W,e,items,scooters){
  const {ground,box,cyl,walls,buf,lin}=W;
  const {l,r,a,b,m,edge}=e.court,n=parseInt(e.name);
  const angle=Math.atan2(-e.dz,e.dx),plan=(u,d)=>front(e,u,d);
  const point=(u,y,d)=>[e.x+e.dx*u-e.dz*d,y,e.z+e.dz*u+e.dx*d];
  const at=(u,d)=>ground(...plan(u,d));
  const top=(u,d)=>n===13&&d<=b?Math.max(at(u,d)+.072,seatHeight(e,u,d,ground)):Math.max(at(u,d),at(u,b))+.072;
  const beam=(u,y,d,w,h,L,color,mat='plain')=>box(mat,...point(u,y,d),w,h,L,color,angle);
  const wall=(u,d,U,D)=>walls.push([...plan(u,d),...plan(U,D)]);
  const batch=buf('plain',e.x,e.z);
  function quad(p,color,N=[0,1,0]){
    batch.quad(...p,N,p.map(([x,,z])=>[.44*x,.44*z]),lin(color));
  }

  // A low retaining lip on the green side. Each level cross-section
  // meets the lawn at the approach and spans the downhill drop.
  const cap=(u,d)=>point(u,top(u,d),d);
  const retained=(u,d,U,D,norm)=>{
    const k=point(u,at(u,d)-.19,d),K=point(U,at(U,D)-.19,D);
    quad([k,K,cap(U,D),cap(u,d)],'#968268',norm);
  };
  function cuts(start,end){
    const count=Math.ceil((end-start)/.71);
    return Array.from({length:count+1},(_,i)=>start+(end-start)*i/count);
  }
  const us=[l,...cuts(l+.16,r-.16),r],ds=[a,...cuts(a+.16,b-.16),b];
  const gap=n===13&&aisleEnds(e);
  if(gap){us.push(...gap);us.sort((a,b)=>a-b)}
  for(let i=1;i<us.length;i++){
    const u=us[i-1],U=us[i];
    for(let j=1;j<ds.length;j++){
      const d=ds[j-1],D=ds[j],rim=i===1||j===1||i+1===us.length||j+1===ds.length;
      const fill=n===12?((i+j)%2?'#b76556':'#b46759'):(i+j)%3?'#d2c5ac':'#d8c8ac';
      const corners=[cap(u,d),cap(U,d),cap(U,D),cap(u,D)];
      if(gap&&!rim&&U<15.88&&D< -1.03){
        const turf=buf('hedge',e.x,e.z);
        turf.quad(corners[0],corners[3],corners[2],corners[1],[0,1,0],
          [corners[0],corners[3],corners[2],corners[1]].map(([x,,z])=>[.63*x,.63*z]),[1.41,1.32,.956]);
      }else quad(corners,rim?trim:fill);
      if(i===1)retained(l,d,l,D,[-e.dx,0,-e.dz]);
      if(i+1===us.length)retained(r,d,r,D,[e.dx,0,e.dz]);
    }
    if(n!==11&&(!gap||U<=gap[0]||u>=gap[1]))retained(u,a,U,a,[e.dz,0,-e.dx]);
  }
  if(gap){wall(l,a,gap[0],a);wall(gap[1],a,r,a)}
  else if(n!==11)wall(l,a,r,a);
  wall(l,a,l,b-.27);wall(r,a,r,b-.27);
  // Subdivide the metre-scale bend at the top of each return.
  const count=Math.ceil((Math.max(...edge)-b)/.3);
  for(let j=0;j<count;j++)for(let i=0;i<4;i++){
    const p=(k,J)=>{const u=m-.86+.43*k;return cap(u,b+(limit(e.court,u)-b)*J/count)};
    quad([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],i===0||i===3?'#a19785':'#cbbba0');
  }

  // Individual U-shaped stone stools have a visible opening beneath.
  function seat(u,d,w,side=false){
    const h=top(u,d);
    const plank=(v,y,width,height)=>beam(u+(side?0:v),h+y,d+(side?v:0),
      side?.448:width,height,side?width:.448,stone);
    plank(0,.346,w,.103);
    for(const k of [-1,1])plank(k*(w/2-.083),-.11,.118,.47);
    wall(u-(side?0:w/2),d-(side?w/2:0),u+(side?0:w/2),d+(side?w/2:0));
  }
  function plant(u,d,k,s){
    const [x,z]=plan(u,d);
    items.push({x,z,k,s,azimuth:u*.678,stretch:k===0?.92:1.08,...k===2?{c:grass}:{}});
  }
  function hydrant(u,d){
    const solid=(x,z,w)=>walls.push([x-w/2,z,x+w/2,z]);
    cuiyiHydrant({ground,cyl,box,solid},...plan(u,d));
  }
  const scooter=(u,d,turn)=>{
    const [x,z]=plan(u,d);
    scooters.push({x,z,k:5,s:angle+turn,c:[.034,.042,.069]});
  };

  if(n===13){
    for(const u of [13.33,17.51])seat(u,.68,1.426);
    for(const d of [-2.42,-1.51,-.6])seat(18.84,d,.628,true);
    plant(12.39,1.925,0,.788);
    for(let i=0;i<7;i++)plant(16.92+i*.461,1.835,2,.57);
    for(const s of [-1,1])scooter(s*5.046,1.359,1.36*s);
  }else if(n===12){
    for(let j=0;j<4;j++)seat(13.411+j*1.202,4.16,.974);
    plant(13.269,8.973,1,.885);
    plant(19.683,8.74,0,.823);
    for(let j=0;j<6;j++)plant(11.731,4.333+j*.628,2,.786);
    hydrant(18.245,9.568);
    scooter(4.647,4.922,-.37);
    // Dark aggregate curves in the pale walk near the entrance of 13.
    const U=21.836,D=8.302;
    // A ribbon leads between the tree and 13座 to the garden walk.
    function path(i,j){
      const u=U-.96+.24*i,d=link+(walkEnd(e.court,u)-link)*j/44;
      return point(u,at(u,d)+.044,d);
    }
    for(let i=0;i<8;i++)for(let j=0;j<44;j++){
      const color=i<2||i>=6?'#baa98f':'#cfbda2';
      quad([path(i,j),path(i+1,j),path(i+1,j+1),path(i,j+1)],color);
    }
    function p(k,rad){
      const u=U+.971*rad*Math.cos(k),d=D+1.07*rad*Math.sin(k);
      return point(u,at(u,d)+.065,d);
    }
    const rings=[0,.265,.524,.89,1.193,1.655];
    for(let i=1;i<rings.length;i++)for(let j=0;j<28;j++){
      const t=j*Math.PI/14,T=(j+1)*Math.PI/14;
      const start=theta=>rings[i-1]+(i===1?0:.067*Math.cos(theta));
      const end=theta=>rings[i]+(i===5?0:.067*Math.cos(theta));
      quad([p(t,start(t)),p(T,start(T)),p(T,end(T)),p(t,end(t))],i%2?'#dfcc9e':'#534a41');
    }
  }else{
    // The matching walled garden and two side ramps continue inside.
    plant(22.522,4.81,0,.946);
    hydrant(21.144,5.799);
    const u=20.526,d=4.641,h=at(u,d);
    beam(u,h-.106,d,.55,.89,.498,'#204575','white');
    beam(u,h+.785,d,.597,.081,.552,'#25416a','white');
    for(const k of [-1,1])beam(u+.233*k,h-.047,d-.192,.071,.154,.132,'#393838','metal');
    wall(u-.276,d,u+.276,d);
    // Pale stepping stones crossing a strip of grass by the stone piers.
    for(let i=0;i<8;i++){
      const u=8.445,d=.522+.82*i;
      beam(u,at(u,d)-.075,d,.894,.142,.463,'#ddd1b9');
    }
  }
}
