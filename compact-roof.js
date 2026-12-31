// The roof cell also contains gate posts, reveals and untextured soffits.
// Keep one filtered fetch for all of them. Red holds tile relief in linear
// light and green holds a much larger patch of weathered concrete.
import * as T from './lib/three.module.min.js';
import {terraceHatch} from './cqu-roofs.js';

function finishSheet(){
  let seed=1223;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const data=new Uint8Array(256*256*2),tiles=Float32Array.from({length:16*8},rand);
  // Periodic fields keep marks continuous where the 16 m sheet wraps.
  const field=n=>{
    const grid=Float32Array.from({length:n*n},rand);
    const at=(i,j)=>grid[(i%n)+n*(j%n)];
    return (x,y)=>{
      const u=x*n/256,v=y*n/256,i=u|0,j=v|0,a=u-i,b=v-j;
      const f=a*a*(3-2*a),g=b*b*(3-2*b);
      return (1-g)*((1-f)*at(i,j)+f*at(i+1,j))+g*((1-f)*at(i,j+1)+f*at(i+1,j+1));
    };
  };
  const wide=field(5),fine=field(19),grain=field(53);
  const flute=[.58,.75,.88,.95,1,1,.98,.96,.94,.92,.89,.85,.82,.79,.75,.67];
  for(let y=0,i=0;y<256;y++)for(let x=0;x<256;x++){
    const row=y%32,wear=tiles[(y>>5)*16+(x>>4)];
    const lip=row===0?.53:row===1?.78:row===31?1.06:1;
    const speck=rand()-.5,stain=.47*wide(x,y)+.34*fine(x,y)+.19*grain(x,y);
    const tile=flute[x%16]*lip*(.85+.125*wear+.032*stain+.052*speck);
    // A uniform texel for constant (.15,.15) UVs used throughout the kit.
    data[i++]=Math.abs(x-38)<=1&&Math.abs(y-38)<=1?255:Math.min(255,255*tile);
    data[i++]=Math.min(255,145+103*stain+24*speck-35*Math.max(0,1-3*stain));
  }
  const map=new T.DataTexture(data,256,256,T.RGFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=2;
  map.needsUpdate=true;
  return map;
}

// Flat slabs use the world-space green channel. For C区 the four corners
// can also carry the positions of the shared stair and the outside walls.
// U is measured from the stair, V from the rear wall towards the road.
export function slabVertices(b,p,y,col,s){
  if(!s){
    for(const [x,z] of p)b.v(x,y,z,0,1,0,256,0,...col);
    return;
  }
  const hatch=terraceHatch(s),band=hatch===8.42?32:hatch===8.26?64:0;
  for(const [i,[x,z]] of p.entries()){
    const u=(i===1||i===2?1:-1)*s.width/2;
    b.v(x,y,z,0,1,0,512+u,band+(i<2?0:s.depth),...col);
  }
}

export function roofMaterial(){
  const m=new T.MeshLambertMaterial({map:finishSheet(),vertexColors:true,side:T.DoubleSide});
  m.shareKey='compact-roof';
  m.customProgramCacheKey=()=>'compact-roof';
  m.onBeforeCompile=s=>{
    const header='#include <common>\nvarying vec4 vStair;';
    s.vertexShader=s.vertexShader.replace('#include <common>',header).replace('#include <uv_vertex>',`#include <uv_vertex>
      vStair=vec4(0.);
      if(uv.x>200.){
        vMapUv=position.xz/16.;
        vStair.w=-1.;
        if(uv.x>480.){
          float u=uv.x-512.;
          vStair=vec4(u,mod(uv.y,32.),abs(u),uv.y>63.?8.26:uv.y>31.?8.42:5.36);
        }
      }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',header).replace('#include <map_fragment>',`
      vec2 finish=texture2D(map,vMapUv).rg;
      diffuseColor.rgb*=vStair.w==0.?finish.r:finish.g;
      if(vStair.w>0.){
        vec2 p=vStair.xy;
        float px=clamp(max(fwidth(p.x),fwidth(p.y))*.55,.012,.65);
        float edge=min(vStair.z-abs(p.x),min(p.y,11.4-p.y));
        diffuseColor.rgb*=.56+.44*smoothstep(.1,.67,edge);
        vec3 cap=vec3(.75,.735,.68)*finish.g;
        float rim=1.-smoothstep(.135-px,.135+px,edge);
        vec2 d=abs(p-vec2(0.,vStair.w));
        float lid=max(d.x,d.y+.06);
        float border=1.-smoothstep(.67-px,.67+px,lid);
        diffuseColor.rgb=mix(diffuseColor.rgb,cap,max(rim,border));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.061,.075,.074)*finish.g,
          1.-smoothstep(.5-px,.5+px,lid));
      }`);
  };
  return m;
}
