// Indexed batches often contain the same end of a road strip, a panel
// edge, or an entire line of a kerb twice. Only reuse a vertex with
// bit-identical position, normal, UV, colour AND opaque material ID.
// A collision in the small lookup table simply loses a possible match.
import {BufferAttribute} from './lib/three.module.min.js';
import {compactAttributes,resizeStorage,workArray} from './static-storage.js';

const slots=new Int32Array(8192);
const words=a=>new Uint32Array(a.array.buffer,0,a.array.byteLength/4);

export function weldStatic(g,mixed=false,work){
  const {position:p,normal:n,uv:u,color:c}=g.attributes,count=p.count;
  if(count<128)return;
  // Only called on a finished world.Buf, after clipping the tunnels
  // and before reducing the precision of tints or atlas coordinates.
  const P=words(p),N=words(n),C=words(c),U=u&&words(u),I=g.index.array;
  const remap=workArray(work,Uint32Array,count);
  const mask=count>2048?8191:2047;
  slots.fill(-1,0,mask+1);
  let out=0;
  for(let i=0;i<count;i++){
    const j=i*3,k=i*2;
    const h=Math.imul(P[j],1103515245)^Math.imul(P[j+1],570317)^
      Math.imul(P[j+2],1664525)^N[i];
    const slot=(h^(h>>>16))&mask;
    const a=slots[slot],b=3*a,d=2*a;
    if(a>=0&&P[b]===P[j]&&P[b+1]===P[j+1]&&P[b+2]===P[j+2]&&
       N[a]===N[i]&&C[d]===C[k]&&C[d+1]===C[k+1]&&
       (!U||U[d]===U[k]&&U[d+1]===U[k+1])){
      remap[i]=a;
      continue;
    }
    slots[slot]=remap[i]=out;
    // Dense foliage, individual panes and non-repeating decorations
    // rarely share any complete vertex. Skip the rest of a large
    // batch if its first 1,024 vertices were all already unique.
    // A road batch may start with the many unique vertices of a long
    // indexed pavement before the repeated sections at its far end.
    if(!mixed&&i===1023&&out===1023)return;
    if(out!==i){
      const v=out*3,w=out*2;
      P[v]=P[j];P[v+1]=P[j+1];P[v+2]=P[j+2];
      N[out]=N[i];C[w]=C[k];C[w+1]=C[k+1];
      if(U){U[w]=U[k];U[w+1]=U[k+1]}
    }
    out++;
  }
  if(out===count)return;
  // Keep the same draw order, winding and number of triangles.
  const idx=out<65536&&I.BYTES_PER_ELEMENT===4?new Uint16Array(I.buffer,0,I.length):I;
  for(let i=0;i<I.length;i++)idx[i]=remap[I[i]];
  if(idx!==I)g.index.array=resizeStorage(new Uint16Array(I.buffer),I.length);
  for(const a of [p,n,u,c])if(a){
    const length=out*a.itemSize;
    a.array=a.array.byteLength-length*a.array.BYTES_PER_ELEMENT>=2048?
      resizeStorage(a.array,length):a.array.subarray(0,length);
    a.count=out;
  }
}

// Terrain tiles share these attributes and cull against precomputed
// bounds. Surface heights are queried independently from the DEM.
export function compactTerrain(g){
  const src=g.attributes.normal.array;
  const normal=new Int8Array(src.buffer);
  for(let i=0,j=0;i<src.length;i+=3){
    normal[j++]=Math.round(127*src[i]);
    normal[j++]=Math.round(127*src[i+1]);
    normal[j++]=Math.round(127*src[i+2]);
    normal[j++]=0;
  }
  g.setAttribute('normal',new BufferAttribute(resizeStorage(normal,src.length/3*4),4,true));
  compactAttributes(g,false);
}
