import * as T from './lib/three.module.min.js';

// The local X axis is the axle and the car moves along +Z. Measure the
// four hubs separately, since even opposite wheels can be offset slightly.
const corner=(position,i)=>(position.getZ(i)<0?2:0)+(position.getX(i)<0?1:0);
export function wheelLayout(geometry){
  const {position,kind}=geometry.attributes;
  if(!kind)return null;
  const bounds=Array.from({length:4},()=>new T.Box3());
  const point=new T.Vector3();
  for(let i=0;i<position.count;i++){
    if(kind.getX(i)===3)bounds[corner(position,i)].expandByPoint(point.fromBufferAttribute(position,i));
  }
  if(bounds.some(b=>b.isEmpty()||b.max.y<=b.min.y))return null;
  const centres=bounds.map(b=>b.getCenter(new T.Vector3()));
  return {
    centres,
    half:centres.reduce((sum,c)=>sum+Math.abs(c.x),0)/4,
    front:(centres[0].z+centres[1].z)/2,
    rear:-(centres[2].z+centres[3].z)/2,
    radius:bounds.reduce((sum,b)=>sum+b.max.y-b.min.y,0)/8
  };
}

function measure(geometry){
  const layout=wheelLayout(geometry);
  if(!layout)return null;
  const {position,kind}=geometry.attributes;
  const {centres,front,rear,radius}=layout;
  const half=(centres[0].x-centres[1].x)/2;
  // Leave non-wheel vertices at the origin. This mask also works in the depth
  // shader, where the car paint's material-kind attribute is unavailable.
  const hub=new T.BufferAttribute(new Float32Array(position.count*3),3);
  for(let i=0;i<position.count;i++){
    if(kind.getX(i)!==3)continue;
    const {x,y,z}=centres[corner(position,i)];
    hub.setXYZ(i,y,z,x);
  }
  geometry.setAttribute('wheelHub',hub);
  return {front,rear,half,radius};
}

export function rotateWheels(material,local){
  const prepare=material.onBeforeCompile;
  const key=material.customProgramCacheKey===T.Material.prototype.customProgramCacheKey?'':material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    if(local)Object.assign(shader.uniforms,local);
    const layout=local?`
      uniform vec4 wheelRoll, wheelSize;
      uniform vec2 wheelRange;
      // Merged local cars have no indices. One vertex range per
      // finish turns with the steering but stays fixed to the hub.
      vec3 localHub(){
        if(float(gl_VertexID)<wheelRange.x)return vec3(0.);
        return vec3(wheelSize.x,position.z>0.?wheelSize.y:-wheelSize.z,sign(position.x)*wheelSize.w);
      }
      #define wheelHub localHub()
      `:'attribute vec3 wheelHub; attribute vec4 wheelRoll;';
    shader.vertexShader=layout+`
      vec3 wheelRotation(vec3 v){
        ${local?'if(float(gl_VertexID)<wheelRange.y)':''}
        v.yz=mat2(wheelRoll.x,wheelRoll.y,-wheelRoll.y,wheelRoll.x)*v.yz;
        if(wheelHub.y>0.){
          float t=wheelHub.z>0.?wheelRoll.z:wheelRoll.w;
          v.xz=mat2(1.,-t,t,1.)*v.xz*inversesqrt(1.+t*t);
        }
        return v;
      }
    `+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        if(wheelHub.x>0.)objectNormal=wheelRotation(objectNormal);`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(wheelHub.x>0.)transformed=wheelHub.zxy+wheelRotation(transformed-wheelHub.zxy);`);
  };
  material.customProgramCacheKey=()=>key+(local?'-local-wheels':'-rolling-wheels');
}

// Steering is limited by the tyre clearance inside the model's arch.
function steeringLimit(base,half){
  const tangent=base>5?.28:.42;
  return tangent/(base+tangent*half);
}

// The original parked car keeps its materials. Its drivable copy shares
// every geometry buffer, including brake faces and tyre tread details.
export function localWheels(group,{front,rear,half,radius}){
  const base=front+rear,limit=steeringLimit(base,half);
  const wheelRoll={value:new T.Vector4(1,0,0,0)};
  const wheelSize={value:new T.Vector4(radius,front,rear,half)};
  let angle=0;
  for(const mesh of group.children){
    const range=mesh.geometry.userData.wheelRange;
    if(!range)continue;
    const uniforms={wheelRoll,wheelSize,wheelRange:{value:new T.Vector2(...range)}};
    const original=mesh.material;
    mesh.material=original.clone();
    mesh.material.onBeforeCompile=original.onBeforeCompile;
    mesh.material.customProgramCacheKey=original.customProgramCacheKey;
    rotateWheels(mesh.material,uniforms);
    mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
    rotateWheels(mesh.customDepthMaterial,uniforms);
  }
  return (metres,curvature)=>{
    const k=Math.min(limit,Math.max(-limit,curvature));
    if(!metres&&!k&&!wheelRoll.value.z)return;
    angle=(angle+metres/radius)%(2*Math.PI);
    wheelRoll.value.set(Math.cos(angle),Math.sin(angle),base*k/(1-half*k),base*k/(1+half*k));
  };
}

// Only the moving cars have their own geometry wrappers and shared paint.
// The simpler fallback models have no tagged wheel geometry.
export function prepareRollingWheels(cars){
  const states=new Map(),materials=new Set();
  let depth;
  for(const mesh of cars){
    const axles=measure(mesh.geometry);
    if(!axles)continue;
    mesh.userData.axles=axles;
    if(!depth){
      depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
      rotateWheels(depth);
    }
    mesh.customDepthMaterial=depth;
    materials.add(mesh.material);
    const roll=new T.InstancedBufferAttribute(new Float32Array(mesh.count*4),4);
    roll.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<mesh.count;i++)roll.setXYZW(i,1,0,0,0);
    mesh.geometry.setAttribute('wheelRoll',roll);
    const base=axles.front+axles.rear;
    const limit=steeringLimit(base,axles.half);
    states.set(mesh,{angle:new Float64Array(mesh.count),roll,base,limit,...axles});
  }
  for(const material of materials)rotateWheels(material);

  // One sine/cosine pair per moving instance. The tyre contact point moves
  // backward by the same distance the body moves forward on a straight road.
  return (mesh,index,metres,curvature=0)=>{
    const state=states.get(mesh);
    if(!state)return;
    const {angle,roll,radius,base,half,limit}=state;
    if(!metres&&!curvature&&!roll.getZ(index))return;
    // Positive yaw turns towards local +X. On that side the wheel
    // follows the smaller radius, so its steering angle must be larger.
    const k=Math.min(limit,Math.max(-limit,curvature));
    const left=base*k/(1-half*k),right=base*k/(1+half*k);
    angle[index]=(angle[index]+metres/radius)%(2*Math.PI);
    roll.setXYZW(index,Math.cos(angle[index]),Math.sin(angle[index]),left,right);
    roll.needsUpdate=true;
  };
}

// A rigid chassis rests on the least-squares plane through its four tyre
// contacts. Sample the terrain and speed tables under the tread centres,
// retaining the local road layer height from the surface lookup at the body.
export function movingPose(x,z,dx,dz,axles,ground,lift,out){
  const front=axles?.front??1.35,rear=axles?.rear??1.35,half=axles?.half??.82;
  const hdz=half*dz,hdx=half*dx,fdx=front*dx,fdz=front*dz,rdx=rear*dx,rdz=rear*dz;
  const flX=x+hdz+fdx,flZ=z-hdx+fdz,fl=ground(flX,flZ)+lift(flX,flZ);
  const frX=x-hdz+fdx,frZ=z+hdx+fdz,fr=ground(frX,frZ)+lift(frX,frZ);
  const rlX=x+hdz-rdx,rlZ=z-hdx-rdz,rl=ground(rlX,rlZ)+lift(rlX,rlZ);
  const rrX=x-hdz-rdx,rrZ=z+hdx-rdz,rr=ground(rrX,rrZ)+lift(rrX,rrZ);
  const fore=(fl+fr)*.5,aft=(rl+rr)*.5,invBase=1/(front+rear);
  const rise=(fore*rear+aft*front)*invBase-ground(x,z);
  const grade=(fore-aft)*invBase;
  const cross=(fl-fr+rl-rr)/(4*half);
  // With YXZ Euler order, banking after pitching also moves a wheel
  // fore or aft. Resolve the cross slope in the pitched frame.
  const pitch=Math.atan(grade),bank=Math.atan2(cross,Math.hypot(1,grade));
  if(out){out.rise=rise;out.pitch=pitch;out.bank=bank;return out}
  return {rise,pitch,bank};
}
