// The map and the ride share transforms. Partition only the distant silhouettes
// so Three.js can reject entire neighbourhoods in both camera and shadow passes.
import * as T from './lib/three.module.min.js';
import {hidden} from './wall-view.js';

const CELL = 625;
const RANGE = 2600;

function fill(tile, source, x, z, near, far) {
  const { mesh, indices } = tile;
  const matrix = mesh.instanceMatrix;
  const color = mesh.instanceColor;
  let n = 0,first=indices.length,last=0;
  for(let j=0;j<indices.length;j++){
    const slot=tile.slots[j];
    if(!((1<<slot)&(slot<32?tile.mask:tile.high)))continue;
    const i=indices[j];
    const p = source.a[i];
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < near * near || d >= far * far) continue;
    // Source transforms and colours are immutable. A change to the
    // band often leaves most or all visible rows in their old slots.
    if(tile.rows[n]===j+1){n++;continue}
    tile.rows[n]=j+1;
    if(n<first)first=n;
    last=n+1;
    for (let k = 0; k < 16; k++) matrix.array[16*n + k] = source.m[16*i + k];
    for (let k = 0; k < 3; k++) color.array[3*n + k] = source.c[3*i + k];
    n++;
  }
  mesh.count = n;
  mesh.visible = n > 0;
  if (first<last) {
    for (const attr of [matrix, color]) {
      // An occluded tile may still have edits waiting for its next draw.
      const prev=attr.updateRanges[0],start=first*attr.itemSize,end=last*attr.itemSize;
      if(prev){
        const high=Math.max(prev.start+prev.count,end);
        prev.start=Math.min(start,prev.start);
        prev.count=high-prev.start;
      }else attr.addUpdateRange(start,end-start);
      attr.needsUpdate = true;
    }
  }
}

// One draw per 625 m tile. Within it, keep an 8 x 8 grid of conservative
// bounds. During a ride these silhouettes never cast shadows, so invisible
// subcells can be removed without changing the light's view of the street.
export function distantTrees(scene, source, [geometry, material]) {
  const tiles = new Map();
  const transform=new T.Matrix4(), bounds=new T.Box3();
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  // Include the leaf shader's horizontal displacement and vertical flutter.
  const shape=geometry.boundingBox.clone();
  shape.expandByScalar(.02+.015*Math.max(Math.abs(shape.min.y),Math.abs(shape.max.y)));
  for (let i = 0; i < source.n; i++) {
    const { x, z } = source.a[i];
    const col = Math.floor(x / CELL), row = Math.floor(z / CELL);
    const key = col + ',' + row;
    if (!tiles.has(key)) tiles.set(key, {
      x: (col + .5) * CELL, z: (row + .5) * CELL, indices: [],slots:[],boxes:[],mask:-1,high:-1
    });
    const tile=tiles.get(key);
    const slot=(Math.floor(x*8/CELL)&7)+8*(Math.floor(z*8/CELL)&7);
    tile.indices.push(i);
    tile.slots.push(slot);
    const box=tile.boxes[slot]??=new T.Box3();
    box.union(bounds.copy(shape).applyMatrix4(transform.fromArray(source.m,16*i)));
  }
  for (const tile of tiles.values()) {
    const size = tile.indices.length;
    const mesh = tile.mesh = new T.InstancedMesh(geometry, material, size);
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(size * 3), 3);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate=false;
    tile.slots=Uint8Array.from(tile.slots);
    tile.rows=size<256?new Uint8Array(size):size<65536?new Uint16Array(size):new Uint32Array(size);
    tile.indices=Uint32Array.from(tile.indices);
    fill(tile, source, 0, 0, 0, Infinity);
    // Bounds must cover every subset, including trees outside today's view.
    mesh.boundingBox=new T.Box3();
    for(const box of tile.boxes)if(box)mesh.boundingBox.union(box);
    mesh.boundingSphere = mesh.boundingBox.getBoundingSphere(new T.Sphere());
    scene.add(mesh);
  }
  const radius = Math.SQRT1_2 * CELL;
  const active=[];
  let cx,cz,inner,outer;
  function select(x, z, mode, midDistance, range=RANGE, defer=false) {
    const near = mode === 'air' ? 0 : midDistance;
    const far = mode === 'ride' ? range : Infinity;
    active.length=0;
    select.cast=defer&&mode==='low';
    cx=x;cz=z;inner=near;outer=far;
    for (const tile of tiles.values()) {
      const mesh = tile.mesh;
      mesh.castShadow = mode !== 'ride';
      const d = Math.hypot(tile.x - x, tile.z - z);
      if (d + radius < near || d - radius >= far) {
        mesh.visible = false;
        tile.mask=NaN;
        continue;
      }
      if(mode==='ride'||select.cast)active.push(tile);
      // The deferred pass always culls before drawing. Don't first pack
      // the entire district. An unchanged visible subset survives a
      // band update only if both bands contained the whole tile.
      const whole=(near===0||d-radius>=near)&&d+radius<far;
      const reuse=tile.whole&&whole;
      tile.whole=whole;
      if(defer&&(mode==='ride'||select.cast)){
        if(!reuse)tile.mask=NaN;
        continue;
      }
      // Restore all subcells for aerial views and immediate draws.
      tile.mask=tile.high=-1;
      if (mesh.count === tile.indices.length && whole) {
        mesh.visible = true;
      } else {
        fill(tile, source, x, z, near, far);
      }
    }
  }
  select.cull=(frustum,walls,shadow)=>{
    for(const tile of active){
      let mask=0,high=0;
      const bounds=tile.mesh.boundingBox;
      const seen=frustum.intersectsBox(bounds);
      const lit=select.cast&&(!shadow||shadow.intersectsBox(bounds));
      if(seen||lit){
        for(let i=0;i<tile.boxes.length;i++){
          const box=tile.boxes[i];
          if(!box)continue;
          if((seen&&frustum.intersectsBox(box)&&!(walls?.length&&hidden(box,walls)))||
             (lit&&(!shadow||shadow.intersectsBox(box)))){
            if(i<32)mask|=1<<i;
            else high|=1<<i;
          }
        }
      }
      if(mask===tile.mask&&high===tile.high)continue;
      tile.mask=mask;tile.high=high;
      if(mask||high)fill(tile,source,cx,cz,inner,outer);
      else tile.mesh.visible=false;
    }
  };
  return select;
}

// A low inspection camera can orbit dozens of metres from the selected
// building. Track the eye separately from the map target so a fixed-focus
// orbit resolves the branches directly overhead. Reuse the existing batches.
export function orbitCanopy(last, camera, altitude, distance, touch) {
  const span = touch ? 32 : 46;
  const y = Math.max(0, altitude - 6);
  if (distance >= 90 || y >= span) return null;
  const {x, z} = camera;
  if (last && Math.hypot(last.x-x, last.z-z, last.y-y) < 7) return last;
  return {x, z, y, radiusSq: span*span - y*y};
}

// Both batches use this same partition, inside the unchanged focus-based
// middle boundary. A position-derived offset staggers adjacent trees.
export function closeToOrbit(eye, tree) {
  if (!eye) return false;
  const dx = tree.x - eye.x, dz = tree.z - eye.z;
  const d = dx*dx + dz*dz;
  if (d >= eye.radiusSq) return false;
  const k = tree.x*.251 + tree.z*.137;
  return d < eye.radiusSq * (.72 + .28*(k - Math.floor(k)));
}

// Survey rows often run along the same street. Keep their original order
// for capped draws and share one small index across a model's detail levels.
const stride=16;
export function bandBounds(rows){
  const boxes=new Int16Array(4*Math.ceil(rows.length/stride));
  for(let j=0,k=0;j<rows.length;j+=stride,k+=4){
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    const end=Math.min(j+stride,rows.length);
    for(let i=j;i<end;i++){
      const p=rows[i];
      left=Math.min(left,p.x);top=Math.min(top,p.z);
      right=Math.max(right,p.x);bottom=Math.max(bottom,p.z);
    }
    // Round out to whole metres. All positions use estate-local coordinates.
    boxes[k]=Math.floor(left);boxes[k+1]=Math.floor(top);
    boxes[k+2]=Math.ceil(right);boxes[k+3]=Math.ceil(bottom);
  }
  return boxes;
}

// Called when a distance band moves. The precise circular test and the
// independent orbit eye still decide which individual rows reach the GPU.
export function selectBand(layer,x,z,near,far,orbit,eye){
  if(!layer.max)return;
  const {o,max,instances}=layer,A=o.a,b=o.bounds;
  const left=x-far,right=x+far,top=z-far,bottom=z+far;
  const lo=near*near,hi=far*far;
  let count=0;
  for(let start=0,k=0;start<A.length;start+=stride,k+=4){
    if(b[k]>right||b[k+2]<left||b[k+1]>bottom||b[k+3]<top)continue;
    const end=Math.min(start+stride,A.length);
    for(let i=start;i<end;i++){
      const p=A[i],dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;
      if(d<lo||d>=hi||p.taken)continue;
      if(orbit&&closeToOrbit(eye,p)!==(layer.near===0))continue;
      instances.add(i);
      if(++count===max)return;
    }
  }
}
