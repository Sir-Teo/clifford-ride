// lod.mjs : levels of detail and the packed files. -> models/folk/
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;
const R=process.env.FOLK_WORK+'/out/',W=new URL('../../models/folk/',import.meta.url).pathname;mkdirSync(W,{recursive:true});
const ORDER=['dad','guard','mum','retiree','granny','student','girl','teacher','office','shop','grandpa','courier','auntie','jogger','boy','nainai','teashop','dance','cleaner','teen'].filter(id=>existsSync(R+id+'.raw')&&!(process.argv[2]??'').split(',').includes(id));
const CL=+(process.env.CL??4600),NECK=+(process.env.NECK??1000),UVW=+(process.env.UVW??30),NW=+(process.env.NW??.15);const who=[],far=[],GA=existsSync(R+'gaits.json')?JSON.parse(readFileSync(R+'gaits.json')):{};let fo=0;
function pack(v,idx,r){ // keep the vertices an index list uses, in drawing order
  const map=new Map(),order=[];for(const i of idx)if(!map.has(i)){map.set(i,order.length);order.push(i)}
  const n=order.length,P=new Int16Array(n*3),N=new Int8Array(n*4),U=new Uint16Array(n*2),J=new Uint8Array(n*4),G=new Uint8Array(n*4),F=new Int8Array(n*4);
  order.forEach((i,k)=>{for(let a=0;a<3;a++){P[k*3+a]=Math.round(v.p[i*3+a]*16000);N[k*4+a]=Math.round(v.n[i*3+a]*127);F[k*4+a]=Math.max(-127,Math.min(127,Math.round(v.f[i*3+a]*4000)))}F[k*4+3]=v.z[i];U[k*2]=Math.max(0,Math.min(65535,Math.round(v.u[i*2]*65535)));U[k*2+1]=Math.max(0,Math.min(65535,Math.round(v.u[i*2+1]*65535)));let s=0;for(let a=0;a<4;a++){J[k*4+a]=v.j[i*4+a];G[k*4+a]=v.w[i*4+a];s+=G[k*4+a]}G[k*4]+=255-s});
  return {n,P,N,U,J,G,F,I:Uint32Array.from(idx,i=>map.get(i))};
}
// Streams of differences, low bytes then high bytes, compress best.
function bytes(a,stride,wide){const n=a.length,o=new Uint8Array(wide?n*2:n);let k=0;const m=n/stride;for(let s=0;s<stride;s++){let last=0;for(let i=0;i<m;i++,k++){const d=a[i*stride+s]-last;last=a[i*stride+s];o[k]=d&255;if(wide)o[k+n]=d>>8&255}}return o}
function write(g,levels){ // levels: [start,count] in g.I
  const out=[bytes(g.P,3,1),bytes(g.N,4),bytes(g.U,2,1),bytes(g.J,4),bytes(g.G,4),bytes(g.F,4),bytes(g.I,1,1)];return Buffer.concat(out.map(x=>Buffer.from(x.buffer)))
}
for(const id of ORDER){
  const r=JSON.parse(readFileSync(R+id+'.json')),b=readFileSync(R+id+'.raw'),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),n=r.nv;let o=0;const f=(k)=>{const a=new Float32Array(ab,o,n*k);o+=n*k*4;return a};
  const v={p:f(3),n:f(3),u:f(2)};v.j=new Uint8Array(ab,o,n*4);o+=n*4;v.w=new Uint8Array(ab,o,n*4);o+=n*4;v.f=new Float32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n*12));o+=n*12;v.z=new Uint8Array(ab,o,n);o+=n;v.m=new Uint8Array(ab,o,n);o+=n;const tri=new Uint32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+r.nt*12));
  // importance: the face keeps its shape longest, hands next. Skin that moves is an attribute too.
  const A=new Float32Array(n*6),headY=1.47;for(let i=0;i<n;i++){A[i*6]=v.n[i*3];A[i*6+1]=v.n[i*3+1];A[i*6+2]=v.n[i*3+2];A[i*6+3]=v.u[i*2];A[i*6+4]=v.u[i*2+1];A[i*6+5]=Math.hypot(v.f[i*3],v.f[i*3+1],v.f[i*3+2])*60}
  const face=i=>v.p[i*3+1]>headY&&(v.z[i]===0||v.z[i]===9);
  const part=(t,z)=>{const q=[];for(let i=0;i<t.length;i+=3)if(z(t[i]))q.push(t[i],t[i+1],t[i+2]);return Uint32Array.from(q)};
  const cut=(t,target,flags=[],uv=.5,nw=.45)=>{if(t.length/3<=target)return t;if(!target)return [];const [q]=S.simplifyWithAttributes(t,v.p,3,A,6,[nw,nw,nw,uv,uv,.6],null,Math.floor(target)*3,.5,flags);if(target<800&&q.length/3>target*1.35){const [p]=S.simplifySloppy(t,v.p,3,null,Math.floor(target)*3,.5);return p.length?p:q}return q};
  const card=i=>v.z[i]===4&&v.m[i]!==7;const groups=b=>[z=>face(z),i=>v.z[i]===4&&!card(i),card,i=>v.z[i]===5||v.z[i]===6||v.z[i]===8,i=>(v.z[i]===0||v.z[i]===9)&&!face(i),i=>v.z[i]>=1&&v.z[i]<=3,i=>v.z[i]===7].map(z=>part(tri,i=>(v.m[i]&b)&&z(i)));
  // Close up the collar is a group of its own, or its two layers would cut through each other.
  const neck=i=>v.p[i*3+1]>1.40&&Math.abs(v.p[i*3])<.10;
  const level=(c,b)=>{const q=groups(b).flatMap((t,i)=>b<2&&i===5?[[...cut(part(t,neck),NECK,['LockBorder'],UVW,.3),...cut(part(t,i=>!neck(i)),c[i],['LockBorder'],UVW,NW)]]:[cut(t,c[i],b<4&&i===5?['LockBorder']:[],i===5?1.5:.5)]);return q.flatMap(x=>[...x])};
  const near=level([2600,700,1e9,1e9,1500,CL,900],1),mid=level([800,160,1e9,170,700,1750,240],2),low=level([170,50,1e9,24,120,480,0],4);
  const g0=pack(v,near),g1=pack(v,[...mid,...low]);
  const nb=gzipSync(write(g0),{level:9});writeFileSync(W+id+'.bin',nb);
  const fb=write(g1);far.push(fb);who.push({id,name:id,f:r.sex==='f',age:r.age,stature:r.stature,build:r.build,height:r.height,eyes:r.eyes,cloth:r.cloth,dye:r.dye,...(r.pupil?{pupil:1}:{}),...GA[id],near:[g0.n,g0.I.length],far:[fo,g1.n,mid.length,low.length]});fo+=fb.length;
  console.log(id,'near',near.length/3,g0.n,nb.length,'mid',mid.length/3,'low',low.length/3,g1.n,fb.length);
  for(const e of ['.webp','_n.jpg','_near.webp','_near_n.jpg'])if(existsSync(R+id+e))copyFileSync(R+id+e,W+id+e);
}
const mo=readFileSync(R+'motion.bin'),mj=JSON.parse(readFileSync(R+'motion.json'));
const h={who,bones:22,parents:mj.parents,sets:mj.sets},hb=Buffer.from(JSON.stringify(h)),len=Buffer.alloc(8);len.writeUInt32LE(hb.length,0);len.writeUInt32LE(mo.length,4);
const all=gzipSync(Buffer.concat([len,hb,mo,...far]),{level:9});writeFileSync(W+'folk.bin',all);console.log('folk.bin',all.length,'json',hb.length);
