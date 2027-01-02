// figure.mjs: the plain stand-in of foot-figure.js, cut from one man's distant
// level: positions, one colour and two bones per corner, as text in the module.
import {readFileSync,writeFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {MeshoptSimplifier as S} from 'meshoptimizer';await S.ready;
const R=process.env.FOLK_WORK+'/out/',id='dad',r=JSON.parse(readFileSync(R+id+'.json')),b=readFileSync(R+id+'.raw'),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),n=r.nv;let o=0;const f=k=>{const a=new Float32Array(ab.slice(o,o+n*k*4));o+=n*k*4;return a};
const p=f(3);f(3);const u=f(2),j=new Uint8Array(ab,o,n*4);o+=n*4;const w=new Uint8Array(ab,o,n*4);o+=n*4+n*12;const z=new Uint8Array(ab,o,n);o+=n;const m=new Uint8Array(ab,o,n);o+=n;const tri=new Uint32Array(ab.slice(o,o+r.nt*12));
const pix=execFileSync('python3',['-I','-c','import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGB").resize((256,256),Image.BOX).tobytes())',R+id+'.webp'],{maxBuffer:1e7});
// weld by place, leave out what only a close look needs
const key=new Map(),to=new Int32Array(n),from=[];for(let i=0;i<n;i++){const k=[0,1,2].map(a=>Math.round(p[i*3+a]*400)).join();if(!key.has(k)){key.set(k,from.length);from.push(i)}to[i]=key.get(k)}
const P=new Float32Array(from.flatMap(i=>[p[i*3],p[i*3+1],p[i*3+2]])),T=[];for(let t=0;t<tri.length;t+=3){const q=[...tri.subarray(t,t+3)];if(q.some(i=>[6,7,8].includes(z[i])||z[i]===4&&m[i]!==7))continue;const v=q.map(i=>to[i]);if(v[0]!==v[1]&&v[1]!==v[2]&&v[0]!==v[2])T.push(...v)}
let [q]=S.simplify(Uint32Array.from(T),P,3,900*3,.05,[]);if(q.length>1100*3)[q]=S.simplifySloppy(Uint32Array.from(T),P,3,null,900*3,.05);
const map=new Map(),order=[];for(const i of q)if(!map.has(i)){map.set(i,order.length);order.push(i)}const N=order.length,B=Buffer.alloc(N*12+q.length*2);
order.forEach((i,k)=>{const s=from[i],x=Math.min(255,u[s*2]*256|0),y=Math.min(255,u[s*2+1]*256|0),c=(y*256+x)*3;for(let a=0;a<3;a++){B.writeInt16LE(Math.round(P[i*3+a]*16000),k*12+a*2);B[k*12+6+a]=z[s]===4?30:z[s]===5?70:pix[c+a]}B[k*12+9]=j[s*4];B[k*12+10]=j[s*4+1];B[k*12+11]=Math.round(255*w[s*4]/Math.max(1,w[s*4]+w[s*4+1]))});q.forEach((i,k)=>B.writeUInt16LE(map.get(i),N*12+k*2));
writeFileSync(new URL('../../foot-figure.js',import.meta.url),`// A plain figure for the person on foot, used only when nobody's own files
// arrive. ${q.length/3} triangles cut from the crowd's distant level by
// tools/folk/figure.mjs: for each corner a place, a colour and two bones.
const corners=${N},data='${B.toString('base64')}';
export function figure(T){
  const b=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),v=new DataView(b.buffer),g=new T.BufferGeometry(),p=[],c=[],j=[],w=[],index=[],tone=new T.Color();
  for(let i=0;i<corners;i++){
    const o=i*12;
    for(let a=0;a<3;a++)p.push(v.getInt16(o+a*2,true)/16000);
    c.push(...tone.setRGB(b[o+6]/255,b[o+7]/255,b[o+8]/255,T.SRGBColorSpace).toArray());
    j.push(b[o+9],b[o+10],0,0);w.push(b[o+11]/255,1-b[o+11]/255,0,0);
  }
  for(let o=corners*12;o<b.length;o+=2)index.push(v.getUint16(o,true));
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(j,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}
`);console.log('foot-figure.js',q.length/3,N,B.length);
