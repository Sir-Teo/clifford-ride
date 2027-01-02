// Distance from any point of 祈福湖 to its nearest bank, positive in the
// water. The birds steer by it and the water shader reads the same field.
import {DataTexture,LinearFilter,RedFormat} from './lib/three.module.min.js';

export const shoreReach=12,shoreSpan={left:276,north:402,width:312,height:412};
// Kept free of other game modules: world.js reaches this file while loading.
function segmentDistance(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
function inside(ring,x,z){
  let odd=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd;
  }
  return odd;
}
export function shoreDistance(lake){
  const rings=[lake.o,...(lake.h??[])];
  return (x,z)=>{
    let d=Infinity;
    for(const ring of rings)for(let i=0;i<ring.length;i++)
      d=Math.min(d,segmentDistance(x,z,ring[i],ring[(i+1)%ring.length]));
    const wet=inside(lake.o,x,z)&&!(lake.h??[]).some(h=>inside(h,x,z));
    return wet?d:-d;
  };
}
// One byte per 1.2 m cell, 90 KB. Each bank segment visits only its own
// neighbourhood, so open water costs nothing.
const fields=new WeakMap();
export function shoreField(lake,{w=260,h=344}={}){
  if(fields.has(lake.o))return fields.get(lake.o);
  const {left,north,width,height}=shoreSpan,data=new Uint8Array(w*h).fill(255);
  const nearest=new Float32Array(w*h).fill(Infinity),cu=width/w,cv=height/h,pad=shoreReach+2;
  for(const ring of [lake.o,...(lake.h??[])])for(let k=0;k<ring.length;k++){
    const a=ring[k],b=ring[(k+1)%ring.length];
    const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-pad-left)/cu)),i1=Math.min(w-1,Math.ceil((Math.max(a[0],b[0])+pad-left)/cu));
    const j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-pad-north)/cv)),j1=Math.min(h-1,Math.ceil((Math.max(a[1],b[1])+pad-north)/cv));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const d=segmentDistance(left+(i+.5)*cu,north+(j+.5)*cv,a,b);
      if(d<nearest[j*w+i])nearest[j*w+i]=d;
    }
  }
  for(let j=0;j<h;j++){
    // Even-odd crossings of this row, over the outer bank and the island.
    const z=north+(j+.5)*cv,cross=[];
    for(const ring of [lake.o,...(lake.h??[])])for(let k=0;k<ring.length;k++){
      const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length];
      if(b>z!==d>z)cross.push(a+(c-a)*(z-b)/(d-b));
    }
    cross.sort((a,b)=>a-b);
    let k=0;
    for(let i=0;i<w;i++){
    const d=nearest[j*w+i],x=left+(i+.5)*cu;
    while(k<cross.length&&cross[k]<x)k++;
    if(d===Infinity)continue;
    const wet=k%2===1;
    data[j*w+i]=Math.round(255*Math.max(0,Math.min(1,((wet?d:-d)+1)/(shoreReach+1))));
    }
  }
  const at=(i,j)=>data[Math.max(0,Math.min(h-1,j))*w+Math.max(0,Math.min(w-1,i))];
  const field={data,w,h,at(x,z){
    const u=(x-left)/cu-.5,v=(z-north)/cv-.5,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;
    return ((at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t)/255*(shoreReach+1)-1;
  }};
  fields.set(lake.o,field);
  return field;
}
export function shoreTexture(lake){
  const {data,w,h}=shoreField(lake),t=new DataTexture(data,w,h,RedFormat);
  t.minFilter=t.magFilter=LinearFilter;
  t.needsUpdate=true;
  return t;
}
