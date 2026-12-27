// The distance bands change every few metres. Camera and sun visibility can
// change on every frame. Keep the band in survey order and only upload rows
// that move when the visible subset changes.
import * as T from './lib/three.module.min.js';

const transform=new T.Matrix4(),world=new T.Sphere();

export function instanceView(source,meshes,limit,cast){
  const shape=new T.Box3();
  for(const m of meshes){
    const g=m.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    shape.union(g.boundingBox);
  }
  // Cover wind displacement in the leaf shader, including stretched trees.
  const extent=Math.max(Math.abs(shape.min.y),Math.abs(shape.max.y));
  const bound=shape.expandByScalar(.02+.015*extent).getBoundingSphere(new T.Sphere());
  const rows=new Uint32Array(limit),uploaded=new Int32Array(limit).fill(-1);
  const spheres=new Float32Array(limit*4);
  const {instanceMatrix,instanceColor}=meshes[0];
  // Three draws shadows first. Pack camera-visible rows at the front
  // and append offscreen casters. Both passes use one uploaded buffer.
  const order=new Uint32Array(limit);
  let size=0,visible=0,combined=0;
  for(const mesh of meshes){
    mesh.onBeforeRender=()=>{mesh.count=visible};
    mesh.onAfterRender=()=>{mesh.count=combined};
  }
  function reset(){size=0}
  function add(i){
    rows[size]=i;
    world.copy(bound).applyMatrix4(transform.fromArray(source.m,16*i));
    world.center.toArray(spheres,size*4);
    spheres[size*4+3]=world.radius+.01;
    size++;
  }
  function draw(view,shadow){
    let back=limit;
    visible=0;
    for(let j=0;j<size;j++){
      if(view){
        world.center.fromArray(spheres,j*4);
        world.radius=spheres[j*4+3];
        if(!view.intersectsSphere(world)){
          if(cast&&shadow.intersectsSphere(world))order[--back]=rows[j];
          continue;
        }
      }
      order[visible++]=rows[j];
    }
    combined=visible+(limit-back);
    let first=limit,last=0;
    for(let n=0;n<combined;n++){
      const i=order[n<visible?n:limit-1-(n-visible)];
      if(uploaded[n]!==i){
        uploaded[n]=i;
        first=Math.min(first,n);last=n+1;
        for(let k=0;k<16;k++)instanceMatrix.array[16*n+k]=source.m[16*i+k];
        for(let k=0;k<3;k++)instanceColor.array[3*n+k]=source.c[3*i+k];
      }
    }
    for(const m of meshes){m.count=combined;m.visible=combined>0}
    if(first>=last)return;
    for(const attr of [instanceMatrix,instanceColor]){
      // Several simulation ticks can precede an upload. Never discard a
      // pending range until Three has sent it to the GPU.
      const prev=attr.updateRanges[0],start=first*attr.itemSize,end=last*attr.itemSize;
      if(prev){
        const high=Math.max(prev.start+prev.count,end);
        prev.start=Math.min(start,prev.start);
        prev.count=high-prev.start;
      }else attr.addUpdateRange(start,end-start);
      attr.needsUpdate=true;
    }
  }
  return {reset,add,draw};
}
