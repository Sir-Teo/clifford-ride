// A single room owns these batches. Nothing here enters the estate's cells,
// shadow map, collision grid, parked fleet or permanent texture cache.
import * as T from './lib/three.module.min.js';
import {roomLighting} from './school-light.js';
import {walkFloor} from './school-walk.js';
import {releasePaint} from './static-paint.js';
import {releasePixels} from './texture-copies.js';
import {Buf,lin} from './mesh-buffer.js';
import {compactAttributes,dropUploadedArray} from './static-storage.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
const V=(...p)=>new T.Vector3(...p);
const cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const faces=[
  [[4,5,7,6],[0,0,1]], [[1,0,2,3],[0,0,-1]],
  [[0,4,6,2],[-1,0,0]], [[5,1,3,7],[1,0,0]],
  [[2,6,7,3],[0,1,0]], [[0,1,5,4],[0,-1,0]]
];
const sides=faces.slice(2); // Omit both local Z ends on beams joined to other solids.
const corners=Uint8Array.from({length:48},(_,i)=>uv[i>>1&3][i&1]);
const sideCorners=corners.subarray(0,32);
export function makeSchoolRoom(draw,compact,levels=[0]){
  const light=roomLighting(),matrix=new T.Matrix4();
  const scene=new T.Scene(),batches=new Map(),textures=new Set();
  scene.background=new T.Color('#e2edf2');
  const mats={
    plain:new T.MeshLambertMaterial({vertexColors:true}),
    metal:new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x323436}),
    glow:new T.MeshBasicMaterial({vertexColors:true}),
    outlook:light.view.material()
  };
  const tx=canvas=>{
    const t=new T.CanvasTexture(canvas);
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=compact?1:4;
    // Each room draws its own immutable artwork. Once uploaded, the GPU
    // keeps the full image until exit. Sky changes use uniforms only.
    t.onUpdate=releasePaint;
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
    if(!batches.has(m))batches.set(m,new Buf(!!mats[m]?.map,compact));
    return batches.get(m);
  }
  const colors=new Map(),edges={plain:[],metal:[]},openEdges={plain:[],metal:[]};
  function color(c){
    if(Array.isArray(c))return c;
    if(!colors.has(c))colors.set(c,lin(c));
    return colors.get(c);
  }
  // Local x is right, z runs into the room from its teaching wall.
  function box(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,openEnds=false){
    const b=buf(m),col=color(c),p=[];
    const rotation=ry||rx||rz?new T.Euler(rx,ry,rz,'YXZ'):null;
    light.box(m,x,y,z,w,h,d,rotation&&matrix.makeRotationFromEuler(rotation));
    // Nobody sees the underside of what stands on the floor.
    const grounded=!rx&&!rz&&y>-.002&&y<.013,sheet=openEnds?sides:faces;
    (openEnds?openEdges:edges)[m]?.push(grounded?-1-b.nv:b.nv);
    for(let i=0;i<8;i++){
      const a=V(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2);
      if(rotation)a.applyEuler(rotation);
      p.push([a.x+x,a.y+y+h/2,a.z+z]);
    }
    // A wall is paler towards the ceiling. The piece over a doorway picks
    // up the tone its neighbours have at that height.
    const low=y>1.9?.8+.2*y/(y+h):.8;
    // The cut edge of a laminated top is a darker strip than its face.
    const top=m==='plain'&&!rx&&!rz&&h>.012&&h<.06&&y>.35&&y<1.15&&Math.min(w,d)>.34&&col[1]>.16;
    for(let f=0;f<sheet.length-grounded;f++){
      const [[i,j,k,l],n]=sheet[f];
      const normal=rotation?V(...n).applyEuler(rotation).toArray():n;
      const shade=m!=='glow'&&n[1]===0&&h>.24?[low,low,1,1]:top&&n[1]===0?[.6,.6,.68,.68]:undefined;
      b.quad(p[i],p[j],p[k],p[l],normal,uv,col,undefined,shade);
    }
  }
  function beam(m,a,b,w,h,c,openEnds=false){
    const dir=b.clone().sub(a),l=dir.length(),p=a.clone().lerp(b,.5);
    box(m,p.x,p.y-h/2,p.z,w,h,l,c,Math.atan2(dir.x,dir.z),-Math.asin(dir.y/l),0,openEnds);
  }
  function cyl(m,x,y,z,r,h,c,n=12,r1=r,caps=3){
    light.box(m,x,y,z,r+r1,h,r+r1);
    const b=buf(m),col=color(c);
    if(y>-.002&&y<.013)caps&=2;
    // Index two rings and the two flat caps separately. Share the cap
    // centres and rim vertices instead of padding every wedge to a quad.
    const v=(dx,dy,dz,nx,ny,nz)=>b.v(x+dx,y+dy,z+dz,nx,ny,nz,0,0,...col);
    // Bit 0 selects the lower cap and bit 1 the upper. Hidden caps
    // consume neither vertices nor indices. Keep the same light volume.
    const lower=caps&1,upper=(caps>>1)&1,stride=2+lower+upper;
    const base=lower&&v(0,0,0,0,-1,0),top=upper&&v(0,h,0,0,1,0),start=b.nv;
    const slope=(r-r1)/h,scale=1/Math.hypot(1,slope);
    for(let i=0;i<n;i++){
      const a=2*i*Math.PI/n,X=Math.cos(a),Z=Math.sin(a);
      v(r*X,0,r*Z,X*scale,slope*scale,Z*scale);
      v(r1*X,h,r1*Z,X*scale,slope*scale,Z*scale);
      if(lower)v(r*X,0,r*Z,0,-1,0);
      if(upper)v(r1*X,h,r1*Z,0,1,0);
    }
    for(let i=0;i<n;i++){
      const a=start+i*stride,c=start+(i+1)%n*stride;
      if(r>0){
        if(lower)b.tri(a,a+1,c,base,a+2,c+2);
        else b.tri(a,a+1,c);
      }
      if(r1>0){
        if(upper)b.tri(c,a+1,c+1,top,c+2+lower,a+2+lower);
        else b.tri(c,a+1,c+1);
      }
    }
  }
  function panel(m,x,y,z,w,h,yaw=0,tint='#ffffff',coords=uv){
    light.pane(m,x,y,z,w,h,yaw);
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const p=(u,v)=>[x+c*u,y+v,z-s*u];
    buf(m).quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),[s,0,c],coords,color(tint));
  }
  function plane(m,x,y,z,w,d,tint='#ffffff',coords=uv){
    const p=(u,v)=>[x+u*w/2,y,z+v*d/2];
    buf(m).quad(p(-1,1),p(1,1),p(1,-1),p(-1,-1),[0,1,0],coords,color(tint));
  }
  // Rotate the first space into its neighbour's axes before batching.
  // Both spaces use the same floor mask, light volume and GPU buffers.
  function turn(x,z,quarter=false){
    for(const {P,N,nv} of batches.values())for(let i=0;i<nv;i++){
      const j=i*3,k=i*4,u=P[j],a=N[k];
      P[j]=x+(quarter?P[j+2]:-u);
      P[j+2]=z-(quarter?u:P[j+2]);
      N[k]=quarter?N[k+2]:-a;
      N[k+2]=quarter?-a:-N[k+2];
    }
    light.turn(x,z,quarter);
  }
  draw({V,lin,cv,tx,buf,box,cyl,beam,art,mats,panel,plane,compact,scene,turn,openSky:light.openSky,frosted:light.view.material,vista:light.view.vista});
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
    // Reuse the estate's normalized atlas packing. Keep linear colours
    // at full precision and leave repeating coordinates outside [0,1] alone.
    if(material.map)compactAttributes(mesh.geometry,false);
    // A two-byte corner attribute gives casework its narrow edge highlight
    // without highlighting the triangulation of textiles or curved surfaces.
    if((edges[m]?.length||openEdges[m]?.length)&&!material.map){
      const g=mesh.geometry,c=new Uint8Array(2*g.attributes.position.count);
      // A negative start marks a box without its underside.
      const mark=(list,full)=>{for(const i of list)i<0?c.set(full.subarray(8),-2-2*i):c.set(full,2*i)};
      mark(edges[m],corners);mark(openEdges[m],sideCorners);
      g.setAttribute('uv',new T.BufferAttribute(c,2).onUpload(dropUploadedArray));
    }
    meshes.push(mesh);
    scene.add(mesh);
  }
  const volumes=light.apply(meshes,compact,mats);
  for(const t of volumes)t.onUpdate=releasePixels;
  const floors=levels.map(y=>walkFloor(meshes,y));
  let lastTime=0,lastRain=0;
  function setSky(time=0,rain=0,court=false){
    if(time===lastTime&&rain===lastRain)return;
    lastTime=time;lastRain=rain;
    light.setSky(time,rain,court);
    const day=[1,.7,.09][time]*(1-rain*.32);
    scene.background.setHex([0xe2edf2,0xe8b896,0x1b304b][time]);
    sun.intensity=1.38*day;
    sky.intensity=court?2.25*(.16+.84*day):2.25;
    fill.intensity=court?.72*day:.72+.44*(1-day);
    sky.color.setHex([0xfffbf4,0xffefdf,court?0x8eb3f7:0xffefdc][time]);
  }
  return {scene,floors,setSky,dispose(){
    floors.length=0;light.release();for(const t of volumes)t.dispose();
    for(const {geometry} of meshes)geometry.dispose();
    for(const m of new Set(Object.values(mats))){if(m.map)textures.add(m.map);m.dispose()}
    // WebKit can retain the backing store of a detached canvas long after
    // a texture is gone. All these canvases are private to this room.
    for(const t of textures){
      t.dispose();
      if(t.isCanvasTexture)t.image.width=t.image.height=0;
    }
    scene.clear();
  }};
}
