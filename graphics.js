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
  const {temporal,samples}=antialiasing(new URLSearchParams(location.search).get('aa'),{compact,hdr,most});
  const mobileSafari=appleTouch(navigator.userAgent,navigator.maxTouchPoints);
  return {compact,hdr,maxSize,samples,most,temporal,arm,clear,interrupted,mobileSafari};
}

// Blending frames replaces multisampling. ?aa=msaa, none or both compares
// them on the same build. Both needs the samples and the two histories.
export function antialiasing(choice,{compact,hdr,most}){
  const temporal=hdr&&(choice==='taa'||choice==='both'||choice!=='msaa'&&choice!=='none');
  return {temporal,samples:choice==='none'||temporal&&choice!=='both'?0:most};
}

export function qualityURL(mode){
  const target=new URL(location.href);
  target.searchParams.set('quality',mode);
  return target.href;
}

// Short windows allow very slow devices to respond before the first 150 frames.
// A longer recovery period avoids reallocating all targets around the threshold.
export function resolutionController(){
  let scale=1,seconds=0,count=0,fast=0,stalled=false,filter=false;
  function reset(){seconds=count=fast=0;stalled=false}
  function sample(dt){
    if(!(dt>0)){reset();return false}
    // Ignore one long pause. Persistently slow software rendering should
    // still fall back to the smallest buffer, even below one frame per second.
    if(dt>2){
      const shrink=stalled&&scale>.55;
      reset();
      stalled=true;
      if(shrink){scale=.55;filter=false}
      return shrink;
    }
    stalled=false;
    seconds+=dt;
    if(++count<6 || seconds<1)return false;
    const fps=count/seconds,previous=scale;
    count=seconds=0;
    fast=fps>52?fast+1:0;
    // Spend sustained spare time on specular edge filtering. Release it
    // before sacrificing resolution. No extra render target is needed.
    if(fps<42)filter=false;
    else if(scale===1&&fast>=6)filter=true;
    if(fps<27)scale=Math.max(.55,scale*(fps<18?.75:.87));
    else if(fast>=6){scale=Math.min(1,scale+.08);fast=0}
    return previous!==scale;
  }
  return {get scale(){return scale},get filter(){return filter},sample,reset};
}
