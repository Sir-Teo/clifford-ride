// The three adjoining estates use the same 40 mm square mosaic. Keep
// bquTile as the shared buffer key, including for the E区 row houses.
import {DoubleSide,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';

export function terraceMosaic({mats,cv,tx,rng,weather}){
  if(mats.bquTile)return 'bquTile';
  if(!cv||!tx)return 'plain';
  const [canvas,g]=cv(512,512),r=rng(94653);
  // Bake the grout, slight bevel and rain marks once. Soft, elongated
  // runs wrap in both axes so they leave no seam at the 2.56 m repeat.
  const runs=Array.from({length:17},()=>[r()*64,r()*64,1+r()*3,5+r()*18]);
  const falloff=(d,w)=>Math.max(0,1-Math.min(d,64-d)/w);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    let stain=0;
    for(const [x,y,w,h] of runs)
      stain+=falloff(Math.abs(i-x),w)*falloff(Math.abs(j-y),h);
    const u=i*8,v=j*8,age=Math.min(1,stain);
    const mortar=Math.round(96+r()*18-18*age);
    g.fillStyle='rgb('+mortar+','+mortar+','+(mortar-6)+')';
    g.fillRect(u,v,8,8);
    const t=Math.round((r()<.002?165:241)+r()*13-age*9);
    g.fillStyle='rgb('+t+','+t+','+(t-2)+')';
    g.fillRect(u,v,6.75+r()*.25,6.75+r()*.25);
    g.fillStyle='rgba(255,255,252,.36)';
    g.fillRect(u,v,6.7,1);
  }
  const map=tx(canvas);
  map.wrapS=map.wrapT=RepeatWrapping;
  mats.bquTile=new MeshStandardMaterial({map,vertexColors:true,roughness:.77,side:DoubleSide});
  // The 40 mm grout repeats. Larger runoff and stains follow the building
  // in world space and continue around projecting corners and arch segments.
  if(weather){
    weather(mats.bquTile,1);
    mats.bquTile.customProgramCacheKey=()=>'terrace-runoff';
  }
  return 'bquTile';
}

// Shift freshly generated UVs by whole tiles per home. The joints stay
// aligned through the arch segments without repeating the same worn tiles.
export function offsetMosaic(uv,seed){
  const u=(seed&63)/64,v=((seed>>>6)&63)/64;
  for(const p of uv){p[0]+=u;p[1]+=v}
}
