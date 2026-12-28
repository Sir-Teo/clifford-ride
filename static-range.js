// Keep each large static mesh in a single draw. Cluster opaque triangle indices
// spatially, then trim both invisible ends independently for each render pass.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray,workArray} from './static-storage.js';
import {collectWalls,wallView,hidden} from './wall-view.js';
const identity=new T.Matrix4(),matrix=new T.Matrix4(),local=new T.Frustum();
const world=new T.Frustum();
let lastFrame,lastCamera,lastView;
// Spreading the four bits of each axis produces a 16 × 16 Morton grid.
// Neighbouring cells usually stay close in the index buffer.
const split = [0,1,4,5,16,17,20,21,64,65,68,69,80,81,84,85];

function partition(geometry,work) {
  const index = geometry.index.array, points = geometry.attributes.position.array;
  const {min,max} = geometry.boundingBox;
  const sx = 15.999 / (max.x - min.x || 1), sz = 15.999 / (max.z - min.z || 1);
  const ids = workArray(work,Uint8Array,index.length/3), counts = new Uint32Array(256);
  const bounds = [];
  for (let i=0; i<index.length; i+=3) {
    const a=index[i]*3;
    const x=(points[a]-min.x)*sx|0, z=(points[a+2]-min.z)*sz|0;
    const bin=split[x]+2*split[z];
    ids[i/3]=bin;
    counts[bin]+=3;
    // The first corner chooses a bin. All three corners determine its bounds.
    const box=bounds[bin]??=new T.Box3(), lo=box.min, hi=box.max;
    for(let k=i;k<i+3;k++) {
      const p=index[k]*3, px=points[p], py=points[p+1], pz=points[p+2];
      lo.x=Math.min(lo.x,px); hi.x=Math.max(hi.x,px);
      lo.y=Math.min(lo.y,py); hi.y=Math.max(hi.y,py);
      lo.z=Math.min(lo.z,pz); hi.z=Math.max(hi.z,pz);
    }
  }
  const ranges=[];
  let end=0;
  for(let bin=0; bin<counts.length; bin++){
    const count=counts[bin];
    if(!count)continue;
    counts[bin]=end;
    ranges.push({bin,start:end,end:end+count,box:bounds[bin].expandByScalar(.01)});
    end+=count;
  }
  const sorted=workArray(work,index.constructor,index.length);
  for(let i=0;i<index.length;i+=3){
    const bin=ids[i/3], p=counts[bin];
    sorted[p]=index[i]; sorted[p+1]=index[i+1]; sorted[p+2]=index[i+2];
    counts[bin]+=3;
  }
  index.set(sorted);
  return ranges;
}

export function staticRange(mesh,name,work) {
  collectWalls(mesh,name);
  const {geometry,material}=mesh;
  const count=geometry.index.count;
  // Small fixtures keep Three's default sphere test. Skip the index sort
  // below 2k triangles, or where blending depends on primitive order.
  if(count<3000)return;
  const bounds=geometry.boundingBox.clone().expandByScalar(.01);
  const parts=material.transparent || count<6000?null:partition(geometry,work);
  bindRange(mesh,bounds,parts,count);
}

// The ground spans the entire estate. Partition its index once and let
// Three cull 4 × 4 tiles, with finer 4 × 4 ranges within each tile. The
// geometry objects share all GPU buffers. Only drawRange is per tile.
export function terrainTiles(mesh){
  const {geometry,material}=mesh,group=new T.Group();
  geometry.computeBoundingBox();
  const tiles=[];
  for(const range of partition(geometry)){
    (tiles[range.bin>>4]??=[]).push(range);
  }
  for(const parts of tiles){
    if(!parts)continue;
    const tile=new T.BufferGeometry();
    tile.setIndex(geometry.index);
    for(const [name,attribute] of Object.entries(geometry.attributes))
      tile.setAttribute(name,attribute);
    tile.boundingBox=new T.Box3();
    for(const range of parts)tile.boundingBox.union(range.box);
    tile.boundingSphere=tile.boundingBox.getBoundingSphere(new T.Sphere());
    const child=new T.Mesh(tile,material);
    child.receiveShadow=mesh.receiveShadow;
    child.matrixAutoUpdate=false;
    bindRange(child,tile.boundingBox,parts);
    group.add(child);
  }
  // All tiles refer to the same immutable attributes. The bounds and
  // ranges above are independent of the CPU arrays from now on.
  for(const a of [...Object.values(geometry.attributes),geometry.index])a.onUpload(dropUploadedArray);
  return group;
}

function bindRange(mesh,bounds,parts,count){
  const {geometry}=mesh;
  function select(frustum,view) {
    // Buf releases vertex data after upload, so use only precomputed boxes.
    if(!frustum.intersectsBox(bounds)||view&&hidden(bounds,view))return geometry.setDrawRange(0,0);
    if(!parts)return geometry.setDrawRange(0,count);
    // Leave invisible bins between the first and last hit in the same draw.
    let a=0,b=parts.length-1;
    while(a<=b && (!frustum.intersectsBox(parts[a].box)||view&&hidden(parts[a].box,view)))a++;
    if(a>b)return geometry.setDrawRange(0,0);
    while(a<b && (!frustum.intersectsBox(parts[b].box)||view&&hidden(parts[b].box,view)))b--;
    geometry.setDrawRange(parts[a].start,parts[b].end-parts[a].start);
  }
  // Almost all streets are already in world coordinates. Build the
  // six frustum planes once per camera pass, including shadow passes.
  function draw(renderer,scene,camera){
    const frame=renderer?.info?.render?.frame;
    if(frame===undefined||!mesh.matrixWorld.equals(identity)){
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
      return select(local.setFromProjectionMatrix(matrix));
    }
    if(camera!==lastCamera||frame!==lastFrame){
      lastCamera=camera;lastFrame=frame;
      world.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const view=scene&&wallView(renderer,scene,camera);
      lastView=view?.length?view:undefined;
    }
    select(world,lastView);
  }
  mesh.onBeforeRender=draw;
  mesh.onBeforeShadow=(r,object,view,camera)=>draw(r,null,camera);
}
