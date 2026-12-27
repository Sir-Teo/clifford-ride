import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

// The night photograph shows warm bands below the arch, on the sides of
// the portal and at the roof. Only the stone of the two entrances uses
// this material. All positions are static, in the survey coordinate frame.
export function litHospital(site){
  const {mats,night}=site;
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
      totalEmissiveRadiance*=diffuseColor.rgb*(below*ceiling+.65*pier+.51*crest+.29*eave+.42*upper);
    `);
  };
  // Retain small details in the common trim batches. Large pieces and
  // panels use the same stone finish, including the edges of the canopy.
  const box=(m,x,y,z,w,h,d,...rest)=>site.box(
    (m==='plain'||m==='white')&&Math.max(w*h,w*d,h*d)>3.3?'clinicStone':m,
    x,y,z,w,h,d,...rest);
  const buf=(m,x,z)=>site.buf(m==='plain'?'clinicStone':m,x,z);
  return {...site,box,buf};
}
