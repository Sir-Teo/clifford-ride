// Shared by the standalone school tour and the world builder.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray,nextCapacity,resizeStorage} from './static-storage.js';
const _linCache=new Map(),_linColor=new T.Color();
export const lin=h=>{
  let c=_linCache.get(h);
  if(!c){_linColor.set(h);c=[_linColor.r,_linColor.g,_linColor.b];_linCache.set(h,c)}
  return c;
};
// ---------- growable mesh buffers
// Use 16-bit staging indices until a cell actually exceeds their range.
// The generic constructor retains UVs for tools and custom shaders.
export class Buf{
  constructor(useUV=true,tight=false){
    this.tight=tight;
    this.nv=0;this.ni=0;this.cap=64;this.ci=128;
    this.P=new Float32Array(192);this.N=new Int8Array(256);
    this.U=useUV?new Float32Array(128):null;
    this.C=new Uint16Array(256);this.I=new Uint16Array(128);
  }
  room(k){
    if(this.nv+k<=this.cap)return;
    const c=this.cap=nextCapacity(this.cap,this.nv+k,this.tight);
    this.P=resizeStorage(this.P,c*3);
    this.N=resizeStorage(this.N,c*4);
    if(this.U)this.U=resizeStorage(this.U,c*2);
    this.C=resizeStorage(this.C,c*4);
  }
  indexRoom(n,wide){
    if(this.ni+n>this.ci)this.ci=nextCapacity(this.ci,this.ni+n,this.tight);
    if(wide&&this.I.BYTES_PER_ELEMENT===2){
      const a=new Uint32Array(this.ci);
      a.set(this.I);
      this.I=a;
    }else if(this.I.length<this.ci)this.I=resizeStorage(this.I,this.ci);
  }
  v(x,y,z,nx,ny,nz,u,v,r,g,b){this.room(1);const k=this.nv++,i=k*3,j=k*4,{P,N,U,C}=this;P[i]=x;P[i+1]=y;P[i+2]=z;N[j]=Math.round(nx*127);N[j+1]=Math.round(ny*127);N[j+2]=Math.round(nz*127);if(U){U[k*2]=u;U[k*2+1]=v}C[j]=Math.min(65535,r*32768);C[j+1]=Math.min(65535,g*32768);C[j+2]=Math.min(65535,b*32768);C[j+3]=65535;return k}
  tri(a,b,c){
    // Fast path for the common 3-index triangle without rest-array allocation.
    const len=arguments.length;
    if(len===3){
      const wide=this.I.BYTES_PER_ELEMENT===2&&(a>=65535||b>=65535||c>=65535);
      if(wide||this.ni+3>this.ci)this.indexRoom(3,wide);
      const I=this.I,q=this.ni;I[q]=a;I[q+1]=b;I[q+2]=c;this.ni=q+3;
      return;
    }
    // A caller can also submit a triangle before filling its vertices.
    let wide=false;
    if(this.I.BYTES_PER_ELEMENT===2)for(let i=0;i<len;i++)if(arguments[i]>=65535){wide=true;break}
    if(wide||this.ni+len>this.ci)this.indexRoom(len,wide);
    const I=this.I;
    for(let i=0;i<len;i++)I[this.ni++]=arguments[i];
  }
  quad(a,b,c,d,n,uv,col,seed,shade){
    this.room(4);
    const k=this.nv,{P,N,U,C}=this;
    this.nv=k+4;
    const i0=k*3,j0=k*4;
    P[i0]=a[0];P[i0+1]=a[1];P[i0+2]=a[2];
    P[i0+3]=b[0];P[i0+4]=b[1];P[i0+5]=b[2];
    P[i0+6]=c[0];P[i0+7]=c[1];P[i0+8]=c[2];
    P[i0+9]=d[0];P[i0+10]=d[1];P[i0+11]=d[2];
    const nx=Math.round(n[0]*127),ny=Math.round(n[1]*127),nz=Math.round(n[2]*127);
    N[j0]=N[j0+4]=N[j0+8]=N[j0+12]=nx;
    N[j0+1]=N[j0+5]=N[j0+9]=N[j0+13]=ny;
    N[j0+2]=N[j0+6]=N[j0+10]=N[j0+14]=nz;
    if(U){
      const u0=k*2;
      U[u0]=uv[0][0];U[u0+1]=uv[0][1];
      U[u0+2]=uv[1][0];U[u0+3]=uv[1][1];
      U[u0+4]=uv[2][0];U[u0+5]=uv[2][1];
      U[u0+6]=uv[3][0];U[u0+7]=uv[3][1];
    }
    const r=Math.min(65535,col[0]*32768),g=Math.min(65535,col[1]*32768),l=Math.min(65535,col[2]*32768);
    // Opaque facades carry a constant wall ID in the otherwise unused alpha channel.
    const alpha=seed!==undefined?seed:65535;
    if(shade){
      // Baked corner occlusion is independent of the room ID and daylight.
      for(let i=0;i<4;i++){
        const j=j0+i*4,f=shade[i];
        C[j]=r*f;C[j+1]=g*f;C[j+2]=l*f;C[j+3]=alpha;
      }
    }else{
      C[j0]=C[j0+4]=C[j0+8]=C[j0+12]=r;
      C[j0+1]=C[j0+5]=C[j0+9]=C[j0+13]=g;
      C[j0+2]=C[j0+6]=C[j0+10]=C[j0+14]=l;
      C[j0+3]=C[j0+7]=C[j0+11]=C[j0+15]=alpha;
    }
    if(this.ni+6>this.ci||(this.nv>=65536&&this.I.BYTES_PER_ELEMENT===2))
      this.indexRoom(6,this.nv>=65536);
    const I=this.I,q=this.ni;I[q]=I[q+3]=k;I[q+1]=k+1;I[q+2]=I[q+4]=k+2;I[q+5]=k+3;this.ni=q+6;
  }
  append(other){
    const n=other.nv,m=other.ni;
    if(!m)return;
    const off=this.nv;
    this.room(n);
    this.P.set(other.P.subarray(0,n*3),off*3);
    this.N.set(other.N.subarray(0,n*4),off*4);
    if(this.U&&other.U)this.U.set(other.U.subarray(0,n*2),off*2);
    this.C.set(other.C.subarray(0,n*4),off*4);
    this.nv=off+n;
    const wide=this.nv>=65535||other.I.BYTES_PER_ELEMENT===4;
    if((wide&&this.I.BYTES_PER_ELEMENT===2)||this.ni+m>this.ci)this.indexRoom(m,wide);
    const dst=this.I,src=other.I,base=this.ni;
    for(let i=0;i<m;i++)dst[base+i]=src[i]+off;
    this.ni=base+m;
    other.P=other.N=other.U=other.C=other.I=null;
    other.nv=other.ni=0;
  }
  // make every triangle's winding agree with its stored normal
  orient(){const{P:p,N:n,I:i}=this;for(let k=0;k<this.ni;k+=3){const a=i[k]*3,b=i[k+1]*3,c=i[k+2]*3,m=i[k]*4,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[c]-p[a],y2=p[c+1]-p[a+1],z2=p[c+2]-p[a+2];
    if((y1*z2-z1*y2)*n[m]+(z1*x2-x1*z2)*n[m+1]+(x1*y2-y1*x2)*n[m+2]<0){const t=i[k+1];i[k+1]=i[k+2];i[k+2]=t}}}
  // the copies in memory go once the graphics card has them
  geo(useUV=true){
    this.orient();
    // Most cells stay on the CPU until they enter the camera frustum.
    // Trim the long unused tails before transferring them to Three.
    const packed=(a,size)=>a.byteLength-size*a.BYTES_PER_ELEMENT>=2048?
      resizeStorage(a,size):a.subarray(0,size);
    const g=new T.BufferGeometry(),n=this.nv;
    const attribute=(key,a,s,normalized)=>g.setAttribute(key,new T.BufferAttribute(packed(a,n*s),s,normalized));
    attribute('position',this.P,3);
    attribute('normal',this.N,4,true);
    if(useUV&&this.U)attribute('uv',this.U,2);
    attribute('color',this.C,4,true);
    g.setIndex(new T.BufferAttribute(packed(this.I,this.ni),1));{const P=g.attributes.position.array,L=[1e9,1e9,1e9],M=[-1e9,-1e9,-1e9];for(let i=0;i<n*3;i+=3)for(let k=0;k<3;k++){const v=P[i+k];if(v<L[k])L[k]=v;if(v>M[k])M[k]=v}g.boundingBox=new T.Box3(new T.Vector3(...L),new T.Vector3(...M));const c=L.map((v,k)=>(v+M[k])/2);let R=0;for(let i=0;i<n*3;i+=3){const x=P[i]-c[0],y=P[i+1]-c[1],z=P[i+2]-c[2],d=x*x+y*y+z*z;if(d>R)R=d}g.boundingSphere=new T.Sphere(new T.Vector3(...c),Math.sqrt(R))}for(const a of[...Object.values(g.attributes),g.index])a.onUpload(dropUploadedArray);this.P=this.N=this.U=this.C=this.I=null;return g}}
