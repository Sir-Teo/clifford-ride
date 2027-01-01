// Temporal anti-aliasing for the HDR picture. Every frame moves the lens by a
// fraction of a pixel, and this pass blends the frames into one image.
// The offset is written into the projection only while Three uploads it. All
// culling, picking and depth reconstruction keep the steady lens, so a parked
// camera still reuses its visible set.
import * as T from './lib/three.module.min.js';
import {frameNoise} from './frame-noise.js';

const halton=(i,base)=>{let f=1,r=0;for(;i;i=Math.floor(i/base)){f/=base;r+=f*(i%base)}return r};
// Sixteen offsets in pixels, each within half a pixel of the centre.
export const offsets=Array.from({length:16},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5]);

// A jump shares no picture with the frame before it.
const jump=20,turn=Math.cos(.7);
const there=new T.Vector3(),here=new T.Vector3();
export function cutBetween(a,b,lensA,lensB){
  there.setFromMatrixPosition(a);here.setFromMatrixPosition(b);
  if(there.distanceTo(here)>Math.max(jump,.2*Math.abs(here.y)))return true;
  const p=a.elements,q=b.elements;
  if(p[8]*q[8]+p[9]*q[9]+p[10]*q[10]<turn)return true;
  const zoom=lensA.elements[5]/lensB.elements[5];
  return zoom>1.25||zoom<.8;
}

const glsl=(occlusion)=>`
  layout(location=0) out vec4 picture;
  layout(location=1) out vec4 steady;
  layout(location=2) out vec4 swing;
  uniform sampler2D colour,dep,history,past,swings,shade;
  uniform vec2 nf,tn,jitter,size;
  uniform mat4 again,bodyIn,bodyMove;
  uniform vec3 bodyLow,bodyHigh;
  uniform float age,shadeK,still;
  uniform bool fresh,body;
  float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
  // Blend in a compressed range. One bright sample of a lamp would otherwise
  // outweigh all the others and come back as an aliased edge.
  vec3 squeeze(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
  vec3 expand(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}
  vec3 split(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
  vec3 join(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
  // Bicubic history keeps its sharpness under repeated movement. The four
  // corner taps carry under two per cent of the weight and are left out.
  vec4 cubic(vec2 at){
    vec2 p=at*size,c=floor(p-.5)+.5,f=p-c;
    vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
    vec2 w=w1+w2,a=(c-1.)/size,b=(c+w2/w)/size,d=(c+2.)/size;
    vec4 s=texture(history,vec2(b.x,a.y))*(w.x*w0.y)+texture(history,vec2(a.x,b.y))*(w0.x*w.y)+
      texture(history,b)*(w.x*w.y)+texture(history,vec2(d.x,b.y))*(w3.x*w.y)+texture(history,vec2(b.x,d.y))*(w.x*w3.y);
    return max(s/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),vec4(0.,0.,0.,-4.));
  }
  void main(){
    ivec2 p=ivec2(gl_FragCoord.xy),last=ivec2(size)-1;
    ${occlusion?`float soft=texture(shade,u).r;
    vec3 tint=mix(vec3(soft),pow(vec3(soft),vec3(.86,.95,1.1)),.6);`:''}
    float near=1.,rear=0.,own=lz(texelFetch(dep,p,0).r);ivec2 front=p;
    ${occlusion?'float shading=shadeK*(1.-smoothstep(120.,260.,own));':''}
    vec3 sum=vec3(0.),m1=vec3(0.),m2=vec3(0.);float w=0.,tag=0.,low=9.,high=-9.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      ivec2 q=clamp(p+ivec2(x,y),ivec2(0),last);
      vec4 s=texelFetch(colour,q,0);
      s.rgb=clamp(s.rgb,0.,4000.);
      ${occlusion?`s.rgb*=mix(vec3(1.),tint,shading*(1.-.55*smoothstep(.5,2.2,dot(s.rgb,vec3(.3,.6,.1)))));`:''}
      vec3 c=split(squeeze(s.rgb));
      m1+=c;m2+=c*c;
      // Rebuild the pixel centre from samples that sit off centre.
      vec2 d=vec2(x,y)+jitter;
      float k=exp(-2.29*dot(d,d));
      sum+=c*k;tag+=s.a*k;w+=k;
      low=min(low,s.a);high=max(high,s.a);
      // The silhouette in front decides where an edge came from.
      if((x*y!=0||x==y)){float e=texelFetch(dep,q,0).r;rear=max(rear,e);if(e<near){near=e;front=q;}}
    }
    sum/=w;tag/=w;
    float z=lz(near);
    vec2 at=(vec2(front)+.5)/size;
    vec4 view=vec4((at*2.-1.)*tn*z,-z,1.);
    vec4 was=again*view;
    if(body){
      // The player's own car or figure moves with the lens. Its rigid motion
      // is known, so no separate velocity picture is needed.
      vec3 local=(bodyIn*view).xyz;
      if(all(greaterThan(local,bodyLow))&&all(lessThan(local,bodyHigh)))was=bodyMove*view;
    }
    vec2 move=at-(was.xy/was.w*.5+.5);
    float speed=length(move*size);
    if(speed<.02){move=vec2(0.);speed=0.;}
    vec2 from=u-move;
    float inv=1./own,mix1=max(age,mix(.055,.1,min(speed*.5,1.)));
    bool gone=fresh||was.w<=0.||any(lessThan(from,vec2(0.)))||any(greaterThan(from,vec2(1.)));
    if(gone){
      picture=vec4(expand(join(sum)),tag);
      steady=vec4(inv,0.,0.,1.);swing=vec4(0.);
      return;
    }
    vec4 old=speed==0.?texelFetch(history,p,0):cubic(from);
    float seen=texture(past,from).r;
    // A much closer surface used to cover this point.
    float bare=min(speed,1.)*smoothstep(1.25,2.,seen*was.w);
    mix1=mix(mix1,.5,bare);
    vec3 c=split(squeeze(old.rgb));
    // A railing thinner than a pixel is missing from many frames, and the
    // clamp below would wear it away. Its history errs both ways in turn.
    // Behind a passing car it errs one way only, and earns no slack.
    // Once something wider covers the spot, what it learned is forgotten.
    float cover=smoothstep(1.06,1.15,1./(lz(rear)*max(seen,1e-5)));
    vec2 sway=texture(swings,from).rg*(1.-cover);
    float d=sum.x-c.x;
    swing=vec4(mix(sway,max(vec2(d,-d),0.),.1),0.,1.);
    float slack=min(sway.x,sway.y)*mix(1.,.3,min(speed,1.));
    vec3 mean=m1/9.,spread=sqrt(max(m2/9.-mean*mean,0.))*GAMMA+.0008+SLACK*slack*vec3(1.,.4,.4);
    vec3 off=c-mean,r=abs(off)/spread;
    float far=max(r.x,max(r.y,r.z));
    if(far>1.)c=mean+off/far;
    picture=vec4(expand(clamp(join(mix(c,sum,mix1)),0.,.9999)),mix(clamp(old.a,low,high),tag,mix1));
    steady=vec4(mix(seen,inv,max(mix1,bare)),0.,0.,1.);
  }`;

export function temporalFilter(R,cam,{occlusion=true,format={}}={}){
  const target=()=>{
    const t=new T.WebGLRenderTarget(4,4,{count:3,type:T.HalfFloatType,depthBuffer:false,...format});
    t.textures[1].format=T.RedFormat;
    t.textures[2].format=T.RGFormat;
    return t;
  };
  let now=target(),old=target(),index=0,fresh=true,frames=0,active=null;
  const jitter=new T.Vector2(),lens=new T.Matrix4(),pose=new T.Matrix4(),size=new T.Vector2();
  const before=new T.Matrix4(),inverse=new T.Matrix4();
  let moving=null,shown=false;
  const uniforms=Object.fromEntries(Object.entries({
    colour:null,dep:null,history:null,past:null,swings:null,shade:null,nf:null,tn:null,jitter,size,
    again:new T.Matrix4(),bodyIn:new T.Matrix4(),bodyMove:new T.Matrix4(),bodyLow:new T.Vector3(),bodyHigh:new T.Vector3(),
    age:1,shadeK:0,still:0,fresh:true,body:false
  }).map(([k,value])=>[k,{value}]));
  const material=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'#define SLACK 12.\n#define GAMMA 1.\nvarying vec2 u;\n'+glsl(occlusion)});
  // Offset the lens only for the upload inside this call.
  if(R.renderBufferDirect){
    const draw=R.renderBufferDirect;
    R.renderBufferDirect=function(camera,...rest){
      if(camera!==active)return draw.call(this,camera,...rest);
      const e=camera.projectionMatrix.elements,x=e[8],y=e[9];
      e[8]=x+2*jitter.x/size.x;e[9]=y+2*jitter.y/size.y;
      try{draw.call(this,camera,...rest)}
      finally{e[8]=x;e[9]=y}
    };
  }
  return {
    uniforms,material,
    get picture(){return now.textures[0]},
    get steady(){return now.textures[1]},
    get targets(){return [now,old]},
    setSize(x,y){now.setSize(x,y);old.setSize(x,y);size.set(x,y);fresh=true},
    cut(){fresh=true},
    // The rigid body the camera follows, with its box in local space.
    follow(object,low,high){
      if(object!==moving){moving=object;shown=false}
      if(object){uniforms.bodyLow.value.copy(low);uniforms.bodyHigh.value.copy(high)}
    },
    begin(){
      index=(index+1)%64;
      frameNoise.value=index;
      jitter.fromArray(offsets[index%16]);
      active=cam;
    },
    end(){active=null},
    // Returns the material for one fullscreen pass into target().
    prepare(depth,colour,shade,nf,tn,shadeK){
      const u=uniforms,same=!fresh&&!cutBetween(pose,cam.matrixWorld,lens,cam.projectionMatrix);
      [now,old]=[old,now];
      frames=same?frames+1:0;
      u.dep.value=depth;u.colour.value=colour;u.shade.value=shade;u.nf.value=nf;u.tn.value=tn;u.shadeK.value=shadeK;
      u.history.value=old.textures[0];u.past.value=old.textures[1];u.swings.value=old.textures[2];
      u.fresh.value=!same;u.age.value=1/(frames+1);
      u.still.value=same&&pose.equals(cam.matrixWorld)&&lens.equals(cam.projectionMatrix)?1:0;
      // View space now to clip space then. Large world offsets cancel in
      // double precision before the matrix reaches the shader.
      inverse.copy(pose).invert().premultiply(lens);
      u.again.value.multiplyMatrices(inverse,cam.matrixWorld);
      u.body.value=false;
      if(moving?.visible){
        if(shown&&same){
          u.body.value=true;
          u.bodyIn.value.copy(moving.matrixWorld).invert().multiply(cam.matrixWorld);
          u.bodyMove.value.multiplyMatrices(before,u.bodyIn.value).premultiply(inverse);
        }
        before.copy(moving.matrixWorld);shown=true;
      }else shown=false;
      pose.copy(cam.matrixWorld);lens.copy(cam.projectionMatrix);
      fresh=false;
      return now;
    },
    stop(){active=null;frameNoise.value=0;fresh=true},
    dispose(){now.dispose();old.dispose();material.dispose()}
  };
}
