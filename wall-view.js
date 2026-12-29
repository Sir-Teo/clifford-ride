// A wall can hide expensive scenery behind it, even when the camera
// frustum reaches that scenery. Use only actual opaque vertical quads,
// never roof outlines, collision volumes, glazing or presumed infill.
import * as T from './lib/three.module.min.js';

const solid=new Set(['plain','white','metal','kerb','compactRoof','compactTower','retail','indus',
  'school','dormTile','hosp','civic','hi','apt','bay','city','villa','tower','village','old','old2','old3',
  'mid','mid2','bquTile']);
const scenes=new WeakMap(),identity=new T.Matrix4();
const cell=112,limit=8;
function fixed(mesh){
  const m=mesh.material;
  return !!((m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)&&!m.transparent&&!m.alphaTest&&!m.alphaMap&&!m.displacementMap&&
    !m.clippingPlanes&&!m.wireframe&&m.depthTest&&m.depthWrite&&m.colorWrite&&m.side!==T.BackSide);
}
export function collectWalls(mesh,name){
  if(!solid.has(name)||!fixed(mesh))return;
  const g=mesh.geometry,p=g.attributes.position.array,index=g.index.array,panels=[];
  // Buf.quad stores the four corners together. Either winding can occur
  // after orient(). Check both triangles and the rectangular cross section.
  for(let i=0;i<index.length-5;i+=3){
    const k=index[i];
    if(k!==index[i+3])continue;
    const a=3*k,b=a+3,c=a+6,d=a+9;
    const h=Math.abs(p[c+1]-p[a+1]);
    if(h<2.25)continue;
    const horizontal=p[a+1]===p[b+1],r=horizontal?b:d,t=horizontal?d:b;
    if(p[a+1]!==p[r+1]||p[c+1]!==p[t+1]||p[a]!==p[t]||p[a+2]!==p[t+2]||
      p[r]!==p[c]||p[r+2]!==p[c+2])continue;
    const sign=index[i+1]===k+1?1:-1;
    if(sign===1?index[i+2]!==k+2||index[i+4]!==k+2||index[i+5]!==k+3:
      index[i+1]!==k+2||index[i+2]!==k+1||index[i+4]!==k+3||index[i+5]!==k+2)continue;
    const x=p[a],z=p[a+2],dx=p[r]-x,dz=p[r+2]-z,w=Math.hypot(dx,dz);
    if(w<4.25||w>132)continue;
    const face=sign*(horizontal?1:-1)*Math.sign(p[c+1]-p[a+1]);
    panels.push({mesh,x,z,w,h,c:dx/w,s:dz/w,y:Math.min(p[a+1],p[c+1]),face});
    i+=3;
  }
  if(!panels.length)return;
  mesh.addEventListener('added',function(){
    const scene=mesh.parent;
    if(!scene?.isScene)return;
    let state=scenes.get(scene);
    if(!state){
      state={grid:new Map(),active:[],candidates:[]};
      scenes.set(scene,state);
    }
    for(const wall of panels){
      const key=Math.floor((wall.x+wall.w*wall.c*.5)/cell)*4096+Math.floor((wall.z+wall.w*wall.s*.5)/cell);
      let here=state.grid.get(key);
      if(!here)state.grid.set(key,here=[]);
      here.push(wall);
    }
  });
}

// At the eye E a rectangle subtends a pyramid. A box can be skipped only
// when entirely inside the four side planes AND beyond the back plane.
// Inset every edge for rounding and keep a gap at the casting wall.
function pyramid(wall,eye,out){
  const {x,z,c,s,y,w,h}=wall;
  const u=c*(eye.x-x)+s*(eye.z-z);
  let nx=-s,nz=c,d=nx*(eye.x-x)+nz*(eye.z-z);
  if(d<0){nx=-nx;nz=-nz;d=-d}
  function plane(i,a,b,h,k){
    const X=c*a+nx*b,Z=s*a+nz*b;
    out[i]=X;out[i+1]=h;out[i+2]=Z;out[i+3]=k-X*x-Z*z;
  }
  plane(0,0,-1,0,-.34);
  plane(4,d,.035-u,0,-.035*d);
  plane(8,-d,u-(w-.035),0,(w-.035)*d);
  plane(12,0,y+.035-eye.y,d,-(y+.035)*d);
  plane(16,0,eye.y-(y+h-.035),-d,(y+h-.035)*d);
  return out;
}

export function wallView(renderer,scene,camera){
  const state=scenes.get(scene);
  if(!state||!camera.isPerspectiveCamera||scene.overrideMaterial||!renderer?.info)return;
  const frame=renderer.info.render.frame;
  if(state.frame===frame&&state.camera===camera)return state.active;
  state.frame=frame;state.camera=camera;
  const {active,candidates,grid}=state,eye=camera.position,m=camera.matrixWorldInverse.elements;
  active.length=0;candidates.length=0;
  if(camera.parent||camera.near>1)return;
  // Every point on the near clipping plane fits inside this radius.
  // A long wall crossing the side of the view can still hide scenery.
  const projection=camera.projectionMatrix.elements;
  const near=camera.near*Math.hypot(1,(1+Math.abs(projection[8]))/projection[0],(1+Math.abs(projection[9]))/projection[5]);
  const a=Math.floor(eye.x/cell),b=Math.floor(eye.z/cell);
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
    const walls=grid.get(i*4096+j);
    if(!walls)continue;
    for(const p of walls){
      const {mesh,x,z,c,s,w,h,y,face}=p;
      const dx=eye.x-x,dz=eye.z-z,d=-s*dx+c*dz;
      if(Math.abs(d)<near+.17||Math.abs(d)>90||d*face<0&&mesh.material.side!==T.DoubleSide)continue;
      const u=c*dx+s*dz,ax=Math.max(0,-u,u-w),ay=Math.max(0,y-eye.y,eye.y-y-h);
      const score=Math.min(w,h*2)/(Math.abs(d)+2*ax+2*ay);
      if(score<.16||ax>60||ay>20)continue;
      // Drop walls wholly behind the camera.
      const rear=m[2]*x+m[6]*y+m[10]*z+m[14]+Math.min(0,m[6]*h)+Math.min(0,(c*m[2]+s*m[10])*w);
      if(rear> -camera.near-.02||!mesh.visible||mesh.parent!==scene||!mesh.layers.test(camera.layers)||
        !fixed(mesh)||!mesh.matrixWorld.equals(identity))continue;
      p.score=score;
      candidates.push(p);
    }
  }
  candidates.sort((l,r)=>r.score-l.score);
  state.pool??=Array.from({length:limit},()=>new Float64Array(20));
  for(let i=0;i<Math.min(limit,candidates.length);i++)active.push(pyramid(candidates[i],eye,state.pool[i]));
  return active;
}
export function hidden(box,view){
  const {min,max}=box;
  wall:for(let j=0;j<view.length;j++){
    const p=view[j];
    for(let i=0;i<20;i+=4){
      const x=p[i],y=p[i+1],z=p[i+2];
      if(x*(x<0?max.x:min.x)+y*(y<0?max.y:min.y)+z*(z<0?max.z:min.z)+p[i+3]<=0)continue wall;
    }
    return true;
  }
  return false;
}
