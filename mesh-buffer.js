// Shared by the standalone school tour and the world builder.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray,nextCapacity,resizeStorage} from './static-storage.js';
export const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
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
  tri(...t){
    // A caller can also submit a triangle before filling its vertices.
    let wide=false;
    if(this.I.BYTES_PER_ELEMENT===2)for(let i=0;i<t.length;i++)if(t[i]>=65535){wide=true;break}
    if(wide||this.ni+t.length>this.ci)this.indexRoom(t.length,wide);
    for(let i=0;i<t.length;i++)this.I[this.ni++]=t[i];
  }
  quad(a,b,c,d,n,uv,col,seed,shade){this.room(4);const k=this.nv,x=n[0],y=n[1],z=n[2],r=col[0],g=col[1],l=col[2];this.v(a[0],a[1],a[2],x,y,z,uv[0][0],uv[0][1],r,g,l);this.v(b[0],b[1],b[2],x,y,z,uv[1][0],uv[1][1],r,g,l);this.v(c[0],c[1],c[2],x,y,z,uv[2][0],uv[2][1],r,g,l);this.v(d[0],d[1],d[2],x,y,z,uv[3][0],uv[3][1],r,g,l);
    // Baked corner occlusion is independent of the room ID and daylight.
    if(shade)for(let i=0;i<4;i++){
      const j=(k+i)*4,f=shade[i];
      this.C[j]*=f;this.C[j+1]*=f;this.C[j+2]*=f;
    }
    // Opaque facades carry a constant wall ID in the otherwise unused alpha channel.
    if(seed!==undefined)for(let i=k;i<k+4;i++)this.C[i*4+3]=seed;
    if(this.ni+6>this.ci||this.nv>=65536&&this.I.BYTES_PER_ELEMENT===2)
      this.indexRoom(6,this.nv>=65536);
    const I=this.I,q=this.ni;I[q]=I[q+3]=k;I[q+1]=k+1;I[q+2]=I[q+4]=k+2;I[q+5]=k+3;this.ni+=6}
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
