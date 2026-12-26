import * as T from './lib/three.module.min.js';
import {brakeLamps,carLight} from './models.js';

// The scanned scooter has no separate lamp materials. In its +Z-forward
// coordinates the headlight and rear lens are slightly off the centreline.
// Restrict both by depth so the rider-facing side of the housing stays dark.
const scanned=`
  vec2 front=abs(vScooterLens.xy-vec2(.005,1.039));
  vec2 rear=abs(vScooterLens.xy-vec2(-.024,.699));
  float head=(1.-smoothstep(.009,.014,length(max(front-vec2(.045,.027),vec2(0.)))))
    *smoothstep(.391,.403,vScooterLens.z);
  float tail=(1.-smoothstep(.008,.014,length(max(rear-vec2(.061,.023),vec2(0.)))))
    *smoothstep(.769,.792,-vScooterLens.z);
  // Keep the outer lens dimmer than the centre of the reflector.
  head*=1.-.72*smoothstep(.008,.057,length(front*vec2(1.,1.4)));
  tail*=1.-.40*smoothstep(.015,.072,length(rear*vec2(1.,1.9)));
`;

// Call only on the moving fleet's geometry wrapper and private material.
// The built-in fallback has individual lens pieces with distinct colours.
export function scooterLamps(mesh){
  const {geometry,material}=mesh,{kind,color}=geometry.attributes;
  if(!kind&&!color)return ()=>{};
  const brake=new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count),1);
  brake.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('brake',brake);
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.uniforms.scooterLight=carLight;
    shader.vertexShader='varying vec3 vScooterLens;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vScooterLens=${kind?'position':`vec3(
          float(position.z>.47 && color.b>.99 && color.r<.8),
          float(position.z<-.77 && color.r>.4 && color.g<.02),0.)`};
      `);
    shader.fragmentShader='varying vec3 vScooterLens; uniform float scooterLight;\n'+shader.fragmentShader
      .replace('#include <lights_fragment_begin>',`
        ${kind?scanned:'float head=vScooterLens.x,tail=vScooterLens.y;'}
        totalEmissiveRadiance+=min(1.,scooterLight)*
          (vec3(1.35,1.24,1.08)*head+vec3(.16,.004,.002)*tail);
        #include <lights_fragment_begin>
      `);
  };
  material.customProgramCacheKey=()=>key+'-scooter-lamps-'+(kind?'scan':'built-in');
  brakeLamps(material,'tail');
  return (index,active)=>{
    const value=active?1:0;
    if(brake.getX(index)===value)return;
    brake.setX(index,value);
    brake.needsUpdate=true;
  };
}
