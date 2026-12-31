import * as T from './lib/three.module.min.js';
import {releasePixels} from './texture-copies.js';

// One tile for all surfaces. R holds a smooth, tileable depth field, GBA
// seed individual impacts. The latter are read unfiltered at close range.
function rainField(){
  const size=256,data=new Uint8Array(size*size*4);
  let seed=137;
  for(let i=0;i<data.length;i++){
    seed=Math.imul(seed,1664525)+1013904223|0;
    data[i]=seed>>>24;
  }
  const sample=(x,y)=>data[((x&255)+(y&255)*size)*4+1];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let sum=0;
    for(let step=32,weight=.43;step>=1;step/=2,weight*=.58){
      const a=x-x%step,b=y-y%step;
      let u=(x-a)/step,v=(y-b)/step;
      u=u*u*(3-2*u);v=v*v*(3-2*v);
      sum+=weight*((1-v)*((1-u)*sample(a,b)+u*sample(a+step,b))+
        v*((1-u)*sample(a,b+step)+u*sample(a+step,b+step)));
    }
    data[(x+y*size)*4]=Math.min(255,sum);
  }
  const map=new T.DataTexture(data,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.onUpdate=releasePixels;map.needsUpdate=true;
  return map;
}

const declarations=`
  varying vec2 vRainXZ;
  uniform sampler2D rainField;
  uniform float roadWetness,rainClock,rainRetention,rainImpact;
  vec2 splashSlope(vec2 p){
    vec2 cell=p*2.7;
    vec3 seed=texelFetch(rainField,ivec2(floor(cell))&ivec2(255),0).gba;
    float cycle=rainClock*(.82+.61*seed.x)+seed.z;
    // Move each new impact while the previous ring is fully faded.
    vec2 centre=fract(seed.xy+floor(cycle)*vec2(.41421,.61803));
    vec2 delta=fract(cell)-.5-.38*(centre-.5);
    float radius=length(delta),age=fract(cycle);
    float pulse=smoothstep(0.,.055,age)*(1.-smoothstep(.17,.59,age));
    float edge=(radius-.035-age*.39)*18.;
    float slope=edge*max(0.,1.-edge*edge);
    return delta/max(.001,radius)*slope*pulse;
  }
`;

const wetSurface=lookout=>`
  float wetMask=0.;
  if(roadWetness>0.){
    float rain=roadWetness${lookout?'*smoothstep(3.35,4.28,distance(vRainXZ,vec2(283.,768.)))':''};
    // Two scales and orientations hide the tile period. Rain fills shallow
    // hollows first, then spreads over the intervening exposed aggregate.
    vec2 p=vRainXZ;
    float depth=.72*texture2D(rainField,p/15.2).r+
      .28*texture2D(rainField,mat2(.8,-.6,.6,.8)*p/5.3).r;
    float up=smoothstep(.72,.97,dot(nonPerturbedNormal,viewMatrix[1].xyz));
    float pool=smoothstep(.55,.73,depth+.14*rain)*up;
    float film=rainRetention*rain;
    wetMask=film*(.18+.82*pool);
    diffuseColor.rgb*=1.-rain*(.17+.11*depth)-.28*wetMask;
    float grain=1.-max(0.,dot(normal,nonPerturbedNormal));
    roughnessFactor=mix(roughnessFactor,.54-.13*depth-.32*pool+min(.055,.4*grain),film);
    normal=normalize(mix(normal,nonPerturbedNormal,film*(.28+.68*pool)));
    // Suppress subpixel rings at a distance and on grazing surfaces.
    if(pool*rainImpact>0.){
      vec2 footprint=fwidth(p);
      float visible=1.-smoothstep(.009,.035,max(footprint.x,footprint.y));
      if(visible>0.){
        vec2 ripple=splashSlope(p)*(.13*pool*film*visible*rainImpact);
        normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
      }
    }
  }
`;

// Install after the weather and street-light hooks. Keep the dielectric
// response to the environment and lights in Three's physical lighting path.
export function wetRoads(mats,wetness,clock,impact=wetness){
  const field={value:rainField()};
  const surfaces=[['road',1],['lane',.92],['hupanRoad',.92],['pave',.74],['kerb',.54],
    ['hedgeFlags',.79],['gateStone',.73],['parkStone',.61],['lakePave',.74],['lakeKerb',.54]];
  for(const [name,retention] of surfaces){
    // The west lookout keeps the inner floor dry up to the drip line.
    const lookout=name==='lakePave'||name==='lakeKerb';
    const mat=mats[name];
    if(!mat)continue;
    const prepare=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.onBeforeCompile=(shader,renderer)=>{
      prepare.call(mat,shader,renderer);
      Object.assign(shader.uniforms,{roadWetness:wetness,rainClock:clock,rainImpact:impact,
        rainField:field,rainRetention:{value:retention}});
      shader.vertexShader='varying vec2 vRainXZ;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\nvRainXZ=position.xz;');
      shader.fragmentShader=declarations+shader.fragmentShader
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+wetSurface(lookout))
        .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.-wetMask;');
    };
    mat.customProgramCacheKey=()=>key+(lookout?'-wet-lookout':'-wet-road');
  }
}
