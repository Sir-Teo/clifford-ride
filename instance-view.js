// The distance bands change every few metres. Camera and sun visibility can
// change on every frame. Keep the band in survey order and only upload rows
// that move when the visible subset changes.
import * as T from './lib/three.module.min.js';
import {hidden} from './wall-view.js';
import {culling,register,unseen} from './hiz.js';

// Reuse the bound expanded for wind and scale. A partial overlap
// must leave the instance visible, including its moving tips.
const box=new T.Box3();
function behind(walls,x,y,z,r){
  box.min.set(x-r,y-r,z-r);
  box.max.set(x+r,y+r,z+r);
  return hidden(box,walls);
}

// Match Three's sphere test on the packed band directly. Leave the planes
// in double precision so a grazing crown or a lamp post cannot flicker.
function inView(planes,x,y,z,cut){
  for(let k=0;k<6;k++){
    const p=planes[k],n=p.normal;
    if(n.x*x+n.y*y+n.z*z+p.constant<cut)return false;
  }
  return true;
}

// The renderer mutates the same frusta in place. Compare the six planes,
// including translation, rather than relying on camera or light identity.
function changed(previous,current){
  for(let i=0;i<6;i++){
    if(!previous.planes[i].equals(current.planes[i])){
      previous.copy(current);
      return true;
    }
  }
  return false;
}

export function streetVisibility(layers,tiles){
  const camera=new T.Frustum(),sun=new T.Frustum();
  const previous=[];
  let fresh=true,answers=-1;
  return {
    reset(){fresh=true},
    update(view,shadow,walls,ask=false){
      if(answers!==culling.version){answers=culling.version;fresh=true}
      // A panel can disappear or be replaced at a stationary camera.
      // The wall pass reuses its scratch arrays across frames.
      const panels=walls?.panels??walls,n=panels?.length??0;
      if(previous.length!==n||previous.some((p,i)=>p!==panels[i])){
        previous.length=n;
        for(let i=0;i<n;i++)previous[i]=panels[i];
        fresh=true;
      }
      const moved=changed(camera,view)||fresh,lit=changed(sun,shadow)||fresh;
      if(!moved&&!lit)return;
      for(const tile of tiles)if(moved||tile.cast)tile.cull(view,walls,shadow);
      for(const layer of layers)if(moved||layer.cast)layer.instances.draw(view,shadow,walls,ask);
      fresh=false;
    }
  };
}

const cell=22;
export function instanceView(source,meshes,limit,cast){
  const shape=new T.Box3();
  let vertices=0;
  for(const m of meshes){
    const g=m.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    shape.union(g.boundingBox);
    vertices+=(g.index??g.attributes.position).count;
  }
  // Cover wind displacement in the leaf shader, including stretched trees.
  const extent=Math.max(Math.abs(shape.min.y),Math.abs(shape.max.y));
  shape.expandByScalar(.02+.015*extent);
  const {x,y,z}=shape.getCenter(new T.Vector3());
  const half=shape.getSize(new T.Vector3()).multiplyScalar(.5);
  const rows=new Uint32Array(limit),uploaded=new Int32Array(limit).fill(-1);
  const spheres=new Float32Array(limit*4);
  const {instanceMatrix,instanceColor}=meshes[0];
  // Three draws shadows first. Pack camera-visible rows at the front
  // and append offscreen casters. Both passes use one uploaded buffer.
  const order=new Uint32Array(limit);
  let size=0,visible=0,combined=0,casters=0,lightPlanes;
  // Compact phones reuse the shadow map between refreshes. Only
  // scan when a draw is requested, once across all parts of the model.
  function shadowCount(){
    if(lightPlanes){
      while(casters){
        const k=order[casters-1]*4;
        if(inView(lightPlanes,spheres[k],spheres[k+1],spheres[k+2],-spheres[k+3]))break;
        casters--;
      }
      lightPlanes=null;
    }
    return casters;
  }
  for(const mesh of meshes){
    mesh.onBeforeRender=()=>{mesh.count=visible};
    mesh.onAfterRender=()=>{mesh.count=combined};
    if(cast){
      mesh.onBeforeShadow=()=>{mesh.count=shadowCount()};
      mesh.onAfterShadow=mesh.onAfterRender;
    }
  }
  // A planting cell stands or falls as one box. Rows never leave it. The
  // detail levels of one kind share the cells, with room for their outlines.
  const cells=source.fixed?source.cells??=plantingCells():null;
  function plantingCells(){
    const ids=new Uint32Array(source.n),found=new Map();
    for(let i=0;i<source.n;i++){
      bound(i,0);
      const key=Math.floor(source.m[16*i+12]/cell)*65536+Math.floor(source.m[16*i+14]/cell);
      let c=found.get(key);
      if(!c)found.set(key,c={box:new T.Box3(),rows:[]});
      const [x,y,z,s]=spheres,r=1.12*s+.1;
      box.min.set(x-r,y-r,z-r);box.max.set(x+r,y+r,z+r);
      c.box.union(box);c.rows.push(i);
    }
    for(const c of found.values()){const id=register(c.box);for(const i of c.rows)ids[i]=id}
    return ids;
  }
  function reset(){size=0}
  function add(i){
    rows[size]=i;
    bound(i,size);
    size++;
  }
  function bound(i,size){
    // Transform the padded box directly from the packed affine matrix.
    // A tall tree can stretch vertically without widening its whole crown.
    const m=source.m,j=i*16,k=size*4;
    spheres[k]=x*m[j]+y*m[j+4]+z*m[j+8]+m[j+12];
    spheres[k+1]=x*m[j+1]+y*m[j+5]+z*m[j+9]+m[j+13];
    spheres[k+2]=x*m[j+2]+y*m[j+6]+z*m[j+10]+m[j+14];
    const a=m[j]*half.x,b=m[j+1]*half.x,c=m[j+2]*half.x;
    const d=m[j+4]*half.y,e=m[j+5]*half.y,f=m[j+6]*half.y;
    const g=m[j+8]*half.z,h=m[j+9]*half.z,l=m[j+10]*half.z;
    // Bound all eight signed sums of the half axes, even under shear.
    const cross=Math.abs(a*d+b*e+c*f)+Math.abs(a*g+b*h+c*l)+Math.abs(d*g+e*h+f*l);
    spheres[k+3]=Math.sqrt(a*a+b*b+c*c+d*d+e*e+f*f+g*g+h*h+l*l+2*cross)+.01;
  }
  function draw(view,shadow,walls,ask){
    // A distant silhouette costs less to draw than to check against
    // every nearby wall. Reserve the check for more detailed models.
    const screen=vertices>=480&&walls?.length;
    let back=limit;
    visible=0;
    for(let j=0;j<size;j++){
      if(view){
        const k=j*4,x=spheres[k],y=spheres[k+1],z=spheres[k+2],cut=-spheres[k+3];
        if(!inView(view.planes,x,y,z,cut)||ask&&cells&&unseen(cells[rows[j]])||screen&&behind(walls,x,y,z,-cut)){
          if(cast&&inView(shadow.planes,x,y,z,cut))order[--back]=j;
          continue;
        }
      }
      order[visible++]=j;
    }
    combined=visible+(limit-back);
    // An offscreen caster at the end needs the entire shadow draw.
    // Otherwise stop at the last row intersecting the light's frustum.
    // Keep both the camera order and the shared upload unchanged.
    casters=combined;
    lightPlanes=cast&&view&&back===limit?shadow.planes:null;
    let first=limit,last=0;
    for(let n=0;n<combined;n++){
      const i=rows[order[n<visible?n:limit-1-(n-visible)]];
      if(uploaded[n]!==i){
        uploaded[n]=i;
        first=Math.min(first,n);last=n+1;
        for(let k=0;k<16;k++)instanceMatrix.array[16*n+k]=source.m[16*i+k];
        for(let k=0;k<3;k++)instanceColor.array[3*n+k]=source.c[3*i+k];
      }
    }
    for(const m of meshes){m.count=combined;m.visible=combined>0}
    if(first>=last)return;
    for(const attr of [instanceMatrix,instanceColor]){
      // Several simulation ticks can precede an upload. Never discard a
      // pending range until Three has sent it to the GPU.
      const prev=attr.updateRanges[0],start=first*attr.itemSize,end=last*attr.itemSize;
      if(prev){
        const high=Math.max(prev.start+prev.count,end);
        prev.start=Math.min(start,prev.start);
        prev.count=high-prev.start;
      }else attr.addUpdateRange(start,end-start);
      attr.needsUpdate=true;
    }
  }
  return {reset,add,draw};
}

// Moving vehicles keep a fixed instance slot for their wheels, lamps
// and plates. Trim the invisible tail independently for each camera and
// shadow pass. Earlier slots stay put even if the last car comes back.
export function trafficRange(mesh){
  const {geometry}=mesh;
  if(!geometry.boundingSphere)geometry.computeBoundingSphere();
  const {center,radius}=geometry.boundingSphere;
  // Rotation happens around the model origin, including steering and
  // suspension. Enclose the whole body at any heading and allow for trim.
  movingRange(mesh,center.length()+radius+.4);
}

// The pedestrian rigs and vehicles see the same camera in each pass.
// Snapshot both matrices because the renderer updates them in place.
// The planes are consumed synchronously, including on a switch to shadows.
const movingFrustum=new T.Frustum(),combined=new T.Matrix4();
const lens=new T.Matrix4(),eye=new T.Matrix4();
let ready=false;
function movingPlanes(camera){
  if(!ready||!lens.equals(camera.projectionMatrix)||!eye.equals(camera.matrixWorldInverse)){
    lens.copy(camera.projectionMatrix);
    eye.copy(camera.matrixWorldInverse);
    movingFrustum.setFromProjectionMatrix(combined.multiplyMatrices(lens,eye));
    ready=true;
  }
  return movingFrustum.planes;
}

// Animated pedestrians need a radius that includes every pose. Their
// geometry bounds only describe the neutral pose before skinning.
export function movingRange(mesh,radius){
  const {instanceMatrix}=mesh,cut=-radius;
  let count=mesh.count;
  function select(camera){
    count=mesh.count;
    if(!count)return;
    const planes=movingPlanes(camera);
    const a=instanceMatrix.array;
    let n=count;
    while(n){
      const i=16*n-4;
      if(inView(planes,a[i],a[i+1],a[i+2],cut))break;
      n--;
    }
    mesh.count=n;
  }
  mesh.onBeforeRender=(r,scene,camera)=>select(camera);
  mesh.onBeforeShadow=(r,m,view,camera)=>select(camera);
  mesh.onAfterRender=mesh.onAfterShadow=()=>{mesh.count=count};
}

// Preserve the simulation slot used by car entry, wheel phase and plate
// lookup. Only the small per-instance streams need a second, dense order.
// Keep the original order within each pass so depth ties stay unchanged.
// A detail level gives the lighter mesh, its paint and where it takes
// over, and the windows of the close body when they are a separate draw.
export function trafficBatch(source,detail){
  const {geometry:g,count}=source;
  function dense(index,material,pane){
    const geometry=new T.BufferGeometry();
    geometry.setIndex(index);
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.customDepthMaterial=source.customDepthMaterial;
    mesh.instanceColor=source.instanceColor.clone();
    const streams=[[source.instanceMatrix,mesh.instanceMatrix],[source.instanceColor,mesh.instanceColor]];
    for(const [name,a] of Object.entries(g.attributes)){
      if(!a.isInstancedBufferAttribute)geometry.setAttribute(name,a);
      else{
        const copy=a.clone();
        geometry.setAttribute(name,copy);
        streams.push([a,copy]);
      }
    }
    let glass;
    if(pane){
      const windows=new T.BufferGeometry();
      for(const name in geometry.attributes)windows.setAttribute(name,geometry.attributes[name]);
      windows.setIndex(pane.index);
      glass=new T.InstancedMesh(windows,pane.material,count);
      glass.instanceMatrix=mesh.instanceMatrix;glass.instanceColor=mesh.instanceColor;
      glass.userData.pane=true;
    }
    return {mesh,glass,streams,rows:new Int32Array(count).fill(-1),versions:new Int32Array(streams.length).fill(-1),n:0,changed:false};
  }
  const close=dense(g.index,source.material,detail?.glass),far=detail&&dense(detail.index,detail.material);
  const meshes=[close.mesh,close.glass,far?.mesh].filter(Boolean);
  for(const mesh of meshes)trafficRange(mesh);
  const reach=detail?detail.from**2:Infinity;
  const {center,radius}=close.mesh.geometry.boundingSphere,cut=-(center.length()+radius+.4);
  const matrices=source.instanceMatrix.array;
  function finish(set){
    const {mesh,glass,streams,rows,versions,n}=set;
    if(n>mesh.count)set.changed=true;
    mesh.visible=n>0;
    mesh.count=n;
    if(glass){glass.visible=n>0;glass.count=n}
    if(!n)return;
    for(let j=0;j<streams.length;j++){
      const [src,dst]=streams[j];
      if(!set.changed&&versions[j]===src.version)continue;
      versions[j]=src.version;
      const {itemSize:w,array}=src;
      for(let i=0;i<n;i++)for(let k=0;k<w;k++)dst.array[i*w+k]=array[rows[i]*w+k];
      dst.clearUpdateRanges();
      dst.addUpdateRange(0,n*w);
      dst.needsUpdate=true;
    }
  }
  function update(view,shadow,eye){
    close.n=0;close.changed=false;
    if(far){far.n=0;far.changed=false}
    for(let i=0;i<count;i++){
      const j=16*i+12,x=matrices[j],y=matrices[j+1],z=matrices[j+2];
      if(view&&!inView(view.planes,x,y,z,cut)&&!inView(shadow.planes,x,y,z,cut))continue;
      const set=far&&eye&&(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2>reach?far:close;
      if(set.rows[set.n]!==i){set.rows[set.n]=i;set.changed=true}
      set.n++;
    }
    finish(close);
    if(far)finish(far);
  }
  return {mesh:close.mesh,meshes,update};
}
