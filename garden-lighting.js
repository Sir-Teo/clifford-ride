// Bake low garden lighting in world space. Only use on dedicated opaque Buf
// batches, where the fourth colour component is free (no window/room IDs).
export function bakeGardenLight(batch,sources,first=0){
  const {P,N,C,nv}=batch;
  for(let i=first;i<nv;i++){
    const p=3*i,n=4*i;
    let light=0;
    // Visit every source for every vertex without unpacking an iterator per pair.
    for(let j=0;j<sources.length;j++){
      const a=sources[j],dx=a[0]-P[p],dy=a[1]-P[p+1],dz=a[2]-P[p+2],r2=dx*dx+dy*dy+dz*dz;
      if(r2>=36)continue;
      const facing=(N[n]*dx+N[n+1]*dy+N[n+2]*dz)/(127*Math.sqrt(r2+.04));
      // Frosted glass softens the grazing angle, with a little bounce from
      // the pavement. Taper to zero at six metres, including at cell edges.
      light+=(.32+.68*Math.max(0,facing))*(1-r2/36)**2/(1+.78*r2);
    }
    C[n+3]=Math.round(65535*Math.min(1,light));
  }
}

export function gardenReceiver(material,night,strength){
  const prepare=material.onBeforeCompile;
  const hasKey=Object.hasOwn(material,'customProgramCacheKey');
  const base=hasKey?material.customProgramCacheKey():Object.hasOwn(material,'onBeforeCompile')?material.customProgramCacheKey():'stock';
  material.emissive.set(0xffcc87);
  material.emissiveIntensity=0;
  night.push([material,strength]);
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       totalEmissiveRadiance*=vColor.a*diffuseColor.rgb;
       diffuseColor.a=opacity;`);
  };
  material.customProgramCacheKey=()=>base+'-garden-light';
}
