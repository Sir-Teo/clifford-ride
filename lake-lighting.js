// Recessed under the cornice between each pair of columns. The western
// lookout shares these positions with the light baked onto its floor.
import {landingLights} from './lake-landing.js';
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';

function ring(x,y,z,r,n,offset=0){
  return Array.from({length:n},(_,i)=>{
    const a=(i+offset)*Math.PI*2/n;
    return [x+r*Math.cos(a),y,z+r*Math.sin(a)];
  });
}
// World x, z and height above water of the two fabric peaks.
export const sailMasts=[[382,804.4,7.72],[382,809.65,6.6]];
export const westLights=level=>ring(283,level+3.85,768,2.82,8);
export {landingLights};

// Use separate opaque batches for the white columns and stone. Both
// renderers use the same locations, material maps and light levels.
export function lightShelters(site,level,draw){
  const {night,mats,buf,cyl}=site;
  if(!night||!mats.white)return draw(site);
  const white=mats.lakeIvory=mats.white.clone();
  const plaster=mats.lakeStone=mats.plain.clone();
  plaster.onBeforeCompile=mats.plain.onBeforeCompile;
  plaster.customProgramCacheKey=mats.plain.customProgramCacheKey;
  const glass=mats.lakeDownlight=mats.white.clone();
  glass.emissive.set(0xffdcaa);
  glass.emissiveIntensity=0;
  night.push([glass,1.62]);
  const local=fn=>(m,...args)=>fn(m==='white'?'lakeIvory':m==='plain'?'lakeStone':m,...args);
  draw({...site,cyl:local(cyl),box:local(site.box),beam:local(site.beam)});

  const west=westLights(level),east=landingLights(level);
  for(const [x,y,z] of [...west,...east]){
    cyl('metal',x,y-.015,z,.163,.048,'#64523c',12);
    cyl('lakeDownlight',x,y-.028,z,.124,.019,'#fff4da',12);
  }
  // The translucent fabric picks up light from the masts under each peak.
  const sail=[];
  for(const [x,z] of sailMasts){
    cyl('lakeDownlight',x,level+3.78,z,.245,.084,'#f9e7d6',16);
    sail.push(...ring(x,level+3.82,z,1.28,5));
  }
  for(const name of ['lakeIvory','lakeStone']){
    bakeGardenLight(buf(name,283,768),[...west,...sail]);
    bakeGardenLight(buf(name,562,795),east);
  }
  const cloth=mats.lakeCloth=mats.white.clone();
  bakeGardenLight(buf('lakeCloth',384,803),sail);
  gardenReceiver(white,night,.88);
  gardenReceiver(plaster,night,.68);
  gardenReceiver(cloth,night,.79);
}
