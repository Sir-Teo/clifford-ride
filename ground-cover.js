// All points in a 4 m patch lie within 2√2 m of its centre and use
// the same 24 m road cell, including on the negative side of the map.
// The widest planted-side exclusion is 3.45 m at the 福怡路 villas.
// The centre test for leaf piles reaches 3.5 m beyond the kerb.
import * as T from './lib/three.module.min.js';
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

// Keep a pending upload when two selections precede the same GPU draw.
// The previous tail beyond the new count is no longer needed.
export function coverCount(mesh,count,first=0){
  mesh.count=count;
  if(!count)return;
  for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
    const start=Math.min(first*attr.itemSize,attr.updateRanges[0]?.start??Infinity);
    attr.clearUpdateRanges();
    attr.addUpdateRange(start,count*attr.itemSize-start);
    attr.needsUpdate=true;
  }
}

// Grass tips reach (.24 + .08 + .008 + .095 * .18) * 2.46 sideways
// in the wind. Leaf heaps use the largest scale, 2.1 at a .04 m radius.
export const grassMargin=.87,leafMargin=.09;

// Patches never cast shadows. Apply the original distance order and
// capacity even when an earlier patch is behind the camera. The last
// few leaves can extend well beyond their cell along a kerb.
export function coverLayer(mesh,margin){
  const bounds=new WeakMap(),last=new T.Frustum();
  const patches=[],pending=[];
  const {instanceMatrix:matrix,instanceColor:color}=mesh;
  let used=0,current=false;
  function reset(){patches.length=used=0;current=false}
  function add(m,c){
    const n=c.length/3;
    if(!n||used+n>matrix.count)return;
    used+=n;
    if(!bounds.has(m)){
      const box=new T.Box3();
      for(let i=12;i<m.length;i+=16){
        const x=m[i],y=m[i+1],z=m[i+2];
        box.min.x=Math.min(box.min.x,x);box.max.x=Math.max(box.max.x,x);
        box.min.y=Math.min(box.min.y,y);box.max.y=Math.max(box.max.y,y);
        box.min.z=Math.min(box.min.z,z);box.max.z=Math.max(box.max.z,z);
      }
      bounds.set(m,{box:box.expandByScalar(margin),m,c,n});
    }
    patches.push(bounds.get(m));
  }
  function draw(view){
    // Between two-metre patch refreshes a turn can uncover a strip.
    // Append just those rows. Repacking every time a patch goes out
    // of sight would repeatedly upload the rows behind it.
    if(current&&view&&(!pending.length||last.planes.every((p,i)=>p.equals(view.planes[i]))))return;
    const first=current&&view?mesh.count:0,source=current&&view?pending:patches;
    current=!!view;
    if(view)last.copy(view);
    let count=first,left=0;
    for(const p of source){
      if(view&&!view.intersectsBox(p.box)){
        pending[left++]=p;
        continue;
      }
      matrix.array.set(p.m,count*16);
      color.array.set(p.c,count*3);
      count+=p.n;
    }
    pending.length=left;
    if(count!==first)coverCount(mesh,count,first);
    else mesh.count=count;
  }
  return {reset,add,draw};
}
