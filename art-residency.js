// Keep only the mip levels a picture can show from here.
//
// Signs, paving and shop art are painted once and then stood on the GPU at
// full size, with the far side of the estate as sharp as the near one. From
// a distance the GPU never reads the large levels. This keeps a lossless
// PNG of each picture, drops the levels out of reach and puts them back
// before the rider is close enough to need them. Everything slow happens in
// a worker or in the browser's own decoder. A frame does at most one small
// piece of GPU work.
import * as T from './lib/three.module.min.js';
import {releasePaint} from './static-paint.js';
import {artKeys,artOf,texelsPerMetre} from './art-density.js';

const SLICE=1<<19; // texels uploaded in one frame, 2 MB
const gone=c=>{c.width=c.height=1};

// The smallest mip level which trilinear filtering can read at a distance.
// `wide` allows for the corners of the lens, where a surface facing the rider
// is nearer in depth than along the ray. A quarter level covers rounding.
export function sharpestLevel(texels,distance,lens){
  if(!(texels>0))return 0;
  const level=Math.log2(texels*2*distance*lens.wide/(lens.zoom*lens.height))-.25;
  return Math.max(0,Math.floor(level));
}
export function lensOf(camera,height){
  const e=camera.projectionMatrix.elements;
  return {zoom:e[5],height,wide:1/Math.sqrt(1+1/(e[5]*e[5])+1/(e[0]*e[0]))};
}

// Lossless and off the main thread. Without a worker canvas nothing is
// dropped, and every picture stays as it would without this module.
function pngWorker(){
  if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function')return null;
  try{
    const code=`onmessage=async({data})=>{try{
      const c=new OffscreenCanvas(data.width,data.height),g=c.getContext('2d');
      g.globalCompositeOperation='copy';g.drawImage(data,0,0);data.close();
      postMessage(await c.convertToBlob({type:'image/png'}));
    }catch(e){postMessage(null)}}`;
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'})),worker=new Worker(url);
    const waiting=[];
    worker.onmessage=({data})=>waiting.shift()?.(data);
    worker.onerror=()=>{while(waiting.length)waiting.shift()(null)};
    return bitmap=>new Promise(done=>{waiting.push(done);worker.postMessage(bitmap,[bitmap])});
  }catch{return null}
}

export function artResidency(renderer,scene){
  const gl=renderer.getContext(),{properties,state}=renderer;
  let encode=pngWorker(),proof=null,proven=false;
  const entries=new Map(),order=[],checked=new WeakSet(),used=new WeakMap(),point=new T.Vector3();
  let cursor=0,job=null,lens=null,idle=0;
  const leaving=[];
  let last=null,hurry=0,all=false,eyeX,eyeZ;
  const stats={entries:0,stored:0,jobs:0};

  function entry(t){
    const image=t.image;
    let e=entries.get(image);
    if(e)return e.textures.includes(t)||sameSampler(e.textures[0],t)?(e.textures.includes(t)||e.textures.push(t),e):(e.fixed=true,null);
    const canvas=typeof image.getContext==='function'?image:null,url=canvas?null:image.src;
    // Only painted surfaces marked as finished may lose their canvas.
    if(canvas?t.onUpdate!==releasePaint:!url)return null;
    e={textures:[t],canvas,url,blob:null,w:image.width,h:image.height,level:0,ready:false,
      fixed:!t.generateMipmaps||t.minFilter!==T.LinearMipmapLinearFilter,users:[],materials:new Set(),near:null,texels:0,cap:5};
    e.levels=1+Math.floor(Math.log2(Math.max(e.w,e.h)));
    entries.set(image,e);order.push(e);stats.entries++;
    return e;
  }
  const sameSampler=(a,b)=>a.colorSpace===b.colorSpace&&a.flipY===b.flipY&&a.wrapS===b.wrapS&&a.wrapT===b.wrapT&&
    a.magFilter===b.magFilter&&a.minFilter===b.minFilter&&a.anisotropy===b.anisotropy&&a.generateMipmaps===b.generateMipmaps;

  // Call before the first picture, while the vertices are still in memory.
  function collect(){
    if(!encode)return;
    const shared=new Map();
    scene.updateMatrixWorld();
    scene.traverse(o=>{
      if(!o.isMesh)return;
      const list=Array.isArray(o.material)?o.material:[o.material];
      for(const m of list)for(const key of artKeys){
        const t=m?.[key];
        if(!t?.isTexture||t.isDataTexture||t.isRenderTargetTexture||t.channel)continue;
        const image=t.image;
        if(!(image?.width*image?.height>=65536))continue;
        const e=entry(t);
        if(!e)continue;
        e.materials.add(m);
        if(e.near){if(!e.meshes.has(o))e.fixed=true;continue}
        // Anything which moves, or whose size on the ground is unknown,
        // keeps the full picture.
        if(o.matrixAutoUpdate||o.isSkinnedMesh||list.length>1||m.isShaderMaterial){e.fixed=true;continue}
        const g=o.geometry,base=artOf(m);
        let texels=shared.get(g)??g.userData.texels;
        if(texels===undefined&&g.attributes.uv){
          texels=texelsPerMetre(g,base.image.width*Math.abs(base.repeat.x),base.image.height*Math.abs(base.repeat.y));
          shared.set(g,texels);
        }
        texels=(texels||0)*Math.min(image.width/base.image.width,image.height/base.image.height);
        if(o.isInstancedMesh||o.matrixWorld.getMaxScaleOnAxis()>1.0001)texels=0;
        if(!texels){e.fixed=true;continue}
        if(!g.boundingBox)g.computeBoundingBox();
        const parts=g.userData.parts;
        e.users.push({texels,boxes:parts?.length?parts.map(p=>p.box):[g.boundingBox.clone().applyMatrix4(o.matrixWorld)]});
      }
      for(const m of list)if(m?.uniforms)for(const u of Object.values(m.uniforms)){const e=u?.value?.isTexture&&entries.get(u.value.image);if(e)e.fixed=true}
    });
    for(const e of order)for(const t of e.textures)watch(e,t);
    proof=prove();
  }
  // Three's own first upload still works as before. The drawing surface then
  // stays only until its PNG is ready.
  function watch(e,t){
    if(!e.canvas||e.fixed||!e.near&&!e.users.length)return;
    t.onUpdate=()=>{t.onUpdate=null;e.ready=true;if(e.blob)drop(e)};
  }
  function drop(e){if(e.canvas){gone(e.canvas);e.canvas=null}}

  // `gx,gy` are the same two derivatives, taken outside a branch.
  const gradient=/dFdx\(\s*v(Map|EmissiveMap)Uv\s*\)|,\s*gx,\s*gy\s*\)/;
  // Custom shaders may read a picture at another scale, or through a uniform
  // of their own. The compiled program settles it.
  function inspect(m){
    const held=properties.get(m),program=held.currentProgram;
    if(!program||checked.has(m))return;
    checked.add(m);
    const fragment=gl.getShaderSource(program.fragmentShader)||'',vertex=gl.getShaderSource(program.vertexShader)||'';
    for(const key of artKeys){
      const e=m[key]&&entries.get(used.get(m[key])??m[key].image);
      if(!e)continue;
      const own='v'+key[0].toUpperCase()+key.slice(1)+'Uv';
      let plain=(vertex.match(new RegExp(own+'\\s*[-+*/]?=','g'))||[]).length===1;
      for(const [,call,arg,rest] of fragment.matchAll(new RegExp('(\\w+)\\s*\\(\\s*'+key+'\\s*,\\s*([^,()]+)([^;]*)','g')))
        if(arg.trim()!==own&&!(call==='textureGrad'&&gradient.test(rest))||/^(textureLod|texelFetch)$/.test(call))plain=false;
      if(!plain)e.fixed=true;
    }
    for(const [name,u] of Object.entries(held.uniforms||{})){
      const e=u?.value?.isTexture&&u.value!==m[name]&&entries.get(used.get(u.value)??u.value.image);
      if(e)e.fixed=true;
    }
  }

  function distance(e){
    if(all)return [0,0];
    let wanted=Infinity,loose=Infinity;
    if(e.near){const d=e.near();return [sharpestLevel(e.texels,Math.max(0,d/1.2-2),lens),sharpestLevel(e.texels,Math.max(0,d/1.5-4),lens)]}
    for(const u of e.users){
      let d=Infinity;
      for(const b of u.boxes){const q=b.distanceToPoint(point);if(q<d)d=q}
      // Ask early enough for a car to arrive after the picture does.
      wanted=Math.min(wanted,sharpestLevel(u.texels,Math.max(0,d/1.15-18),lens));
      loose=Math.min(loose,sharpestLevel(u.texels,Math.max(0,d/1.4-30),lens));
    }
    return [wanted,loose];
  }
  const handle=e=>properties.get(e.textures[0]).__webglTexture;
  function adopt(e,x){
    const old=new Set();
    for(const t of e.textures){
      const p=properties.get(t);
      if(p.__webglTexture)old.add(p.__webglTexture);
      p.__webglTexture=x;p.__version=t.version;
      used.set(t,e.textures[0].image);
      t.onUpdate=null;
    }
    for(const o of old)gl.deleteTexture(o);
    state.unbindTexture();
    e.ready=true;
  }
  function allocate(e,level){
    const t=e.textures[0],x=gl.createTexture(),w=Math.max(1,e.w>>level),h=Math.max(1,e.h>>level);
    const wrap={[T.RepeatWrapping]:gl.REPEAT,[T.MirroredRepeatWrapping]:gl.MIRRORED_REPEAT},two=gl.TEXTURE_2D;
    state.bindTexture(two,x);
    gl.texParameteri(two,gl.TEXTURE_WRAP_S,wrap[t.wrapS]??gl.CLAMP_TO_EDGE);
    gl.texParameteri(two,gl.TEXTURE_WRAP_T,wrap[t.wrapT]??gl.CLAMP_TO_EDGE);
    gl.texParameteri(two,gl.TEXTURE_MAG_FILTER,t.magFilter===T.NearestFilter?gl.NEAREST:gl.LINEAR);
    gl.texParameteri(two,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const ext=gl.getExtension('EXT_texture_filter_anisotropic'),n=Math.min(t.anisotropy,renderer.capabilities.getMaxAnisotropy());
    if(ext&&n>1)gl.texParameterf(two,ext.TEXTURE_MAX_ANISOTROPY_EXT,n);
    gl.texStorage2D(two,e.levels-level,t.colorSpace===T.SRGBColorSpace?gl.SRGB8_ALPHA8:gl.RGBA8,w,h);
    return x;
  }
  // The smaller texture takes the finished levels of the larger one.
  function trimmed(e,from,at,level){
    const x=allocate(e,level),fb=gl.createFramebuffer();
    state.bindFramebuffer(gl.FRAMEBUFFER,fb);
    for(let l=level;l<e.levels;l++){
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,from,l-at);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,l-level,0,0,0,0,Math.max(1,e.w>>l),Math.max(1,e.h>>l));
    }
    state.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.deleteFramebuffer(fb);
    state.unbindTexture();
    return x;
  }
  function rowsTo(x,bitmap,y,n){
    state.bindTexture(gl.TEXTURE_2D,x);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,bitmap.width,n,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
    state.unbindTexture();
  }
  // Send one tiny picture all the way round before trusting this browser
  // with the signs. If it returns changed, every canvas stays as it was.
  async function prove(){
    const size=4,c=document.createElement('canvas');
    c.width=c.height=size;
    const g=c.getContext('2d'),colour=y=>[40+50*y,200-45*y,90+20*y];
    for(let y=0;y<size;y++){g.fillStyle=`rgb(${colour(y)})`;g.fillRect(0,y,size,1)}
    let good=false;
    try{
      const blob=await encode(await createImageBitmap(c,{colorSpaceConversion:'none'}));
      const bitmap=await createImageBitmap(blob,options({flipY:true}));
      const x=gl.createTexture(),fb=gl.createFramebuffer(),out=new Uint8Array(4*size*size);
      state.bindTexture(gl.TEXTURE_2D,x);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,size,size);
      rowsTo(x,bitmap,0,1);rowsTo(x,bitmap,1,size-1);
      bitmap.close();
      state.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,out);
      state.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.deleteFramebuffer(fb);gl.deleteTexture(x);
      good=true;
      for(let y=0;y<size;y++){
        const want=[...colour(size-1-y),255];
        for(let k=0;k<4;k++)if(Math.abs(out[4*size*y+k]-want[k])>1)good=false;
      }
    }catch{}
    if(good){proven=true;return}
    encode=null;
    for(const e of order)for(const t of e.textures)if(e.canvas&&t.onUpdate)t.onUpdate=releasePaint;
    for(const e of order)if(e.canvas&&handle(e)&&e.ready)drop(e);
  }
  const options=t=>({premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:t.flipY?'flipY':'none'});

  function* fill(e,level){
    let bitmap,failed=false;
    createImageBitmap(e.blob,options(e.textures[0])).then(b=>{bitmap=b},()=>{failed=true});
    while(!bitmap&&!failed)yield true;
    if(failed||bitmap.width!==e.w||bitmap.height!==e.h){e.fixed=e.stuck=true;bitmap?.close();return}
    let x=allocate(e,0);
    const rows=Math.max(1,Math.floor(SLICE/e.w));
    for(let y=0;y<e.h;y+=rows){
      const n=Math.min(rows,e.h-y);
      rowsTo(x,bitmap,y,n);
      yield;
    }
    bitmap.close();
    state.bindTexture(gl.TEXTURE_2D,x);
    gl.generateMipmap(gl.TEXTURE_2D);
    state.unbindTexture();
    yield;
    if(level){const y=trimmed(e,x,0,level);gl.deleteTexture(x);x=y}
    adopt(e,x);
    e.level=level;
    if(e.blob)drop(e);
  }
  // A downloaded picture keeps its compressed file, a painted one its PNG.
  function* store(e){
    let done=false;
    (e.canvas?createImageBitmap(e.canvas,{colorSpaceConversion:'none'}).then(encode):
      fetch(e.url).then(r=>r.ok?r.blob():null)).catch(()=>null).then(blob=>{
      e.blob=blob;done=true;
      if(!blob)e.fixed=true;else stats.stored+=blob.size;
    });
    while(!done)yield true;
    if(e.blob&&e.ready)drop(e);
  }
  function* trim(e,level){
    if(!handle(e))return; // Disposed of since it was planned.
    adopt(e,trimmed(e,handle(e),e.level,level));
    e.level=level;
  }

  // What to do for one picture, and how badly it is needed.
  function plan(e){
    for(const m of e.materials)inspect(m);
    if(e.stuck||!e.near&&!e.users.length)return null;
    const t=e.textures[0];
    // Something else may upload a picture first, or dispose of it.
    if(!handle(e))e.ready=false;
    else if(!e.ready)e.ready=t.version>0&&properties.get(t).__version===t.version;
    const [wanted,loose]=e.fixed?[0,0]:distance(e),last=e.levels-1;
    if(e.fixed){
      if(e.level)return [fill,0,0];
      if(e.canvas&&e.ready)drop(e);
      if(e.blob&&!e.canvas){stats.stored-=e.blob.size;e.blob=null}
      return null;
    }
    if(e.ready&&wanted<e.level)return [fill,0,Math.min(wanted,last)];
    if(!e.blob)return [store,2];
    if(!e.ready)return [fill,1,Math.min(loose,last,e.cap)];
    const target=Math.min(loose,last,e.cap);
    if(target>e.level)return [trim,3,target];
    return null;
  }
  function look(camera){
    camera.getWorldPosition(point);
    // After a jump across the estate a few frames may do more.
    if(last&&last.distanceToSquared(point)>60**2)hurry=90;
    (last??=new T.Vector3()).copy(point);
    lens=lensOf(camera,renderer.domElement.height);
  }
  function next(count){
    let best=null,chosen;
    for(let i=0;i<count&&order.length;i++){
      const e=order[cursor++%order.length],p=plan(e);
      if(p&&(!best||p[1]<best[1])){best=p;chosen=e}
    }
    if(!best)return false;
    stats.jobs++;
    job=best[0](chosen,best[2]);
    return true;
  }
  // Once a frame. Skip most frames when everything is in place.
  function update(camera){
    if(leaving.length)depart();
    if(!proven||!encode||!order.length)return;
    if(hurry)hurry--;
    // A car at full speed covers over a metre a frame. Keep up with it.
    const {x,z}=camera.position,step=Math.hypot(x-eyeX,z-eyeZ);
    eyeX=x;eyeZ=z;
    if(step>.55)hurry=Math.max(hurry,12);
    if(job){
      for(let n=hurry?3:1;n--&&job;)if(job.next().done)job=null;
      idle=0;
      return;
    }
    if(idle>order.length/24&&++idle%4)return;
    look(camera);
    idle=next(hurry?order.length:24)?0:idle+1;
  }
  // For fixed cameras in tests: finish all work for this view, or bring
  // every picture back to full size.
  async function settle(camera,full=false){
    await proof;
    if(!encode)return;
    all=full;
    do{
      while(job){const r=job.next();if(r.done)job=null;else if(r.value)await new Promise(f=>setTimeout(f,1))}
      look(camera);
    }while(next(order.length));
    all=false;
  }
  // Figures and vehicles share one picture however many are about. `near`
  // gives the distance to the closest. The rider on foot is also one of the
  // crowd. `cap` protects a flat colour beside lettering from blending with
  // it. Call this before `collect` for meshes which are already there.
  function figure({material,geometry},near,meshes=[],cap=5){
    const {map,normalMap}=material,image=map?.image;
    if(!encode||!image)return;
    const held=[];
    const texels=texelsPerMetre(geometry,image.width,image.height,.04);
    for(const t of [map,normalMap]){
      const e=t&&entry(t);
      if(!e)continue;
      e.materials.add(material);
      (e.nears??=[]).push(near);
      e.meshes=new Set(meshes);
      e.cap=cap;
      e.near=()=>{let d=Infinity;for(const f of e.nears)d=Math.min(d,f());return d};
      e.texels=texels*Math.min(1,e.w/image.width);
      watch(e,t);
      held.push([e,t]);
      // Three would hand a new texture of this picture the first upload,
      // which may have been replaced since. Give it the current one.
      const x=e.ready&&e.textures[0]!==t&&handle(e);
      if(x&&!properties.get(t).__webglTexture){
        const p=properties.get(t);
        p.__webglTexture=x;p.__version=t.version;used.set(t,t.image);
      }
    }
    // Call before the figure is disposed of.
    return ()=>{for(const [e,t] of held.splice(0))leaving.push([e,t,near,material]);depart()};
  }
  // A picture being worked on leaves when that is done.
  function depart(){
    if(job)return;
    for(const [e,t,near,material] of leaving.splice(0)){
      e.textures=e.textures.filter(q=>q!==t);
      e.nears=e.nears.filter(f=>f!==near);
      e.materials.delete(material);
      const p=properties.get(t),x=p.__webglTexture;
      if(!p.__webglInit&&x){
        // Three no longer knows this upload, or never did.
        properties.remove(t);
        if(!e.textures.length)gl.deleteTexture(x);
      }
      if(e.textures.length)continue;
      for(const [k,v] of entries)if(v===e)entries.delete(k);
      order.splice(order.indexOf(e),1);stats.entries--;
      if(e.blob)stats.stored-=e.blob.size;
    }
  }
  return {collect,update,settle,figure,stats,entries:order};
}
