import {spatialHash} from './navigation.js';
import {dquEntrances} from './dqu-site.js';
// Ride-only extensions of dqu-doors.js paving. Work in the doorway's
// local frame, with the outer edge of the existing pad at v=0.
const key=(x,z,k)=>(Math.round(x*10)*65536+Math.round(z*10))*8+k;

function obstacles(items,bays,blocks){
  const out=[];
  const xs=blocks.map(b=>b.door.x),zs=blocks.map(b=>b.door.z);
  const l=Math.min(...xs)-20,r=Math.max(...xs)+20,t=Math.min(...zs)-20,b=Math.max(...zs)+20;
  function add(X,Z,k,a,parking){
    const x=X/10,z=Z/10;
    if(x<l||x>r||z<t||z>b)return;
    const car=k===4,radius=k===2?.6:.39;
    out.push({x,z,k,sin:car?Math.sin(a/100):0,cos:car?Math.cos(a/100):1,
      w:parking?1.75:car?1.2:radius,h:parking?2.9:car?2.6:radius});
  }
  for(const [x,z,k,a] of items)add(x,z,k,a,false);
  for(const [x,z,a] of bays)add(x,z,4,a,true);
  return out;
}

// Exact separating axes for a convex path and rotated parked car, marked
// bay or lamp. Keep a little space along both sides for the edge courses.
function overlaps(points,o){
  const outside=(u,v)=>{
    const radius=o.w*Math.abs(u*o.cos-v*o.sin)+o.h*Math.abs(u*o.sin+v*o.cos)+.04;
    let low=Infinity,high=-Infinity;
    for(const [x,z] of points){
      const s=(x-o.x)*u+(z-o.z)*v;
      low=Math.min(low,s);high=Math.max(high,s);
    }
    return low>radius||high< -radius;
  };
  if(outside(o.cos,-o.sin)||outside(o.sin,o.cos))return false;
  for(let i=0;i<4;i++){
    const [x,z]=points[i],[a,b]=points[(i+1)%4],L=Math.hypot(a-x,b-z);
    if(outside((b-z)/L,(x-a)/L))return false;
  }
  return true;
}

function approach(plan,road,near,roadGap){
  const {door:e,edges}=plan,{x,z,dx,dz,nx,nz,width,depth}=e;
  // Same jamb spacing as the piers in dqu-doors.js.
  const half=Math.min(2.88,width-.06)/2-.54;
  const span=edges[e.edge].length/2-.28;
  const at=(u,v)=>[x+u*dx+(depth+v)*nx,z+u*dz+(depth+v)*nz];
  const start=[at(half,0),at(-half,0)];
  // Overlap the rear face of the raised 2.1 m sidewalk or 17 cm kerb.
  const target=road.s?2.04:.13;
  if(start.some(p=>roadGap(...p)<=target+.02))return null;
  let best=null;
  for(const skew of [0,.2,-.2,.4,-.4,.6,-.6,.8,-.8,1,-1]){
    if(best&&best.score<=4*Math.abs(skew))break;
    const end=u=>{
      let lo=0,hi=0;
      while(hi<12&&roadGap(...at(u+hi*skew,hi))>target)hi+=.5;
      if(hi>=12)return null;
      lo=hi-.5;
      for(let i=0;i<14;i++){
        const v=(lo+hi)/2;
        if(roadGap(...at(u+v*skew,v))>target)lo=v;else hi=v;
      }
      if(Math.abs(u+hi*skew)>span)return null;
      const p=at(u+hi*skew,hi);
      // Reject a hit on a side street at a corner.
      if(!road.p.some(([a,b],j)=>{
        if(!j)return false;
        const [c,d]=road.p[j-1],s=c-a,t=d-b;
        const f=Math.max(0,Math.min(1,((p[0]-a)*s+(p[1]-b)*t)/(s*s+t*t)));
        return Math.hypot(p[0]-a-f*s,p[1]-b-f*t)<=road.w/2+target+.015;
      }))return null;
      return p;
    };
    const a=end(-half),b=end(half);
    if(!a||!b)continue;
    const points=[...start,a,b],hits=[];
    let score=4*Math.abs(skew);
    for(const o of near){
      if(!overlaps(points,o))continue;
      if(o.k>=3){score=Infinity;break}
      hits.push(key(o.x,o.z,o.k));
      score+=o.k===2?.25:1;
    }
    if(Number.isFinite(score)&&(!best||score<best.score))best={score,points,hits};
  }
  return best;
}

function pave([a,b,c,d],ground,buf){
  const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
  const length=([x,z],[u,v])=>Math.hypot(x-u,z-v);
  const n=Math.ceil(Math.max(length(a,d),length(b,c))/.72);
  const inset=.105/length(a,b);
  let prev;
  for(let i=0;i<=n;i++){
    const l=mix(a,d,i/n),r=mix(b,c,i/n);
    const row=[l,mix(l,r,inset),mix(l,r,1-inset),r].map(([x,z])=>[x,ground(x,z)+.055,z]);
    if(prev)for(let j=0;j<3;j++){
      const p=[prev[j],prev[j+1],row[j+1],row[j]];
      const tint=j===1?[.86,.82,.73]:[.61,.57,.5];
      buf('pave',...l).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.7,z*.7]),tint);
    }
    prev=row;
  }
}

export function dquWalks(tops,{ground,roadGap,roads,buf,items=[],bays=[]}){
  const blocks=tops.map(t=>t.dqu).filter(t=>t?.door).flatMap(dquEntrances);
  if(!blocks.length)return ()=>false;
  const objects=obstacles(items,bays,blocks),clear=new Set();
  // Record the pads even when parking prevents a path to the street.
  // Index only geometry generated for the current graphics profile.
  const pads=spatialHash(10),empty=[];
  const add=(q,item=q)=>{
    const X=q.map(p=>p[0]),Z=q.map(p=>p[1]);
    pads.put(Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z),item);
  };
  for(const plan of blocks){
    const {x,z,dx,dz,nx,nz,width,depth}=plan.door;
    const w=Math.min(2.88,width-.06)/2-.54;
    const at=(u,v)=>[x+dx*u+nx*v,z+dz*u+nz*v];
    add([at(w,0),at(-w,0),at(-w,depth),at(w,depth)],plan.door);
    if(plan.roadIndex==null)continue;
    const near=objects.filter(o=>Math.abs(o.x-x)<16&&Math.abs(o.z-z)<21);
    const walk=approach(plan,roads[plan.roadIndex],near,roadGap);
    if(!walk)continue;
    add(walk.points);
    pave(walk.points,ground,buf);
    for(const id of walk.hits)clear.add(id);
  }
  const blocked=({x,z,k})=>clear.has(key(x,z,k));
  blocked.lift=(x,z,inside)=>{
    for(const e of pads.get(x,z,empty)){
      if(Array.isArray(e)){
        if(inside(e,x,z))return .055;
        continue;
      }
      const u=x-e.x,v=z-e.z,d=u*e.nx+v*e.nz;
      if(d<0||d>e.depth||Math.abs(u*e.dx+v*e.dz)>Math.min(2.88,e.width-.06)/2-.54)continue;
      if(d>e.run)return .055;
      // Same nested 26 cm treads as dqu-doors.js, level across the jamb.
      const step=Math.min(e.steps,1+Math.floor((e.run-d)/.26));
      return e.grade+(e.y-e.grade)*step/e.steps-ground(x,z);
    }
    return 0;
  };
  return blocked;
}
