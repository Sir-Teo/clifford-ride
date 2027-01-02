// Skylight on the plain walls and roofs of the compact renderer. Their
// Lambert material never reads the sky probe, which left walls in shade
// slate blue beside white ones that do. Keep six colours of the probe, one
// for each way a face can point, and blend them by the surface normal.
// No texture or extra pass. See docs/compact-grounds.md.
import {Vector3} from './lib/three.module.min.js';

// Measured from the probe, except that paving rather than lawn lights the
// faces that look down: +x, -x, up, down, +z, -z. Linear light on a white
// surface at the usual probe strength for the hour.
const dry=[
  [[.358,.439,.457],[.152,.203,.229],[.294,.382,.462],[.094,.09,.082],[.253,.319,.342],[.171,.223,.245]],
  [[.209,.201,.179],[.735,.348,.134],[.232,.241,.268],[.1,.087,.066],[.272,.213,.159],[.277,.207,.142]],
  [[.023,.024,.035],[.022,.024,.035],[.016,.02,.041],[.009,.01,.006],[.021,.024,.035],[.027,.028,.037]]
],wet=[
  [[.254,.301,.311],[.249,.294,.302],[.331,.392,.453],[.112,.11,.098],[.239,.286,.294],[.25,.297,.306]],
  [[.247,.2,.162],[.269,.216,.172],[.318,.255,.246],[.114,.1,.08],[.243,.196,.159],[.258,.206,.165]],
  [[.027,.03,.035],[.028,.03,.035],[.039,.04,.049],[.01,.012,.007],[.026,.028,.034],[.028,.03,.035]]
],strength=[.76,.7,1];
// The share of colour the haze takes out of the skylight at each hour.
export const skyHaze=[.5,0,0];
const faces={value:Array.from({length:6},()=>new Vector3())},probe=new Vector3();

export function setSkylight(time,rain,intensity){
  const k=intensity/(strength[time]*(1+.22*rain));
  faces.value.forEach((v,i)=>{
    v.fromArray(dry[time][i]).lerp(probe.fromArray(wet[time][i]),rain);
    v.lerp(probe.setScalar(v.x*.2126+v.y*.7152+v.z*.0722),skyHaze[time]).multiplyScalar(k);
  });
}

export function skylit(material){
  const earlier=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(s,renderer)=>{
    earlier.call(material,s,renderer);
    s.uniforms.skyFaces=faces;
    s.fragmentShader='uniform vec3 skyFaces[6];\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',`
      vec3 skyN=inverseTransformDirection(normal,viewMatrix),skyW=skyN*skyN;
      irradiance+=PI*(skyW.x*skyFaces[skyN.x>0.?0:1]+skyW.y*skyFaces[skyN.y>0.?2:3]+skyW.z*skyFaces[skyN.z>0.?4:5]);
      #include <lights_fragment_maps>`);
  };
  material.customProgramCacheKey=()=>key+'/sky';
  return material;
}
