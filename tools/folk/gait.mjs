// Measures how each figure's own shoes meet the ground. -> out/gaits.json
import {writeFileSync} from 'node:fs';
const W='../../';
const T=await import(W+'lib/three.module.min.js'),{crowd}=await import(W+'tests/folk-kit.mjs');
const {folk,restore}=await crowd();restore();
const im=folk.who[0].lod[0].m.customDepthMaterial.userData.bones.image,h=T.DataUtils.fromHalfFloat,out={};
for(const w of folk.who){
  const g=w.lod[0].m.geometry,a=g.attributes,shoe=[...new Set(g.index.array)].filter(i=>a.position.getY(i)<.05),col=w.f?66:0;
  const at=(i,row)=>{let Y=0,Z=0;for(let k=0;k<4;k++){const q=a.sw.array[4*i+k]/255;if(q<.004)continue;const o=(row*im.width+col+a.sj.array[4*i+k]*3+1)*4,d=im.data,x=a.position.getX(i),y=a.position.getY(i),z=a.position.getZ(i);Y+=q*(h(d[o])*x+h(d[o+1])*y+h(d[o+2])*z+h(d[o+3]));Z+=q*(h(d[o+4])*x+h(d[o+5])*y+h(d[o+6])*z+h(d[o+7]))}return [Y,Z]};
  const gaits={};
  for(const n of ['walk','stroll','slow','brisk','old','heavy','pockets','behind']){const [s,c]=w.clips[n],travel=[],height=[];for(let f=0;f<c;f++){const all=shoe.map(i=>{const p=at(i,s+f),q=at(i,s+f+1);return [a.sj.array[4*i]<18,(p[0]+q[0])/2,p[1]-q[1],p[0]]});const low=[true,false].map(k=>Math.min(...all.filter(v=>v[0]===k).map(v=>v[1]))),go=k=>{const q=all.filter(v=>v[0]===k&&v[1]<low[k?0:1]+.012);return q.reduce((x,v)=>x+v[2],0)/q.length},side=n==='old'?go(true)>go(false):low[0]<low[1],on=all.filter(v=>v[0]===side&&v[1]<low[side?0:1]+.012);travel.push(Math.round(on.reduce((x,v)=>x+v[2],0)/on.length*1000));height.push(Math.round(Math.min(...all.map(v=>v[3]))*1000))}travel.forEach((v,i)=>{if(v<20)travel[i]=Math.round((travel.at(i-1)+travel[(i+1)%c])/2)});gaits[n]={travel,height,step:+(travel.reduce((x,y)=>x+y)/1000).toFixed(3)}}
  const [s,c]=w.clips.idle;let low=0;for(let f=0;f<c;f+=4)low+=Math.min(...shoe.map(i=>at(i,s+f)[0]))/Math.ceil(c/4);
  out[w.id]={gaits,sole:+low.toFixed(4)};console.log(w.id,low.toFixed(3),Object.values(gaits).map(x=>x.step).join(' '));
}
writeFileSync(process.env.FOLK_WORK+'/out/gaits.json',JSON.stringify(out));
