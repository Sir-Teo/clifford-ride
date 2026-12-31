// Floodlight spill is smooth over several metres. Bake it onto the existing
// 3 m surface grid, using each actual mast instead of extra dynamic lights.
import {BufferAttribute} from './lib/three.module.min.js';

export function courtLevel(x,z,masts,height){
  let energy=0;
  for(const [u,v] of masts){
    const d2=((x-u)**2+(z-v)**2)/(height*height);
    // A bank of luminaires is aimed out at the far playing lines. The
    // widest beams overlap in midfield and soften the falloff at the edge.
    energy+=(.34+.66*Math.min(1,d2))*(1+.31*d2)**-1.5;
  }
  return 1-Math.exp(-energy*.86);
}

export function lightCourt(surface,night,masts,height,strength){
  if(!surface?.material||!night)return;
  const {geometry,material}=surface,p=geometry.attributes.position;
  const levels=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++)
    levels[i]=Math.round(255*courtLevel(p.getX(i),p.getZ(i),masts,height));
  geometry.setAttribute('courtBeam',new BufferAttribute(levels,1,true));
  // Keep the paint, worn areas and existing lawn cutouts. The standard
  // emissive uniform follows the game's day, sunset and night transitions.
  material.emissive.set(0xfff8ef);
  material.emissiveIntensity=0;
  night.push([material,strength]);
  const prepare=material.onBeforeCompile;
  const hasKey=Object.hasOwn(material,'customProgramCacheKey');
  const key=hasKey?material.customProgramCacheKey():Object.hasOwn(material,'onBeforeCompile')?material.customProgramCacheKey():'stock';
  material.onBeforeCompile=(s,r)=>{
    prepare.call(material,s,r);
    s.vertexShader='attribute float courtBeam; varying float vCourtBeam;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvCourtBeam=courtBeam;');
    s.fragmentShader='varying float vCourtBeam;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vCourtBeam*diffuseColor.rgb;');
  };
  material.customProgramCacheKey=()=>key+'-court-beam';
}
