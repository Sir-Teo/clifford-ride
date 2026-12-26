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
  // Leave non-wheel vertices at (0,0). This mask also works in the depth
  // shader, where the car paint's material-kind attribute is unavailable.
  const hub=new T.BufferAttribute(new Float32Array(position.count*2),2);
  for(let i=0;i<position.count;i++){
    if(kind.getX(i)!==3)continue;
    const {y,z}=centres[corner(position,i)];
    hub.setXY(i,y,z);
  }
  geometry.setAttribute('wheelHub',hub);
  return {front,rear,radius};
}

export function rotateWheels(material){
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.vertexShader=`
      attribute vec2 wheelHub;
      attribute vec2 wheelRoll;
      vec2 roll(vec2 v){
        return mat2(wheelRoll.x,wheelRoll.y,-wheelRoll.y,wheelRoll.x)*v;
      }
    `+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        if(wheelHub.x>0.)objectNormal.yz=roll(objectNormal.yz);`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(wheelHub.x>0.)transformed.yz=wheelHub+roll(transformed.yz-wheelHub);`);
  };
  material.customProgramCacheKey=()=>key+'-rolling-wheels';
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
    const roll=new T.InstancedBufferAttribute(new Float32Array(mesh.count*2),2);
    roll.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<mesh.count;i++)roll.setXY(i,1,0);
    mesh.geometry.setAttribute('wheelRoll',roll);
    states.set(mesh,{angle:new Float64Array(mesh.count),roll,radius:axles.radius});
  }
  for(const material of materials)rotateWheels(material);

  // One sine/cosine pair per moving instance. The tyre contact point moves
  // backward by the same distance the body moves forward on a straight road.
  return (mesh,index,metres)=>{
    const state=states.get(mesh);
    if(!state||!metres)return;
    const {angle,roll,radius}=state;
    angle[index]=(angle[index]+metres/radius)%(2*Math.PI);
    roll.setXY(index,Math.cos(angle[index]),Math.sin(angle[index]));
    roll.needsUpdate=true;
  };
}
