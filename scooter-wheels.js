import * as T from './lib/three.module.min.js';
import {rotateWheels} from './wheels.js';

// Fitted to the exposed tread arcs of the +Z-facing scooter scan. Its two
// tyres are welded to the frame and have flat spots at the original floor.
const front={x:.003,y:.1965,z:.663},rear={x:-.026,y:.2305,z:-.581},radius=.213;
const hubs=[front,rear];

// A narrow, round tread, rolled rim and five cast spokes. Sample neutral
// rubber, metal and axle colours from the same 1024 px photo atlas.
const rubber=[578,987],edge=[706,554],hub=[534,396],rim=[903,694],spoke=[393,232];
function wheelParts(){
  const parts=[];
  function turn(profile,colour){
    const points=profile.map(([x,r])=>new T.Vector2(r,x));
    const g=new T.LatheGeometry(points,36).rotateZ(-Math.PI/2);
    parts.push([g,colour]);
  }
  turn([[-.034,.14],[-.045,.16],[-.044,.19],[-.029,.208],[-.014,radius],
        [.014,radius],[.029,.208],[.044,.19],[.045,.16],[.034,.14]],rubber);
  turn([[-.029,.114],[-.036,.13],[-.035,.146],[.035,.146],[.036,.13],[.029,.114],[-.029,.114]],rim);
  turn([[-.062,0],[-.062,.044],[-.042,.055],[.042,.055],[.062,.044],[.062,0]],hub);
  for(let i=0;i<5;i++){
    const g=new T.BoxGeometry(.043,.085,.018).translate(0,.086,0).rotateX(i*Math.PI*2/5);
    parts.push([g,spoke]);
  }
  parts.push([new T.BoxGeometry(.012,.022,.009).translate(0,.108,0).rotateX(.52),edge]);
  return parts;
}

function separate(geometry){
  const {position:p,normal,uv,kind}=geometry.attributes;
  if(!kind||p?.count!==9264||!geometry.index||!normal||!uv)return false;
  const triangles=[],original=geometry.index.array;
  for(let i=0;i<original.length;i+=3){
    const a=original[i],b=original[i+1],c=original[i+2];
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    const h=z>0?front:rear;
    if(Math.abs(x-h.x)<.051&&Math.hypot(y-h.y,z-h.z)<.224)continue;
    triangles.push(a,b,c);
  }
  const parts=wheelParts(),n=p.count+2*parts.reduce((s,[g])=>s+g.attributes.position.count,0);
  function extend(name,a){
    const b=new T.BufferAttribute(new a.array.constructor(n*a.itemSize),a.itemSize,a.normalized);
    b.array.set(a.array);
    geometry.setAttribute(name,b);
    return b;
  }
  const positions=extend('position',p),normals=extend('normal',normal),coords=extend('uv',uv);
  extend('kind',kind);
  const centres=new T.BufferAttribute(new Float32Array(n*2),2);
  let k=p.count;
  for(const h of hubs)for(const [g,[u,v]] of parts){
    for(const i of g.index.array)triangles.push(k+i);
    const {position:q,normal:l}=g.attributes;
    for(let j=0;j<q.count;j++,k++){
      positions.setXYZ(k,h.x+q.getX(j),h.y+q.getY(j),h.z+q.getZ(j));
      normals.setXYZ(k,l.getX(j),l.getY(j),l.getZ(j));
      coords.setXY(k,(u+.5)/1024,(v+.5)/1024);
      centres.setXY(k,h.y,h.z);
    }
  }
  geometry.setAttribute('wheelHub',centres);
  geometry.setIndex(triangles);
  return true;
}

export function scooterWheels(mesh){
  if(!mesh?.geometry||!separate(mesh.geometry))return ()=>{};
  mesh.userData.axles={front:front.z,rear:-rear.z,radius,frontLift:radius-front.y,rearLift:radius-rear.y};
  const phase=new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count*2),2);
  phase.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<phase.count;i++)phase.setXY(i,1,0);
  mesh.geometry.setAttribute('wheelRoll',phase);
  mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  rotateWheels(mesh.material);
  rotateWheels(mesh.customDepthMaterial);
  return (index,travel)=>{
    const angle=travel/radius;
    phase.setXY(index,Math.cos(angle),Math.sin(angle));
    phase.needsUpdate=true;
  };
}
