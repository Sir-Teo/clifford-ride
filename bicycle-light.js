import {DataTexture,LinearFilter} from './lib/three.module.min.js';

// The light is 1 m above the road. With the optical axis pitched down by
// atan(1.2 / 10.9), v=.60 is approximately horizontal in the projection.
// Soften the top of the beam below that line to avoid illuminating a
// whole bus at eye level. Keep a wider, dimmer pool at the front tyre.
export function bicycleBeam(){
  const w=64,h=64,texels=new Uint8Array(w*h*4);
  const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((i+.5)/w-.5),v=(j+.5)/h;
    const cutoff=smooth((.59-v-.16*x*x)/.087);
    const spread=1-.62*smooth((x-.08)/.32);
    const power=.009+cutoff*spread*(.53+.46*smooth((v-.13)/.31));
    const start=(j*w+i)*4;
    texels.fill(Math.round(255*power),start,start+3);
    texels[start+3]=255;
  }
  const map=new DataTexture(texels,w,h);
  map.minFilter=map.magFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}
