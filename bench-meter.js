// Loaded before the ride on ?bench=1, and never otherwise. It fixes the
// random numbers and counts what the page asks WebGL to allocate. Drivers
// pad and compress on top of that, so the sizes are estimates.
const meter={texture:0,buffer:0,target:0,start:performance.now()};
performance.setResourceTimingBufferSize?.(5000);

let seed=20180901;
Math.random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
globalThis.benchMeter={meter,reseed(n){seed=n}};

const P=WebGL2RenderingContext.prototype,G=P;
const texel={[G.R8]:1,[G.RG8]:2,[G.RGB8]:3,[G.RGBA8]:4,[G.SRGB8]:3,[G.SRGB8_ALPHA8]:4,[G.R16F]:2,[G.RG16F]:4,[G.RGBA16F]:8,[G.R11F_G11F_B10F]:4,
  [G.R32F]:4,[G.RG32F]:8,[G.RGB32F]:12,[G.RGBA32F]:16,[G.RGB9_E5]:4,[G.DEPTH_COMPONENT16]:2,[G.DEPTH_COMPONENT24]:4,[G.DEPTH_COMPONENT32F]:4,[G.DEPTH24_STENCIL8]:4,
  [G.RGB565]:2,[G.RGBA4]:2,[G.RGB5_A1]:2,[G.RGB10_A2]:4};
// Block formats, in bytes a texel: S3TC and RGTC or BPTC, ETC2 and ASTC 4x4.
const packed=f=>f===0x83F0||f===0x83F1||f===0x8C4C||f===0x8C4D||f===0x8DBB||f===0x9274||f===0x9275?.5:1;
const sizes=new WeakMap();
function hook(name,after){
  const old=P[name];
  P[name]=function(...a){const r=old.apply(this,a);after.call(this,a);return r};
}
function set(key,kind,bytes){
  if(!key)return;
  const old=sizes.get(key);
  if(old)meter[old.kind]-=old.bytes;
  sizes.set(key,{kind,bytes});meter[kind]+=bytes;
}
const drop=([key])=>{const old=key&&sizes.get(key);if(old){meter[old.kind]-=old.bytes;sizes.delete(key)}};
const bindings={[G.TEXTURE_2D]:G.TEXTURE_BINDING_2D,[G.TEXTURE_3D]:G.TEXTURE_BINDING_3D,[G.TEXTURE_2D_ARRAY]:G.TEXTURE_BINDING_2D_ARRAY,[G.TEXTURE_CUBE_MAP]:G.TEXTURE_BINDING_CUBE_MAP};
const bound=(gl,t)=>gl.getParameter(bindings[t]??G.TEXTURE_BINDING_CUBE_MAP);
const chain=(w,h,d,levels,shrinks)=>{let n=0;for(let i=0;i<levels;i++)n+=Math.max(1,w>>i)*Math.max(1,h>>i)*(shrinks?Math.max(1,d>>i):d);return n};
hook('texStorage2D',function([t,levels,f,w,h]){set(bound(this,t),'texture',chain(w,h,t===G.TEXTURE_CUBE_MAP?6:1,levels)*(texel[f]??packed(f)))});
hook('texStorage3D',function([t,levels,f,w,h,d]){set(bound(this,t),'texture',chain(w,h,d,levels,t===G.TEXTURE_3D)*(texel[f]??packed(f)))});
hook('texImage2D',function(a){
  const source=a[a.length-1],w=a.length>6?a[3]:source?.width,h=a.length>6?a[4]:source?.height;
  if(a[1]===0)set(bound(this,a[0]),'texture',w*h*(texel[a[2]]??4)*(a[0]===G.TEXTURE_2D?1:6));
});
hook('deleteTexture',drop);
hook('bufferData',function([t,data]){
  const at={[G.ARRAY_BUFFER]:G.ARRAY_BUFFER_BINDING,[G.ELEMENT_ARRAY_BUFFER]:G.ELEMENT_ARRAY_BUFFER_BINDING,[G.UNIFORM_BUFFER]:G.UNIFORM_BUFFER_BINDING,[G.PIXEL_PACK_BUFFER]:G.PIXEL_PACK_BUFFER_BINDING}[t];
  if(at)set(this.getParameter(at),'buffer',typeof data==='number'?data:data?.byteLength??0);
});
hook('deleteBuffer',drop);
const surface=(gl,samples,f,w,h)=>set(gl.getParameter(G.RENDERBUFFER_BINDING),'target',w*h*(texel[f]??4)*Math.max(1,samples));
hook('renderbufferStorage',function([,f,w,h]){surface(this,1,f,w,h)});
hook('renderbufferStorageMultisample',function([,s,f,w,h]){surface(this,s,f,w,h)});
hook('deleteRenderbuffer',drop);
