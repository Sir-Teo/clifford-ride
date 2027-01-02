import {at,roads as worldRoads,D} from './world.js';
import {roadIndex,seg,spatialHash} from './navigation.js';
import {middleStripe} from './fuyi-crossings.js';
import {luyiStripe} from './luyi-crossings.js';
import {zebraCrossings} from './tactile.js';

// Use the actual painted line and the same pavement offset as life.js.
// The two metres on either side let a walker enter or leave in either direction.
function usable(road,d,blocked,things,roadH,bays){
  // The north post of the Seven Street shelter and the dropped slabs
  // at walk 575 interrupt the two metres of raised pavement used below.
  if(middleStripe(road,d)||luyiStripe(road,d))return false;
  // The south end of the 晓峰园 crossing opens onto the drive itself.
  if(road.i===20&&d===124.1)return false;
  const [x,z,tx,tz]=at(road,d),h=road.w/2,end=h+1.25;
  const step=road.len/Math.round(road.len/1.5);
  const first=Math.floor((d-2)/step),last=Math.ceil((d+2)/step);
  function obstructed(X,Z,margin){
    for(const [a,b,r] of roadH.get(X,Z)){
      if(r!==road&&r.c<=8&&seg(X,Z,a,b)[0]<r.w/2+margin)return true;
    }
    return false;
  }
  function cut(X,Z,margin){
    return obstructed(X,Z,margin)||bays.get(X,Z).some(([a,b])=>Math.hypot(a-X,b-Z)<3.7);
  }
  // The raised surface in world.kerbs needs two intact rows for each
  // span. A sharp turn here can also push the pavement past the stripes.
  for(let j=first;j<=last;j++){
    const [X,Z,u,v]=at(road,j*step);
    if(tx*u+tz*v<.999)return false;
    for(const side of [-1,1]){
      if(cut(X-v*side*(h+.08),Z+u*side*(h+.08),-.05) ||
         cut(X-v*side*(h+1.1),Z+u*side*(h+1.1),.2))return false;
    }
  }
  // Include adjacent 8 m cells. An angled parked car can protrude into
  // the walk even when its centre is outside the cell containing the path.
  const nearby=new Set(),radius=Math.ceil((end+2+3.5)/8)*8;
  for(let i=-radius;i<=radius;i+=8)for(let j=-radius;j<=radius;j+=8){
    for(const t of things.get(x+i,z+j)){
      const dx=t.x-x,dz=t.z-z,r=t.k===4?3.4:t.k===5?1.6:.8;
      if(Math.abs(dx*tx+dz*tz)<2+r+.5&&Math.abs(dz*tx-dx*tz)<end+r+.5)nearby.add(t);
    }
  }
  function clear(X,Z,u,v){
    if(blocked(X,Z)||blocked(X-.3*v,Z+.3*u)||blocked(X+.3*v,Z-.3*u))return false;
    if(obstructed(X,Z,.5))return false;
    for(const t of nearby){
      const dx=X-t.x,dz=Z-t.z;
      if(t.k===4||t.k===5){
        const s=Math.sin(t.s),c=Math.cos(t.s);
        if(Math.abs(dx*s+dz*c)<(t.k===4?2.9:1.35)&&
           Math.abs(dx*c-dz*s)<(t.k===4?1.5:.75))return false;
      }else if(dx*dx+dz*dz<(t.k===3?.55*.55:.7*.7))return false;
    }
    return true;
  }
  for(let j=-8;j<=8;j++){
    const [X,Z,u,v]=at(road,d+j*.25);
    if(tx*u+tz*v<.999)return false;
    for(const side of [-1,1])if(!clear(X-v*end*side,Z+u*end*side,u,v))return false;
  }
  const n=Math.ceil(end*4);
  for(let j=-n;j<=n;j++){
    const v=end*j/n;
    if(!clear(x-tz*v,z+tx*v,-tz,tx))return false;
  }
  return true;
}

export function crossingSites(roads,blocked,things,roadH=roadIndex(roads).roadH){
  const sites=new Map(),bays=spatialHash(8);
  if(roads===worldRoads)for(const [X,Z] of D?.bays||[]){
    const x=X/10,z=Z/10;
    bays.put(x-4,z-4,x+4,z+4,[x,z]);
  }
  for(const [road,marks] of zebraCrossings(roads)){
    if(!road.s||road.c<3||Math.hypot(...at(road,road.len/2).slice(0,2))>1900)continue;
    const clear=marks.filter(d=>!(road.median&&at(road,d)[1]>-625)&&usable(road,d,blocked,things,roadH,bays));
    if(clear.length)sites.set(road,clear);
  }
  return sites;
}
