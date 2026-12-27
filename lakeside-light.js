import {DataTexture,LinearFilter} from './lib/three.module.min.js';
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {gatePoint,campusFloor as base,angle} from './lakeside-site.js';

// Accumulate the glow of each lamp once at load time. The ground patch
// has regular UVs across (683,689) to (731,743) and north at the top.
export function courtMap(lamps,ground){
  const width=192,height=216;
  const data=new Uint8Array(width*height*4);
  for(const [x,Y,z] of lamps){
    const X=4*(x-683),Z=4*(743-z),h=Math.max(1.6,Y-ground(x,z));
    for(let i=Math.max(0,Math.floor(X)-27);i<Math.min(width,X+28);i++)
      for(let j=Math.max(0,Math.floor(Z)-27);j<Math.min(height,Z+28);j++){
        const r2=((i+.5-X)**2+(j+.5-Z)**2)/16;
        if(r2>=44)continue;
        const k=4*(j*width+i);
        const level=Math.min(255,data[k]+Math.round(1152*h*(1-r2/44)**2/(h*h+r2)**1.5));
        data.set([level,level,level,255],k);
      }
  }
  const map=new DataTexture(data,width,height);
  map.minFilter=map.magFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}
export function schoolLights(W,court){
  const {mats,night,cyl,box,ground,buf}=W;
  const lamps=[];
  const lantern=(x,z,y)=>{
    cyl('metal',x,y,z,.041,2.39,'#373833',10);
    cyl('metal',x,y,z,.094,.32,'#49463d',10,.068);
    cyl('metal',x,y+2.26,z,.059,.135,'#363330',10,.164);
    for(let i=0;i<6;i++){
      const r=t=>.178*Math.sqrt(1-(.96*(t/3-1))**2);
      cyl('schoolLamp',x,y+2.395+.058*i,z,r(i),.059,'#fff5d1',12,r(i+1));
    }
    cyl('metal',x,y+2.664,z,.189,.113,'#423934',12,.034);
    lamps.push([x,y+2.54,z]);
  };
  for(const [x,z] of [[718.62,704.28],[719.67,711.39],[719.64,722.42],[715.63,726.46],
    [708.19,698.69],[697.86,701.25]])lantern(x,z,ground(x,z)+.055);
  for(const z of [715.79,718.21])lamps.push([722.23,base+2.88,z]);
  const y=ground(...gatePoint(0,0))+.102;
  for(const u of [-2.45,0,2.45]){
    const [x,z]=gatePoint(u,.21);
    box('schoolLamp',x,y+3.594,z,.59,.045,.186,'#fff3d8',angle);
    lamps.push([x,y+3.45,z]);
  }
  // Reflected warm light behind the security booth and the transom.
  const [x,z]=gatePoint(-5.66,1.066);
  box('schoolLamp',x,y+2.36,z,1.25,.083,.032,'#ffdd9f',angle);
  lamps.push([x,y+2.32,z]);
  for(const z of [715.1,716,716.9,717.8,718.7]){
    box('schoolLamp',727.933,base+2.11,z,.024,.46,.782,'#fde9c8');
    lamps.push([727.51,base+2.19,z]);
  }
  if(court?.material){
    const m=court.material,original=m.onBeforeCompile,cache=m.customProgramCacheKey();
    m.emissiveMap=courtMap(lamps,ground);
    m.emissive.set(0xffd996);
    m.emissiveIntensity=0;
    night.push([m,.54]);
    m.onBeforeCompile=(shader,renderer)=>{
      original.call(m,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
    };
    m.customProgramCacheKey=()=>cache+'-school-court';
  }
  for(const [key,gain] of [['schoolBrick',1.41],['schoolTile',1.12]]){
    bakeGardenLight(buf(key,714,702),lamps);
    gardenReceiver(mats[key],night,gain);
  }
}
