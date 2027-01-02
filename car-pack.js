// Reads the vehicle pack. Each car holds the corners that exist once, such
// as the plates and the cabin, then the left half of everything else. The
// right half is the same with x reversed.
import {electric} from './car-mix.js';
import {BufferAttribute,BufferGeometry} from './lib/three.module.min.js';

export function carLevels(buffer,g,ev=false){
  const q=new Uint16Array(buffer,...g.p),n8=new Int8Array(buffer,...g.nn),t=new Uint16Array(buffer,...g.u);
  const once=g.once??g.n,pair=g.n-once,n=g.n+pair;
  const p=new Float32Array(3*n),normal=new Int8Array(4*n),uv=new Uint16Array(2*n),kind=new Float32Array(n);
  for(let i=0;i<n;i++){
    const j=i<g.n?i:i-pair,side=i<g.n?1:-1;
    for(let k=0;k<3;k++){
      const v=g.mn[k]+q[4*j+k]/65535*g.s[k];
      p[3*i+k]=k?v:side*v;
      normal[4*i+k]=k?n8[4*j+k]:side*n8[4*j];
    }
    uv[2*i]=t[2*j];uv[2*i+1]=t[2*j+1];
    kind[i]=n8[4*j+3]+(once<g.n?q[4*j+3]/65536:0);
  }
  // Plates on electric bodies are half a step apart, and always green.
  if(ev)for(let i=0;i<n;i++)if(kind[i]===4)kind[i]=4.5;
  const shared={position:new BufferAttribute(p,3),normal:new BufferAttribute(normal,4,true),
    uv:new BufferAttribute(uv,2,true),kind:new BufferAttribute(kind,1)};
  const levels=g.lod.map(([offset,length,single=length])=>{
    const src=new Uint16Array(buffer,offset,length),index=new Uint16Array(2*length-single);
    index.set(src);
    for(let i=single,k=length;i<length;i+=3,k+=3){
      index[k]=src[i]+pair;index[k+1]=src[i+2]+pair;index[k+2]=src[i+1]+pair;
    }
    const geometry=new BufferGeometry();
    for(const name in shared)geometry.setAttribute(name,shared[name]);
    return geometry.setIndex(new BufferAttribute(index,1));
  });
  if(g.panes){
    // The close body's windows again, to be blended over its cabin.
    const src=levels[0].index.array,[,length,single]=g.lod[0],half=length-single,panes=g.panes;
    const index=new Uint16Array(2*panes);
    index.set(src.subarray(single+half-panes,single+half));
    index.set(src.subarray(single+2*half-panes),panes);
    const glass=new BufferGeometry();
    for(const name in shared)glass.setAttribute(name,shared[name]);
    levels.glass=glass.setIndex(new BufferAttribute(index,1));
    // The driver heads the list, and a parked car starts after them.
    levels.seated=levels[0];
    levels[0]=new BufferGeometry();
    for(const name in shared)levels[0].setAttribute(name,shared[name]);
    levels[0].setIndex(new BufferAttribute(src.subarray(g.driver),1));
  }
  return levels;
}

// The pack as it is checked in: a JSON head with the buffer in base64.
export function readCars({head,data}){
  const s=atob(data),b=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
  return head.cars.map(({name,geo},k)=>({name,levels:carLevels(b.buffer,geo,electric[k])}));
}
