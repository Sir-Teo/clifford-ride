import * as T from './lib/three.module.min.js';
import {prepareRollingWheels} from './wheels.js';
import {turnLenses} from './indicators.js';

// The built-in low-data model has four cylindrical wheels with unpainted
// dark tyres and silver rims. Only the wrapped car gets the missing tags.
function lowWheels({position:p,color:c}){
  const kind=new T.BufferAttribute(new Float32Array(p.count),1);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),x=Math.abs(p.getX(i)),z=Math.abs(p.getZ(i));
    if(x>.69&&Math.hypot(z-1.35,y-.34)<.341&&c.getX(i)<.5)kind.setX(i,3);
  }
  return kind;
}

// Keep the fleet's tint, reflections, lamp masks and animated shadows.
// The high stop strip is placed on the sedan's rear glass. Its inboard
// tail lenses light white when reversing. Neither edit affects traffic.
function driverLights(material,level,reverse,sedan){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-driver';
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    shader.uniforms.carL=level;
    if(!sedan)return;
    shader.uniforms.reversing=reverse;
    shader.vertexShader='varying vec3 driverPosition;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n driverPosition=position;');
    shader.fragmentShader='uniform float reversing; varying vec3 driverPosition;\n'+shader.fragmentShader
      .replace('#include <lights_fragment_begin>',`
        float lateral=abs(driverPosition.x);
        float lampHeight=driverPosition.y;
        if(gl && driverPosition.z < -1.2 && lateral < .18 && abs(lampHeight-1.145)<.017){
          diffuseColor.rgb=vec3(.17,.004,.001);
          float led=.86+.14*cos(lateral*330.);
          totalEmissiveRadiance+=vec3(1.05,.003,.001)*led*vLamps.x;
        }
        if(lp && driverPosition.z < -2.){
          // The photo's red highlights are sparse. Light the whole lens
          // under braking, preserving the pale reversing windows and ribs.
          float clearLens=(1.-smoothstep(.487,.499,lateral))*(1.-smoothstep(.728,.746,lampHeight));
          vec2 reflector=(vec2(lateral,lampHeight)-vec2(.588,.726))/vec2(.085,.064);
          float core=exp2(-dot(reflector,reflector));
          float ribs=.88+.12*cos(lampHeight*220.);
          float lit=(.043+.117*carL+.42*vLamps.x)*(.67+1.58*core);
          vec3 tail=vec3(1.,.006,.002)*lit*ribs;
          float blink=vLamps.y>.01?smoothstep(-.004,.004,vLamps.z)*smoothstep(.742,.756,lampHeight):0.;
          totalEmissiveRadiance=mix(tail,vec3(2.3,2.21,2.)*reversing,clearLens);
          totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(2.2,.45,.005),blink);
          if(vLamps.y>.01 && vLamps.z>0. && lampHeight<.746)diffuseColor.rgb=vec3(.209,.008,.003);
        }
        #include <lights_fragment_begin>`);
  };
}

export function makePlayerCar({S,CARS}){
  const [source]=CARS.cars[0],geometry=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes))geometry.setAttribute(name,attribute);
  geometry.setIndex(source.index);
  const sedan=!!source.attributes.kind;
  if(!sedan)geometry.setAttribute('kind',lowWheels(source.attributes));
  geometry.setAttribute('plate',new T.InstancedBufferAttribute(new Float32Array([18]),1));
  const brakeLamp=new T.InstancedBufferAttribute(new Float32Array(1),1);
  geometry.setAttribute('brake',brakeLamp.setUsage(T.DynamicDrawUsage));
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const halfWidth=Math.max(-min.x,max.x),halfLength=Math.max(-min.z,max.z);

  const paint=CARS.moving.clone();
  const root=new T.InstancedMesh(geometry,paint,1);
  root.name='Player sedan';
  root.setColorAt(0,new T.Color('#1ca5ad'));
  root.castShadow=root.receiveShadow=true;
  root.visible=false;
  turnLenses(root);
  // prepareRollingWheels also installs its shader on each material. The
  // fleet may have installed it already, so preserve exactly one copy.
  const shared=CARS.moving;
  const copyPaint=()=>{
    paint.onBeforeCompile=shared.onBeforeCompile;
    paint.customProgramCacheKey=shared.customProgramCacheKey;
  };
  copyPaint();
  const roll=prepareRollingWheels([root]);
  if(shared.customProgramCacheKey().endsWith('-rolling-wheels'))copyPaint();
  const level={value:0},reverse={value:0};
  driverLights(paint,level,reverse,sedan);
  S.add(root);

  const {axles}=root.userData,turn=geometry.attributes.turn;
  // trafficLighting takes a separate pose with +Z forward. Keep the
  // player's lamps out of the AI spawn and path-following arrays.
  const lighting={x:null,z:null,h:0,r:true,k:0,braking:0,flash:0,axles};
  let side=0,clock=0;
  function update({x,y,z,h,pitch=0,bank=0,travel=0,steer=0,brake=false,night=0,dt=0}){
    lighting.x=x;lighting.z=z;lighting.h=Math.PI-h;
    root.position.set(x,y,z);
    root.rotation.set(-pitch,lighting.h,bank,'YXZ');
    // Local +X is the driver's left. Player curvature is right-positive.
    roll(root,0,travel,-steer);
    level.value=night;
    reverse.value=travel<-.0001?1:0;
    lighting.braking=brake?1:0;
    if(brakeLamp.getX(0)!==lighting.braking){
      brakeLamp.setX(0,lighting.braking);
      brakeLamp.needsUpdate=true;
    }
    // Hysteresis avoids a flash on every small correction. Match the
    // fleet's 90 flashes/minute and light the first frame immediately.
    const request=Math.abs(steer)>(side?.024:.053)?-Math.sign(steer):0;
    if(request!==side){side=request;clock=0}
    lighting.flash=clock<1/3?side:0;
    clock=(clock+dt)%(2/3);
    if(turn.getX(0)!==lighting.flash){
      turn.setX(0,lighting.flash);
      turn.needsUpdate=true;
    }
  }
  return {root,update,halfWidth,halfLength,axles,lighting};
}
