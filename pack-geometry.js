// Smaller vertex formats for finished static batches. Everything here runs
// once, after welding, on arrays owned by a single mesh.
import * as T from './lib/three.module.min.js';
import {discard,dropUploadedArray,resizeStorage,workArray} from './static-storage.js';

const real=new Float32Array(1),bits=new Uint32Array(real.buffer);
// Round to the nearest half float. Three's own table truncates.
export function half(value){
  real[0]=value;
  const b=bits[0],sign=b>>>16&0x8000,e=(b>>>23&255)-112,m=b&0x7fffff;
  if(e<=0)return sign|Math.round(Math.abs(value)*16777216);
  return sign|((e<<10|m>>>13)+(m>>>12&1));
}

// A repeating surface looks the same after moving its coordinates by whole
// tiles. Walls and paving are mapped in world metres, so they reach 2,900
// repeats from the origin. Bring every connected patch back beside zero.
// A half float is then within 1/512 of a tile for all but 0.3% of vertices,
// the far ends of walls over 38 m long, and within 1/128 for those.
// `code` marks the first coordinate reserved for a shader's own use.
export function tileUV(geometry,work,code=Infinity){
  const uv=geometry.attributes.uv,a=uv?.array,I=geometry.index?.array;
  if(!I||!(a instanceof Float32Array)||uv.itemSize!==2)return false;
  const n=uv.count,parent=workArray(work,Uint32Array,n);
  for(let i=0;i<n;i++)parent[i]=i;
  const root=i=>{
    while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
    return i;
  };
  for(let i=0;i<I.length;i+=3){
    const p=root(I[i]),q=root(I[i+1]),r=root(I[i+2]),low=Math.min(p,q,r);
    parent[p]=parent[q]=parent[r]=low;
  }
  // The smallest member is the root, so its box exists before the others.
  const box=new Float32Array(4*n);
  let widest=0;
  for(let i=0;i<n;i++){
    const k=4*(parent[i]=root(i)),u=a[2*i],v=a[2*i+1];
    if(k===4*i){box[k]=box[k+1]=u;box[k+2]=box[k+3]=v;continue}
    if(u<box[k])box[k]=u;else if(u>box[k+1])box[k+1]=u;
    if(v<box[k+2])box[k+2]=v;else if(v>box[k+3])box[k+3]=v;
  }
  for(let i=0;i<n;i++)if(parent[i]===i){
    const k=4*i;
    if(box[k+1]>code)return false;
    const u=Math.round((box[k]+box[k+1])/2),v=Math.round((box[k+2]+box[k+3])/2);
    widest=Math.max(widest,box[k+1]-u,u-box[k],box[k+3]-v,v-box[k+2]);
    box[k]=u;box[k+1]=v;
  }
  if(!(widest<32)){discard(box);return false}
  // Two shorts always land at or before the floats they replace.
  const b=new Uint16Array(a.buffer,a.byteOffset,a.length);
  for(let i=0;i<n;i++){
    const k=4*parent[i],u=a[2*i]-box[k],v=a[2*i+1]-box[k+1];
    b[2*i]=half(u);
    b[2*i+1]=half(v);
  }
  discard(box);
  const packed=new T.BufferAttribute(a.byteOffset?b.slice():resizeStorage(new Uint16Array(a.buffer),a.length),2);
  packed.isFloat16BufferAttribute=true;
  geometry.setAttribute('uv',packed.onUpload(dropUploadedArray));
  return true;
}

// Cut a batch of more than 65,535 vertices into pieces which fit 16-bit
// indices. The pieces follow the same Hilbert curve as the draw ranges, so
// each covers a compact patch of ground. Vertices and triangles keep their
// relative order inside a piece, as wall-view.js expects of a quad.
const LIMIT=65535,size=32;
export function splitWide(geometry,curve,work){
  const index=geometry.index?.array,P=geometry.attributes.position.array;
  if(!(index instanceof Uint32Array)||!index.length)return [geometry];
  const {min,max}=geometry.boundingBox,tris=index.length/3;
  const sx=(size-.001)/(max.x-min.x||1),sz=(size-.001)/(max.z-min.z||1);
  const bins=new Uint16Array(tris),first=new Uint32Array(size*size+1);
  for(let t=0;t<tris;t++){
    const p=3*index[3*t];
    bins[t]=curve[((P[p]-min.x)*sx|0)+size*((P[p+2]-min.z)*sz|0)];
    first[1+bins[t]]++;
  }
  for(let i=0;i<size*size;i++)first[i+1]+=first[i];
  const order=new Uint32Array(tris),next=first.slice();
  for(let t=0;t<tris;t++)order[next[bins[t]]++]=t;
  // Count the distinct vertices of each bin into the current piece.
  const owner=workArray(work,Uint32Array,geometry.attributes.position.count).fill(0);
  const piece=new Uint8Array(size*size);
  let id=1,used=0;
  for(let b=0;b<size*size;b++){
    const from=first[b],to=first[b+1];
    if(from===to)continue;
    const claim=()=>{
      let fresh=0;
      for(let i=from;i<to;i++)for(let k=3*order[i],e=k+3;k<e;k++)
        if(owner[index[k]]!==id){owner[index[k]]=id;fresh++}
      return fresh;
    };
    let fresh=claim();
    if(used&&used+fresh>LIMIT){id++;used=0;fresh=claim()}
    // A single bin can be too dense. Leave such a batch alone.
    if(fresh>LIMIT||id>255)return [geometry];
    used+=fresh;
    piece[b]=id;
  }
  if(id===1)return [geometry];
  const out=[],{attributes}=geometry;
  for(let p=1;p<=id;p++){
    owner.fill(0);
    let n=0,count=0;
    for(let t=0;t<tris;t++)if(piece[bins[t]]===p){
      count+=3;
      for(let k=3*t;k<3*t+3;k++)owner[index[k]]=1;
    }
    for(let i=0;i<owner.length;i++)if(owner[i])owner[i]=++n;
    const g=new T.BufferGeometry(),short=new Uint16Array(count);
    for(const [name,a] of Object.entries(attributes)){
      const src=a.isInterleavedBufferAttribute?a.data:a,step=a.isInterleavedBufferAttribute?src.stride:a.itemSize;
      const dst=new src.array.constructor(n*step);
      for(let i=0;i<owner.length;i++)if(owner[i])
        for(let k=0,q=step*(owner[i]-1);k<step;k++)dst[q+k]=src.array[i*step+k];
      if(a.isInterleavedBufferAttribute){
        const data=new T.InterleavedBuffer(dst,step);
        data.onUpload(dropUploadedArray);
        g.setAttribute(name,new T.InterleavedBufferAttribute(data,a.itemSize,a.offset,a.normalized));
      }else{
        const b=new T.BufferAttribute(dst,a.itemSize,a.normalized);
        if(a.isFloat16BufferAttribute)b.isFloat16BufferAttribute=true;
        g.setAttribute(name,b.onUpload(dropUploadedArray));
      }
    }
    let q=0;
    for(let t=0;t<tris;t++)if(piece[bins[t]]===p)for(let k=3*t;k<3*t+3;k++)short[q++]=owner[index[k]]-1;
    g.setIndex(new T.BufferAttribute(short,1).onUpload(dropUploadedArray));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.userData.texels=geometry.userData.texels;
    out.push(g);
  }
  for(const a of [...Object.values(attributes),geometry.index])discard((a.data??a).array);
  for(const a of [bins,order,first,next])discard(a);
  return out;
}
