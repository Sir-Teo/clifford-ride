// dog.mjs : two levels are not needed at this size. -> models/folk/dog.bin
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;
const R=process.env.FOLK_WORK+'/out/',W=new URL('../../',import.meta.url).pathname+'models/folk/';
const b=readFileSync(R+'dog.raw'),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),[n,t]=new Uint32Array(ab,0,2);let o=8;const f=k=>{const a=new Float32Array(ab,o,n*k);o+=n*k*4;return a};
const p=f(3),nn=f(3),u=f(2),l=f(4),T=new Uint32Array(ab,o,t*3);
const [I]=S.simplify(T,p,3,1500*3,.03),map=new Map(),order=[];for(const i of I)if(!map.has(i)){map.set(i,order.length);order.push(i)}
const m=order.length,out=new Float32Array(m*12);order.forEach((i,k)=>{for(let a=0;a<3;a++){out[k*12+a]=p[i*3+a];out[k*12+3+a]=nn[i*3+a]}for(let a=0;a<2;a++)out[k*12+6+a]=u[i*2+a];for(let a=0;a<4;a++)out[k*12+8+a]=l[i*4+a]});
// 14 bits are plenty for a dog.
const q=Int16Array.from(out,v=>Math.round(v*8000)),file=gzipSync(Buffer.concat([Buffer.from(new Uint32Array([m,I.length]).buffer),Buffer.from(q.buffer),Buffer.from(Uint16Array.from(I,i=>map.get(i)).buffer)]),{level:9});
writeFileSync(W+'dog.bin',file);copyFileSync(R+'dog.webp',W+'dog.webp');console.log('dog',I.length/3,m,file.length);
