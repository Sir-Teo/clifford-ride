import {DataTexture,PlaneGeometry,MeshBasicMaterial,LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';

// Indirect contact under parked vehicles, even when the sun is hidden.
// This layer inherits the fitted wheel plane. Fade out before the body
// ends so there is no straight strip under either bumper.
export function parkingShade(){
  const w=96,h=192,p=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((i+.5)/w-.5)*3.08,z=Math.abs((j+.5)/h-.5)*5.9;
    const floor=Math.exp(-((x/.998)**3+(z/2.09)**4));
    const tyres=Math.exp(-(((x-.79)/.246)**2+((z-1.38)/.356)**2));
    const feather=Math.min(1,Math.max(0,(1.51-x)*3.5),Math.max(0,(2.9-z)*2.8));
    p[(i+w*j)*4+3]=Math.round(255*feather*(.51*floor+.43*tyres));
  }
  const map=new DataTexture(p,w,h);
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const plane=new PlaneGeometry(3.08,5.9).rotateX(-Math.PI/2).translate(0,.026,0);
  const shade=new MeshBasicMaterial({map,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  return [plane,shade];
}
