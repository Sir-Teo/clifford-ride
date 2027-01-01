import {fixedArtwork,loadPicture} from './texture-copies.js';
// Detailed vehicles and baked Rocketbox avatars. See README for credits.
import * as T from './lib/three.module.min.js';
import {carLight,carLow,tintPaint,brakeLamps} from './models.js';
import {fleetGlazing} from './street-probe.js';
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
// kinds: 0 body, 1 glass, 2 lamps, 3 wheels, 4 plates. the alpha of the picture says how much of the paint colour a spot takes
// All sixteen packed plate panels are centred on X=0 and 440 mm wide.
// Column four of the atlas needs 20 mm more at each side for green plates.
let SHEET;
export {SHEET as vehiclePlateSheet};
function carPaint(map,moving,street){const m=new T.MeshStandardMaterial({map,roughness:.6,metalness:0,envMapIntensity:1.15});
  m.onBeforeCompile=s=>{s.uniforms.carL=moving?carLight:{value:0};s.uniforms.sheet={value:SHEET};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;'+(moving?'attribute float plate;':'')+'varying float vK,vFr;flat varying float vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vFr=position.z;\n#ifdef USE_INSTANCING\nvNo=floor(64.*fract('+(moving?'plate/64.+.004':'sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*437.585')+'));\n#else\nvNo=0.;\n#endif\nif(kind>3.5 && mod(vNo,4.)>2.5)transformed.x*=480./440.;');
    // The two-tone hatch at 天湖居 6座 keeps its livery when driven or
    // left elsewhere. The instance tint travels with the vehicle.
    s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
if(position.y>1.36 && all(equal(instanceColor,vec3(.92,.618,.012))))vColor.rgb=vec3(.018,.021,.026);
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vK,vFr;flat varying float vNo;uniform float carL;uniform sampler2D sheet;').replace('#include <color_fragment>',`float pt=vK<.5?clamp(sampledDiffuseColor.a*2.-1.,0.,1.):0.;bool gl=vK>.5&&vK<1.5,lp=vK>1.5&&vK<2.5;
#ifdef USE_COLOR
diffuseColor.rgb*=mix(vec3(1.),vColor,pt);
#endif
if(gl)diffuseColor.rgb=vec3(.010,.013,.016);
// The small hatch has transparent covers in the glass group, in front
// of the actual lamps. Give the exposed surface a silver reflector.
if(vK>2.1&&vK<2.5)diffuseColor.rgb=vec3(.32,.37,.42);
if(vK>3.5){vec2 pq=vMapUv*vec2(1536.,2112.)-vec2(8.,2050.);if(pq.x>205.)pq.x-=210.;pq=clamp(pq/vec2(200.,60.),.01,.99);diffuseColor.rgb=texture2D(sheet,(pq+vec2(mod(vNo,4.),floor(vNo/4.)))/vec2(4.,16.)).rgb;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gl?.06:lp?.14:mix(.62,.24,pt);')
     .replace('#include <emissivemap_fragment>','if(lp){float red=smoothstep(.12,.35,diffuseColor.r-diffuseColor.g);totalEmissiveRadiance+=vFr>0.?vec3(1.,.93,.8)*diffuseColor.g*carL*2.6:vec3(1.,.03,.02)*red*(.06+carL*.8);}');
    if(street)fleetGlazing(s,street);
  };
  m.customProgramCacheKey=()=>'car'+!!moving+!!street;
  return moving?brakeLamps(m,'lp && vFr<0. ? smoothstep(.12,.35,diffuseColor.r-diffuseColor.g) : 0.',
    'lp ? smoothstep(-.005,.005,vLamps.z) : 0.'):m}
async function cars(compact,street) {
  try {
    const [data,map,glass]=await Promise.all([pack('cars'),pic((compact?'compact-':'')+'cars.webp'),street]);
    // The UVs and plate coordinates refer to the source atlas. Halving both
    // axes preserves those coordinates and saves ~12 MiB with mipmaps, as
    // well as the 13 MB needed to decode the full picture.
    if(compact)map.anisotropy=2;
    const cars=data.h.cars.map(c=>{
      const levels=geos(data,c.geo);
      if(c.name==='compact'){
        const {position:p,kind}=levels[0].attributes;
        for(let i=0;i<p.count;i++)if(kind.getX(i)===1&&p.getZ(i)>1.25&&p.getY(i)<.94)
          kind.setX(i,2.25);
      }
      return levels;
    });
    if (cars.length!==8 || cars.some(c=>c.length<2)) throw new Error('Incomplete vehicle pack');
    SHEET||=plateSheet(compact);
    if(compact)fixedArtwork(SHEET);
    return {cars,still:carPaint(map,false,glass),moving:carPaint(map,true,glass)};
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
    return{name:w.name,f:w.f,kid,step:w.step,lod,fit}})}}
