// Which pages can this view see? Every few frames the scanned surfaces are
// drawn again at an eighth of the size. Each pixel holds a surface, a mip
// level and a page instead of a colour: a small visibility buffer. It is
// tested against the depth of the frame just drawn, so a wall hides the
// pages behind it. The answer is read back without waiting for the GPU.
import * as T from './lib/three.module.min.js';
import {scan,FEEDBACK} from './scan-shading.js';

// Pixels to page keys. Pure, for tests.
export function readPages(data,keyOf,into=new Map()){
  into.clear();
  let last=-1,key=0;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]!==255)continue;
    const raw=data[i]|data[i+1]<<8|data[i+2]<<16;
    if(raw!==last){last=raw;key=keyOf(data[i+2]>>3,data[i+2]&7,data[i],data[i+1])}
    if(key>=0)into.set(key,(into.get(key)||0)+1);
  }
  return into;
}
// Rooms and the estate outside sit on the first layers. Each has a twin from
// FEEDBACK on, so this pass leaves out whatever the main camera leaves out.
const sides=63;
export const asked=mask=>(mask&((1<<FEEDBACK)-1)|(mask&sides)<<FEEDBACK)>>>0;
export function pageFeedback(renderer,cache,{every=3,scale=8}={}){
  const target=new T.WebGLRenderTarget(4,4,{depthBuffer:true,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const eye=new T.PerspectiveCamera(),clear=new T.Color(),empty=scan.scanDepth.value,wanted=new Map();
  eye.matrixAutoUpdate=eye.matrixWorldAutoUpdate=false;
  let frame=0,data=null,turn=0;
  const spot=[[-.25,-.25],[.25,.25],[-.25,.25],[.25,-.25],[0,0]];
  function mark(scene){
    // Lights join too. Leaving them out would change every program.
    scene.traverse(o=>{if(o.isLight||o.material?.userData?.scan)o.layers.mask=asked(o.layers.mask)});
  }
  function draw(scene,camera,main){
    const w=Math.max(1,Math.ceil(main.width/scale)),h=Math.max(1,Math.ceil(main.height/scale));
    if(target.width!==w||target.height!==h){target.setSize(w,h);data=null}
    eye.layers.mask=asked(camera.layers.mask)&~sides;
    eye.near=camera.near;eye.far=camera.far;eye.position.copy(camera.position);
    eye.matrixWorld.copy(camera.matrixWorld);eye.matrixWorldInverse.copy(camera.matrixWorldInverse);
    eye.projectionMatrix.copy(camera.projectionMatrix);
    const [x,y]=spot[turn++%spot.length],e=eye.projectionMatrix.elements;
    e[8]+=2*x/w;e[9]+=2*y/h;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    const old=renderer.getRenderTarget(),background=scene.background,shadows=renderer.shadowMap.autoUpdate,stale=renderer.shadowMap.needsUpdate,info=renderer.info.autoReset;
    const alpha=renderer.getClearAlpha(),auto=renderer.autoClear,world=scene.matrixWorldAutoUpdate;
    renderer.getClearColor(clear);
    scene.background=null;scene.matrixWorldAutoUpdate=false;
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.info.autoReset=false;
    renderer.setClearColor(0,0);renderer.autoClear=true;
    scan.scanDepth.value=main.depthTexture;
    scan.scanAsk.value.set(1,cache.soft/scale,1/w,1/h);
    renderer.setRenderTarget(target);
    try{renderer.render(scene,eye)}finally{
      scan.scanAsk.value.set(0,cache.soft,0,0);scan.scanDepth.value=empty;
      scene.background=background;scene.matrixWorldAutoUpdate=world;
      renderer.shadowMap.autoUpdate=shadows;renderer.shadowMap.needsUpdate=stale;renderer.info.autoReset=info;
      renderer.setClearColor(clear,alpha);renderer.autoClear=auto;renderer.setRenderTarget(old);
    }
  }
  const take=()=>{data??=new Uint8Array(target.width*target.height*4);return data};
  // One buffer for good, asked once a frame. The library's own reader makes
  // a new one each time and leaves it bound while it waits, which breaks
  // every other pixel read in between.
  const gl=renderer.getContext();
  let store=null,stored=0,fence=null;
  function request(){
    const old=renderer.getRenderTarget(),bytes=take().length;
    store??=gl.createBuffer();
    renderer.setRenderTarget(target);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,store);
    if(stored!==bytes)gl.bufferData(gl.PIXEL_PACK_BUFFER,stored=bytes,gl.STREAM_READ);
    gl.readPixels(0,0,target.width,target.height,gl.RGBA,gl.UNSIGNED_BYTE,0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    renderer.setRenderTarget(old);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  }
  function collect(){
    if(!fence||gl.getSyncParameter(fence,gl.SYNC_STATUS)!==gl.SIGNALED)return;
    gl.deleteSync(fence);fence=null;
    if(data?.length!==stored)return;             // the window changed size
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,store);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,data);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    cache.want(readPages(data,cache.keyOf,wanted));
    scan.scanAsk.value.y=cache.soft;
  }
  return {target,mark,wanted,
    // Once a frame, straight after the main render.
    update(scene,camera,main){
      collect();
      cache.update();
      if(fence||++frame%every)return;
      // Rooms and figures arrive while riding.
      if(frame%(every*40)===0)mark(scene);
      draw(scene,camera,main);
      request();
    },
    // For fixed cameras: every page this view needs, now.
    async settle(scene,camera,main,rounds=6){
      let all,before;
      do{
      before=cache.soft;all=new Map();
      if(fence){gl.deleteSync(fence);fence=null}
      for(let i=0;i<rounds;i++){
        draw(scene,camera,main);
        renderer.readRenderTargetPixels(target,0,0,target.width,target.height,take());
        for(const [k,n] of readPages(data,cache.keyOf,new Map()))all.set(k,(all.get(k)||0)+n);
      }
      cache.want(all);
      }while(cache.soft>before);
      scan.scanAsk.value.y=cache.soft;
      await cache.settled();
      return all.size;
    },
    dispose(){target.dispose();if(fence)gl.deleteSync(fence);gl.deleteBuffer(store)}};
}
