// Select the outboard portion of each actual light cluster. The tail
// lenses on the long saloon span 30 cm, those on the SUV only 9 cm.
import * as T from './lib/three.module.min.js';

export function turnLenses(mesh){
  const g=mesh.geometry,{position:p,kind}=g.attributes;
  const cut=[.64,.64];
  if(kind){
    const low=[Infinity,Infinity],high=[0,0];
    // A repeater behind the front arch on the compact car is farther
    // outboard than its main lamps. It can blink, but must not set the cut.
    let nose=0;
    for(let i=0;i<p.count;i++)nose=Math.max(nose,p.getZ(i));
    for(let i=0;i<p.count;i++)if(kind.getX(i)===2&&
        (p.getZ(i)<0||p.getZ(i)>nose-.55)){
      const end=+(p.getZ(i)<0),x=Math.abs(p.getX(i));
      low[end]=Math.min(low[end],x);
      high[end]=Math.max(high[end],x);
    }
    for(let i=0;i<2;i++)if(high[i]>low[i])
      cut[i]=high[i]-.43*(high[i]-low[i]);
  }
  const a=new T.InstancedBufferAttribute(new Float32Array(mesh.count*3),3);
  a.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<mesh.count;i++)a.setXYZ(i,0,...cut);
  g.setAttribute('turn',a);
}
