import * as T from './lib/three.module.min.js';
import {merge} from './models.js';

// Sample the same weighted, packed 3x4 transforms as the crowd shader.
// Only the single seated frame changes. Both LODs and the shadow pass use it.
export function fitRider({attributes:{position,sj,sw}},data,frame,bones,female,scan,joints=null){
  const start=frame*bones*12;
  const pose=Array.from({length:bones},(_,i)=>{
    const b=start+i*12;
    return new T.Matrix4().set(...Array.from(data.subarray(b,b+12),T.DataUtils.fromHalfFloat),0,0,0,1);
  });
  const soles=[Infinity,Infinity],tilt=female?.315:.355;
  const head=new T.Box3(),j=sj.array,w=sw.array;
  // Centre indices follow the upper/lower arm and leg pairs in the pack.
  // Use two spare slots after the joints for the hip-to-thigh overlaps.
  const centres=Array.from({length:bones+2},()=>new T.Vector3()),weights=new Float64Array(bones+2);
  const p=new T.Vector3(),v=new T.Vector3(),temp=new T.Vector3();
  function sample(i,weight){
    centres[i].addScaledVector(v,weight);
    weights[i]+=weight;
  }
  for(let i=0;i<position.count;i++){
    const first=i*4,b=j[first];
    if(b>0&&b<5)continue;
    p.fromBufferAttribute(position,i);
    v.set(0,0,0);
    for(let k=first;k<first+4;k++){
      if(w[k]>1)v.addScaledVector(temp.copy(p).applyMatrix4(pose[j[k]]),w[k]/255);
    }
    if(b===5)head.expandByPoint(v);
    if(b===9||b===13)sample(b,1);
    if(b===16||b===17||b===20||b===21){
      const side=b<18?0:1;
      soles[side]=Math.min(soles[side],Math.cos(tilt)*v.y-Math.sin(tilt)*v.z);
    }
    // Estimate pivots from the overlaps of adjacent bones.
    for(let k=first;k<first+4;k++){
      const id=j[k];
      if(!w[k])continue;
      for(let l=first;l<first+4;l++){
        if(!w[l])continue;
        const next=j[l];
        if(id===0&&(next===14||next===18))sample(next===14?bones:bones+1,w[k]*w[l]);
        if(next===id+1&&(id===6||id===7||id===10||id===11||id===14||id===15||id===18||id===19))
          sample(id,w[k]*w[l]);
      }
    }
  }
  centres.forEach((point,i)=>point.divideScalar(weights[i]||1));
  // Where the joints are known, they beat an estimate from skin and sleeves.
  if(joints)for(const [i,k] of [[6,7],[7,8],[10,11],[11,12],[14,15],[15,16],[18,19],[19,20],[bones,14],[bones+1,18]]){
    centres[i].fromArray(joints[k]).applyMatrix4(pose[i<bones?i:0]);weights[i]=1;
  }
  const scale=.965,y=scan?.933:.901,z=scan?(female?-.145:-.202):(female?-.025:-.087);
  const helmet=new T.Vector3((head.max.x+head.min.x)/2,head.max.y-.116,head.max.z-.119);
  function rotate(bone,from,to,u,v){
    const rotation=new T.Quaternion().setFromUnitVectors(u.normalize(),v.normalize());
    const transform=new T.Matrix4().makeRotationFromQuaternion(rotation)
      .setPosition(from.clone().applyQuaternion(rotation).negate().add(to));
    const m=pose[bone].premultiply(transform).elements;
    for(let r=0;r<3;r++)for(let c=0;c<4;c++)
      data[start+bone*12+r*4+c]=T.DataUtils.toHalfFloat(m[c*4+r]);
  }
  function reach(root,joint0,tip,target,first,second){
    const upper=joint0.clone().sub(root),lower=tip.clone().sub(joint0);
    const a=upper.length(),c=lower.length(),axis=target.clone().sub(root);
    // Intersect the reach spheres. Keep the original bend direction and
    // stop short of a locked joint if the target is beyond this limb's reach.
    const d=T.MathUtils.clamp(axis.length(),Math.abs(a-c)+.001,a+c-.001);
    axis.normalize();
    const t=(a*a+d*d-c*c)/(2*d);
    const bend=upper.clone().addScaledVector(axis,-upper.dot(axis)).normalize();
    const joint=root.clone().addScaledVector(axis,t).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-t*t)));
    const forearm=root.clone().addScaledVector(axis,d).sub(joint);
    rotate(first,root,root,upper,joint.clone().sub(root));
    rotate(second,joint0,joint,lower,forearm);
    return {joint,lower,forearm};
  }
  for(const b of [6,10]){
    if(!weights[b]||!weights[b+1]||!weights[b+3])continue;
    const target=new T.Vector3((b===6?1:-1)*(scan?.274:.285),(scan?1.094:1.05)-y,(scan?.226:.35)-z).divideScalar(scale);
    const {joint,lower,forearm}=reach(centres[b],centres[b+1],centres[b+3],target,b+1,b+2);
    rotate(b+3,centres[b+1],joint,lower,forearm);
  }
  // Tuck each ankle back, then level the shoe around it. The sole height
  // comes from its lowest rotated vertex, including heels and toe caps.
  for(const b of [14,18]){
    const side=b===14?0:1,hip=bones+side,sole=soles[side],ankle=centres[b+1];
    if(!weights[hip]||!weights[b]||!weights[b+1]||!Number.isFinite(sole))continue;
    const height=ankle.y*Math.cos(tilt)-ankle.z*Math.sin(tilt)-sole;
    const target=new T.Vector3(b===14?.126:-.15,(scan?.375:.34)-y,(scan?.034:.063)-z).divideScalar(scale);
    target.y+=height;
    reach(centres[hip],centres[b],ankle,target,b,b+1);
    for(const i of [b+2,b+3])rotate(i,ankle,target,new T.Vector3(0,1,0),new T.Vector3(0,Math.cos(tilt),Math.sin(tilt)));
  }
  return {scale,y,z,helmet};
}

// Surface height at each axle, including the uneven static ride height
// of the scan. Keep the local road layer constant over the wheelbase.
export function alignScooter(o,dt,turn,distance,axles,ground,lift,p,q,e){
  const {front,rear,frontLift,rearLift}=axles;
  const x=Math.sin(o.h),z=Math.cos(o.h);
  const fx=o.x+x*front,fz=o.z+z*front,rx=o.x-x*rear,rz=o.z-z*rear;
  const a=ground(fx,fz)+lift(fx,fz)+frontLift,b=ground(rx,rz)+lift(rx,rz)+rearLift;
  p.y+=(a*rear+b*front)/(front+rear)-ground(o.x,o.z);
  const lean=dt>0?Math.atan(-turn*distance/(9.81*dt*dt)):0;
  o.bank=(o.bank||0)+(T.MathUtils.clamp(lean,-.2,.2)-(o.bank||0))*(1-Math.exp(-5*dt));
  q.setFromEuler(e.set(-Math.atan2(a-b,front+rear),o.h,o.bank,'YXZ'));
}

// One open-face shell per seated rider. Only the white shell takes paint.
export function riderHelmets(n){
  const pieces=[],black='#242931',silver='#dedfd5';
  const point=(theta,t,scale=1)=>{
    const c=Math.cos(theta),angle=t*(1.83-.48*Math.max(0,c)**3-.15*c);
    return new T.Vector3(.122*Math.sin(angle)*Math.sin(theta),.149*Math.cos(angle),.153*Math.sin(angle)*c).multiplyScalar(scale);
  };
  function panel(a,b,lo,hi,scale,color,cols,rows){
    const points=[],triangles=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const k=points.length;
      points.push(point(a+(b-a)*i/cols,lo+(hi-lo)*j/rows,scale));
      if(i&&j)triangles.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
    }
    const g=new T.BufferGeometry().setFromPoints(points);
    g.setIndex(triangles);
    g.computeVertexNormals();
    pieces.push([g,null,color]);
  }
  const pi=Math.PI;
  panel(0,2*pi,0,1,1,'#ffffff',28,9);
  panel(0,2*pi,.967,1.025,1.011,black,28,1);
  for(const a of [-pi/2,pi/2,pi])panel(a-.18,a+.18,.812,.887,1.018,silver,6,1);
  function strap(a,b){
    const delta=b.clone().sub(a);
    const g=new T.BoxGeometry(.006,delta.length()+.005,.016);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
    pieces.push([g.translate(...a.clone().lerp(b,.5).toArray()),null,black]);
  }
  for(const s of [-1,1]){
    const chin=new T.Vector3(s*.073,-.112,.03);
    for(const angle of [1.09,2.15])strap(point(angle*s,.98,.98),chin);
    strap(chin,new T.Vector3(s*.033,-.154,.047));
  }
  pieces.push([new T.BoxGeometry(.071,.009,.018).translate(0,-.154,.047),null,black]);
  pieces.push([new T.SphereGeometry(1,24,6).scale(.112,.009,.075).rotateX(.145).translate(0,.048,.112),null,black]);
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,side:T.DoubleSide});
  m.customProgramCacheKey=()=>'scooter-helmet';
  m.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <color_vertex>',
    'vColor=color; if(color.r>.99)vColor*=instanceColor;');
  const helmets=new T.InstancedMesh(merge(pieces),m,n);
  helmets.name='Rider helmets';
  helmets.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
  return helmets;
}
