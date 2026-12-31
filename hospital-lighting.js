import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

// The night photograph shows warm bands below the arch, on the sides of
// the portal and at the roof. Only the stone of the two entrances uses
// this material. All positions are static, in the survey coordinate frame.
export function litHospital(site){
  const {mats,night}=site;
  // Keep the high blue-green transoms cool above the warm lobby doors.
  // Both maps exist already. Reuse the hall painted for the south side
  // at door height only, with its own exposure under the north canopies.
  const transom=mats.clinicTransom=mats.foyer.clone();
  transom.emissiveMap=transom.map;
  transom.emissive.set('#b7d4c5');
  night.push([transom,.231]);
  if(mats.clinicDoors){
    const lobby=mats.clinicNorth=mats.clinicDoors.clone();
    lobby.emissive.set('#ffc480');
    night.push([lobby,3.5,.21]);
  }
  if(mats.hedge){
    const topiary=mats.clinicTopiary=mats.hedge.clone();
    topiary.emissiveMap=topiary.map;
    topiary.emissive.set('#f2be79');
    night.push([topiary,.32]);
  }
  const stone=mats.clinicStone=new MeshStandardMaterial({
    map:mats.plain.map,normalMap:mats.plain.normalMap,vertexColors:true,side:DoubleSide,
    roughness:.88,emissive:0xffcf94,emissiveIntensity:0});
  night.push([stone,.62]);
  stone.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 clinicPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nclinicPoint=position;');
    s.fragmentShader='varying vec3 clinicPoint;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      bool eastDoor=clinicPoint.x>-307.;
      vec3 p=clinicPoint-(eastDoor?vec3(-242.35,13.08,-724.65):vec3(-377.7,16.59,-746.2));
      float span=eastDoor?12.38:8.12;
      float offset=abs(p.x);
      float below=1.-smoothstep(5.2,10.6,p.y);
      float ceiling=(1.-smoothstep(7.,13.,offset))*(.48+.55*exp(-.55*abs(p.y-5.2)));
      float pier=exp(-.055*pow(abs(offset-span),2.)-.006*pow(abs(p.y-17.),2.));
      float crest=exp(-.018*offset*offset-.16*pow(abs(p.y-19.6),2.));
      float eave=exp(-.55*abs(p.y-(eastDoor?23.:20.)));
      float upper=exp(-.43*abs(p.y-(eastDoor?98.:76.)));
      float soffit=exp(-1.8*abs(p.y-5.3))*below;
      float tread=eastDoor?exp(-.53*abs(p.z+9.35))*(1.-smoothstep(6.2,7.5,offset)):0.;
      float face=abs(p.z+10.58);
      float planter=eastDoor?exp(-3.8*face-1.3*abs(p.y+.38))*smoothstep(7.6,8.,offset):0.;
      float lamp=cos(4.488*(offset-12.83));
      float warm=below*ceiling+.65*pier+.91*crest+.29*eave+.42*upper;
      warm+=.48*soffit*ceiling+.61*tread+.66*planter*(1.+.75*lamp);
      if(eastDoor){
        // Door light fades across the stair. The piers remain brighter
        // than the recessed wall behind them.
        warm+=.48*below*ceiling*exp(-.45*abs(p.z+2.));
      }
      totalEmissiveRadiance*=diffuseColor.rgb*warm;
    `);
  };
  stone.customProgramCacheKey=()=>'hospital-clinic-stone';
  // Retain small details in the common trim batches. Large pieces and
  // panels use the same stone finish, including the edges of the canopy.
  const box=(m,x,y,z,w,h,d,...rest)=>site.box(
    (m==='plain'||m==='white')&&Math.max(w*h,w*d,h*d)>3.3?'clinicStone':m,
    x,y,z,w,h,d,...rest);
  const buf=(m,x,z)=>site.buf(m==='plain'?'clinicStone':m,x,z);
  return {...site,box,buf};
}
