// A plank is sampled along its grain. Different rows start on different
// boards, so joints, knots and weather marks never run across the pier.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
  MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

export function deckMaterial(rng){
  const width=512,height=256,data=new Uint8Array(width*height*4);
  const r=rng(7937);
  for(let j=0;j<8;j++){
    const centre=60+390*r(),row=7+17*r(),tint=.86+.12*r(),phase=r()*8;
    for(let y=0;y<32;y++){
      const stripe=r()*.054;
      for(let x=0;x<width;x++){
        const u=x/width*Math.PI*2;
        const d=Math.hypot((x-centre)*.41,y-row);
        const knot=Math.exp(-d*.13);
        const fiber=y+.6*Math.sin(u*2+phase)+.5*Math.cos(5*u+phase)+6*knot;
        const grain=.05*Math.cos(fiber*1.6+Math.sin(4*u))+.038*Math.sin(fiber*3.8+phase);
        const seam=y===0?.24:y===1?1.12:y===31?.78:1;
        const l=tint*seam*(.93+grain+stripe-.58*knot+.13*knot*Math.cos(d*3)+(r()-.5)*.12);
        const k=4*((32*j+y)*width+x);
        for(let c=0;c<3;c++)data[k+c]=Math.min(255,Math.round(l*255));
        data[k+3]=255;
      }
    }
  }
  const map=new DataTexture(data,width,height);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
  return new MeshStandardMaterial({map,side:DoubleSide,roughness:.84,vertexColors:true});
}
