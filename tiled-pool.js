import {waterMat} from './world.js';

// Shallow blue-green water over a tiled bed. The same moving normal map
// as the lake displaces the joints, which fade before they alias.
export function tiledPool(mats,name,tint){
  if(!waterMat)return;
  const m=mats[name]=waterMat.clone();
  m.color.setHex(tint);
  m.vertexColors=true;
  m.roughness=.144;
  m.metalness=.06;
  m.envMapIntensity=.72;
  m.normalScale.multiplyScalar(1.32);
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec2 bed;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbed=position.xz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec2 bed;').replace('#include <map_fragment>',`
      #include <map_fragment>
      #ifdef USE_NORMALMAP
        vec2 ripple=texture2D(normalMap,vNormalMapUv).xy-.5;
        ripple+=.57*(texture2D(normalMap,vNormalMapUv.yx*vec2(2.6,4.7)).xy-.5);
        vec2 q=bed*7.+ripple*3.3;
        vec2 w=fwidth(q);
        vec2 joint=smoothstep(.466-w*.54,.5+w*.54,abs(fract(q)-.5));
        float line=max(joint.x,joint.y)*(1.-smoothstep(.08,.54,max(w.x,w.y)));
        diffuseColor.rgb*=(1.-line*.25)*(.97+.81*ripple.x+.61*ripple.y);
      #endif
    `);
  };
  m.customProgramCacheKey=()=>'tiled-pool';
}
