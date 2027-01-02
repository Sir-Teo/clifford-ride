import {DataTexture,InstancedMesh,DynamicDrawUsage,PlaneGeometry,MeshBasicMaterial,LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';

// Indirect contact under parked vehicles, even when the sun is hidden.
// This layer inherits the fitted wheel plane. Fade out before the body
// ends so there is no straight strip under either bumper.
export function parkingShade(){
  const w=96,h=192,p=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((i+.5)/w-.5)*3.08,z=Math.abs((j+.5)/h-.5)*5.9;
    // Under an open sky the dark reaches a hand's width past the sills.
    const floor=Math.exp(-((x/1.12)**4+(z/2.35)**6));
    const tyres=Math.exp(-(((x-.8)/.25)**2+((z-1.38)/.4)**2));
    const feather=Math.min(1,Math.max(0,(1.51-x)*3.5),Math.max(0,(2.9-z)*2.8));
    p[(i+w*j)*4+3]=Math.round(255*feather*Math.min(.92,.78*floor+.4*tyres));
  }
  const map=new DataTexture(p,w,h);
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const plane=new PlaneGeometry(3.08,5.9).rotateX(-Math.PI/2).translate(0,.026,0);
  const shade=new MeshBasicMaterial({map,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  return [plane,shade];
}

// The same contact under cars that move and under those the player has
// left. Rows are copied from the drawn cars, so nothing is posed twice.
export function movingShade([plane,shade],max=48){
  const mesh=new InstancedMesh(plane,shade,max),to=mesh.instanceMatrix;
  to.setUsage(DynamicDrawUsage);
  mesh.name='Moving car shade';
  mesh.frustumCulled=false;mesh.renderOrder=1;mesh.count=0;
  const add=(from,i,eye)=>{
    const o=16*i;
    if(mesh.count===max||from[o+5]<.1||Math.hypot(from[o+12]-eye.x,from[o+14]-eye.z)>60)return;
    for(let j=0;j<16;j++)to.array[16*mesh.count+j]=from[o+j];
    mesh.count++;
  };
  return {mesh,update(eye,player,...groups){
    mesh.count=0;
    if(player.visible)add(player.matrixWorld.elements,0,eye);
    for(const meshes of groups)for(const m of meshes)for(let i=0;i<m.count;i++)add(m.instanceMatrix.array,i,eye);
    mesh.visible=mesh.count>0;
    if(mesh.count)to.needsUpdate=true;
  }};
}
