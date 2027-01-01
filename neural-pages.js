// Sparse virtual texturing over neurally compressed scans.
//
// Each surface is a CC0 scan of 4096 or 8192 texels a side with eight
// channels. On the server it is a file of 4-bit latents (tools/ntc). The
// view says which 128 texel pages it can see and at which mip level. Only
// those groups of pages are fetched, by byte range. A small network then
// decodes a page once, on the GPU, into two physical sheets which every
// surface shares. Shading reads the sheets like any other texture, so the
// network costs nothing per frame and memory does not grow with the library.
import * as T from './lib/three.module.min.js';

export const PAGE=128,BORDER=4,SLOT=PAGE+2*BORDER;
const COLUMNS=96,ROWS=64;
// The sharpest levels keep a latent for every 4 x 4 texels and travel in
// groups of 16 pages. The others keep one for 2 x 2 and go by fours.
const pageBytes=k=>((PAGE/k)**2+(PAGE/k/2)**2)*2;
// Where the table keeps the level which is n pages wide.
export const levelAt={64:[0,0],32:[64,0],16:[64,32],8:[64,48],4:[72,48],2:[76,48],1:[78,48]};

export function readHeader(buffer){
  const v=new DataView(buffer);
  if(v.getUint32(0)!==0x4e544332)throw Error('Not a surface file');
  const n=v.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,n)));
  head.start=8+n+head.weights;head.weightsAt=8+n;
  let at=head.start;
  head.table=[];
  for(let m=0;m<head.levels;m++){
    const pages=head.size/PAGE>>m;
    const k=m<head.coarse?4:2;
    head.table.push({pages,at,k});
    at+=pages*pages*pageBytes(k);
  }
  head.bytes=at;
  return head;
}
// Byte range of the group which holds a page, and the page inside it.
export function groupOf(head,m,x,y){
  const {pages,at,k}=head.table[m],BYTES=pageBytes(k),g=Math.min(k,pages),gx=Math.floor(x/g),gy=Math.floor(y/g);
  const size=g*g*BYTES;
  return {key:m*65536+gy*256+gx,at:at+(gy*(pages/g)+gx)*size,size,inside:((y-gy*g)*g+x-gx*g)*BYTES};
}
const half=h=>{const e=h>>10&31,f=h&1023,s=h&32768?-1:1;return s*(e?2**(e-15)*(1+f/1024):f*2**-24)};
// Matrices by column, so the shader multiplies four values at a time.
export function weightRow(buffer,head,kind=0){
  const u=new DataView(buffer,head.weightsAt+kind*head.weights/2,head.weights/2),w=i=>half(u.getUint16(2*i,true));
  const out=new Float32Array(594*4);
  let o=0,i=0;
  for(const [rows,cols] of [[32,32],[32,32],[8,32]]){
    for(let r=0;r<rows;r+=4)for(let c=0;c<cols;c++)for(let k=0;k<4;k++)out[o++]=w(i+(r+k)*cols+c);
    i+=rows*cols;
    for(let r=0;r<rows;r++)out[o++]=w(i++);
  }
  return out;
}

const decoder=`
  precision highp float;precision highp int;precision highp sampler2D;
  uniform sampler2D hi,lo,net;
  uniform vec2 origin;uniform int layer;uniform float level,cell;uniform ivec2 rim;
  layout(location=0) out vec4 colour;layout(location=1) out vec4 shape;
  vec4 v[8];
  vec4 row(int start,int inputs,int r){
    vec4 s=texelFetch(net,ivec2(start+REST+r,layer),0);
    for(int i=0;i<8;i++){
      int at=start+r*32+i*4;vec4 x=v[i];
      s+=texelFetch(net,ivec2(at,layer),0)*x.x+texelFetch(net,ivec2(at+1,layer),0)*x.y+
        texelFetch(net,ivec2(at+2,layer),0)*x.z+texelFetch(net,ivec2(at+3,layer),0)*x.w;
    }
    return s;
  }
  void main(){
    vec2 p=floor(gl_FragCoord.xy-origin)-BORDER.;
    vec2 a=(p+.5)/cell-.5,b=(p+.5)/(2.*cell)-.5,f=fract(a),g=fract(b);
    ivec2 i=ivec2(floor(a))+rim.x,j=ivec2(floor(b))+rim.y;
    v[0]=texelFetch(hi,i,0)*2.-1.;
    v[1]=texelFetch(hi,i+ivec2(1,0),0)*2.-1.;
    v[2]=texelFetch(hi,i+ivec2(0,1),0)*2.-1.;
    v[3]=texelFetch(hi,i+1,0)*2.-1.;
    v[4]=mix(mix(texelFetch(lo,j,0),texelFetch(lo,j+ivec2(1,0),0),g.x),
      mix(texelFetch(lo,j+ivec2(0,1),0),texelFetch(lo,j+1,0),g.x),g.y)*2.-1.;
    const float w=6.283185307;
    v[5]=vec4(f*2.-1.,sin(w*f));
    v[6]=vec4(cos(w*f),sin(w*g));
    v[7]=vec4(cos(w*g),level/8.,1.);
    vec4 n[8];
    #define REST 256
    for(int r=0;r<8;r++){vec4 x=row(0,8,r);n[r]=mix(x*.1,x,step(0.,x));}
    v=n;
    for(int r=0;r<8;r++){vec4 x=row(264,8,r);n[r]=mix(x*.1,x,step(0.,x));}
    v=n;
    #undef REST
    #define REST 64
    vec4 c=clamp(row2(528,0),0.,1.),s=clamp(row2(528,1),0.,1.);
    colour=c;shape=s;
  }`;
// GLSL has no default arguments, so the last layer gets its own copy.
const source=(()=>{
  const at=decoder.indexOf('  vec4 row('),end=decoder.indexOf('  void main'),fn=decoder.slice(at,end);
  return decoder.slice(0,at)+fn.replace('REST','256')+fn.replace('vec4 row(int start,int inputs,int r)','vec4 row2(int start,int r)').replace('REST','64')+
    decoder.slice(end).replace(/^\s*#(define|undef) REST.*$/gm,'');
})().replace('BORDER.',BORDER.toFixed(1)).replace(/row\((\d+),8,/g,'row($1,0,');

// `files` is a list of URLs, one a surface. `side` is the number of pages
// along the physical sheets.
export async function surfaceCache(renderer,files,{side=15,get=fetch,parallel=6,perFrame=3}={}){
  const gl=renderer.getContext();
  const stats={decoded:0,bytes:0,requests:0,missing:0,evicted:0,wanted:0};
  const whole=new Map();
  async function bytes(url,at,size){
    const full=whole.get(url);
    if(full)return (await full).slice(at,at+size);
    const r=await get(url,{headers:{Range:`bytes=${at}-${at+size-1}`}});
    if(!r.ok)throw Error(url+' '+r.status);
    stats.requests++;
    const b=await r.arrayBuffer();
    stats.bytes+=b.byteLength;
    if(r.status===206)return b;
    // A plain server sends everything. Keep it instead of asking again.
    whole.set(url,Promise.resolve(b));
    return b.slice(at,at+size);
  }
  // A surface which fails to arrive leaves its material as it was.
  const layers=(await Promise.all(files.map(async url=>{
    try{
      const b=await bytes(url,0,16384),head=readHeader(b);
      return {url,head,weights:[0,1].map(k=>weightRow(b,head,k)),groups:new Map()};
    }catch(e){console.warn('Missing surface',e);return null}
  }))).filter(Boolean);
  if(!layers.length)throw Error('No surfaces');
  const px=side*SLOT;
  const sheet=new T.WebGLRenderTarget(px,px,{count:2,depthBuffer:false,generateMipmaps:false,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  for(const t of sheet.textures)t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const table=new Uint8Array(COLUMNS*ROWS*layers.length*4);
  const pages=new T.DataTexture(table,COLUMNS,ROWS*layers.length,T.RGBAIntegerFormat,T.UnsignedByteType);
  pages.internalFormat='RGBA8UI';pages.needsUpdate=true;
  const net=new T.DataTexture(new Float32Array(594*8*layers.length),594,2*layers.length,T.RGBAFormat,T.FloatType);
  layers.forEach((l,i)=>l.weights.forEach((w,k)=>net.image.data.set(w,(2*i+k)*594*4)));net.needsUpdate=true;
  const latent=n=>{const t=new T.DataTexture(new Uint8Array(n*n*4),n,n);t.needsUpdate=true;return t};
  const hi=latent(PAGE/2+6),lo=latent(PAGE/4+4);
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:'in vec3 position;void main(){gl_Position=vec4(position,1.);}',
    fragmentShader:source,uniforms:{hi:{value:hi},lo:{value:lo},net:{value:net},origin:{value:new T.Vector2()},layer:{value:0},level:{value:0},cell:{value:4},rim:{value:new T.Vector2()}},
    depthTest:false,depthWrite:false});
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const quad=new T.Mesh(shape,material),stage=new T.Scene(),eye=new T.Camera();
  quad.frustumCulled=false;stage.add(quad);

  function group(l,g){
    let e=l.groups.get(g.key);
    if(!e){
      e={data:null,used:0};
      l.groups.set(g.key,e);
      e.ready=bytes(l.url,g.at,g.size).then(b=>{e.data=new Uint8Array(b)},()=>{e.failed=performance.now()});
    }else if(e.failed&&performance.now()-e.failed>4000){l.groups.delete(g.key);return group(l,g)}
    e.used=frame;
    return e;
  }
  // Every latent the page needs, including a rim from its neighbours.
  function neighbours(l,m,x,y){
    const n=l.head.table[m].pages,out=[];
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
      const g=groupOf(l.head,m,(x+i+n)%n,(y+j+n)%n);
      out.push([group(l,g),g.inside]);
    }
    return out;
  }
  function gather(near,n,rim,offset,{data:out,width:wide}){
    for(let y=-rim;y<n+rim;y++)for(let x=-rim;x<n+rim;x++){
      const i=x<0?0:x>=n?2:1,j=y<0?0:y>=n?2:1,[e,at]=near[j*3+i];
      const p=at+offset+(((y+n)%n)*n+(x+n)%n)*2,o=((y+rim)*wide+x+rim)*4,a=e.data[p],b=e.data[p+1];
      out[o]=(a&15)*17;out[o+1]=(a>>4)*17;out[o+2]=(b&15)*17;out[o+3]=(b>>4)*17;
    }
  }
  function decode(index,m,near,target,x,y){
    const u=material.uniforms;
    const {k}=layers[index].head.table[m],n=PAGE/k,[a,b]=k===4?[2,1]:[3,2];
    gather(near,n,a,0,hi.image);gather(near,n/2,b,n*n*2,lo.image);
    u.cell.value=k;u.rim.value.set(a,b);
    hi.needsUpdate=lo.needsUpdate=true;
    u.origin.value.set(x,y);u.layer.value=2*index+(k===4?0:1);u.level.value=m;
    target.viewport.set(x,y,SLOT,SLOT);target.scissor.set(x,y,SLOT,SLOT);target.scissorTest=true;
    renderer.setRenderTarget(target);
    renderer.render(stage,eye);
    stats.decoded++;
  }
  function drawing(work){
    const target=renderer.getRenderTarget(),clear=renderer.autoClear,info=renderer.info.autoReset,shadows=renderer.shadowMap.autoUpdate;
    renderer.autoClear=false;renderer.info.autoReset=false;renderer.shadowMap.autoUpdate=false;
    try{work()}finally{
      renderer.autoClear=clear;renderer.info.autoReset=info;renderer.shadowMap.autoUpdate=shadows;renderer.setRenderTarget(target);
    }
  }

  // The smallest level of every surface always stays, with its own mips.
  // It serves the distance and stands in for a page still on its way.
  const levels=8,tail=[0,1].map(()=>{
    const t=new T.DataArrayTexture(null,PAGE,PAGE,layers.length);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    t.anisotropy=sheet.textures[0].anisotropy;t.generateMipmaps=false;
    return t;
  });
  let frame=1;
  await Promise.all(layers.map(l=>{
    const m=l.head.levels-1;
    return Promise.all(neighbours(l,m,0,0).map(([e])=>e.ready));
  }));
  const props=renderer.properties,small=new T.WebGLRenderTarget(SLOT,SLOT,{count:2,depthBuffer:false});
  drawing(()=>{
    for(const t of tail){
      const id=gl.createTexture();
      renderer.state.activeTexture(gl.TEXTURE0);
      renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,id);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY,levels,gl.RGBA8,PAGE,PAGE,layers.length);
      const q=gl.texParameteri.bind(gl,gl.TEXTURE_2D_ARRAY);
      q(gl.TEXTURE_WRAP_S,gl.REPEAT);q(gl.TEXTURE_WRAP_T,gl.REPEAT);
      q(gl.TEXTURE_MAG_FILTER,gl.LINEAR);q(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      const a=gl.getExtension('EXT_texture_filter_anisotropic');
      if(a)gl.texParameterf(gl.TEXTURE_2D_ARRAY,a.TEXTURE_MAX_ANISOTROPY_EXT,t.anisotropy);
      const p=props.get(t);p.__webglTexture=id;p.__webglInit=true;p.__version=t.version;
    }
    layers.forEach((l,i)=>{
      decode(i,l.head.levels-1,neighbours(l,l.head.levels-1,0,0),small,0,0);
      tail.forEach((t,k)=>{
        gl.readBuffer(gl.COLOR_ATTACHMENT0+k);
        renderer.state.activeTexture(gl.TEXTURE0);
        renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,props.get(t).__webglTexture);
        gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,BORDER,BORDER,PAGE,PAGE);
      });
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
    });
    for(const t of tail){
      renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,props.get(t).__webglTexture);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    }
  });
  small.dispose();

  // ---- residency
  const slots=Array.from({length:side*side},(_,i)=>({i,key:-1,used:0})),where=new Map(),waiting=new Map();
  // -1 for a reading which names no page
  const keyOf=(l,m,x,y)=>{const n=layers[l]?.head.table[m]?.pages;return x<n&&y<n?l*2**20+m*2**16+y*256+x:-1};
  const entry=(l,n,x,y)=>{const [a,b]=levelAt[n];return ((l*ROWS+b+y)*COLUMNS+a+x)*4};
  // Point a page, and every finer page without its own copy, at the best
  // level in memory.
  function link(l,m,x,y){
    const t=layers[l].head.table;
    let from=null;
    for(let k=m,X=x,Y=y;k<t.length&&!from;k++,X>>=1,Y>>=1){
      const s=where.get(keyOf(l,k,X,Y));
      if(s)from=[s.i%side,Math.floor(s.i/side),Math.log2(t[k].pages),1];
    }
    from??=[0,0,0,0];
    const fill=(k,X,Y)=>{
      if(k<m&&where.has(keyOf(l,k,X,Y)))return;
      table.set(from,entry(l,t[k].pages,X,Y));
      if(k>0)for(let c=0;c<4;c++)fill(k-1,2*X+(c&1),2*Y+(c>>1));
    };
    fill(m,x,y);
    pages.needsUpdate=true;
  }
  function claim(){
    let best=null;
    for(const s of slots){if(s.key<0)return s;if(s.used<frame&&(!best||s.used<best.used))best=s}
    return best;
  }
  // `wanted` maps page keys to the number of pixels which asked.
  let list=[],soft=1;
  function want(wanted){
    frame++;
    // More pages in view than slots: ask a little softer everywhere until
    // they fit. Without this some patches would stay blurred.
    const full=wanted.size/slots.length;
    if(full>.92)soft=Math.min(4,soft*Math.min(1.5,Math.sqrt(full/.8)));
    else if(full<.6&&soft>1)soft=Math.max(1,soft*.94);
    stats.wanted=wanted.size;
    list=[];
    for(const [key,count] of wanted){
      const s=where.get(key);
      if(s){s.used=frame;continue}
      const l=Math.floor(key/2**20),m=key>>>16&15;
      // Coarse levels first. They cover most and arrive soonest.
      list.push({key,l,m,x:key&255,y:key>>>8&255,rank:count*4**m});
    }
    list.sort((a,b)=>b.rank-a.rank);
    stats.missing=list.length;
  }
  const loaded=near=>near.every(([e])=>e.data);
  function update(budget=perFrame){
    if(!list.length)return 0;
    let done=0,asked=0;
    drawing(()=>{
      for(const q of list){
        if(done>=budget||asked>=parallel)break;
        if(where.has(q.key))continue;
        const l=layers[q.l],near=neighbours(l,q.m,q.x,q.y);
        if(!loaded(near)){asked++;continue}
        const s=claim();
        if(!s)break;
        if(s.key>=0){
          const k=s.key;
          where.delete(k);stats.evicted++;
          link(Math.floor(k/2**20),k>>>16&15,k&255,k>>>8&255);
        }
        decode(q.l,q.m,near,sheet,s.i%side*SLOT,Math.floor(s.i/side)*SLOT);
        s.key=q.key;s.used=frame;where.set(q.key,s);
        link(q.l,q.m,q.x,q.y);
        done++;
      }
    });
    if(done)list=list.filter(q=>!where.has(q.key));
    // Latents are small, but a long tour would collect them all.
    for(const l of layers)if(l.groups.size>48)for(const [k,e] of l.groups)if(e.data&&e.used<frame-120)l.groups.delete(k);
    return done;
  }
  return {layers,sheet,pages,tail,stats,want,update,keyOf,side,
    get pending(){return list.length},
    get soft(){return soft},
    settled:async()=>{while(list.length){await Promise.all(list.slice(0,24).flatMap(q=>neighbours(layers[q.l],q.m,q.x,q.y).map(([e])=>e.ready)));if(!update(64))break}},
    dispose(){sheet.dispose();pages.dispose();net.dispose();hi.dispose();lo.dispose();material.dispose();for(const t of tail)t.dispose()}};
}
