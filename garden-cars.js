import * as T from './lib/three.module.min.js';
import {glc350} from './glc.js';
import {qx80} from './qx80.js';

// The vehicle root is on the tyre contact plane. Keep the world matrix
// shared with the collision pose and with the distant car silhouettes.
const finishes={
  rubber:[0x1d2024,.86,0],dark:[0x222429,.54,.18],black:[0x111416,.22,.31],
  alloy:[0xbec3c7,.3,.58],chrome:[0xededeb,.19,.69],brake:[0x737778,.65,.53],
  caliper:[0x45464a,.4,.5],glass:[0x18232e,.155,.39],red:[0xa51124,.24,.25],
  amber:[0xff3b1f,.24,.17],lamp:[0xeef7ff,.24,.1],plate:[0x3477ad,.48,.12],
  white:[0xf3f4ef,.29,.17]
};
// The background PMREM has no street or treeline. Add a broad band of
// skylight above the reflected horizon on the tinted laminated glass.
// Use the live hemisphere light so this also fades under rain or at dusk.
function glazing(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    #if NUM_HEMI_LIGHTS > 0
      vec3 ray=reflect(-normalize(vViewPosition),normal);
      float up=dot(ray,viewMatrix[1].xyz);
      float band=smoothstep(-.19,.39,up)*(.082-.041*smoothstep(.39,1.,up));
      float slope=abs(dot(normal,viewMatrix[1].xyz));
      band*=.25+.75*smoothstep(.18,.59,slope);
      outgoingLight+=hemisphereLights[0].skyColor*vec3(.76,.87,1.)*(.006+band);
    #endif
    #include <opaque_fragment>`);
}
export function gardenCar(model){
  const groups=new Map(),root=new T.Group();
  const glc=model==='glc350';
  if(!glc&&model!=='qx80')throw Error('Unknown car '+model);
  root.name=glc?'Mercedes-Benz GLC 350':'Infiniti QX80';
  (glc?glc350:qx80)((geo,key)=>{
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(geo);
  });
  for(const [key,parts] of groups){
    const [color,roughness,metalness]=key==='paint'?[glc?0xfafaf8:0x101113,.235,.225]:finishes[key];
    const material=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
    if(key==='glass')material.onBeforeCompile=glazing;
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
