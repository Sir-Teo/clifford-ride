import {coveredPickup} from './cuiyi-pickup.js';
import {lemonHatch,darkPickup} from './xueyuan-parking.js';
import {xueyuanVan} from './xueyuan-van.js';
import {rackTruck} from './qingyi-flatbed.js';
import {streetProbe} from './street-probe.js';
import {vehiclePlateSheet} from './assets.js';
import {roadster} from './haiqing-roadster.js';
import {gardenSaloon} from './garden-saloon.js';
import * as T from './lib/three.module.min.js';
import {garden4x4} from './garden-4x4.js';
import {glc350} from './glc.js';
import {qx80} from './qx80.js';
import {dropUploadedArray} from './static-storage.js';

// The vehicle root is on the tyre contact plane. Keep the world matrix
// shared with the collision pose and with the distant car silhouettes.
const finishes={
  canvas:[0x777035,.89,0],stripe:[0xc42423,.42,.06],
  rubber:[0x1d2024,.86,0],dark:[0x222429,.54,.18],black:[0x111416,.22,.31],
  alloy:[0xbec3c7,.3,.58],chrome:[0xededeb,.19,.69],brake:[0x737778,.65,.53],
  caliper:[0x45464a,.4,.5],glass:[0x18232e,.155,.39],red:[0xa51124,.24,.25],
  gold:[0xf3b72e,.31,.12],amber:[0xff3b1f,.24,.17],lamp:[0xeef7ff,.24,.1],plate:[0x3477ad,.48,.12],
  white:[0xf3f4ef,.29,.17],greenPlate:[0x79caa0,.43,.14]
};
// The saloon shares the nearest SUV panorama. The sky was left out of the
// captures so that it still comes from the current weather and hour.
function glazing(street,level){
  return shader=>{
    shader.uniforms.streetView={value:street};
    shader.uniforms.streetRow={value:level};
    // The SUV fills the phone frame. Rays through the two ends of a
    // window start metres apart. Retain that offset relative to the
    // street capture, which sits 1.43 m above the contact plane.
    if(shader.vertexShader)shader.vertexShader='#ifdef GARDEN_G9\nvarying vec3 fromProbe;\n#endif\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef GARDEN_G9
          fromProbe=mat3(modelMatrix)*transformed-vec3(0.,1.43,0.);
        #endif`);
    shader.fragmentShader='#ifdef GARDEN_G9\nvarying vec3 fromProbe;\n#endif\nuniform sampler2D streetView;\nuniform float streetRow;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
    #if NUM_HEMI_LIGHTS > 0
      vec3 view=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-view,normal),viewMatrix);
      vec3 light=hemisphereLights[0].skyColor;
      float up=clamp(ray.y,-1.,1.);
      float band=smoothstep(-.19,.39,up)*(.082-.041*smoothstep(.39,1.,up));
      float slope=abs(dot(normal,viewMatrix[1].xyz));
      band*=.25+.75*smoothstep(.18,.59,slope);
      #ifdef GARDEN_DARK_COAT
        // A narrow highlight on the curved shoulders. Keep the broad
        // side panels deep green even when the sky fills the reflection.
        outgoingLight+=light*vec3(.76,.87,1.)*(.0015+band*.24);
      #else
        outgoingLight+=light*vec3(.76,.87,1.)*(.006+band);
      #endif
      #ifdef GARDEN_STREET
        // Vertical side panes pick up the crowns and walls beneath
        // the sky. Compress high angles at the shoulder of the body.
        #ifdef GARDEN_G9
          // Intersect a local box at the garden walls and the road.
          // Keep the long sides of the box along 十八街, east to west.
          vec3 sides=mix(vec3(-8.,-1.43,-4.5),vec3(9.,7.,6.7),step(vec3(0.),ray));
          vec3 travel=abs(sides-fromProbe)/max(abs(ray),vec3(.0001));
          ray=normalize(fromProbe+ray*min(travel.x,min(travel.y,travel.z)));
          // Shallow rake on the upper windows. Bring the reflected
          // treeline into the lower half of the privacy glass.
          up=clamp(ray.y,-1.,1.);
          #ifndef GARDEN_LACQUER
            up=mix(up,up*.68-.074,1.-smoothstep(.31,.52,slope));
          #endif
        #else
          up=mix(up,.55*up-.09,(1.-smoothstep(.29,.64,slope))*smoothstep(-.42,.24,up));
        #endif
        ${streetProbe}
        #ifdef GARDEN_G9
          // Sky holes stay transparent in the atlas. Catch light on the
          // rolled shoulder and keep reflections dark on the door skins.
          vec3 sky=light*vec3(.56,.79,1.)*(.14+.21*rim);
          vec3 reflected=mix(sky,local*(3.25+1.8*rim),street.a);
          #if defined(GARDEN_SATIN)
            outgoingLight=outgoingLight*.21+reflected*.92;
          #elif defined(GARDEN_DARK_COAT)
            outgoingLight=outgoingLight*.27+reflected*(.134+.38*rim);
          #elif defined(GARDEN_LACQUER)
            outgoingLight=outgoingLight*.23+reflected*.27;
          #else
            outgoingLight=outgoingLight*.063+
              mix(sky*.115,local*1.63,street.a);
          #endif
        #else
          outgoingLight=mix(outgoingLight,outgoingLight*.145+local*2.2,street.a);
        #endif
      #endif
    #endif
    #include <opaque_fragment>`);
  };
}
const models={
  coveredPickup:{name:'十七街 covered pickup',build:coveredPickup,paint:0xb6b7b1,row:.5},
  lemonHatch:{name:'学院路 yellow hatchback',build:lemonHatch,paint:0xffea22,row:.5},
  darkPickup:{name:'十六街 double cab',build:darkPickup,paint:0x18272e,row:.5},
  xueyuanVan:{name:'学院路 silver van',build:xueyuanVan,paint:0x9da7b0,row:.5},
  flatbed:{name:'七街 rack truck',build:rackTruck,paint:0xe9e1ca,row:.5},
  roadster:{name:'White roadster',build:roadster,paint:0xf5f7f8,row:.5},
  saloon:{name:'White saloon',build:gardenSaloon,paint:0xfafaf8,row:.5},
  green4x4:{name:'Stelato G9',build:garden4x4,paint:0x07221d,row:.5},
  glc350:{name:'Mercedes-Benz GLC 350',build:glc350,paint:0xfafaf8,row:5/6},
  qx80:{name:'Infiniti QX80',build:qx80,paint:0x101113,row:1/6}
};
// Use the same intentionally fictional 粤A designs as the moving fleet.
// No copied registrations, no additional canvas. The front of a plate is
// +Z on the nose and -Z on the tail. The atlas uploads top down.
export function plateUV(position,green,hatch=false){
  const out=new Float32Array(position.length/3*2);
  for(let i=0,j=0;i<position.length;i+=3){
    const [x,y,z]=[position[i],position[i+1],position[i+2]];
    const u=x*Math.sign(z)/(green?.466:.445)+.5;
    const v=((green?(z>0?.542:.463):hatch?(z>0?.536:.817):.652)-y)/(green?.142:.14)+.5;
    const clamp=t=>Math.min(.99,Math.max(.01,t));
    out[j++]=((green?3:1)+clamp(u))/4;
    out[j++]=((green?11:hatch?7:3)+clamp(v))/16;
  }
  return new T.BufferAttribute(out,2);
}

export function gardenCar(model,street=null){
  if(!Object.hasOwn(models,model))throw Error('Unknown car '+model);
  const {name,build,paint,row}=models[model];
  const groups=new Map(),root=new T.Group();
  root.name=name;
  // Keep each finish in one non-indexed draw. Only two offsets per
  // finish are needed to distinguish body, rolling wheel and caliper.
  let wheels=false;
  function add(geo,key,kind=wheels?(key==='caliper'?2:1):0){
    if(!groups.has(key))groups.set(key,[[],[],[]]);
    groups.get(key)[kind].push(geo);
  }
  add.wheels=on=>{wheels=on};
  build(add);
  for(const [key,[fixed,rolling,steering]] of groups){
    const [color,roughness,metalness]=key==='paint'?[paint,.235,.225]:finishes[key];
    const material=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
    if(key==='glass'||model==='green4x4'&&['paint','black','chrome','alloy'].includes(key)){
      if(street)material.defines.GARDEN_STREET=1;
      if(street&&model==='green4x4'){
        material.defines.GARDEN_G9=1;
        if(key==='chrome'||key==='alloy')material.defines.GARDEN_SATIN=1;
      }
      if(key!=='glass')material.defines.GARDEN_LACQUER=1;
      if(key==='paint')material.defines.GARDEN_DARK_COAT=1;
      material.onBeforeCompile=glazing(street,row);
      material.customProgramCacheKey=()=>'garden-glazing';
    }
    // Road dust on the large tyres catches the light on the shoulders.
    if(model==='green4x4'){
      if(key==='rubber')material.color.setHex(0x212326);
      if(key==='caliper')material.color.setHex(0x262a30);
      if(key==='brake')material.color.setHex(0x3c3c3d);
      if(key==='red')material.color.setHex(0x731323);
      if(key==='dark')material.color.setHex(0x16181b);
      if(key==='alloy')material.color.setHex(0xb4b4b2);
    }
    material.name=key;
    const count=parts=>parts.reduce((n,g)=>n+(g.index?.count??g.attributes.position.count),0);
    const rollAt=count(fixed),steerAt=rollAt+count(rolling),size=steerAt+count(steering);
    const position=new Float32Array(3*size),normal=new Float32Array(3*size);
    let j=0;
    for(const parts of [fixed,rolling,steering])for(const part of parts){
      const {position:p,normal:n}=part.attributes;
      const index=part.index?.array;
      for(let i=0;i<(index?.length??p.count);i++){
        const k=index?index[i]:i;
        position[j]=p.getX(k);normal[j++]=n.getX(k);
        position[j]=p.getY(k);normal[j++]=n.getY(k);
        position[j]=p.getZ(k);normal[j++]=n.getZ(k);
      }
      part.dispose();
    }
    const geo=new T.BufferGeometry();
    if(rollAt<size)geo.userData.wheelRange=[rollAt,steerAt];
    const posAttr=new T.BufferAttribute(position,3);
    const normAttr=new T.BufferAttribute(normal,3);
    geo.setAttribute('position',posAttr);
    geo.setAttribute('normal',normAttr);
    if(key==='rubber'&&rollAt<steerAt){
      const foot=new T.Box3(),v=new T.Vector3();
      let top=0;
      for(let i=rollAt;i<steerAt;i++){
        const y=posAttr.getY(i);
        top=Math.max(top,y);
        if(y<.0001&&posAttr.getX(i)>0)foot.expandByPoint(v.fromBufferAttribute(posAttr,i));
      }
      if(!foot.isEmpty())geo.userData.axles={
        front:foot.max.z,rear:-foot.min.z,radius:top/2,half:(foot.max.x+foot.min.x)/2
      };
    }
    const bluePlate=key==='plate'&&['saloon','roadster','flatbed','darkPickup','lemonHatch'].includes(model);
    if(vehiclePlateSheet&&(bluePlate||model==='green4x4'&&key==='greenPlate')){
      const uvAttr=plateUV(position,key==='greenPlate',model==='lemonHatch');
      uvAttr.onUpload(dropUploadedArray);
      geo.setAttribute('uv',uvAttr);
      material.map=vehiclePlateSheet;
      material.color.setHex(0xffffff);
      material.metalness=.025;
    }
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    posAttr.onUpload(dropUploadedArray);
    normAttr.onUpload(dropUploadedArray);
    const mesh=new T.Mesh(geo,material);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.updateMatrix();
    mesh.matrixAutoUpdate=false;
    root.add(mesh);
  }
  return root;
}
