// The sun's shadow map as one 16-bit depth texture.
// Three r170 writes depth twice: packed into an RGBA8 colour attachment
// and again into a 24-bit renderbuffer, eight bytes a texel. At 4096² that
// is 128 MB. Sampling the depth attachment itself needs two bytes. Over the
// 560 m street volume one step is 8.5 mm, a 26th of the shadow bias.
import * as T from './lib/three.module.min.js';

export function depthShadow(renderer,light){
  const chunk=T.ShaderChunk,packed='unpackRGBAToDepth( texture2D( depths, uv ) )';
  const gl=renderer.getContext(),{shadow}=light,{x,y}=shadow.mapSize;
  if(!chunk.shadowmap_pars_fragment.includes(packed))return;
  const depth=new T.DepthTexture(x,y,T.UnsignedShortType);
  const target=new T.WebGLRenderTarget(x,y,{format:T.RedFormat,minFilter:T.NearestFilter,
    magFilter:T.NearestFilter,depthTexture:depth});
  renderer.initRenderTarget(target);
  // Three has no target without colour. Build it once at one byte, then
  // detach and free that attachment. The framebuffer is complete without it.
  const colour=target.texture,framebuffer=renderer.properties.get(target).__webglFramebuffer;
  renderer.state.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);
  const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  renderer.state.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!complete){target.dispose();depth.dispose();return}
  // dispose() ignores textures which belong to a render target.
  gl.deleteTexture(renderer.properties.get(colour).__webglTexture);
  renderer.properties.remove(colour);
  renderer.info.memory.textures--;
  target.texture=depth;
  target.texture.name='sunShadow';
  shadow.map=target;
  chunk.shadowmap_pars_fragment=chunk.shadowmap_pars_fragment.replace(packed,'texture2D( depths, uv ).r');
}

// A baked environment is only ever sampled again through its texture.
// Free the depth buffer it was drawn with and the scratch half of the blur,
// 9 MB together. The scratch target is rebuilt for the next change of light.
export function sealEnvironment(renderer,generator,target){
  const gl=renderer.getContext(),held=renderer.properties.get(target);
  const buffer=held.__webglDepthbuffer;
  if(buffer&&typeof held.__webglFramebuffer==='object'){
    const back=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,null);
    renderer.setRenderTarget(back);
    gl.deleteRenderbuffer(buffer);
    held.__webglDepthbuffer=undefined;
  }
  generator._pingPongRenderTarget?.dispose();
}
