import {BufferAttribute,InterleavedBuffer,InterleavedBufferAttribute} from './lib/three.module.min.js';

// Private builders only. Transfer hands ownership to the new view,
// detaching the old backing store without waiting for the next GC.
// Older WebViews have the same geometry via the copy path.
export function resizeStorage(a,length){
  if(length===a.length)return a;
  if(a.byteOffset===0&&a.byteLength===a.buffer.byteLength&&a.buffer.transferToFixedLength)
    return new a.constructor(a.buffer.transferToFixedLength(length*a.BYTES_PER_ELEMENT));
  const b=new a.constructor(length);
  b.set(length<a.length?a.subarray(0,length):a);
  return b;
}

// There are over a thousand live cells while the estate is being built.
// Grow the small ones quickly, but bound slack in the larger cells.
// On iOS, prefer smaller transferable allocations over spare capacity in
// every live batch. On the copy fallback, slower growth would keep many
// more superseded arrays alive until the next garbage collection.
export function nextCapacity(current,required,tight=false){
  if(!tight&&current<8192)return Math.max(required,current*2);
  if(tight&&current>=2048&&ArrayBuffer.prototype.transferToFixedLength)
    return Math.max(required,current+Math.floor(current*0.048));
  const step=current<2048?current:Math.ceil(current/1024)*224;
  return Math.max(required,current+step);
}

// Free a scratch or superseded array without waiting for a collection.
export function discard(a){
  if(a.byteLength>=16384&&a.buffer.transferToFixedLength)a.buffer.transferToFixedLength(0);
}

export function dropUploadedArray(){
  // These immutable attributes own their buffers. Relinquish large
  // allocations immediately while flying over new streets. Smaller arrays
  // and browsers without transfer support follow the usual GC path.
  const a=this.array;
  if(!a.byteOffset&&a.byteLength>=16384&&a.byteLength===a.buffer.byteLength&&a.buffer.transferToFixedLength)
    a.buffer.transferToFixedLength(0);
  this.array=new a.constructor(0);
}

// These attributes are owned by a completed, unshared batch. Pack in
// place from the front so that the source value always precedes its
// overwrite, then trim the unused bytes. Keep positions in Float32.
function packed(a,length,size){
  return new BufferAttribute(resizeStorage(a,length),size,true).onUpload(dropUploadedArray);
}

export function compactAttributes(geometry,tints){
  const {uv,color}=geometry.attributes;
  if(uv?.array instanceof Float32Array&&uv.itemSize===2&&!uv.array.byteOffset){
    const a=uv.array;
    let unit=true;
    for(let i=0;i<a.length;i++)if(!(a[i]>=0&&a[i]<=1)){unit=false;break}
    if(unit){
      // Metal copies any stream whose stride is not a multiple of four
      // bytes, so two shorts are also the smallest form of a 0 / 1 corner.
      const b=new Uint16Array(a.buffer);
      for(let i=0;i<a.length;i++)b[i]=Math.round(a[i]*65535);
      geometry.setAttribute('uv',packed(b,a.length,2));
    }
  }
  // Never quantize room IDs, material codes or lighting in alpha.
  if(!tints||!(color?.array instanceof Uint16Array)||color.itemSize!==4||
     color.array.byteOffset||!color.normalized)return;
  const a=color.array;
  for(let i=3;i<a.length;i+=4)if(a[i]!==65535)return;
  // A square-root transfer preserves low-light detail. Decode before
  // interpolation, retaining the original [0,2) range of the tint.
  // The fourth byte keeps the stride aligned. ANGLE's Metal backend would
  // otherwise hold a padded second copy beside the three-byte original.
  const b=new Uint8Array(a.buffer);
  for(let i=0;i<a.length;i+=4)
    for(let c=0;c<3;c++)b[i+c]=Math.round(Math.sqrt(a[i+c]/65535)*255);
  const data=new InterleavedBuffer(resizeStorage(b,a.length),4);
  data.onUpload(dropUploadedArray);
  geometry.setAttribute('color',new InterleavedBufferAttribute(data,3,0,true));
}


// A single flush processes thousands of cells sequentially. Vertex
// welding ends before sorting starts, so both can borrow the same space.
// The caller owns the workspace and lets it go after the final batch.
export function workArray(work,Type,length){
  if(!work)return new Type(length);
  const key=Type.BYTES_PER_ELEMENT;
  let array=work[key];
  if(!array||array.length<length){
    const capacity=Math.max(length,array?2*array.length:4096);
    work[key]=array=new Type(capacity);
  }
  return array.subarray(0,length);
}
