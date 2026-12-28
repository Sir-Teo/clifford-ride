import {thirdPath} from './shan-third-plan.js';
// The garden corridors belong on the cycling map, separate from the
// traffic and fixed-stop graph. Reuse the same centre lines as the paving.
import {shanWalks} from './shan-site.js';
import {eastWalks} from './shan-east-plan.js';
import {westWalks} from './shan-west-plan.js';
import {southWalks} from './shan-south-plan.js';
import {northRuns} from './shan-north.js';
import {northDoorWalk} from './shan-north-doors.js';
import {groveLines,turn,eighthTurn} from './shan-grove-plan.js';
import {centre} from './shan-eighth-plan.js';
import {courtX,bend,circle,outer} from './shan-star-plan.js';
import {ridgeLine} from './shan-ninth.js';
import {landingRows} from './shan-landing.js';
import {yuePoint,fitYue} from './yue-site.js';
import {roadIndex} from './navigation.js';
import {ridePoint} from './explore-position.js';

const mid=([x,z,X,Z])=>[(x+X)/2,(z+Z)/2];
const west=mid(turn),east=mid(eighthTurn);
const middle=rows=>rows.map(q=>{
  const [x,,z]=q[Math.floor(q.length/2)];
  return [x,z];
});
export function springPaths(shan,ground){
  if(!shan)return [];
  const links=[];
  function path(w,p,number='',spur=false){
    const n=number?'山泉居'+number+'街':'';
    const points=p.map(q=>q.map(v=>Math.round(v*100)/100));
    links.push({n,w,p:points,c:8,foot:true,...(spur?{spur:true}:{})});
  }
  // On the west, the same walk carries through to the uphill turn.
  for(const w of shanWalks){
    const p=[...w.p];
    if(w.up==='w1')p.push(...northRuns[0].p.slice(0,-1).reverse());
    if(w.up==='w6')p.push(east);
    path(w.width,p,(eastWalks[w.up]||westWalks[w.up]).number);
  }
  path(2.74,thirdPath,'三');
  path(1.66,northRuns[1].p);
  path(3.9,[...southWalks[0].map(mid),...groveLines[2].slice(0,-1).reverse(),west],'七');
  path(2.65,[...southWalks[1].map(mid),[-1191.35,163]],'六');
  path(2.6,southWalks[2].map(mid),'七');
  path(5,[[-1308,163],[-1176.45,163]]);
  // Pass east of the central palm. The shorter branch wraps around
  // the west side of the same ring to the curved apartment approach.
  const [x,z]=circle;
  const arc=sign=>Array.from({length:9},(_,i)=>{
    const a=i*.27;
    return [x+sign*6.6*Math.sin(a),z-6.6*Math.cos(a)];
  });
  path(4,[[-1313,104.8],...arc(1),...groveLines[0],...groveLines[1],west,...groveLines[3],east]);
  const branch=Array.from({length:15},(_,i)=>[courtX+bend(126+i),126+i]);
  path(2.74,[...arc(-1),...branch]);
  path(3.2,[east,...ridgeLine]);
  // Include the entrances as short spurs so the rider can reach the
  // threshold in the map view. Start on the through walk when selected.
  for(const s of shan.sites){
    const p=[s.sill,s.reach].map(v=>yuePoint(s,0,s.entry*v));
    if(s.source===5458)p.push(centre);
    if(s.source===5446)p.push([p[1][0],163]);
    path(2.74,p,'',s.source!==5446);
    if(s.northDoor)path(2.74,middle(northDoorWalk(fitYue(s,ground),ground)),'',true);
  }
  path(3.04,middle(landingRows(ground)),'',true);
  return links;
}

// Keep a separate lookup for the in-ride map. None of these segments
// enters the road surface, traffic, crossing or obstacle indexes.
export function springMap(shan,ground){
  if(!shan)return null;
  const paths=springPaths(shan,ground);
  for(const r of paths){
    const L=r.L=[0];
    for(let i=1;i<r.p.length;i++){
      const [x,z]=r.p[i],[X,Z]=r.p[i-1];
      L.push(L.at(-1)+Math.hypot(x-X,z-Z));
    }
    r.len=L.at(-1);
  }
  const {nearRoad}=roadIndex(paths);
  const outside=(x,z,pad=0)=>x< -1335-pad||x> -1131+pad||z< -39-pad||z>374+pad;
  function start(x,z,h){
    if(outside(x,z))return;
    const nearest=nearRoad(x,z,r=>!r.spur&&r.len>15);
    if(!nearest||nearest.e>1.4&&Math.hypot(x-circle[0],z-circle[1])>outer)return;
    const p=ridePoint(paths,x,z,nearest.r);
    if(h!=null&&Math.cos(h-p.h)<0)p.h+=Math.PI;
    return {x:p.x,z:p.z,h:p.h};
  }
  function label(x,z){
    if(outside(x,z))return;
    const walk=nearRoad(x,z);
    if(walk&&walk.e<=0)return walk.r;
  }
  function draw(ctx,x,z){
    if(outside(x,z,170))return;
    ctx.strokeStyle='#dfc6a5';
    ctx.lineCap='round';
    for(const r of paths){
      ctx.lineWidth=r.spur?1.55:r.w;
      ctx.beginPath();
      for(const p of r.p)ctx.lineTo(...p);
      ctx.stroke();
    }
  }
  return {start,label,draw};
}
