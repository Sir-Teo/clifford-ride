// Decide before generating any textures or geometry. A paired mouse changes
// pointer:coarse on a tablet without changing the device's memory budget.
export const appleTouch=(agent,touches)=>/iP(ad|hone|od)/i.test(agent)||(/Macintosh/i.test(agent)&&touches>1);

export function compactMode({requested,interrupted,saveData,coarse,touches,mobile,agent='',memory,cores,maxTexture,hdr}){
  if(interrupted||!hdr||maxTexture<4096)return true;
  // iPadOS can request a desktop site, where the UA reports Macintosh.
  if(appleTouch(agent,touches))return true;
  if(requested==='full')return false;
  // Full detail can take several GB across the renderer and GPU processes.
  // Some browsers cap reported memory at 8 GB. Keep full detail opt-in there.
  return requested==='compact'||saveData||coarse||touches>1||mobile||
    /Android|iP(ad|hone|od)|Mobile/i.test(agent)||!memory||memory<=8||!cores||cores<=8||maxTexture<8192;
}

// Keep the combined scene, depth, shadow and post buffers bounded even when
// switching to a 4K monitor or rotating a high-DPI phone in split screen.
export function drawingRatio(width,height,dpr,compact,maxSize){
  return Math.min(dpr,compact?1.5:2,maxSize/width,maxSize/height,
    Math.sqrt((compact?800000:2600000)/(width*height)));
}

export function graphicsProfile(renderer,coarse){
  const gl=renderer.getContext();
  const hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  const maxSize=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const key='clifford-ride-full-pending';
  let interrupted=false;
  try{interrupted=sessionStorage.getItem(key)==='1'}catch{}
  const compact=compactMode({
    requested:new URLSearchParams(location.search).get('quality'),interrupted,
    saveData:navigator.connection?.saveData,coarse,touches:navigator.maxTouchPoints,mobile:navigator.userAgentData?.mobile,
    agent:navigator.userAgent,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,
    maxTexture:maxSize,hdr
  });
  // A killed tab cannot run an error handler. When the browser restores it
  // without pagehide, skip the heavy build, even at an explicit full URL.
  const compactKey='clifford-ride-compact-pending';
  function clear(){
    try{
      sessionStorage.removeItem(key);
      sessionStorage.removeItem(compactKey);
    }catch{}
  }
  function arm(){try{sessionStorage.setItem(compact?compactKey:key,'1')}catch{}}
  arm();
  addEventListener('pagehide',clear);
  const most=compact?0:[4,2].find(n=>[gl.RGBA16F,gl.DEPTH_COMPONENT24].every(format=>
    gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)?.includes(n)))||0;
  const {temporal,samples,chosen}=antialiasing(new URLSearchParams(location.search).get('aa'),{compact,hdr,most});
  const cull=hdr&&new URLSearchParams(location.search).get('cull')!=='0';
  const mobileSafari=appleTouch(navigator.userAgent,navigator.maxTouchPoints);
  return {compact,hdr,maxSize,samples,most,temporal,chosen,cull,arm,clear,interrupted,mobileSafari};
}

// Blending frames replaces multisampling. ?aa=msaa, none or both compares
// them on the same build. Both needs the samples and the two histories.
export function antialiasing(choice,{compact,hdr,most}){
  const temporal=hdr&&(choice==='taa'||choice==='both'||choice!=='msaa'&&choice!=='none');
  // A named choice is a comparison. The governor leaves it alone.
  return {chosen:!!choice,temporal,samples:choice==='none'||temporal&&choice!=='both'?0:most};
}

export function qualityURL(mode){
  const target=new URL(location.href);
  target.searchParams.set('quality',mode);
  return target.href;
}

// Short windows allow very slow devices to respond before the first 150 frames.
// A longer recovery period avoids reallocating all targets around the threshold.
//
// The governor gives up what shows least, in this order: an extra multisample,
// the surface level, the shadow refresh rate, then resolution, and temporal
// blending only when the smallest buffer is still too slow. A step back up
// that fails soon doubles the wait before the next attempt.
export function resolutionController({temporal=false,samples=0,most=0,cap=3,fixed={}}={}){
  const limit=.55,shadows=3;
  let scale=fixed.scale??1,seconds=0,count=0,fast=0,slow=0,stalled=false,filter=false;
  let surface=cap,shadow=1,blend=temporal,extra=samples,patience=6,since=Infinity,spare=null,held=false;
  function reset(){seconds=count=fast=slow=0;stalled=false}
  const shrink=k=>{if(fixed.scale==null)scale=Math.max(limit,scale*k)};
  // One step down that leaves the sharpness alone. False when none is left.
  function ease(){
    if(blend&&extra&&!fixed.aa)extra=0;
    else if(surface>1)surface--;
    else if(shadow<shadows)shadow++;
    else return false;
    return true;
  }
  function raise(gpu){
    if(scale<1&&fixed.scale==null)scale=Math.min(1,scale+.08);
    else if(temporal&&!blend)blend=true;
    else if(shadow>1)shadow--;
    else if(surface<cap)surface++;
    // Two samples on top of the blending, only where a timer shows the room.
    else if(blend&&!extra&&!fixed.aa&&most>=2&&gpu!=null&&gpu<4.5)extra=2;
    else return;
    since=0;
  }
  function sample(dt,gpu=null){
    if(held)return false;
    if(!(dt>0)){reset();return false}
    // Ignore one long pause. Persistently slow software rendering should
    // still fall back to the smallest buffer, even below one frame per second.
    if(dt>2){
      const small=stalled&&scale>limit&&fixed.scale==null;
      reset();
      stalled=true;
      if(small){scale=limit;filter=false;surface=Math.min(surface,1);shadow=shadows}
      return small;
    }
    stalled=false;
    if(gpu!=null)spare=gpu;
    seconds+=dt;
    if(++count<6 || seconds<1)return false;
    const fps=count/seconds,previous=scale,share=spare==null?1:spare*fps/1000;
    since+=seconds;
    count=seconds=0;
    fast=fps>52&&(spare==null||spare<11)?fast+1:0;
    slow=fps<42?slow+1:0;
    // Spend sustained spare time on specular edge filtering. Release it
    // before sacrificing resolution. No extra render target is needed.
    if(fps<42)filter=false;
    else if(scale===1&&fast>=6)filter=true;
    // A short GPU time at a low rate means a busy processor or a display
    // held at 30 Hz. Fewer pixels would not help. Fewer shadows might.
    const bound=share>.6;
    if(slow&&since<12&&patience<48){patience*=2;since=Infinity}
    if(fps<27){
      if(bound){
        ease();
        if(scale===limit&&fps<18&&slow>2){if(surface)surface=0;else blend=false}
        shrink(fps<18?.75:.87);
      }else if(shadow<shadows)shadow++;
    }else if(slow>=2){
      if(bound)ease();else if(shadow<shadows)shadow++;
      slow=0;
    }else if(fast>=(scale<1?Math.max(6,patience):patience)){raise(spare);fast=0}
    spare=null;
    return previous!==scale;
  }
  return {
    get scale(){return scale},get filter(){return filter},
    get surface(){return surface},get shadow(){return shadow},
    get temporal(){return blend},get samples(){return extra},
    // A measurement needs one setting from start to end.
    hold(){held=true;scale=fixed.scale??1;surface=cap;shadow=1;blend=temporal;extra=samples;filter=false},
    sample,reset
  };
}
