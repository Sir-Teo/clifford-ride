// Camera pipeline: HDR scene -> ambient occlusion -> sun haze -> bloom -> film tone curve.
import {shaftMask,sunInFrame} from './morning-light.js';
import {campusGrade} from './campus-light.js';
import {streetShade} from './street-sky.js';
import {lakeMirror} from './lake-mirror.js';
import {wetReflections} from './wet-reflections.js';
import * as T from './lib/three.module.min.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(R,cam,low,{compact=false,hdr=true,samples=low?2:4}={}){
  // One oversized triangle avoids overlap along the fullscreen diagonal.
  const screen=new T.BufferGeometry();
  screen.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  screen.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
  const q=new T.Mesh(screen),S=new T.Scene(),C=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;S.add(q);
  const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false,...o}),mat=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+f,uniforms:Object.fromEntries(Object.entries(un).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,toneMapped:false});
  const main=rt({depthBuffer:true,samples});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
  const mask={type:T.UnsignedByteType,format:T.RedFormat};
  const ao=rt(mask),ao2=rt(mask),N=compact?0:5,dn=[...Array(N)].map(()=>rt()),up=[...Array(Math.max(0,N-1))].map(()=>rt());
  const DEP=`uniform sampler2D dep;uniform vec2 nf,tn;float lz(vec2 p){float d=texture2D(dep,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}vec3 vp(vec2 p){vec2 sz=vec2(textureSize(dep,0));p=(floor(p*sz+.25)+.5)/sz;float z=lz(p);return vec3((p*2.-1.)*tn*z,-z);}`;
  const U={dep:main.depthTexture,nf:new T.Vector2(),tn:new T.Vector2()};
  // Allocate the extra half-resolution target on the first wet ride.
  const shafts=rt(mask),origin=new T.Vector2();
  const scatter=mat('uniform sampler2D dep;'+shaftMask,{dep:main.depthTexture,origin});
  const sheen=rt(),reflection=mat(DEP+wetReflections(low),{...U,street:main.texture,upView:new T.Vector3()});
  const taps=compact?8:14;
  const mAO=mat(DEP+`uniform vec2 px;void main(){vec3 p=vp(u);if(-p.z>260.){gl_FragColor=vec4(1.);return;}
    vec3 r=vp(u+vec2(px.x,0.))-p,l=p-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-p,b=p-vp(u-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b,n=normalize(cross(dx,dy));
    float rad=clamp(-p.z*.12,.16,1.5),a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.;
    for(int i=0;i<${taps};i++){float k=(float(i)+.5)/${taps}.,g=a+float(i)*2.4;vec2 o=vec2(cos(g),sin(g))*k*rad/(-p.z*tn);vec2 su=u+o*.5;if(su.x<0.||su.y<0.||su.x>1.||su.y>1.)continue;vec3 d=vp(su)-p;float m=length(d)+1e-4;s+=max(0.,dot(n,d)/m-.14)*(1.-smoothstep(rad*.3,rad*1.6,m));}
    float v=clamp(1.-s/${taps}.*2.85,0.,1.);gl_FragColor=vec4(v,0.,0.,1.);}`,{...U,px:new T.Vector2()});
  const mBl=mat(DEP+`uniform sampler2D t;uniform vec2 d;void main(){float z=lz(u),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 p=u+d*float(i);float k=exp(-abs(lz(p)-z)/(z*.03+.02))*(1.-abs(float(i))*.2);s+=texture2D(t,p).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`,{...U,t:null,d:new T.Vector2()});
  const mDn=mat(`uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,u+o*d).rgb,vec3(18.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));if(th>0.)c*=smoothstep(th,th*2.5,l);gl_FragColor=vec4(c,1.);}`,{t:null,d:new T.Vector2(),th:0});
  const mUp=mat(`uniform sampler2D t,b;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,u+vec2(x,y)*d).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.+texture2D(b,u).rgb,1.);}`,{t:null,b:null,d:new T.Vector2()});
  const mOut=mat(DEP+`uniform sampler2D t,aot,bl,reflections,shafts;uniform float dayAir,shaftWeight;uniform bool showers,filterGlints;uniform float ex,aoK,hz,sat,con,asp,aerial;uniform vec3 sv,glow,lift;uniform mat3 toW;
    ${lakeMirror}
    ${streetShade}
    ${campusGrade}
    vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
    // Resolve single-pixel glints in swaying leaves and railings in
    // compressed luminance. Keep broad boundaries and text edges sharp.
    vec3 compressLight(vec3 c){return c/(1.+dot(c,vec3(.3,.6,.1)));}
    vec3 resolveGlints(vec3 rgb,float haze){
      vec2 d=1./vec2(textureSize(t,0));
      vec3 a=compressLight(texture2D(t,u+vec2(d.x,0.)).rgb);
      vec3 b=compressLight(texture2D(t,u-vec2(d.x,0.)).rgb);
      vec3 c=compressLight(texture2D(t,u+vec2(0.,d.y)).rgb);
      vec3 e=compressLight(texture2D(t,u-vec2(0.,d.y)).rgb);
      vec3 l=vec3(.3,.6,.1),p=compressLight(rgb);
      vec4 v=vec4(dot(a-p,l),dot(b-p,l),dot(c-p,l),dot(e-p,l));
      float spread=abs(dot(v,vec4(.25)));
      float edge=length(vec2(v.x-v.y,v.z-v.w));
      float w=smoothstep(.048,.29,spread-.19*edge);
      // In the oblique school views single sub-pixel eaves and balustrades
      // are lost in the afternoon haze before the hills disappear.
      vec3 m=mix(p,.25*(a+b+c+e),mix(.61*w,.4+.31*w,haze));
      return m/max(.001,1.-dot(m,l));
    }
    void main(){vec4 scene=texture2D(t,u);float z=lz(u);
    float distanceHaze=aerial*smoothstep(174.,520.,z)*(1.-smoothstep(1050.,1850.,z));
    #ifdef COMPACT
    vec3 c=scene.rgb;
    if(filterGlints)c=resolveGlints(c,distanceHaze);
    #else
    vec3 c=resolveGlints(scene.rgb,distanceHaze);
    #endif
    c*=1.-distanceHaze*(.10+.16*smoothstep(.24,1.5,dot(c,vec3(.3,.6,.1))));
    if(scene.a<-.79)c=lakeImage(c,scene.a,z);
    #ifndef COMPACT
    if(showers&&scene.a>=0.&&scene.a<.99){
      vec2 d=vec2(0.,1.4/float(textureSize(reflections,0).y));
      vec4 r=.5*texture2D(reflections,u)+.25*(texture2D(reflections,u+d)+texture2D(reflections,u-d));
      c+=(r.rgb-c*r.a)*(1.-scene.a);
    }
    #endif
    float a=mix(1.,texture2D(aot,u).r,aoK*(1.-smoothstep(120.,260.,z)));float l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(.5,2.2,l)*.55);c*=mix(vec3(a),pow(vec3(a),vec3(.86,.95,1.1)),.6);
    // Open roofs stay bright. Under the eaves, cut diffuse skylight,
    // retaining the highlights of sunlit glass, lamps and the wet road.
    float shade=streetShadow(z)*(1.-smoothstep(.46,1.72,l));
    c*=1.-vec3(.34,.30,.235)*shade;
    c=schoolLight(c,z);
    vec3 v=normalize(vec3((u*2.-1.)*tn,-1.));float m=max(dot(v,sv),0.);float d=1.-exp(-min(z,2500.)*hz);c+=glow*(pow(m,5.)*.22+pow(m,24.)*.25+.018)*d;
    #ifndef COMPACT
    c+=texture2D(bl,u).rgb*.05;
    #endif
    // Street-level extinction. Keep sky, map and night exposures independent.
    if(dayAir>0.){
      float air=dayAir*(1.-exp(-max(z-3.,0.)*.00165))*(1.-smoothstep(320.,950.,z));
      vec3 veil=mix(vec3(.33,.42,.52),vec3(.73,.58,.39),m*m*m);
      c=mix(c,veil,air*.77);
      if(shaftWeight>0.){
        float light=texture2D(shafts,u).r;
        float path=1.-exp(-max(z-1.,0.)*.058);
        float lobe=.32*pow(m,10.)+.58*pow(m,64.)+1.6*pow(m,590.);
        c+=vec3(1.,.69,.37)*shaftWeight*light*light*lobe*path;
      }
    }
    c*=ex;vec2 q=(u-.5)*vec2(min(asp,1.5),1.);c*=1.-dot(q,q)*.42;c=aces(c*1.35);
    float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,sat);c=mix(c,c*c*(3.-2.*c),con);c+=lift*(1.-g)*(1.-g);
    c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.004;gl_FragColor=vec4(c,1.);}`,
    {...U,dayAir:0,shaftWeight:0,shafts:null,filterGlints:false,showers:false,reflections:null,t:main.texture,aot:ao.texture,bl:up[0]?.texture??null,ex:1,aerial:0,aoK:.95,hz:.0016,sat:.96,con:.18,asp:1,sv:new T.Vector3(),glow:new T.Color(),lift:new T.Vector3(.005,.005,.006),lakeUp:new T.Vector3(),toW:new T.Matrix3(),campusLight:null,campusDay:0,campusNight:0,streetSky:null,streetEye:new T.Vector3()});
  if(compact)mOut.defines.COMPACT=1;
  const pass=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(S,C)},v2=new T.Vector2();
  const occlusion=()=>{
    mAO.uniforms.px.value.set(1/main.width,1/main.height);
    pass(mAO,ao);
    mBl.uniforms.t.value=ao.texture;
    mBl.uniforms.d.value.set(1/ao.width,0);
    pass(mBl,ao2);
    mBl.uniforms.t.value=ao2.texture;
    mBl.uniforms.d.value.set(0,1/ao.height);
    pass(mBl,ao);
  };
  // Indoor views reuse the existing colour, depth and occlusion buffers.
  // No outdoor weather, bloom chain or further full-size render targets.
  let roomFinish;
  const roomShader=`
    uniform sampler2D picture,shade;
    uniform vec2 px;
    uniform float strength;
    float light(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){
      vec3 c=texture2D(picture,u).rgb;
      float a=light(texture2D(picture,u+px*vec2(-1.,-1.)).rgb);
      float b=light(texture2D(picture,u+px*vec2(1.,-1.)).rgb);
      float d=light(texture2D(picture,u+px*vec2(-1.,1.)).rgb);
      float e=light(texture2D(picture,u+px).rgb);
      vec2 t=vec2((a+b)-(d+e),(b+e)-(a+d));
      if(dot(t,t)>.026){
        vec2 dir=normalize(t)*px*.66;
        vec3 along=.5*(texture2D(picture,u+dir).rgb+texture2D(picture,u-dir).rgb);
        c=mix(c,along,.52);
      }
      float dark=texture2D(shade,u).r;
      c*=mix(1.,dark,strength);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`;
  return{main,out:mOut.uniforms,ao:!compact||hdr,
    setStreetSky({data,width,height}){
      const tex=new T.DataTexture(data,width,height,T.RGFormat);
      tex.minFilter=tex.magFilter=T.LinearFilter;
      tex.needsUpdate=true;
      mOut.uniforms.streetSky.value=tex;
    },
    size(){R.getDrawingBufferSize(v2);const{x,y}=v2;main.setSize(x,y);for(const t of[ao,ao2])t.setSize(Math.max(1,Math.floor(x/(compact?3:2))),Math.max(1,Math.floor(y/(compact?3:2))));let w=x,h=y;for(let i=0;i<N;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);dn[i].setSize(w,h);up[i]?.setSize(w,h)}},
    renderRoom(scene,camera){
      roomFinish??=mat(roomShader,{picture:main.texture,shade:ao.texture,
        px:new T.Vector2(),strength:this.ao?.64:0});
      const auto=R.info.autoReset;
      R.info.autoReset=false;R.info.reset();
      R.setRenderTarget(main);R.render(scene,camera);
      if(this.ao){
        const projection=camera.projectionMatrix.elements;
        U.nf.set(camera.near,camera.far);
        U.tn.set(1/projection[0],1/projection[5]);
        occlusion();
      }
      roomFinish.uniforms.px.value.set(1/main.width,1/main.height);
      pass(roomFinish,null);
      R.info.autoReset=auto;
    },
    render(scene,sun,enclosed=false){const auto=R.info.autoReset;R.info.autoReset=false;R.info.reset();R.setRenderTarget(main);R.render(scene,cam);
      // All passes share these vectors. Use the actual projection, including
      // optical zoom, when reconstructing view-space depth and reflections.
      const projection=cam.projectionMatrix.elements;
      U.nf.set(cam.near,cam.far);
      U.tn.set(1/projection[0],1/projection[5]);
      // A closed room has no wet street or sun behind it. Keep its
      // colour grading and occlusion, skip the nine outdoor bloom passes.
      const o=mOut.uniforms,rain=o.showers.value,n=enclosed?0:N;
      o.bl.value=enclosed?null:up[0]?.texture??null;
      if(enclosed)o.showers.value=false;
      if(!compact&&o.showers.value){
        const scale=low?3:2;
        sheen.setSize(Math.max(1,Math.floor(main.width/scale)),Math.max(1,Math.floor(main.height/scale)));
        reflection.uniforms.upView.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);
        pass(reflection,sheen);
        mOut.uniforms.reflections.value=sheen.texture;
      }
      if(this.ao)occlusion();
      let src=main;for(let i=0;i<n;i++){mDn.uniforms.t.value=src.texture;mDn.uniforms.d.value.set(.5/src.width,.5/src.height);mDn.uniforms.th.value=i?0:1.6;pass(mDn,dn[i]);src=dn[i]}
      let u=dn[n-1];for(let i=n-2;i>=0;i--){mUp.uniforms.t.value=u.texture;mUp.uniforms.b.value=dn[i].texture;mUp.uniforms.d.value.set(1/u.width,1/u.height);pass(mUp,up[i]);u=up[i]}
      o.toW.value.setFromMatrix4(cam.matrixWorld);
      o.streetEye.value.setFromMatrixPosition(cam.matrixWorld);
      o.lakeUp.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);
      o.sv.value.copy(sun).transformDirection(cam.matrixWorldInverse);
      o.asp.value=cam.aspect;
      o.shaftWeight.value=enclosed?0:o.dayAir.value*sunInFrame(o.sv.value,U.tn,origin);
      if(o.shaftWeight.value>0){
        shafts.setSize(Math.max(1,main.width>>2),Math.max(1,main.height>>2));
        pass(scatter,shafts);
        o.shafts.value=shafts.texture;
      }
      const strength=o.aoK.value;
      if(!this.ao)o.aoK.value=0;
      pass(mOut,null);
      o.aoK.value=strength;
      o.showers.value=rain;
      R.info.autoReset=auto;
    }
  };
}
