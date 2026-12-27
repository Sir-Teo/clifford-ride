// The compact home sheet already has both colour and emissive canvases.
// These two post lights occupy the gate piers either side of the cut-out.
import {wallSeed} from './architecture.js';

const left=8,right=88,y=34;
export const lampUV=[left/512,1-y/512];

// Each gate keeps a stable brightness and one of four switch states in
// the unused vertex alpha. Opposite jambs of the same portico agree.
export function lampID(x,z,paired=false){
  const seed=wallSeed(Math.round(x*100),Math.round(z*100));
  const on=seed%100<(paired?55:43);
  return (seed&65532)+(on?(paired?3:1+(seed&1)):0);
}

function lantern(g,mask,x,y){
  const box=(ctx,w,h,c)=>{
    ctx.fillStyle=c;ctx.fillRect(x-w/2,y-h/2,w,h);
  };
  box(g,9,16,'#383430');
  box(g,6,12,'#fff0cc');
  // A faint fringe under the cap and down the cream tile. The mask is
  // half resolution. Leave enough bright pixels for distant mip levels.
  box(mask,15,34,'#222');
  box(mask,12,24,'#383838');
  box(mask,9,16,'#171717');
  box(mask,6,12,'#fff');
}

export function gateLights(g,mask){
  lantern(g,mask,left,y);lantern(g,mask,right,y);
}

export function porchLight(g,mask){
  lantern(g,mask,14,43);
}

// Home UVs below the frontage strip use the original 4 x 4 bays, with
// a single timber door at column 1 on the ground floor.
export const fixtureLight=`
  bool gate=vMapUv.y>.75&&vMapUv.x<.1875;
  bool porch=vMapUv.y<.1875&&vMapUv.x>=.25&&vMapUv.x<.5;
  if(gate||porch){
    float switches=mod(id,4.);
    bool on=gate?(switches==3.||switches==(vMapUv.x<.09375?1.:2.)):chance.x>.72;
    float power=on?(.72+.55*fract(id*.001934)):0.;
    totalEmissiveRadiance*=vec3(1.,.64,.315)*power;
  }
`;
