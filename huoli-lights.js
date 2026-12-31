import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';

// Pool lights use the same dusk clock as the gate. Shade only these
// purpose-made material batches, leaving the main estate paving alone.
export function huoliLamps({mats,night}){
  if(!night||!mats?.white)return 'white';
  if(!mats.huoliLamp){
    const m=mats.huoliLamp=mats.white.clone();
    m.emissive.set(0xffd49a);
    m.emissiveIntensity=0;
    night.push([m,1.34]);
  }
  return 'huoliLamp';
}

export function receivers(e,source,name,lamps,gain){
  const {mats,night,buf}=e;
  if(!night||!mats?.[source])return {batch:(x,z)=>buf(source,x,z),bake(){}};
  const original=mats[source],m=mats[name]=original.clone();
  m.onBeforeCompile=original.onBeforeCompile;
  m.customProgramCacheKey=original.customProgramCacheKey;
  gardenReceiver(m,night,gain);
  const parts=new Set();
  return {batch(x,z){
    const b=buf(name,x,z);
    parts.add(b);
    return b;
  },bake(){
    for(const b of parts)bakeGardenLight(b,lamps);
  }};
}
