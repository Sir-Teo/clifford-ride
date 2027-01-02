// World positions of the finished static batches in 8 bytes instead of 12.
// Three shorts hold steps of 1/16 m on the ground and 1/256 m in height. A
// fourth keeps the rest: six bits each for x and z, three for y. That is
// within half a millimetre anywhere in the estate, for every batch on one
// shared grid, so edges which met before still meet exactly. Heights count
// from 96 m, halfway between the lake bed and the tallest tower.
import * as T from './lib/three.module.min.js';
import {dropUploadedArray,resizeStorage} from './static-storage.js';

// The fourth value is never zero in a packed batch. A geometry without the
// attribute reads zero there and keeps its own position. Three declares
// `position` before this text, so custom chunks can go on using that name.
const unpack=`attribute float positionRest;
vec3 unpackPosition(){
  int rest=int(positionRest);
  if(rest==0)return position;
  return position*vec3(.0625,.00390625,.0625)+
    vec3(rest>>1&63,rest>>13&7,rest>>7&63)*vec3(.0009765625,.00048828125,.0009765625)+vec3(0.,96.,0.);
}
#define position unpackPosition()
`;
for(const name of ['physical','lambert','phong','basic','depth']){
  const shader=T.ShaderLib[name];
  shader.vertexShader=unpack+shader.vertexShader;
}

function pack(position){
  // Four shorts always land at or before the three floats they replace.
  const a=position.array,n=position.count,b=new Int16Array(a.buffer);
  for(let i=0;i<n;i++){
    const x=Math.round(a[3*i]*1024),y=Math.round((a[3*i+1]-96)*2048),z=Math.round(a[3*i+2]*1024);
    b[4*i]=x>>6;
    b[4*i+1]=y>>3;
    b[4*i+2]=z>>6;
    b[4*i+3]=1|(x&63)<<1|(z&63)<<7|(y&7)<<13;
  }
  const data=new T.InterleavedBuffer(resizeStorage(b,4*n),4);
  data.onUpload(dropUploadedArray);
  return [new T.InterleavedBufferAttribute(data,3,0),new T.InterleavedBufferAttribute(data,1,3)];
}

// Call once, when nothing on the CPU will read a static surface again and
// before its first draw. Attributes which release their array after upload
// are exactly those. Geometries sharing a position share the packed one.
export function packScene(scene){
  const done=new Map(),seen=new Set();
  let saved=0;
  // Tiles of the ground share one list and each knows only its own bounds.
  // Measure the list: past 2 km the shorts wrap and a hill crosses the sky.
  const fits=({array:a})=>{
    for(let i=0;i<a.length;i+=3){
      if(!(Math.abs(a[i])<2047&&Math.abs(a[i+2])<2047&&a[i+1]>-31&&a[i+1]<223))return false;
    }
    return true;
  };
  scene.traverse(o=>{
    const g=o.geometry,p=g?.attributes?.position;
    if(!o.isMesh||!p||seen.has(g))return;
    seen.add(g);
    const list=Array.isArray(o.material)?o.material:[o.material];
    if(list.some(m=>m.isShaderMaterial)||o.customDepthMaterial?.isShaderMaterial||
      Object.keys(g.morphAttributes).length)return;
    let packed=done.get(p);
    if(!packed){
      if(p.onUploadCallback!==dropUploadedArray||!(p.array instanceof Float32Array)||p.itemSize!==3||
        p.array.byteOffset||p.array.length!==3*p.count||p.array.byteLength<4096||!fits(p))return;
      // Three would otherwise measure the packed numbers on the first draw.
      if(!g.boundingSphere)g.computeBoundingSphere();
      packed=pack(p);saved+=4*p.count;
      done.set(p,packed);
    }else if(!g.boundingSphere)g.boundingSphere=new T.Sphere(new T.Vector3(),Infinity);
    g.setAttribute('position',packed[0]);
    g.setAttribute('positionRest',packed[1]);
  });
  return saved;
}
