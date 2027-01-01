// A plank is sampled along its grain. Different rows start on different
// boards, so joints, knots and weather marks never run across the pier.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
  MeshStandardMaterial,RedFormat} from './lib/three.module.min.js';

export function deckMaterial(rng){
  const width=512,height=256,data=new Uint8Array(width*height);
  const bend=new Float64Array(width),wave=new Float64Array(width);
  const r=rng(7937);
  for(let j=0;j<8;j++){
    const centre=60+390*r(),row=7+17*r(),tint=.86+.12*r(),phase=r()*8;
    for(let x=0;x<width;x++){
      const u=x/width*Math.PI*2;
      bend[x]=.6*Math.sin(u*2+phase)+.5*Math.cos(5*u+phase);
      wave[x]=Math.sin(4*u);
    }
    for(let y=0;y<32;y++){
      const stripe=r()*.054;
      for(let x=0;x<width;x++){
        const d=Math.hypot((x-centre)*.41,y-row);
        const knot=Math.exp(-d*.13);
        const fiber=y+bend[x]+6*knot;
        const grain=.05*Math.cos(fiber*1.6+wave[x])+.038*Math.sin(fiber*3.8+phase);
        const seam=y===0?.24:y===1?1.12:y===31?.78:1;
        const l=tint*seam*(.93+grain+stripe-.58*knot+.13*knot*Math.cos(d*3)+(r()-.5)*.12);
        data[(32*j+y)*width+x]=Math.min(255,Math.round(l*255));
      }
    }
  }
  const map=new DataTexture(data,width,height,RedFormat);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
  const material=new MeshStandardMaterial({map,roughness:.84,vertexColors:true});
  // Grain modulates all three plank colours. Alpha carries the night lighting.
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb*=texture2D(map,vMapUv).rrr;');
  };
  return material;
}
