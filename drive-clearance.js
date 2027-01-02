// The collision discs at the centre and ends move only a few cm between
// physics steps. Each clear probe proves an open disc around its centre,
// up to the nearest object in these two buckets. Reuse it only while both
// bucket identities still match. Other street users are checked separately.
import {parkedGapSq} from './car-access.js';

// Include across-cell contacts for the widest vehicle (1.112 + .043 m).
export function indexWall(wallH,w){
  const r=1.16;
  wallH.put(Math.min(w[0],w[2])-r,Math.min(w[1],w[3])-r,
    Math.max(w[0],w[2])+r,Math.max(w[1],w[3])+r,w);
}
const empty=[];
export function driveClearance(walls,things){
  const probes=Array.from({length:3},()=>({}));
  function reset(){
    for(const p of probes)p.walls=null;
  }
  function clear(x,z,r,index){
    const p=probes[index],w=walls.get(x,z,empty),t=things.get(x,z,empty);
    if(!w.length&&!t.length)return true;
    if(w===p.walls&&t===p.things&&p.count===t.length&&p.gap>r&&
        (x-p.x)**2+(z-p.z)**2<(p.gap-r)**2)return true;
    let min=Infinity;
    const rr=r*r;
    for(let i=0;i<w.length;i++){
      const a=w[i],dx=x-a[0],dz=z-a[1],u=a[2]-a[0],v=a[3]-a[1];
      const m=Math.min(1,Math.max(0,(dx*u+dz*v)/(u*u+v*v||1)));
      const d=(dx-m*u)**2+(dz-m*v)**2;
      if(d<rr)return false;
      min=Math.min(min,d);
    }
    // All the point obstacles have one of two radii. Take one square
    // root per group instead of one per object in a tree-lined street.
    let trunks=Infinity,lamps=Infinity;
    for(let i=0;i<t.length;i++){
      const item=t[i],dx=x-item.x,dz=z-item.z;
      if(item.k===4){
        const d=parkedGapSq(item,dx,dz);
        if(d<rr)return false;
        min=Math.min(min,d);
      }else if(item.trunk){
        // The figs and the banyan carry their own radius.
        const d=Math.hypot(dx,dz)-item.trunk;
        if(d<r)return false;
        min=Math.min(min,d*d);
      }else if(item.k===3)lamps=Math.min(lamps,dx*dx+dz*dz);
      else trunks=Math.min(trunks,dx*dx+dz*dz);
    }
    if(trunks<(r+.19)**2||lamps<(r+.106)**2)return false;
    p.x=x;p.z=z;p.walls=w;p.things=t;p.count=t.length;
    p.gap=Math.min(Math.sqrt(min),Math.sqrt(trunks)-.19,Math.sqrt(lamps)-.106)-1e-8;
    return true;
  }
  return {clear,reset};
}
