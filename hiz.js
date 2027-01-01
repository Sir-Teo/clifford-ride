// Occlusion culling on the GPU. After the scene is drawn its depth becomes a
// pyramid of farthest distances. One small pass tests the box of every static
// batch section and planting cell against it, four boxes to a pixel. The
// answers return through a pixel buffer some frames later, and the next lens
// pass skips what stayed hidden. Shadow passes never ask.
//
// An answer is a few frames old when it is used. Two rules keep that safe:
// a box counts as hidden only when it would stay hidden after the eye moved
// `reach` metres in any direction, and its answer expires once the eye has.
// Turning the head cannot reveal a box that was wholly inside the picture.
import * as T from './lib/three.module.min.js';
import {releasePixels} from './texture-copies.js';

const hold=3,rings=3;
export const culling={active:false,still:false,version:0,camera:null,enabled:false};
let boxes=new Float32Array(6144),count=1; // Number 0 never hides.
let full=new Uint8Array(1),rim=new Uint8Array(1);

// The list goes to the GPU once, with the finished scene. Rooms which load
// later are small and have walls of their own, so they get no number.
export function register(box,pad=0){
  const {min,max}=box;
  if(!boxes||!(max.x>=min.x)||!Number.isFinite(max.x-min.x+max.y-min.y+max.z-min.z))return 0;
  if(6*count+6>boxes.length){const more=new Float32Array(boxes.length*2);more.set(boxes);boxes=more}
  boxes.set([min.x-pad,min.y-pad,min.z-pad,max.x+pad,max.y+pad,max.z+pad],6*count);
  return count++;
}
// Ask only for the lens pass, while culling.active holds.
export const unseen=id=>full[id]>=hold||culling.still&&rim[id]>=hold;

// Merge neighbouring bins until a group is worth a test of its own.
const union=new T.Box3(),grown=new T.Box3(),span=new T.Vector3();
export function registerBins(parts){
  for(let i=0;i<parts.length;){
    let j=i+1,n=parts[i].end-parts[i].start;
    union.copy(parts[i].box);
    for(;j<parts.length&&n<1200;j++){
      grown.copy(union).union(parts[j].box).getSize(span);
      if(Math.max(span.x,span.z)>48)break;
      union.copy(grown);n+=parts[j].end-parts[j].start;
    }
    const id=register(union,.02);
    for(;i<j;i++)parts[i].unit=id;
  }
}

// Every remaining fixed mesh skips its whole draw. A mesh that has moved
// since is drawn as usual.
const identity=new T.Matrix4(),unit=Symbol('occlusion'),area=new T.Box3();
export function mark(mesh,box,pad=0){
  const id=register(box,pad);
  if(id)mesh[unit]={id,at:mesh.matrixWorld.equals(identity)?identity:mesh.matrixWorld.clone(),geometry:mesh.geometry};
  return id;
}
export function registerMeshes(scene){
  let n=0;
  scene.updateMatrixWorld();
  scene.traverse(o=>{
    const g=o.geometry;
    if(!o.isMesh||o[unit]||o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh||!o.frustumCulled||g.userData.parts||
      o.layers.mask!==1||[o.material].flat().some(m=>m.isShaderMaterial)||Object.keys(g.morphAttributes).length)return;
    for(let p=o.parent;p&&p!==scene;p=p.parent)if(p.isInstancedMesh)return;
    if(g.boundingBox)area.copy(g.boundingBox);
    else if(g.boundingSphere?.radius>0)g.boundingSphere.getBoundingBox(area);
    else return;
    if(mark(o,area.applyMatrix4(o.matrixWorld),.3))n++;
  });
  return n;
}
export function skip(camera,object){
  const u=object[unit];
  return !!u&&culling.active&&camera===culling.camera&&unseen(u.id)&&u.geometry===object.geometry&&object.matrixWorld.equals(u.at);
}

const VS='void main(){gl_Position=vec4(position.xy,0.,1.);}';
// Each texel keeps the farthest and the nearest depth below it.
const reduce=(size,first)=>`
  uniform highp sampler2D source;uniform vec2 edge;
  void main(){
    ivec2 p=ivec2(gl_FragCoord.xy)*${size},last=ivec2(edge)-1;
    vec2 r=vec2(0.,1.);
    for(int y=0;y<${size};y++)for(int x=0;x<${size};x++){
      vec2 d=texelFetch(source,min(p+ivec2(x,y),last),0).${first?'rr':'rg'};
      r=vec2(max(r.x,d.x),min(r.y,d.y));
    }
    gl_FragColor=vec4(r,0.,1.);
  }`;
const inspect=`
  uniform highp sampler2D boxes,l0,l1,l2;
  uniform mat4 lens;uniform vec2 nf,tn,screen;uniform float reach;uniform int total;
  float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
  vec2 pick(ivec2 q,int level){return level==0?texelFetch(l0,q,0).rg:level==1?texelFetch(l1,q,0).rg:texelFetch(l2,q,0).rg;}
  // Farthest and nearest depth in a rectangle of pixels.
  vec2 gather(vec2 a,vec2 b){
    vec2 s=b-a;float side=max(s.x,s.y);
    int level=side<=64.?0:side<=256.?1:2;
    float cell=level==0?8.:level==1?32.:128.;
    ivec2 from=ivec2(a/cell),to=ivec2(b/cell);
    vec2 r=vec2(0.,1.);
    for(int y=0;y<20;y++){
      if(from.y+y>to.y)break;
      for(int x=0;x<32;x++){
        if(from.x+x>to.x)break;
        vec2 d=pick(from+ivec2(x,y),level);
        r=vec2(max(r.x,d.x),min(r.y,d.y));
      }
    }
    return vec2(lz(r.x),lz(r.y));
  }
  float test(int i){
    if(i<1||i>=total)return 0.;
    int w=textureSize(boxes,0).x;
    vec3 lo=texelFetch(boxes,ivec2(2*i%w,2*i/w),0).xyz,hi=texelFetch(boxes,ivec2((2*i+1)%w,(2*i+1)/w),0).xyz;
    vec2 a=vec2(1e9),b=vec2(-1e9);float near=1e9;
    for(int k=0;k<8;k++){
      vec4 q=lens*vec4((k&1)==0?lo.x:hi.x,(k&2)==0?lo.y:hi.y,(k&4)==0?lo.z:hi.z,1.);
      near=min(near,q.w);
      if(near<=reach+nf.x)return 0.;
      vec2 s=(q.xy/q.w*.5+.5)*screen;
      a=min(a,s);b=max(b,s);
    }
    near-=reach;
    a-=2.;b+=2.;
    if(a.x>=screen.x||a.y>=screen.y||b.x<=0.||b.y<=0.)return 0.;
    vec2 end=screen-.5;
    vec2 g=gather(max(a,0.),min(b,end));
    if(near<=g.x*1.01+.2)return 0.;
    // A step to the side shifts a close wall more than a distant one.
    vec2 k=.5*screen*reach/tn;
    float side=g.y;
    for(int j=0;j<2;j++){
      vec2 e=k/max(side,.05);
      if(e.x>screen.x*.4)return 0.;
      vec2 c=a-e,d=b+e;
      g=gather(max(c,0.),min(d,end));
      if(near<=g.x*1.01+.2)return 0.;
      if(g.y>=side*.98||j==1){
        bool inside=c.x>=0.&&c.y>=0.&&d.x<=screen.x&&d.y<=screen.y;
        return inside?1.:.5;
      }
      side=g.y;
    }
    return 0.;
  }
  void main(){
    int i=4*(int(gl_FragCoord.x)+int(gl_FragCoord.y)*${128});
    gl_FragColor=vec4(test(i),test(i+1),test(i+2),test(i+3));
  }`;

// What one returned picture does to the two counters. Hiding takes several
// answers in a row, and one sighting brings a box back at once.
export function settle(bytes,full,rim,n){
  let changed=false;
  for(let i=1;i<n;i++){
    const v=bytes[i];
    if(v>200){if(full[i]<hold&&++full[i]===hold)changed=true}
    else if(full[i]){if(full[i]===hold)changed=true;full[i]=0}
    if(v>100){if(rim[i]<hold&&++rim[i]===hold)changed=true}
    else if(rim[i]){if(rim[i]===hold)changed=true;rim[i]=0}
  }
  return changed;
}

export function occlusionCuller(R,cam){
  const gl=R.getContext();
  if(!gl.getExtension('EXT_color_buffer_float'))return null;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const quad=new T.Mesh(geometry),stage=new T.Scene(),still=new T.OrthographicCamera(-1,1,1,-1,0,1);
  quad.frustumCulled=false;stage.add(quad);
  const make=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false,
    uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}]))});
  const floats={type:T.FloatType,format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false};
  const levels=[8,4,4].map(()=>new T.WebGLRenderTarget(4,4,floats));
  const shrink=[8,4,4].map((n,i)=>make(reduce(n,!i),{source:null,edge:new T.Vector2()}));
  const ask=make(inspect,{boxes:null,l0:levels[0].texture,l1:levels[1].texture,l2:levels[2].texture,
    lens:new T.Matrix4(),nf:new T.Vector2(),tn:new T.Vector2(),screen:new T.Vector2(),reach:0,total:0});
  let answers,table,bytes,rows=0,round=0,width=0,height=0;
  const slots=Array.from({length:rings},()=>({buffer:null,sync:null,round:0,eye:new T.Vector3(),reach:0,view:new T.Matrix4(),lens:new T.Matrix4()}));
  const queue=[],eye=new T.Vector3(),last=new T.Vector3(1e9,0,0),seenView=new T.Matrix4(),seenLens=new T.Matrix4(),answerEye=new T.Vector3();
  let answerReach=0,pace=0,mask=0,hasAnswer=false;
  const stats={tested:0,answers:0,hidden:0,lag:0,skippedFrames:0};
  function build(){
    // 256 boxes to a row of texels, 512 to a row of answers.
    const height=Math.ceil(count/256),data=new Float32Array(3*512*height);
    data.set(boxes.subarray(0,6*count));
    boxes=null;rows=Math.ceil(count/512);
    table=new T.DataTexture(data,512,height,T.RGBFormat,T.FloatType);
    table.internalFormat='RGB32F';
    table.onUpdate=releasePixels;
    table.needsUpdate=true;
    answers=new T.WebGLRenderTarget(128,rows,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    bytes=new Uint8Array(4*128*rows);
    full=new Uint8Array(count);rim=new Uint8Array(count);
    ask.uniforms.boxes.value=table;ask.uniforms.total.value=count;
  }
  function forget(){
    round++;hasAnswer=false;
    full.fill(0);rim.fill(0);
    if(culling.active)culling.version++;
    culling.active=culling.still=false;
  }
  const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(stage,still)};
  return {
    stats,forget,
    get units(){return count-1},
    get bytes(){return {boxes:12*512*Math.ceil(count/256),answers:(1+rings)*4*128*rows,pyramid:levels.reduce((s,t)=>s+8*t.width*t.height,0)}},
    // Before the lens pass: take any finished answers, then decide whether
    // they still hold for this eye.
    begin(allowed){
      culling.camera=cam;
      if(!allowed||!culling.enabled||mask!==cam.layers.mask){
        mask=cam.layers.mask;
        if(hasAnswer||culling.active)forget();
        if(!allowed||!culling.enabled)return;
      }
      cam.updateMatrixWorld();
      eye.setFromMatrixPosition(cam.matrixWorld);
      let changed=false;
      while(queue.length){
        const s=queue[0];
        if(gl.clientWaitSync(s.sync,0,0)===gl.TIMEOUT_EXPIRED)break;
        gl.deleteSync(s.sync);s.sync=null;queue.shift();
        if(s.round!==round)continue;
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,s.buffer);
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,bytes);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
        changed=settle(bytes,full,rim,count)||changed;
        answerEye.copy(s.eye);answerReach=s.reach;
        seenView.copy(s.view);seenLens.copy(s.lens);
        hasAnswer=true;stats.answers++;stats.lag=R.info.render.frame-s.frame;
      }
      const active=hasAnswer&&answerEye.distanceTo(eye)<answerReach-.25;
      // A box cut by the edge of the picture is known only for this exact
      // view. Any movement brings its unseen half back into play.
      const same=active&&seenView.equals(cam.matrixWorld)&&seenLens.equals(cam.projectionMatrix);
      if(changed||active!==culling.active||same!==culling.still)culling.version++;
      culling.active=active;culling.still=same;
      if(!active)stats.skippedFrames++;
    },
    // After the lens pass, from its depth.
    test(depth,w,h,nf,tn){
      if(!culling.enabled||culling.camera!==cam)return;
      const moved=last.distanceTo(eye);
      last.copy(eye);
      if(moved>20){pace=0;forget();return}
      pace=Math.max(moved,pace*.8);
      if(!table){build();forget()}
      // Half a metre covers cars and people moving in front. The rest covers
      // four frames at the present pace. Beyond four metres, in a fast car,
      // hardly anything would still count as hidden, so save the passes.
      const reach=.5+4*pace,slot=slots.find(s=>!s.sync);
      if(!slot||reach>4)return;
      if(width!==w||height!==h){
        width=w;height=h;
        let x=w,y=h;
        levels.forEach((t,i)=>{const n=i?4:8;shrink[i].uniforms.edge.value.set(x,y);x=Math.ceil(x/n);y=Math.ceil(y/n);t.setSize(x,y)});
      }
      shrink[0].uniforms.source.value=depth;
      shrink[1].uniforms.source.value=levels[0].texture;
      shrink[2].uniforms.source.value=levels[1].texture;
      levels.forEach((t,i)=>pass(shrink[i],t));
      const u=ask.uniforms;
      u.reach.value=slot.reach=reach;
      u.lens.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      u.nf.value.copy(nf);u.tn.value.copy(tn);u.screen.value.set(w,h);
      pass(ask,answers);
      if(!slot.buffer){
        slot.buffer=gl.createBuffer();
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slot.buffer);
        gl.bufferData(gl.PIXEL_PACK_BUFFER,bytes.length,gl.STREAM_READ);
      }else gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slot.buffer);
      gl.readPixels(0,0,128,rows,gl.RGBA,gl.UNSIGNED_BYTE,0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
      slot.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      slot.round=round;slot.frame=R.info.render.frame;
      slot.eye.copy(eye);slot.view.copy(cam.matrixWorld);slot.lens.copy(cam.projectionMatrix);
      queue.push(slot);stats.tested++;
    },
    count(){let n=0;for(let i=1;i<count;i++)if(unseen(i))n++;return stats.hidden=n},
    dispose(){culling.enabled=false;forget();for(const t of levels)t.dispose();table?.dispose();answers?.dispose()}
  };
}
