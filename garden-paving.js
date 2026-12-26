// The balcony photograph shows roughly eleven square tiles between
// the gate hinges. Allow for a 300 mm pitch, including the joint.
import {DataTexture,RepeatWrapping,SRGBColorSpace,LinearMipmapLinearFilter,
  LinearFilter,MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

const cells=16,texels=48,span=cells*texels;
// One UV unit still covers eight tiles on the other Lüyi driveways.
export const courtRepeat=.30*8;

export function gardenPaving(rng){
  const random=rng(28914),pixels=new Uint8ClampedArray(span*span*4);

  // Overlapping bands of stone grain. Sample each tile independently
  // so the colour veins break at the cut edges.
  function grain(n){
    const tones=new Float32Array((n+1)*(n+1));
    for(let i=0;i<tones.length;i++)tones[i]=random()*2-1;
    return (x,y)=>{
      const u=x*n/texels,v=y*n/texels,i=u|0,j=v|0,k=i+(n+1)*j;
      const a=u-i,b=v-j;
      return (1-b)*((1-a)*tones[k]+a*tones[k+1])+b*((1-a)*tones[k+n+1]+a*tones[k+n+2]);
    };
  }
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
    const bed=grain(3),vein=grain(8),sand=grain(21);
    const base=186+22*(random()+random()-1),rose=(random()-.5)*12;
    for(let y=0;y<texels;y++)for(let x=0;x<texels;x++){
      const k=((j*texels+y)*span+i*texels+x)*4;
      const dx=Math.min(x,texels-x),dy=Math.min(y,texels-y);
      const edge=Math.min(dx,dy),fine=sand(x,y);
      // Grey-tan grout, a tiny broken bevel and dirt retained against
      // the joint. One texel of grout is about 6 mm in the courtyard.
      if(edge===0){
        const tone=121+fine*15+random()*14;
        pixels[k]=tone+15;pixels[k+1]=tone;pixels[k+2]=tone-9;
      }else{
        const chip=edge===1&&(random()<.075||dx===dy);
        const rim=edge===1?(chip?-37:x===1||y===1?12:-17):0;
        const cloud=bed(x,y);
        const tone=base+cloud*16+vein(x,y)*12+fine*12+
          (random()-.5)*25+rim-Math.max(0,5-edge)*2.6;
        pixels[k]=tone+33+rose+cloud*3;
        pixels[k+1]=tone;
        pixels[k+2]=tone-20+rose*.58;
      }
      pixels[k+3]=255;
    }
  }
  const map=new DataTexture(new Uint8Array(pixels.buffer),span,span);
  map.colorSpace=SRGBColorSpace;
  map.wrapS=map.wrapT=RepeatWrapping;
  map.repeat.set(8/cells,8/cells);
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;
  return new MeshStandardMaterial({map,roughness:.77,vertexColors:true,side:DoubleSide});
}
