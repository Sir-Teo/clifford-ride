import {fixedArtwork,loadPicture} from './texture-copies.js';
// Detailed vehicles and baked Rocketbox avatars. See README for credits.
import * as T from './lib/three.module.min.js';
import {carLow,tintPaint} from './models.js';
import {carLevels} from './car-pack.js';
import {carMaterial} from './car-paint.js';
import {electric} from './car-mix.js';
import {scooterTrim} from './scooter-trim.js';
import {fitRider} from './scooter-rider.js';
import {scooterModel} from './life.js';
import {plateSheet} from './fittings.js';
import {fetchAsset} from './loading.js';
import {builds} from './body-motion.js';
import {packedModels,loadModel,peopleSource} from './model-pack.js';

async function pic(file,srgb=true) {
  const texture=new T.Texture();
  texture.source=await loadPicture('./models/'+file);
  if (srgb) texture.colorSpace=T.SRGBColorSpace;
  texture.flipY=false;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}
async function pack(f) {
  if(packedModels)return loadModel(f);
  const j=await fetchAsset('./models/'+f+'.json',r=>r.json());
  const s=atob(j.data),b=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
  return {h:j.head,b:b.buffer};
}
// one geometry for each level of detail; they share the same corners
function geos({b},g){const q=new Uint16Array(b,g.p[0],g.p[1]),n8=new Int8Array(b,g.nn[0],g.nn[1]),p=new Float32Array(g.n*3),k=new Float32Array(g.n);for(let i=0;i<g.n;i++){k[i]=n8[i*4+3];for(let j=0;j<3;j++)p[i*3+j]=g.mn[j]+q[i*4+j]/65535*g.s[j]}
  const A={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(n8,4,true),uv:new T.BufferAttribute(new Uint16Array(b,g.u[0],g.u[1]),2,true),kind:new T.BufferAttribute(k,1)};
  return g.lod.map(([o,l])=>{const e=new T.BufferGeometry();for(const n in A)e.setAttribute(n,A[n]);e.setIndex(new T.BufferAttribute(g.n<65536?new Uint16Array(b,o,l):new Uint32Array(b,o,l),1));return e})}
let SHEET;
export {SHEET as vehiclePlateSheet};
async function cars(compact,street) {
  try {
    const small=compact?'compact-':'';
    const [data,shade,trim,glass]=await Promise.all([pack('cars'),pic(small+'cars.webp',false),pic(small+'cars-trim.webp',false),street]);
    // Both drawings keep their outlines when halved, which saves a phone
    // three quarters of their memory.
    if(compact)shade.anisotropy=trim.anisotropy=2;
    const cars=data.h.cars.map((c,k)=>carLevels(data.b,c.geo,electric[k]));
    if (cars.length!==8 || cars.some(c=>c.length<3)) throw new Error('Incomplete vehicle pack');
    SHEET||=plateSheet(compact);
    if(compact)fixedArtwork(SHEET);
    const paint=(part,moving)=>carMaterial({shade,trim,sheet:SHEET,street:glass,split:data.h.split,part,moving});
    // near has clear windows over a cabin. still and moving are the same
    // car with dark glass, for the rest of the street.
    return {cars,still:paint('far'),moving:paint('far',true),
      near:paint('near'),glass:paint('glass'),movingNear:paint('near',true),movingGlass:paint('glass',true)};
  } catch (error) {
    console.warn('Using the built-in cars',error);
    return plainCars();
  }
}
function plainCars(){
  const {g,m}=carLow();
  const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.25}),true);
  return {cars:Array.from({length:8},()=>[g,g]),still:m,moving};
}
// The photo atlas contains dark, baked-in shading. Keep the seat, rims,
// tyres and lamps neutral and limit paint to the front and side fairings.
function scooterPaint(map){
  const m=new T.MeshStandardMaterial({map,roughness:.38,metalness:.1});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
      #ifdef USE_INSTANCING_COLOR
        float y=position.y,z=position.z,x=abs(position.x);
        float side=smoothstep(.08,.145,x)*smoothstep(.46,.59,y)*(1.-smoothstep(.71,.77,y))
          *(1.-smoothstep(-.15,-.04,z))*smoothstep(-.76,-.65,z);
        float front=smoothstep(.24,.33,z)*smoothstep(.41,.55,y)*(1.-smoothstep(.88,.97,y));
        vColor=mix(vec3(1.),.42+5.2*instanceColor,max(side,front));
      #endif
    `);
  };
  m.customProgramCacheKey=()=>'scooter-fairings';
  return m;
}
async function scooter() {
  try {
    const [data,map]=await Promise.all([pack('scooter'),pic('scooter.webp')]);
    const scoot=geos(data,data.h.cars[0].geo);
    if (scoot.length<2) throw new Error('Incomplete scooter pack');
    // The two LODs share their vertices. Turn the model to face +z.
    for (const name of ['position','normal']) {
      const attr=scoot[0].attributes[name];
      for (let i=0;i<attr.count;i++) {
        attr.setX(i,-attr.getX(i));
        attr.setZ(i,-attr.getZ(i));
      }
    }
    return {scoot,trim:scooterTrim(),scootM:scooterPaint(map)};
  } catch (error) {
    console.warn('Using the built-in scooters',error);
    return plainScooters();
  }
}
function plainScooters(compact=false){
  const g=scooterModel(compact);
  return {scoot:[g,g],scootM:tintPaint(new T.MeshStandardMaterial({vertexColors:true}))};
}
export async function loadCars(lite=false,detail=true,street=null) {
  if(lite)return {...(detail?await cars(true,street):plainCars()),...plainScooters(true)};
  const [fleet,bikes]=await Promise.all([cars(false,street),scooter()]);
  return {...fleet,...bikes};
}
// ---------- people: bone matrices for every frame sit in a small picture that the graphics card reads
const HEAD=`attribute vec4 sj,sw;attribute vec4 iF;uniform highp sampler2D bones;vec4 R0,R1,R2;
void bone(){R0=R1=R2=vec4(0.);int y0=int(iF.x+.5);bool blend=iF.z>.001;int y1=blend?int(iF.y+.5):y0;float w0=1.-iF.z,w1=iF.z;for(int i=0;i<4;i++){float w=sw[i];if(w<.004)continue;int b=int(sj[i]+.5)*3;float k=w*w0;R0+=k*texelFetch(bones,ivec2(b,y0),0);R1+=k*texelFetch(bones,ivec2(b+1,y0),0);R2+=k*texelFetch(bones,ivec2(b+2,y0),0);if(blend){float k1=w*w1;R0+=k1*texelFetch(bones,ivec2(b,y1),0);R1+=k1*texelFetch(bones,ivec2(b+1,y1),0);R2+=k1*texelFetch(bones,ivec2(b+2,y1),0);}}}
vec3 bp(vec3 p){vec4 q=vec4(p,1.);return vec3(dot(R0,q),dot(R1,q),dot(R2,q));}
`;
// A passer-by turns their head towards a runner or a car. The head bone
// carries the joint it turns on, and hair and collar follow by weight.
const GLANCE=`
void glance(inout vec3 p,inout vec3 n){
  if(abs(iF.w)<.002)return;
  float h=0.;for(int i=0;i<4;i++)if(sj[i]>4.5&&sj[i]<5.5)h+=sw[i];
  if(h<.004)return;
  vec3 c=bp(nape);float a=iF.w*h,s=sin(a),o=cos(a);
  p.xz=c.xz+vec2((p.x-c.x)*o+(p.z-c.z)*s,(p.z-c.z)*o-(p.x-c.x)*s);
  n.xz=vec2(n.x*o+n.z*s,n.z*o-n.x*s);
}
`;
const HEAD_DEPTH=`attribute vec4 sj,sw;attribute vec4 iF;uniform highp sampler2D bones;vec4 R0,R1,R2;
void bone(){R0=R1=R2=vec4(0.);int y=int((iF.z<.5?iF.x:iF.y)+.5);for(int i=0;i<4;i++){float w=sw[i];if(w<.004)continue;int b=int(sj[i]+.5)*3;R0+=w*texelFetch(bones,ivec2(b,y),0);R1+=w*texelFetch(bones,ivec2(b+1,y),0);R2+=w*texelFetch(bones,ivec2(b+2,y),0);}}
vec3 bp(vec3 p){vec4 q=vec4(p,1.);return vec3(dot(R0,q),dot(R1,q),dot(R2,q));}
`;
export async function loadPeople(S,few,cap=24,scan=true,readPeople=peopleSource()) {
  const [{h,b:base},extra]=await Promise.all([
    readPeople(),
    few?null:readPeople.extra()
      .catch(error=>{console.warn('Using six avatars',error);return null})
  ]);
  const parts=[base,extra?.size===h.sizes[1]?extra.b:null];
  // A missing texture should cost only that character. The assignment
  // loop needs both adult groups before it can replace the plain figures.
  const loaded=await Promise.all(h.who.filter(w=>parts[w.part]).map(async w=>{
    try{
      const [map,normalMap]=await Promise.all([pic(w.name+'.webp'),pic(w.name+'_n.jpg',false)]);
      return {w,map,normalMap};
    }catch(error){console.warn('Skipping avatar',w.name,error)}
  }));
  const who=loaded.filter(Boolean);
  if(!who.some(({w})=>w.f)||!who.some(({w})=>!w.f&&!/child/.test(w.name)))
    throw Error('Missing adult avatars');
  return {clips:h.clips,dur:h.dur,who:who.map(({w,map,normalMap})=>{
    const a={b:parts[w.part]};
    const j=new T.BufferAttribute(new Uint8Array(a.b,...w.j),4),ww=new T.BufferAttribute(new Uint8Array(a.b,...w.w),4,true),tx=new T.DataTexture(new Uint16Array(a.b,...w.anim),h.bones*3,h.frames,T.RGBAFormat,T.HalfFloatType);tx.needsUpdate=true;
    const nape={value:new T.Vector3(...builds[/child/.test(w.name)?'child':w.f?'woman':'man'].subarray(15,18))};
    const m=new T.MeshStandardMaterial({map,normalMap,roughness:.8,envMapIntensity:.8,side:T.DoubleSide,alphaTest:.42}),d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
    m.onBeforeCompile=s=>{s.uniforms.bones={value:tx};s.uniforms.nape=nape;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 nape;'+HEAD+GLANCE).replace('#include <beginnormal_vertex>','bone();vec3 objectNormal=vec3(dot(R0.xyz,normal),dot(R1.xyz,normal),dot(R2.xyz,normal)),stood=bp(position);glance(stood,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=stood;')};m.customProgramCacheKey=()=>'folk';
    d.onBeforeCompile=s=>{s.uniforms.bones={value:tx};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD_DEPTH).replace('#include <begin_vertex>','bone();vec3 transformed=bp(position);')};d.customProgramCacheKey=()=>'folkd';
    const lod=geos(a,w.geo).map(g=>{g.setAttribute('sj',j);g.setAttribute('sw',ww);const iF=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);iF.setUsage(T.DynamicDrawUsage);g.setAttribute('iF',iF);const e=new T.InstancedMesh(g,m,cap);e.customDepthMaterial=d;e.castShadow=e.receiveShadow=true;e.frustumCulled=false;e.matrixAutoUpdate=false;e.count=0;S.add(e);return{m:e,iF}});
    const kid=/child/.test(w.name);
    const fit=kid?null:fitRider(lod[0].m.geometry,tx.image.data,h.clips.ride[0],h.bones,w.f,scan);
    return{f:w.f,kid,step:w.step,lod,fit}})}}
