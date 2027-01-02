import {fixedArtwork,loadPicture} from './texture-copies.js';
// Detailed vehicles and baked Rocketbox avatars. See README for credits.
import * as T from './lib/three.module.min.js';
import {carLow,tintPaint} from './models.js';
import {carLevels} from './car-pack.js';
import {carMaterial} from './car-paint.js';
import {electric} from './car-mix.js';
import {scooterTrim} from './scooter-trim.js';
import {scooterModel} from './life.js';
import {plateSheet} from './fittings.js';
import {fetchAsset} from './loading.js';
import {packedModels,loadModel} from './model-pack.js';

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
    const [data,shade,trim,glass]=await Promise.all([pack('cars'),pic('cars.webp',false),pic((compact?'compact-':'')+'cars-trim.webp',false),street]);
    // The outlines stay sharp when halved, which a phone takes up.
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
