import * as T from './lib/three.module.min.js';
import {prepareRollingWheels,localWheels} from './wheels.js';
import {turnLenses} from './indicators.js';
import {gardenCar} from './garden-cars.js';
import {cabinView} from './car-door.js';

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

// Keep the parked GPU hash in GLSL. A CPU approximation changes the
// atlas cell on some GPUs. The original position stays fixed while driving.
const hash='sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*437.585';
const numberAt=point=>hash.replace('instanceMatrix[3].xz',point);
export function parkedPaint(still){
  const material=still.clone(),key=still.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-saved-plate';
  material.onBeforeCompile=(shader,renderer)=>{
    still.onBeforeCompile.call(material,shader,renderer);
    if(shader.vertexShader.includes(hash))
      shader.vertexShader='attribute vec3 savedPlate;\n'+shader.vertexShader.replace(hash,
        `savedPlate.z<0.?${numberAt('savedPlate.xy')}:savedPlate.z/64.+.004`);
  };
  return material;
}

// Keep the fleet's tint, reflections, lamp masks and animated shadows.
// The high stop strip is placed on the sedan's rear glass. Its inboard
// tail lenses light white when reversing. Neither edit affects traffic.
function driverLights(material,level,reverse,sedan,origin){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+(sedan?'-driver-sedan':'-driver');
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer);
    shader.uniforms.carL=level;
    if(shader.vertexShader.includes('plate/64.+.004')){
      shader.uniforms.plateOrigin=origin;
      shader.vertexShader='uniform vec2 plateOrigin;\n'+shader.vertexShader.replace('plate/64.+.004',
        `plate<0.?${numberAt('plateOrigin')}:plate/64.+.004`);
    }
    if(!sedan)return;
    shader.uniforms.reversing=reverse;
    if(!shader.fragmentShader.includes('lp='))return;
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

const dimensions=({min,max})=>({
  halfWidth:Math.max(-min.x,max.x),halfLength:Math.max(-min.z,max.z)
});

// Custom bodies have one merged mesh per finish. Only the two light
// finishes need local materials. Keep rear glass, reflectors and painted
// stripes on the truck sides from lighting up with the headlamps.
function lensMaterial(source,signals){
  const m=source.clone(),rear=m.name==='red';
  m.customProgramCacheKey=()=>rear?'driver-tail':'driver-lamp';
  m.onBeforeCompile=s=>{
    s.uniforms.driverSignals=signals;
    s.vertexShader='varying vec3 lens;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n lens=position;');
    s.fragmentShader='uniform vec3 driverSignals; varying vec3 lens;\n'+s.fragmentShader
      .replace('#include <lights_fragment_begin>',`
        if(${rear?'lens.z< -1.2':'lens.z>1.2'}){
          vec3 glow=${rear?'vec3(1.,.016,.006)*(.17*driverSignals.x+1.5*driverSignals.y)':
            'vec3(1.,.94,.81)*driverSignals.x*2.'};
          if(lens.x*driverSignals.z>.63)glow=vec3(2.4,.54,.014);
          totalEmissiveRadiance+=glow;
        }
        #include <lights_fragment_begin>`);
  };
  return m;
}

// The lowest rubber vertices on one side span both tyre contacts.
function customBody(vehicle,body){
  const group=body?body.clone():gardenCar(vehicle);
  group.matrixAutoUpdate=group.visible=true;
  group.position.set(0,0,0);group.quaternion.identity();group.scale.setScalar(1);
  const bounds=new T.Box3().setFromObject(group);
  const rubber=group.children.find(m=>m.material.name==='rubber').geometry;
  let axles=rubber.userData.axles;
  if(!axles){
    const p=rubber.attributes.position,[start,end]=rubber.userData.wheelRange;
    const foot=new T.Box3(),v=new T.Vector3();
    let top=0;
    for(let i=start;i<end;i++){
      top=Math.max(top,p.getY(i));
      if(p.getY(i)<.0001&&p.getX(i)>0)foot.expandByPoint(v.fromBufferAttribute(p,i));
    }
    axles=foot.isEmpty()?undefined:{
      front:foot.max.z,rear:-foot.min.z,radius:top/2,half:(foot.max.x+foot.min.x)/2
    };
  }
  const signals={value:new T.Vector3()};
  for(const mesh of group.children)if(['red','lamp'].includes(mesh.material.name))
    mesh.material=lensMaterial(mesh.material,signals);
  return {group,axles,signals,wheels:localWheels(group,axles),...dimensions(bounds)};
}

export function makePlayerCar({S,CARS}){
  const level={value:0},reverse={value:0},origin={value:new T.Vector2()};
  const lighting={x:null,z:null,h:0,r:true,k:0,braking:0,flash:0};
  const fleet=new Map(),custom=new Map(),teal=new T.Color('#1ca5ad');
  let root,current,side=0,clock=0;
  function wrap(source){
    const geometry=new T.BufferGeometry();
    for(const [name,a] of Object.entries(source.attributes))geometry.setAttribute(name,a);
    geometry.setIndex(source.index);
    const tagged=!!source.attributes.kind;
    if(!tagged)geometry.setAttribute('kind',lowWheels(source.attributes));
    for(const key of ['plate','brake'])geometry.setAttribute(key,
      new T.InstancedBufferAttribute(new Float32Array(1),1).setUsage(T.DynamicDrawUsage));
    geometry.computeBoundingBox();
    const shared=CARS.moving,paint=shared.clone();
    if(!root){
      root=new T.InstancedMesh(geometry,paint,1);
      root.name='Player sedan';
      root.castShadow=root.receiveShadow=true;
      root.visible=false;
      S.add(root);
    }
    root.geometry=geometry;root.material=paint;
    root.userData.axles=root.customDepthMaterial=undefined;
    turnLenses(root);
    // Install rolling uniforms on our own wrapper, never the traffic mesh.
    const copyPaint=()=>{
      paint.onBeforeCompile=shared.onBeforeCompile;
      paint.customProgramCacheKey=shared.customProgramCacheKey;
    };
    copyPaint();
    const roll=prepareRollingWheels([root]);
    const wheels=root.userData.axles;
    if(shared.customProgramCacheKey().endsWith('-rolling-wheels'))copyPaint();
    driverLights(paint,level,reverse,tagged&&source===CARS.cars[0][0],origin);
    cabinView(paint);
    return {geometry,paint,roll,depth:root.customDepthMaterial,axles:wheels,...dimensions(geometry.boundingBox)};
  }
  function select({k=0,color=teal,plate=18,vehicle,body}={}){
    if(!Number.isInteger(k)||k<0||k>7||!CARS.cars[k]?.[0])k=0;
    if(current?.group)root.remove(current.group);
    if(vehicle&&!custom.has(vehicle)){
      try{custom.set(vehicle,customBody(vehicle,body))}
      catch(e){if(!e.message.startsWith('Unknown car '))throw e}
    }
    current=custom.get(vehicle);
    root.count=current?0:1;
    if(current){
      current.signals.value.setScalar(0);
      root.add(current.group);
    }else{
      const source=CARS.cars[k][0];
      if(!fleet.has(source))fleet.set(source,wrap(source));
      current=fleet.get(source);
      root.geometry=current.geometry;root.material=current.paint;
      root.customDepthMaterial=current.depth;
      root.setColorAt(0,color);
      root.instanceColor.needsUpdate=true;
      const attr=root.geometry.attributes.plate;
      const parked=Number.isFinite(plate?.x)&&Number.isFinite(plate?.z);
      if(parked)origin.value.set(plate.x,plate.z);
      attr.setX(0,parked?-1:Number.isFinite(plate)?plate:18);
      attr.needsUpdate=true;
      current.roll(root,0,0,0);
      for(const key of ['turn','brake']){
        const a=root.geometry.attributes[key];
        a.setX(0,0);a.needsUpdate=true;
      }
    }
    root.boundingBox=root.boundingSphere=null;
    root.userData.axles=lighting.axles=current.axles;
    lighting.k=k;
    lighting.flash=lighting.braking=reverse.value=side=clock=0;
  }
  // Bootstrap one mesh. All later selections reuse its scene node,
  // transform, visibility and instance buffers.
  const source=CARS.cars[0][0];
  fleet.set(source,wrap(source));
  select();
  function update({x,y,z,h,pitch=0,bank=0,travel=0,steer=0,brake=false,night=0,dt=0}){
    lighting.x=x;lighting.z=z;lighting.h=Math.PI-h;
    root.position.set(x,y,z);
    root.rotation.set(-pitch,lighting.h,bank,'YXZ');
    // Local +X is the driver's left. Player curvature is right-positive.
    if(current.group)current.wheels(travel,-steer);
    else current.roll(root,0,travel,-steer);
    level.value=night;
    reverse.value=travel<-.0001?1:0;
    lighting.braking=brake?1:0;
    const {brake:brakeLamp,turn}=root.geometry.attributes;
    if(!current.group&&brakeLamp.getX(0)!==lighting.braking){
      brakeLamp.setX(0,lighting.braking);
      brakeLamp.needsUpdate=true;
    }
    // Hysteresis avoids a flash on every small correction. Match the
    // fleet's 90 flashes/minute and light the first frame immediately.
    const request=Math.abs(steer)>(side?.024:.053)?-Math.sign(steer):0;
    if(request!==side){side=request;clock=0}
    lighting.flash=clock<1/3?side:0;
    clock=(clock+dt)%(2/3);
    if(current.group)current.signals.value.set(night,lighting.braking,lighting.flash);
    else if(turn.getX(0)!==lighting.flash){
      turn.setX(0,lighting.flash);
      turn.needsUpdate=true;
    }
  }
  return {root,update,select,lighting,get halfWidth(){return current.halfWidth},
    get halfLength(){return current.halfLength},get axles(){return current.axles}};
}
