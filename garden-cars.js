import {gardenSaloon} from './garden-saloon.js';
import * as T from './lib/three.module.min.js';
import {garden4x4} from './garden-4x4.js';
import {glc350} from './glc.js';
import {qx80} from './qx80.js';

// The vehicle root is on the tyre contact plane. Keep the world matrix
// shared with the collision pose and with the distant car silhouettes.
const finishes={
  rubber:[0x1d2024,.86,0],dark:[0x222429,.54,.18],black:[0x111416,.22,.31],
  alloy:[0xbec3c7,.3,.58],chrome:[0xededeb,.19,.69],brake:[0x737778,.65,.53],
  caliper:[0x45464a,.4,.5],glass:[0x18232e,.155,.39],red:[0xa51124,.24,.25],
  amber:[0xff3b1f,.24,.17],lamp:[0xeef7ff,.24,.1],plate:[0x3477ad,.48,.12],
  white:[0xf3f4ef,.29,.17],greenPlate:[0x79caa0,.43,.14]
};
// The saloon shares the nearest SUV panorama. The sky was left out of the
// captures so that it still comes from the current weather and hour.
function glazing(street,level){
  return shader=>{
    shader.uniforms.streetView={value:street};
    shader.uniforms.streetRow={value:level};
    shader.fragmentShader='uniform sampler2D streetView;\nuniform float streetRow;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
    #if NUM_HEMI_LIGHTS > 0
      vec3 view=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-view,normal),viewMatrix);
      vec3 light=hemisphereLights[0].skyColor;
      float up=clamp(ray.y,-1.,1.);
      float band=smoothstep(-.19,.39,up)*(.082-.041*smoothstep(.39,1.,up));
      float slope=abs(dot(normal,viewMatrix[1].xyz));
      band*=.25+.75*smoothstep(.18,.59,slope);
      outgoingLight+=light*vec3(.76,.87,1.)*(.006+band);
      #ifdef GARDEN_STREET
        // Select the mip level from the direction. Unlike the difference
        // of two longitudes, this stays small across the panorama seam.
        vec2 st=vec2(atan(ray.z,ray.x)*.15915494+.5,streetRow+asin(up)*.1061033);
        float cone=83.*max(length(dFdx(ray)),length(dFdy(ray)));
        float lod=clamp(log2(max(cone,1.22)),.3,4.);
        st.y=clamp(st.y,streetRow-.154,streetRow+.154);
        vec4 street=textureLod(streetView,st,lod);
        float rim=pow(max(0.,1.-abs(dot(view,normal))),4.);
        vec3 local=pow(street.rgb,vec3(2.2))*light*vec3(.78,.89,1.)*(.046+rim*.15);
        #ifdef GARDEN_LACQUER
          outgoingLight=mix(outgoingLight,outgoingLight*(.62+.11*rim)+local,street.a);
        #else
          outgoingLight=mix(outgoingLight,outgoingLight*.21+local,street.a);
        #endif
      #endif
    #endif
    #include <opaque_fragment>`);
  };
}
const models={
  saloon:{name:'White saloon',build:gardenSaloon,paint:0xfafaf8,row:.5},
  green4x4:{name:'Stelato G9',build:garden4x4,paint:0x173e36,row:.5},
  glc350:{name:'Mercedes-Benz GLC 350',build:glc350,paint:0xfafaf8,row:5/6},
  qx80:{name:'Infiniti QX80',build:qx80,paint:0x101113,row:1/6}
};
export function gardenCar(model,street=null){
  if(!Object.hasOwn(models,model))throw Error('Unknown car '+model);
  const {name,build,paint,row}=models[model];
  const groups=new Map(),root=new T.Group();
  root.name=name;
  build((geo,key)=>{
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(geo);
  });
  for(const [key,parts] of groups){
    const [color,roughness,metalness]=key==='paint'?[paint,.235,.225]:finishes[key];
    const material=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
    if(key==='glass'||model==='green4x4'&&['paint','black','chrome','alloy'].includes(key)){
      if(street)material.defines.GARDEN_STREET=1;
      if(key!=='glass')material.defines.GARDEN_LACQUER=1;
      material.onBeforeCompile=glazing(street,row);
    }
    material.name=key;
    const size=parts.reduce((n,g)=>n+(g.index?.count??g.attributes.position.count),0);
    const position=new Float32Array(3*size),normal=new Float32Array(3*size);
    let j=0;
    for(const part of parts){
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
    geo.setAttribute('position',new T.BufferAttribute(position,3));
    geo.setAttribute('normal',new T.BufferAttribute(normal,3));
    const mesh=new T.Mesh(geo,material);
    mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
