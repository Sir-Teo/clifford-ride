// A single room owns these batches. Nothing here enters the estate's cells,
// shadow map, collision grid, parked fleet or permanent texture cache.
import * as T from './lib/three.module.min.js';
import {Buf,lin} from './world.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const V=(...p)=>new T.Vector3(...p);
const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const faces=[
  [[4,5,7,6],[0,0,1]], [[1,0,2,3],[0,0,-1]],
  [[0,4,6,2],[-1,0,0]], [[5,1,3,7],[1,0,0]],
  [[2,6,7,3],[0,1,0]], [[0,1,5,4],[0,-1,0]]
];
export function makeSchoolRoom(draw,compact){
  const scene=new T.Scene(),batches=new Map(),textures=new Set();
  scene.background=new T.Color('#e2edf2');
  const mats={
    plain:new T.MeshLambertMaterial({vertexColors:true}),
    metal:new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x323436}),
    glow:new T.MeshBasicMaterial({vertexColors:true})
  };
  const tx=canvas=>{
    const t=new T.CanvasTexture(canvas);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=compact?1:4;
    textures.add(t);
    return t;
  };
  function art(name,w,h,paint,glow=false){
    const canvas=cv(w,h);
    const g=canvas.getContext('2d');
    paint(g,w,h);
    const type=glow?T.MeshBasicMaterial:T.MeshLambertMaterial;
    mats[name]=new type({map:tx(canvas),vertexColors:true});
    return name;
  }
  function buf(m){
    if(!batches.has(m))batches.set(m,new Buf(!!mats[m]?.map));
    return batches.get(m);
  }
  const colors=new Map();
  function color(c){
    if(Array.isArray(c))return c;
    if(!colors.has(c))colors.set(c,lin(c));
    return colors.get(c);
  }
  // Local x is right, z runs into the room from its teaching wall.
  function box(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
    const b=buf(m),col=color(c),p=[];
    const rotation=ry||rx||rz?new T.Euler(rx,ry,rz,'YXZ'):null;
    for(let i=0;i<8;i++){
      const a=V(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2);
      if(rotation)a.applyEuler(rotation);
      p.push([a.x+x,a.y+y+h/2,a.z+z]);
    }
    for(const [[i,j,k,l],n] of faces){
      const normal=rotation?V(...n).applyEuler(rotation).toArray():n;
      const shade=m!=='glow'&&n[1]===0&&h>.24?[.8,.8,1,1]:undefined;
      b.quad(p[i],p[j],p[k],p[l],normal,uv,col,undefined,shade);
    }
  }
  function beam(m,a,b,w,h,c){
    const dir=b.clone().sub(a),l=dir.length(),p=a.clone().lerp(b,.5);
    box(m,p.x,p.y-h/2,p.z,w,h,l,c,Math.atan2(dir.x,dir.z),-Math.asin(dir.y/l));
  }
  function cyl(m,x,y,z,r,h,c,n=12,r1=r){
    const b=buf(m),col=color(c);
    const p=(a,h,r)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r];
    for(let i=0;i<n;i++){
      const a=2*i*Math.PI/n,t=2*(i+1)*Math.PI/n;
      const A=p(a,0,r),B=p(t,0,r),C=p(t,h,r1),D=p(a,h,r1);
      b.quad(A,B,C,D,V(Math.cos((a+t)/2),(r-r1)/h,Math.sin((a+t)/2)).normalize().toArray(),uv,col);
      b.quad(A,B,[x,y,z],[x,y,z],[0,-1,0],uv,col);
      b.quad(D,C,[x,y+h,z],[x,y+h,z],[0,1,0],uv,col);
    }
  }
  function panel(m,x,y,z,w,h,yaw=0,tint='#ffffff',coords=uv){
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const p=(u,v)=>[x+c*u,y+v,z-s*u];
    buf(m).quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),[s,0,c],coords,color(tint));
  }
  function plane(m,x,y,z,w,d,tint='#ffffff',coords=uv){
    const p=(u,v)=>[x+u*w/2,y,z+v*d/2];
    buf(m).quad(p(-1,1),p(1,1),p(1,-1),p(-1,-1),[0,1,0],coords,color(tint));
  }
  draw({V,lin,cv,tx,buf,box,cyl,beam,art,mats,panel,plane,compact});
  const sky=new T.HemisphereLight(0xfffbf4,0xd5d1d0,2.25);
  const sun=new T.DirectionalLight(0xfffbf6,1.38);
  sun.position.set(7,9,4);
  const fill=new T.DirectionalLight(0xe3f1ff,.72);
  fill.position.set(-3,4,-6);
  scene.add(sky,sun,fill);
  const meshes=[];
  for(const [m,b] of batches){
    const material=mats[m];
    if(!material)throw Error('Unknown school material '+m);
    // Buf's vertex colours use a half-range scale for the outdoor shader.
    // Indoor stock Three materials read normalized colours directly.
    for(let i=0;i<b.nv*4;i+=4)for(let k=i;k<i+3;k++)b.C[k]=Math.min(65535,2*b.C[k]);
    const mesh=new T.Mesh(b.geo(!!material.map),material);
    meshes.push(mesh);
    scene.add(mesh);
  }
  return {scene,dispose(){
    for(const {geometry} of meshes)geometry.dispose();
    for(const m of new Set(Object.values(mats))){if(m.map)textures.add(m.map);m.dispose()}
    for(const t of textures)t.dispose();
    scene.clear();
  }};
}
