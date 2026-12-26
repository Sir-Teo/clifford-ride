// At night the amber carriageway in the Guangzhou Daily photograph turns
// blue and violet near the illuminated east crossing. Bake just this block
// in local metres. The photographic exposure and lamp output are unknown.
import {DataTexture,LinearFilter} from './lib/three.module.min.js';

const west=552,north=-904,width=96,height=128,size=128;
const gain=12,floor=16,range=24;
const byte=v=>Math.round(Math.min(1,Math.max(0,v))*255);

// Elliptical pools on the road, on the two service aprons and along the
// truss. A cubic falloff gives a soft edge even at the boundary of the map.
// x, z, radius across, radius along, linear red, green, blue irradiance
const pools=[
  [600,-840,44,59, .72,.41,.28],
  [598,-883,18,20, 2.9,1.41,.51],
  [594,-861,17,20, 5.8,2.42,.68],
  [605,-859,16,20, 4.6,2.23,.84],
  [599,-819,17,17, 7.3,2.81,.72],
  [603,-794,17,17, 3.5,1.59,.58],
  [579,-862,17,23, 2.3,1.06,.38],
  [619,-860,17,24, 2.3,1.12,.46],
  [633,-848,13,26, 2.19,1.35,.89],
  [633,-822,13,23, 2.25,1.49,.7],
  [605,-836,38,15, 1.37,1.15,3.72],
  [591,-839,29,14, 1.27,.96,3.58],
  [604,-845,12,10, 1.53,1.85,3.01],
  [594,-846,11,11, 1.85,1.35,2.46],
  [575,-837,16,21, 1.15,1.04,3.5],
  [629,-837,16,18, 1.51,.83,3.42],
  [600,-829,15,8, 3.71,1.44,.42],
  [587,-832,10,6, 1.83,1.2,.67],
  [614,-832,10,6, 1.81,1.24,.78]
];

export function bakeFuhua(ground){
  const data=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=west+(i+.5)*width/size,z=north+(j+.5)*height/size;
    let r=0,g=0,b=0;
    for(let k=0;k<pools.length;k++){
      const p=pools[k];
      const t=1-((x-p[0])/p[2])**2-((z-p[1])/p[3])**2;
      if(t<=0)continue;
      const f=t*t*t;
      r+=p[4]*f;g+=p[5]*f;b+=p[6]*f;
    }
    // The clubhouse pavement is several metres above the mall side.
    // Encode the grade in alpha so the spill falls away above each wall.
    const o=(j*size+i)*4;
    data[o]=byte(r/gain);data[o+1]=byte(g/gain);data[o+2]=byte(b/gain);
    data[o+3]=byte((ground(x,z)-floor)/range);
  }
  const field=new DataTexture(data,size,size);
  field.magFilter=field.minFilter=LinearFilter;
  field.needsUpdate=true;
  return field;
}

export function fuhuaLighting(mats,ground){
  const fuField={value:bakeFuhua(ground)},fuLevel={value:0},seen=new Set();
  // Preserve material-specific treatment (wind, lamps, weathering and
  // the packed vertex colours). Rendering uses the existing draw calls.
  function attach(mat){
    if(!mat||seen.has(mat))return;
    seen.add(mat);
    const prepare=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.onBeforeCompile=(s,renderer)=>{
      prepare.call(mat,s,renderer);
      Object.assign(s.uniforms,{fuField,fuLevel});
      s.vertexShader='varying vec3 vFu;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 fuPos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          fuPos=instanceMatrix*fuPos;
        #endif
        fuPos=modelMatrix*fuPos;
        vFu=vec3((fuPos.xz-vec2(${west}.,${north}.))/vec2(${width}.,${height}.),fuPos.y);
      `);
      s.fragmentShader='varying vec3 vFu; uniform sampler2D fuField; uniform float fuLevel;\n'+s.fragmentShader
        .replace('#include <lights_fragment_maps>',`
          #include <lights_fragment_maps>
          if(fuLevel>0. && all(lessThan(abs(vFu.xy-.5),vec2(.5)))){
            vec4 pool=texture2D(fuField,vFu.xy);
            float level=vFu.z-(${floor}.+pool.a*${range}.);
            float fade=1.-smoothstep(5.,19.,level);
            float facing=max(0.,dot(nonPerturbedNormal,viewMatrix[1].xyz));
            irradiance+=pool.rgb*(${gain}.*fuLevel*fade*(.45+.55*facing));
          }`);
    };
    mat.customProgramCacheKey=()=>key+'-fuhua';
  }
  for(const name of ['terrain','road','lane','pave','kerb','flatpaint','paint','zebra',
    'iron','crack','tactile','plain','metal','white','clubWest'])attach(mats[name]);
  return {
    setLevel(n){fuLevel.value=n},
    palms({hi,mid},shrubs=[]){for(const [,m] of [...hi,...mid,...shrubs])attach(m)}
  };
}
