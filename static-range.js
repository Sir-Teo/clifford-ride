// Cluster opaque triangles once. Each camera and shadow pass selects
// visible spans independently, keeping the original order within a bin.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray,workArray} from './static-storage.js';
import {culling,mark,registerBins,skip,unseen} from './hiz.js';
import {collectWalls,wallView,batchWalls,hidden} from './wall-view.js';
const identity=new T.Matrix4(),matrix=new T.Matrix4(),local=new T.Frustum();
const world=new T.Frustum();
const nearbyWalls=[];
// Through an open door only world-space batches beyond its edges can
// appear. Keep both tests for narrow phones and oblique views.
const throughDoor={intersectsBox:box=>world.intersectsBox(box)&&lastCamera.userData.streetView.intersectsBox(box)};
let lastFrame,lastCamera,lastView,lastScene,revision=0,answers=-1;
const lens=new T.Matrix4(),pose=new T.Matrix4(),origin=new T.Vector3(),panels=[];
// A stationary walker or parked driver can reuse the opaque spans.
// The wall list is rebuilt first, since another object may have moved
// or hidden an occluder. Keep one shared snapshot across static batches.
function updateView(camera,view){
  const walls=view?.panels;
  if(answers===culling.version&&lens.equals(camera.projectionMatrix)&&pose.equals(camera.matrixWorldInverse)&&
      origin.equals(camera.position)&&panels.length===(walls?.length??0)&&
      panels.every((p,i)=>p===walls[i]))return;
  revision++;
  answers=culling.version;
  lens.copy(camera.projectionMatrix);
  pose.copy(camera.matrixWorldInverse);
  origin.copy(camera.position);
  panels.length=0;
  if(walls)panels.push(...walls);
}
// A 16 × 16 Hilbert traversal keeps every consecutive pair of bins
// edge-adjacent, including the boundaries of the 4 × 4 terrain tiles.
// Compute it once. Each triangle needs just one lookup during upload.
function hilbert(size){
  const curve=new Uint16Array(size*size);
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    let a=z,b=x,order=0;
    for(let step=size/2;step;step>>=1){
      const u=a&step?1:0,v=b&step?1:0;
      order+=step*step*((3*u)^v);
      // Enter and leave the two outer quadrants along the other axis.
      if(!v){
        const t=a;
        a=u?size-1-b:b;
        b=u?size-1-t:t;
      }
    }
    curve[x+size*z]=order;
  }
  return curve;
}
const normalBins=hilbert(16);
export const fineBins=hilbert(32);

function partition(geometry,work,shift=0,fine=false) {
  const size=fine?32:16,curve=fine?fineBins:normalBins;
  const index = geometry.index.array, points = geometry.attributes.position.array;
  const {min,max} = geometry.boundingBox;
  const sx = (size-.001) / (max.x - min.x || 1), sz = (size-.001) / (max.z - min.z || 1);
  // Keep bin IDs in the byte workspace. The sorted index below can
  // simultaneously occupy either the 16-bit or 32-bit workspace.
  const bytes=workArray(work,Uint8Array,index.length/3*(fine?2:1));
  const ids=fine?new Uint16Array(bytes.buffer,bytes.byteOffset,index.length/3):bytes;
  const counts=new Uint32Array(curve.length>>shift);
  const bounds = [];
  for (let i=0; i<index.length; i+=3) {
    const a=index[i]*3;
    const x=(points[a]-min.x)*sx|0, z=(points[a+2]-min.z)*sz|0;
    const bin=curve[x+size*z]>>shift;
    ids[i/3]=bin;
    counts[bin]+=3;
    // The first corner chooses a bin. All three corners determine its bounds.
    const box=bounds[bin]??=new T.Box3(), lo=box.min, hi=box.max;
    for(let k=i;k<i+3;k++) {
      const p=index[k]*3, px=points[p], py=points[p+1], pz=points[p+2];
      lo.x=Math.min(lo.x,px); hi.x=Math.max(hi.x,px);
      lo.y=Math.min(lo.y,py); hi.y=Math.max(hi.y,py);
      lo.z=Math.min(lo.z,pz); hi.z=Math.max(hi.z,pz);
    }
  }
  const ranges=[];
  let end=0;
  for(let bin=0; bin<counts.length; bin++){
    const count=counts[bin];
    if(!count)continue;
    counts[bin]=end;
    ranges.push({bin,start:end,end:end+count,box:bounds[bin].expandByScalar(.01)});
    end+=count;
  }
  const sorted=workArray(work,index.constructor,index.length);
  for(let i=0;i<index.length;i+=3){
    const bin=ids[i/3], p=counts[bin];
    sorted[p]=index[i]; sorted[p+1]=index[i+1]; sorted[p+2]=index[i+2];
    counts[bin]+=3;
  }
  index.set(sorted);
  return ranges;
}

// Small surface details use a shorter range on mobile. Structural
// walls, paths, the tree canopy and the ground keep their existing reach.
// A narrow inspection lens can resolve the same feature farther away.
// Individual blades, palm leaflets and fallen leaves. Garden walls,
// hedge volumes and tree silhouettes belong to separate batches.
const fineLeaves=new Set(['gardenLeaf','gardenSpray','qianseLeaves']);
const closeFoliage=new Set(['kettleLeaves','vergeSprays',
  'dquFoliage','lakeLeaves','walkBlade']);
// At street level the outer part of the frustum can include most of
// Qifu. Keep fine ground finishes closer than the distant skyline.
const groundFinish=new Set(['kerb','hedge','pave','lane']);
// Parking stripes and drain covers are laid on continuous pavement.
// Leave the support surfaces, crossings and overhead signage independent.
const markings=new Set(['paint','laneIron','iron','flatpaint']);
const smallTrim=new Set(['crack','flowerRail','walkupIron','cultureTrim','huoliCarving',
  'kyLight','kyGlobe','martPearl','cloth','crossRail','walkIron','hongfuInterior']);
// At high map altitude (>420 m, near >5 m) sub-pixel leaves, cracks,
// produce stalls and iron grates are invisible; skip their draws cleanly.
const overviewSkip=new Set([...fineLeaves,...closeFoliage,...smallTrim,'shopProduce','iron','laneIron']);

export function staticRange(mesh,name,work,compact=false) {
  collectWalls(mesh,name);
  const {geometry,material}=mesh;
  const count=geometry.index.count;
  const reach=fineLeaves.has(name)?(compact?170:212):
    closeFoliage.has(name)?(compact?255:510):
    name==='shopProduce'?445:
    smallTrim.has(name)?(compact?390:610):
    markings.has(name)?780:
    groundFinish.has(name)?(compact?800:1050):0;
  const skipHigh=overviewSkip.has(name);
  // Tiny fixtures without distance reach keep Three's default sphere test.
  // Skip the index sort below 2k triangles, or where blending depends on primitive order.
  if(count<300&&!reach)return;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  const bounds=geometry.boundingBox.clone().expandByScalar(.01);
  const parts=material.transparent || count<6000?null:partition(geometry,work,0,compact&&count>90000);
  // A per-batch wall shortlist pays off on large split draws. Keep
  // compact and close trim on the direct test for their shorter scans.
  if(!compact&&parts&&count>gap&&parts.length>=24)parts.filterWalls=true;
  bindRange(mesh,bounds,parts,count,reach,skipHigh);
}

// Trim tiles are only 125 m across. Group each four successive Hilbert
// bins to bound the cost at 64 boxes per tile. Tiny panels and shared
// instances are never used as occluding walls.
export function trimRange(mesh,work){
  if(mesh.isInstancedMesh){
    // All tiles share the same unit box. Only its owner may change the
    // instance count, never the shared geometry's draw range.
    const count=mesh.count;
    mark(mesh,mesh.boundingBox,.02);
    if(count<100)return;
    bindRange(mesh,mesh.boundingBox.clone().expandByScalar(.01),null,count);
    mesh.onAfterRender=mesh.onAfterShadow=()=>{mesh.count=count};
    return;
  }
  const g=mesh.geometry,count=g.index.count;
  if(count<300||mesh.material.transparent)return;
  const parts=count>=6000?partition(g,work,2):null;
  bindRange(mesh,g.boundingBox.clone().expandByScalar(.01),parts,count);
}

// The ground spans the entire estate. Partition its index once and let
// Three cull 4 × 4 tiles, with finer 4 × 4 ranges within each tile. The
// geometry objects share all GPU buffers. Only drawRange is per tile.
export function terrainTiles(mesh){
  const {geometry,material}=mesh,group=new T.Group();
  geometry.computeBoundingBox();
  const tiles=[];
  for(const range of partition(geometry)){
    (tiles[range.bin>>4]??=[]).push(range);
  }
  for(const parts of tiles){
    if(!parts)continue;
    const tile=new T.BufferGeometry();
    tile.setIndex(geometry.index);
    for(const [name,attribute] of Object.entries(geometry.attributes))
      tile.setAttribute(name,attribute);
    tile.boundingBox=new T.Box3();
    for(const range of parts)tile.boundingBox.union(range.box);
    tile.boundingSphere=tile.boundingBox.getBoundingSphere(new T.Sphere());
    const child=new T.Mesh(tile,material);
    child.receiveShadow=mesh.receiveShadow;
    child.matrixAutoUpdate=false;
    bindRange(child,tile.boundingBox,parts);
    group.add(child);
  }
  // All tiles refer to the same immutable attributes. The bounds and
  // ranges above are independent of the CPU arrays from now on.
  for(const a of [...Object.values(geometry.attributes),geometry.index])a.onUpload(dropUploadedArray);
  return group;
}

// An extra draw is worth making only for a large contiguous gap.
// Small holes remain in the original draw to limit driver overhead.
// With WEBGL_multi_draw the later spans share one call, so smaller holes pay.
// At 1,000 triangles the school views drew an eighth fewer for a tenth more
// calls. Single calls keep the wider limit of 4,000.
let gap=12000;
export const setSpanGap=n=>{gap=n;revision++};
const spans=Symbol('static draw spans');
export const spanCalls={many:true};
export function enableStaticSpans(renderer){
  const draw=renderer.renderBufferDirect,gl=renderer.getContext?.();
  const many=gl?.getExtension('WEBGL_multi_draw');
  if(many)setSpanGap(3000);
  let counts=new Int32Array(64),offsets=new Int32Array(64);
  renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
    // Let the next pass restore the span without issuing an empty draw.
    if(geometry.drawRange.count===0||skip(camera,object))return;
    const cuts=geometry[spans];
    // Three intersects a group's range with the geometry's drawRange.
    // Respect existing material groups, non-triangles and wireframe views.
    if(!cuts?.length||group||material.wireframe||!object.isMesh)
      return draw.call(this,camera,scene,geometry,material,object,group);
    if(many&&spanCalls.many&&cuts.length>2){
      // Three binds the program, the vertex array and every texture for the
      // first span. They stay bound, so the others need no second setup.
      draw.call(this,camera,scene,geometry,material,object,cuts[0]);
      const n=cuts.length-1,size=geometry.index.array.BYTES_PER_ELEMENT;
      if(n>counts.length){counts=new Int32Array(2*n);offsets=new Int32Array(2*n)}
      let total=0;
      for(let i=0;i<n;i++){
        const {start,count}=cuts[i+1];
        counts[i]=count;offsets[i]=start*size;total+=count;
      }
      many.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,size===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,offsets,0,n);
      const {render}=this.info;
      render.calls++;render.triangles+=total/3;
      return;
    }
    for(let i=0;i<cuts.length;i++){
      const part=cuts[i];
      draw.call(this,camera,scene,geometry,material,object,part);
    }
  };
}

function bindRange(mesh,bounds,parts,count,reach=0,skipHigh=false){
  const {geometry}=mesh;
  geometry.userData.parts=parts;
  if(parts)registerBins(parts);
  const cuts=parts&&parts.at(-1).end-parts[0].start>3000?[]:null;
  // Reuse the groups even as the camera moves between disjoint spans.
  const pool=[];
  function add(start,end){
    const group=pool[cuts.length]??={start:0,count:0,materialIndex:0};
    group.start=start;group.count=end-start;
    cuts.push(group);
  }
  if(cuts)geometry[spans]=cuts;
  let eye,limit,previousLimit,selected=-1,ask=false;
  function outside(box,frustum,view){
    return !frustum.intersectsBox(box)||eye&&box.distanceToPoint(eye)>limit||view&&hidden(box,view);
  }
  function select(frustum,view) {
    if(cuts)cuts.length=0;
    // Buf releases vertex data after upload, so use only precomputed boxes.
    if(mesh.isInstancedMesh){
      mesh.count=outside(bounds,frustum,view)?0:count;
      return;
    }
    if(outside(bounds,frustum,view))return geometry.setDrawRange(0,0);
    if(!parts)return geometry.setDrawRange(0,count);
    if(view&&parts.filterWalls&&!view.sectors)view=batchWalls(bounds,view,nearbyWalls);
    // First discard the invisible prefix and suffix at no draw cost.
    const gone=part=>ask&&unseen(part.unit)||outside(part.box,frustum,view);
    let a=0,b=parts.length-1;
    while(a<=b &&gone(parts[a]))a++;
    if(a>b)return geometry.setDrawRange(0,0);
    while(a<b &&gone(parts[b]))b--;
    let first=parts[a].start;
    geometry.setDrawRange(first,parts[b].end-first);
    if(!cuts||b-a<2||parts[b].start-parts[a].end<gap)return;
    let end=parts[a].end;
    for(let i=a+1;i<=b;i++){
      const bin=parts[i];
      if(i<b&&gone(bin))continue;
      if(bin.start-end>=gap){
        add(first,end);
        first=bin.start;
      }
      end=bin.end;
      // Even if every remaining interior bin is hidden, this tail
      // is too short to split. Keep it in the last visible span.
      if(parts[b].start-end<gap){
        end=parts[b].end;
        break;
      }
    }
    if(cuts.length)add(first,end);
  }
  // Almost all streets are already in world coordinates. Build the
  // six frustum planes once per camera pass, including shadow passes.
  let staticId;
  function draw(renderer,scene,camera){
    ask=false;
    if(skipHigh&&(scene?camera.isPerspectiveCamera&&camera.position.y>420&&camera.near>5:camera.isOrthographicCamera&&camera.right>200)){
      if(cuts)cuts.length=0;
      selected=-1;
      if(mesh.isInstancedMesh)mesh.count=0;
      else geometry.setDrawRange(0,0);
      return;
    }
    const isId=staticId??(mesh.matrixAutoUpdate?mesh.matrixWorld.equals(identity):(staticId=mesh.matrixWorld.equals(identity)));
    // Keep shadow and overview passes independent of the street lens.
    eye=reach&&camera.isPerspectiveCamera&&camera.near<1&&isId
      ?camera.position:null;
    if(eye)limit=reach*Math.max(1,camera.projectionMatrix.elements[5]/1.5);
    const frame=renderer?.info?.render?.frame;
    if(frame===undefined||!isId){
      selected=-1;
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
      return select(local.setFromProjectionMatrix(matrix));
    }
    if(camera!==lastCamera||frame!==lastFrame||scene!==lastScene){
      lastCamera=camera;lastFrame=frame;lastScene=scene;
      world.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const view=scene&&wallView(renderer,scene,camera);
      lastView=view?.length?view:undefined;
      if(scene&&camera.isPerspectiveCamera)updateView(camera,lastView);
    }
    // Only the lens pass may skip what its own depth has hidden.
    ask=culling.active&&!!scene&&camera===culling.camera;
    // Shadow passes write their own ranges. Doorways have an additional
    // changing frustum and instance counts are restored after each draw.
    if(!mesh.isInstancedMesh&&scene&&camera.isPerspectiveCamera&&!camera.userData?.streetView){
      const distance=eye?limit:0;
      if(selected===revision&&previousLimit===distance)return;
      previousLimit=distance;
      selected=revision;
    }else{
      selected=-1;
    }
    select(camera.userData?.streetView?throughDoor:world,lastView);
  }
  mesh.onBeforeRender=draw;
  mesh.onBeforeShadow=(r,object,view,camera)=>draw(r,null,camera);
}
