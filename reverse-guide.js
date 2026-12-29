// Rear axle follows the same arc as driveStep. Position the two guide
// rails at the edges of the bumper and sweep them back along that arc.
import * as T from './lib/three.module.min.js';
export function guidePoint(car,overhang,travel,side){
  const turn=-car.steer*travel,a=car.h+turn,mid=car.h+turn*.5;
  const arc=turn===0?travel:travel*Math.sin(turn*.5)/(turn*.5);
  return {
    x:-arc*Math.sin(mid)+side*Math.cos(a)-overhang*Math.sin(a),
    z:arc*Math.cos(mid)+side*Math.sin(a)+overhang*Math.cos(a)
  };
}

export function rearGuide(scene){
  const points=[],colors=[];
  const zones=[[.62,1.65,0xff603d],[1.72,3.2,0xffcd5a],[3.27,5.5,0x78ffd7]];
  for(const s of [-1,1])for(const [start,end,c] of zones){
    const color=new T.Color(c);
    const quad=(u,v,w,y)=>{
      for(const point of [[u,v],[w,v],[w,y],[u,v],[w,y],[u,y]]){
        points.push(point);
        colors.push(color.r,color.g,color.b);
      }
    };
    for(let i=0;i<8;i++){
      const d=(end-start)/8;
      quad(start+d*i,s*.937,start+d*(i+1),s*1.001);
    }
    quad(end-.06,s*.68,end,s*.94);
  }
  const geo=new T.BufferGeometry();
  const positions=new T.BufferAttribute(new Float32Array(3*points.length),3);
  geo.setAttribute('position',positions.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const rails=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,
    depthWrite:false,transparent:true,opacity:.88}));
  rails.name='Reverse path';rails.visible=false;rails.frustumCulled=false;
  scene.add(rails);
  function update(car,camera){
    const {rearAxle,rearOverhang}=camera;
    const x=car.x-rearAxle*Math.sin(car.h),z=car.z+rearAxle*Math.cos(car.h);
    // Use a plane parallel to the road at the rear axle. Keep an overlay
    // visible over the asphalt and let intervening vehicles occlude it.
    const grade=Math.tan(car.pitch),bank=Math.tan(car.bank);
    const s=Math.sin(car.h),c=Math.cos(car.h);
    for(let i=0;i<points.length;i++){
      const [d,w]=points[i],p=guidePoint(car,rearOverhang,d,w);
      const y=car.y+.096+grade*(p.x*s-p.z*c-rearAxle)-bank*(p.x*c+p.z*s);
      positions.setXYZ(i,x+p.x,y,z+p.z);
    }
    positions.needsUpdate=true;
    rails.visible=true;
  }
  return {rails,update};
}
