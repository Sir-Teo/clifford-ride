// The people of the estate, from across the street to conversation distance.
// Every figure stands on one of two shared skeletons, so all of them read
// their poses from a single picture of bone matrices. Three levels of detail:
// the nearest is fetched when somebody comes within a few metres.
// docs/people.md lists where the figures come from.
import * as T from './lib/three.module.min.js';
import {fetchAsset,loadImage} from './loading.js';
import {loadPicture,dropPicture} from './texture-copies.js';
import {fitRider} from './scooter-rider.js';
import {makeProps} from './folk-props.js';
import {lightFigure} from './figure-light.js';

const BONES=22,WIDTH=BONES*3,STILL=25;
const base='./models/folk/';

// ---------- reading the pack: differences, low bytes first, stream by stream
function undo(bytes,at,count,stride,Type){
  const wide=Type.BYTES_PER_ELEMENT>1,out=new Type(count),n=count/stride;
  let k=at;
  for(let s=0;s<stride;s++)for(let i=0,last=0;i<n;i++,k++){
    last+=wide?bytes[k]|bytes[k+count]<<8:bytes[k];
    out[i*stride+s]=last;
  }
  return [out,at+count*(wide?2:1)];
}
export function readMesh(bytes,at,vertices,indices){
  let P,N,U,J,W,F,I;
  [P,at]=undo(bytes,at,vertices*3,3,Int16Array);
  [N,at]=undo(bytes,at,vertices*4,4,Int8Array);
  [U,at]=undo(bytes,at,vertices*2,2,Uint16Array);
  [J,at]=undo(bytes,at,vertices*4,4,Uint8Array);
  [W,at]=undo(bytes,at,vertices*4,4,Uint8Array);
  [F,at]=undo(bytes,at,vertices*4,4,Int8Array);
  [I,at]=undo(bytes,at,indices,1,Uint16Array);
  return {position:new T.BufferAttribute(Float32Array.from(P,v=>v/16000),3),normal:new T.BufferAttribute(N,4,true),
    uv:new T.BufferAttribute(U,2,true),sj:new T.BufferAttribute(J,4),sw:new T.BufferAttribute(W,4,true),fx:new T.BufferAttribute(F,4),index:I};
}
export async function unzip(response){
  return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

// Root position and 22 turns a row, unrolled along the skeleton into the
// 3x4 matrices the shader reads. Rows are half floats, like the older pack.
export async function unrollMotion(bytes,at,head,pause,spare=0){
  const sexes=['m','f'],rows=Math.max(...sexes.map(s=>head.sets[s].rows)),half=T.DataUtils.toHalfFloat;
  const data=new Uint16Array((rows+spare)*WIDTH*2*4),R=new Float64Array(BONES*9),P=new Float64Array(BONES*3);
  for(let s=0;s<2;s++){
    const {rows:n,joints:J}=head.sets[sexes[s]],stride=3+BONES*4;
    // The stored form runs one component at a time over all rows.
    const q=new Int16Array(n*stride);let k=at;const wide=n*stride;
    for(let c=0;c<stride;c++)for(let i=0,last=0;i<n;i++,k++){last+=bytes[k]|bytes[k+wide]<<8;q[i*stride+c]=last}
    at+=wide*2;
    for(let i=0;i<n;i++){
      if(pause&&i%300===299)await pause();
      const o=i*stride;
      for(let b=0;b<BONES;b++){
        const a=o+3+b*4,x=q[a]/32767,y=q[a+1]/32767,z=q[a+2]/32767,w=q[a+3]/32767,r=b*9,p=head.parents[b];
        R[r]=1-2*(y*y+z*z);R[r+1]=2*(x*y-z*w);R[r+2]=2*(x*z+y*w);
        R[r+3]=2*(x*y+z*w);R[r+4]=1-2*(x*x+z*z);R[r+5]=2*(y*z-x*w);
        R[r+6]=2*(x*z-y*w);R[r+7]=2*(y*z+x*w);R[r+8]=1-2*(x*x+y*y);
        for(let c=0;c<3;c++){
          if(p<0)P[c]=q[o+c]/16384;
          else{const e=p*9+c*3;P[b*3+c]=P[p*3+c]+R[e]*(J[b][0]-J[p][0])+R[e+1]*(J[b][1]-J[p][1])+R[e+2]*(J[b][2]-J[p][2])}
          const e=r+c*3,t=P[b*3+c]-R[e]*J[b][0]-R[e+1]*J[b][1]-R[e+2]*J[b][2];
          const d=(i*WIDTH*2+s*WIDTH+b*3+c)*4;
          data[d]=half(R[e]);data[d+1]=half(R[e+1]);data[d+2]=half(R[e+2]);data[d+3]=half(t);
        }
      }
    }
  }
  return {data,rows:rows+spare,first:rows};
}

// ---------- shaders
// iM: how still each arm is kept, left and right, then lean and sway in metres
// at the shoulders. Nobody swings both arms alike.
const skin=`attribute vec4 sj,sw,iF,iM;uniform highp sampler2D bones;uniform int sexColumn;vec4 R0,R1,R2;
void reach(float w,int b,int y){b=b*3+sexColumn;R0+=w*texelFetch(bones,ivec2(b,y),0);R1+=w*texelFetch(bones,ivec2(b+1,y),0);R2+=w*texelFetch(bones,ivec2(b+2,y),0);}
vec3 bp(vec3 p){vec4 q=vec4(p,1.);q.xyz=vec3(dot(R0,q),dot(R1,q),dot(R2,q));float h=smoothstep(.85,1.5,q.y);q.xz+=vec2(iM.w,iM.z)*h;return q.xyz;}
void bone(){R0=R1=R2=vec4(0.);int y0=int(iF.x+.5),y1=int(iF.y+.5);bool two=iF.z>.001;
  for(int i=0;i<4;i++){float w=sw[i];if(w<.004)continue;int b=int(sj[i]+.5);float q=b>5&&b<14?(b<10?iM.x:iM.y):0.,v=w*(1.-q);reach(v*(1.-iF.z),b,y0);if(two)reach(v*iF.z,b,y1);if(q>.001)reach(w*q,b,${STILL});}}
`;
const skinShadow=skin.replace(/void bone[^]*$/,`void bone(){R0=R1=R2=vec4(0.);int y=int((iF.z<.5?iF.x:iF.y)+.5);for(int i=0;i<4;i++){float w=sw[i];if(w>.004){int b=int(sj[i]+.5);float q=b>5&&b<14?(b<10?iM.x:iM.y):0.;reach(w*(1.-q),b,y);if(q>.001)reach(w*q,b,${STILL});}}}
`);
// fx.xyz is how far a point moves when the lids close or the mouth opens,
// fx.w what it is: 0 skin, 1 top, 2 trousers, 3 shoes, 4 hair, 5 eye,
// 6 lash, 7 glasses, 8 brow, 9 lid.
const live=`uniform vec3 nape,eyeL,eyeR;uniform vec2 cloth;uniform float folkTime;
varying vec3 vKind;varying vec4 vDye;varying float vTone,vLight;
void live(inout vec3 p,inout vec3 n){
  int z=int(fx.w+.5);
  vKind=vec3(z==0||z==9?1.:0.,z==4||z==8||z==6?1.:0.,z==5?1.:0.);
  vDye=z==1?vec4(iT.rgb/cloth.x,iT.a):z==2?vec4(iB.rgb/cloth.y,iB.a):vec4(0.);vTone=iG.w;vLight=1.7*(z==2?cloth.y:cloth.x);
  if(p.y<nape.y-.1)return;
  if(z==9||z==6){
    // A blink every three to six seconds, sometimes two together.
    float u=folkTime/(3.2+iG.x*2.6)+iG.x*37.,k=floor(u),f=fract(u)*(3.2+iG.x*2.6);
    float again=step(.8,fract(k*.618+iG.x));
    float shut=smoothstep(0.,.07,f)*(1.-smoothstep(.1,.21,f))+again*smoothstep(.3,.37,f)*(1.-smoothstep(.4,.52,f));
    p+=fx.xyz*.00025*(shut*.94+.06*iG.x);
  }else if(z==5){
    // Eyes lead the head and rest on one thing after another.
    float k=floor(folkTime*(.55+iG.x*.35)+iG.x*19.);vec2 r=fract(sin(vec2(k,k+7.3)*vec2(12.99,78.2)+iG.x*40.)*43758.5)-.5;
    float a=iF.w*.32+r.x*.3,b=iG.z*.5+r.y*.12,s=sin(a),c=cos(a);vec3 e=p.x>0.?eyeL:eyeR,q=p-e;
    q=vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);s=sin(b);c=cos(b);
    p=e+vec3(q.x,q.y*c-q.z*s,q.z*c+q.y*s);
  }else if(z==0&&p.z>eyeL.z){
#ifdef FOLK_NEAR
    // Brows are never quite still, and lift with a new thought.
    vec2 d=vec2(abs(p.x)-eyeL.x,p.y-eyeL.y-.021);float u=folkTime*.21+iG.x*23.,k=floor(u),f=fract(u),r=fract(sin(k*12.99+iG.x*40.)*43758.5);
    p.y+=exp(-dot(d,d)*3200.)*(.0005*sin(folkTime*.9+iG.x*30.)+.0022*step(.62,r)*smoothstep(0.,.09,f)*(1.-smoothstep(.2,.42,f)));
#endif
    if(iG.y>.01){
    float t=folkTime*(1.+iG.x*.2)+iG.x*50.;
    p+=fx.xyz*.00025*iG.y*max(0.,.16+.34*sin(t*9.1)*sin(t*3.7+1.)+.14*sin(t*14.3));
    }
  }
}
`;
const body=skin+'attribute vec4 fx,iG,iT,iB;'+live+`void glance(inout vec3 p,inout vec3 n){
  if(abs(iF.w)+abs(iG.z)<.002)return;
  float h=0.;for(int i=0;i<4;i++){int b=int(sj[i]+.5);if(b==5)h+=sw[i];else if(b==4)h+=sw[i]*.45;}
  if(h<.004)return;
  vec3 c=bp(nape);float a=iF.w*h,s=sin(a),o=cos(a);p-=c;
  p.xz=vec2(p.x*o+p.z*s,p.z*o-p.x*s);n.xz=vec2(n.x*o+n.z*s,n.z*o-n.x*s);
  a=iG.z*h;s=sin(a);o=cos(a);p.yz=vec2(p.y*o-p.z*s,p.z*o+p.y*s);n.yz=vec2(n.y*o-n.z*s,n.z*o+n.y*s);p+=c;
}
`;
const pixel=`varying vec3 vKind;varying vec4 vDye;varying float vTone,vLight;
#ifdef FOLK_NEAR
float fh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
#endif
`;
const colour=`
{ float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  diffuseColor.rgb=mix(diffuseColor.rgb,min(vDye.rgb*min(l,vLight),vec3(.86)),vDye.a);
  diffuseColor.rgb*=mix(1.,vTone,step(.5,vKind.x));
  // Locks of hair would thin out with distance as their picture shrinks.
  if(vKind.y>.5){vec2 q=vMapUv*vec2(textureSize(map,0)),a=dFdx(q),b=dFdy(q);diffuseColor.a*=1.+.3*max(0.,.5*log2(max(dot(a,a),dot(b,b))));} }`;
const rough=`
float folkSkin=smoothstep(.4,.9,vKind.x),folkHair=smoothstep(.4,.9,vKind.y),folkEye=smoothstep(.4,.9,vKind.z);
roughnessFactor=mix(mix(mix(.88,.5,folkSkin),.72,folkHair),.07,folkEye);`;
const bump=`
normal=normalize(mix(normal,nonPerturbedNormal,folkEye*.9));
// A lock of hair is lit as part of the head, whichever side of it shows.
if(folkHair>.5)normal*=faceDirection;
#ifdef FOLK_NEAR
{ // Pores on skin and a weave on cloth, only while a pixel can hold them.
  vec2 g=vNormalMapUv*GRAIN,fw=fwidth(g);float show=1.-smoothstep(.25,.8,max(fw.x,fw.y));
  if(show>.01&&folkEye<.5&&folkHair<.5){
    vec2 d=folkSkin>.5?vec2(fn(g+vec2(.35,0.))-fn(g-vec2(.35,0.)),fn(g+vec2(0.,.35))-fn(g-vec2(0.,.35)))*.26
      :vec2(sin(g.x*3.1416+step(1.,mod(g.y,2.))*3.1416),sin(g.y*3.1416))*.035;
    normal=normalize(normal+tbn*vec3(d*show,0.));
  }
}
#endif`;
// Light goes a little way round and through skin, redder than it came in.
// Hair shines across the strands, which run down the picture of each lock.
const glow=`
#if NUM_DIR_LIGHTS>0
{ vec3 L=directionalLights[0].direction,C=directionalLights[0].color;float nl=dot(normal,L),lit=clamp(dot(directLight.color,vec3(1.))/max(dot(C,vec3(1.)),1e-4),0.,1.);
  float soft=max(0.,(nl+.38)/1.38);soft=soft*soft-max(nl,0.)*.55;
  reflectedLight.directDiffuse+=folkSkin*max(soft,0.)*C*mix(.3,1.,lit)*diffuseColor.rgb*vec3(.15,.05,.032);
#ifdef FOLK_NEAR
  if(folkHair>.5){vec3 t=normalize(tbn[1]-normal*dot(tbn[1],normal)+normal*.15),h=normalize(L+geometryViewDir);reflectedLight.directSpecular*=.3;
    float s=sqrt(max(0.,1.-pow(dot(t,h),2.)));reflectedLight.directSpecular+=folkHair*C*lit*max(0.,nl+.25)*(pow(s,90.)*.012+pow(s,16.)*.5*diffuseColor.rgb);}
#endif
}
#endif`;
function dress(s){
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+pixel)
    .replace('#include <map_fragment>','#include <map_fragment>'+colour)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>'+rough)
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+bump)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+glow);
}
function paint({map,normalMap,bones,w,time,near,grain=1500}){
  const m=new T.MeshStandardMaterial({map,normalMap,roughness:.8,envMapIntensity:.8,side:T.DoubleSide,alphaTest:near?.3:.42});
  if(near){m.defines.FOLK_NEAR='';m.defines.GRAIN=grain.toFixed(1);m.alphaToCoverage=true}
  const own={bones:{value:bones},sexColumn:{value:w.f?WIDTH:0},nape:{value:w.nape},eyeL:{value:new T.Vector3(...w.eyes[0])},eyeR:{value:new T.Vector3(...w.eyes[1])},cloth:{value:new T.Vector2(...w.cloth)},folkTime:time};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,own);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+body)
      .replace('#include <beginnormal_vertex>','vec3 still=position,facing=normal;live(still,facing);bone();vec3 objectNormal=vec3(dot(R0.xyz,facing),dot(R1.xyz,facing),dot(R2.xyz,facing)),stood=bp(still);glance(stood,objectNormal);')
      .replace('#include <begin_vertex>','vec3 transformed=stood;');
    dress(s);lightFigure(s,'instanceMatrix[3].xz',false);
  };
  m.customProgramCacheKey=()=>near?'folk-near':'folk';
  return m;
}
// The person being played wears the near material on an ordinary skeleton.
// One plain colour sheet, no dye, nobody else in the draw.
const mine={value:0};
export function playerPaint({map,normalMap,nape,eyes,scale=1}){
  const m=new T.MeshStandardMaterial({map,normalMap,roughness:.8,envMapIntensity:.8,side:T.DoubleSide,alphaTest:.42});
  m.defines.FOLK_NEAR='';m.defines.GRAIN='1500.0';
  const v=p=>({value:new T.Vector3(...p).multiplyScalar(scale)});
  const own={nape:v(nape),eyeL:v(eyes[0]),eyeR:v(eyes[1]),cloth:{value:new T.Vector2(1,1)},folkTime:mine};
  m.userData.time=mine;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,own);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 fx;const vec4 iF=vec4(0.),iG=vec4(.37,0.,0.,1.),iT=vec4(0.),iB=vec4(0.);\n'+live)
      .replace('#include <beginnormal_vertex>','vec3 still=position,objectNormal=normal;live(still,objectNormal);')
      .replace('#include <begin_vertex>','vec3 transformed=still;');
    dress(s);lightFigure(s,'(modelMatrix*vec4(0.,0.,0.,1.)).xz',true);
  };
  m.customProgramCacheKey=()=>'folk-player';
  return m;
}
// Hand props ride on the same bones with a plain vertex-coloured surface.
export function propPaint(bones,f){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.bones={value:bones};s.uniforms.sexColumn={value:f?WIDTH:0};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+skin)
      .replace('#include <beginnormal_vertex>','bone();vec3 objectNormal=vec3(dot(R0.xyz,normal),dot(R1.xyz,normal),dot(R2.xyz,normal));')
      .replace('#include <begin_vertex>','vec3 transformed=bp(position);')
      .replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(color.r>.99)vColor*=instanceColor;\n#endif');
  };
  m.customProgramCacheKey=()=>'folk-prop';
  return m;
}
export function shadowPaint(bones,f){
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  d.onBeforeCompile=s=>{
    s.uniforms.bones={value:bones};s.uniforms.sexColumn={value:f?WIDTH:0};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+skinShadow).replace('#include <begin_vertex>','bone();vec3 transformed=bp(position);');
  };
  d.customProgramCacheKey=()=>'folkd';
  d.userData.bones=bones;
  return d;
}

async function picture(path,colour=true){
  const t=new T.Texture();
  t.source=await loadPicture(path);
  t.flipY=false;t.anisotropy=8;if(colour)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
  return t;
}
const files=(w,near)=>[base+w.id+(near?'_near':'')+'.webp',base+w.id+(near?'_near':'')+'_n.jpg'];

function level(S,geometry,material,depth,cap){
  const add=(k,n)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*n),n);a.setUsage(T.DynamicDrawUsage);geometry.setAttribute(k,a);return a};
  const iF=add('iF',4),extra=[add('iG',4),add('iT',4),add('iB',4),add('iM',4)];
  const m=new T.InstancedMesh(geometry,material,cap);
  m.customDepthMaterial=depth;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.count=0;
  S.add(m);
  return {m,iF,extra};
}
const geometryOf=(a,start,count)=>{
  const g=new T.BufferGeometry();
  for(const k of ['position','normal','uv','sj','sw','fx'])g.setAttribute(k,a[k]);
  g.setIndex(new T.BufferAttribute(a.index.subarray(start,start+count),1));
  return g;
};

export async function loadFolk(S,few,cap=24,scan=true){
  const bytes=await fetchAsset(base+'folk.bin',unzip),view=new DataView(bytes.buffer),a=view.getUint32(0,true),b=view.getUint32(4,true);
  const head=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+a))),rest=8+a+b;
  const pause=typeof requestAnimationFrame==='function'?()=>new Promise(r=>setTimeout(r)):null;
  const wanted=few?head.who.filter((w,i)=>i%2===0):head.who;
  // One spare row each: hands and shoes are fitted to the scooter per figure.
  const motion=await unrollMotion(bytes,8+a,head,pause,wanted.length);
  const loaded=(await Promise.all(wanted.map(async w=>{
    try{const [map,normalMap]=await Promise.all(files(w).map((p,i)=>picture(p,!i)));return {w,map,normalMap}}
    catch(error){console.warn('Skipping',w.id,error)}
  }))).filter(Boolean);
  if(!loaded.some(({w})=>w.f&&!w.pupil)||!loaded.some(({w})=>!w.f&&!w.pupil))throw Error('Missing adult figures');
  const bones=new T.DataTexture(motion.data,WIDTH*2,motion.rows,T.RGBAFormat,T.HalfFloatType);
  bones.needsUpdate=true;
  const time={value:0},depth=[shadowPaint(bones,false),shadowPaint(bones,true)],loadedNear=new Set();
  const who=loaded.map(({w,map,normalMap},i)=>{
    const set=head.sets[w.f?'f':'m'],[at,n,mid,low]=w.far,mesh=readMesh(bytes,rest+at,n,mid+low);
    w.nape=new T.Vector3(...set.joints[5]);
    const m=paint({map,normalMap,bones,w,time});
    const lod=[level(S,geometryOf(mesh,0,mid),m,depth[+w.f],cap),level(S,geometryOf(mesh,mid,low),m,depth[+w.f],cap)];
    const first=set.clips.ride[0],seat=new Uint16Array(WIDTH*4),from=(first*WIDTH*2+(w.f?WIDTH:0))*4;
    seat.set(motion.data.subarray(from,from+WIDTH*4));
    const fit=w.pupil||w.age>60?null:fitRider(lod[0].m.geometry,seat,0,BONES,w.f,scan,set.joints),ride=motion.first+i;
    if(fit)motion.data.set(seat,(ride*WIDTH*2+(w.f?WIDTH:0))*4);
    return {...w,kid:!!w.pupil,clips:fit?{...set.clips,ride:[ride,0,0]}:set.clips,gaits:w.gaits??set.gaits,step:(w.gaits??set.gaits).walk.step,lod,near:null,wanted:-1e9,fit,vertices:w.near};
  });
  // The closest level: about ten thousand triangles and the large pictures.
  // At most `keep` figures hold theirs. The one unseen longest gives way.
  const keep=3,span=few?0:6;
  async function approach(w){
    w.near='coming';
    try{
      const own=files(w,true);
      const [data,map,normalMap]=await Promise.all([fetchAsset(base+w.id+'.bin',unzip),picture(own[0]),picture(own[1],false)]);
      const mesh=readMesh(data,0,...w.vertices),m=paint({map,normalMap,bones,w,time,near:true});
      w.near=level(S,geometryOf(mesh,0,w.vertices[1]),m,depth[+w.f],6);
      if(api.coverage===false)m.alphaToCoverage=false;
      loadedNear.add(w);
      if(loadedNear.size>keep)leave([...loadedNear].reduce((a,b)=>b!==w&&(a===w||b.wanted<a.wanted)?b:a,w));
    }catch(error){console.warn('Keeping the middle level of',w.id,error);w.near='failed'}
  }
  function leave(w){
    const l=w.near;loadedNear.delete(w);w.near=null;
    S.remove(l.m);l.m.geometry.dispose();
    l.m.material.map.dispose();l.m.material.normalMap.dispose();
    for(const f of files(w,true))dropPicture(f);
    l.m.material.dispose();l.m.dispose();
  }
  const props=makeProps({S,head,motion,bones,width:WIDTH,propPaint,shadowPaint:depth,cap:few?8:16,time});
  const api={who,clips:head.sets.m.clips,seated:head.sets.m.clips.ride[0],joints:f=>head.sets[f?'f':'m'].joints,time,props,adults:who.filter(w=>!w.pupil),
    // The level to draw a figure at, for a squared distance in metres.
    level(w,d2,far){
      if(span&&d2<(span+4)**2){
        w.wanted=time.value;
        if(!w.near)approach(w);
        else if(w.near.m&&d2<span*span&&w.near.m.count<w.near.iF.count)return w.near;
      }
      return w.lod[d2<(far?81:324)?0:1];
    },
    *levels(){for(const w of who){yield w.lod[0];yield w.lod[1];if(w.near?.m)yield w.near}}
  };
  return api;
}
