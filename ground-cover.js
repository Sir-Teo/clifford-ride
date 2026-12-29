// All points in a 4 m patch lie within 2√2 m of its centre and use
// the same 24 m road cell, including on the negative side of the map.
// The widest planted-side exclusion is 3.45 m at the 福怡路 villas.
// The centre test for leaf piles reaches 3.5 m beyond the kerb.
import {segmentDistance} from './navigation.js';
const empty=[];
export function coverRoads(index,x,z){
  const nearby=[];
  for(const q of index.get(x,z,empty)){
    const [a,b,r]=q;
    const reach=r.w/2+(r.i===649?6.3:5);
    if(segmentDistance(x,z,a,b)<=reach)nearby.push(q);
  }
  return nearby;
}

// Every refresh rewrites the visible prefix. Even when several refreshes
// occur between draws the latest prefix fully defines the next frame.
export function coverCount(mesh,count){
  mesh.count=count;
  if(!count)return;
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
    attr.clearUpdateRanges();
    attr.addUpdateRange(0,count*attr.itemSize);
    attr.needsUpdate=true;
  }
}
