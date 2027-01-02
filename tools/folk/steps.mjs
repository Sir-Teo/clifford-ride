// steps.mjs: the two walking and standing clips of each skeleton, cut out of
// folk.bin for the person being played, with the eye centres and mesh sizes.
import {readFileSync,writeFileSync} from 'node:fs';import {gzipSync,gunzipSync} from 'node:zlib';
const W=new URL('../../models/folk/',import.meta.url).pathname;
const b=gunzipSync(readFileSync(W+'folk.bin')),a=b.readUInt32LE(0),h=JSON.parse(b.subarray(8,8+a));let at=8+a;const parts=[],sets={},S=3+22*4,rows=66;
for(const s of ['m','f']){const n=h.sets[s].rows,c=n*S,q=new Int16Array(c);let k=at;for(let j=0;j<S;j++)for(let i=0,l=0;i<n;i++,k++){l+=b[k]|b[k+c]<<8;q[i*S+j]=l}at+=c*2;
  const m=rows*S,o=Buffer.alloc(m*2);k=0;for(let j=0;j<S;j++)for(let i=0,l=0;i<rows;i++,k++){const d=q[i*S+j]-l;l=q[i*S+j];o[k]=d&255;o[k+m]=d>>8&255}
  parts.push(o);const {walk,idle}=h.sets[s].clips;sets[s]={rows,joints:h.sets[s].joints,clips:{walk,idle},gaits:{walk:h.sets[s].gaits.walk}}}
const who=Object.fromEntries(h.who.map(w=>[w.id,{near:w.near,eyes:w.eyes,walk:(w.gaits??h.sets[w.f?'f':'m'].gaits).walk}]));
const mo=Buffer.concat(parts),hb=Buffer.from(JSON.stringify({bones:22,parents:h.parents,sets,who})),len=Buffer.alloc(8);len.writeUInt32LE(hb.length,0);len.writeUInt32LE(mo.length,4);
const z=gzipSync(Buffer.concat([len,hb,mo]),{level:9});writeFileSync(W+'steps.bin',z);console.log('steps.bin',z.length);
