// Decide before generating any textures or geometry. A paired mouse changes
// pointer:coarse on a tablet without changing the device's memory budget.
export function compactMode({requested,interrupted,coarse,touches,mobile,agent='',memory,cores,maxTexture,hdr}){
  if(interrupted||!hdr||maxTexture<4096)return true;
  if(requested==='full')return false;
  return requested==='compact'||coarse||touches>1||mobile||
    /Android|iP(ad|hone|od)|Mobile/i.test(agent)||!memory||memory<8||!cores||cores<=8||maxTexture<8192;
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
    coarse,touches:navigator.maxTouchPoints,mobile:navigator.userAgentData?.mobile,
    agent:navigator.userAgent,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,
    maxTexture:maxSize,hdr
  });
  // A killed tab cannot run an error handler. When the browser restores it
  // without pagehide, skip the heavy build, even at an explicit full URL.
  function clear(){
    try{sessionStorage.removeItem(key)}catch{}
  }
  if(!compact){
    try{sessionStorage.setItem(key,'1')}catch{}
    addEventListener('pagehide',clear);
  }
  const samples=compact?0:[4,2].find(n=>[gl.RGBA16F,gl.DEPTH_COMPONENT24].every(format=>
    gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)?.includes(n)))||0;
  return {compact,hdr,maxSize,samples,clear,interrupted};
}

export function qualityURL(mode){
  const target=new URL(location.href);
  target.searchParams.set('quality',mode);
  return target.href;
}
