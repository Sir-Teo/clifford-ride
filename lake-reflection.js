// 祈福湖. The island and wooded banks intercept much of the sky at
// grazing angles. Store the local tree tops above the waterline in a
// two-metre grid. Detached pools and ponds keep the original material.
import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Vector3} from './lib/three.module.min.js';

const left=184,north=352,step=2,size=256;
function canopy(items,ground,level){
  const data=new Uint8Array(size*size);
  for(const [X,Z,kind,scale] of items){
    if(kind>1)continue;
    const x=X/10,z=Z/10,s=scale/100;
    const u=(x-left)/step-.5,v=(z-north)/step-.5,r=(kind===1?3.2:4.4)*s/step;
    if(u+r<0||v+r<0||u-r>=size||v-r>=size)continue;
    const top=ground(x,z)-level+(kind===1?9:9.8)*s;
    for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(size-1,u+r);i++){
      for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(size-1,v+r);j++){
        const d=((u-i)**2+(v-j)**2)/(r*r);
        if(d>1)continue;
        const h=Math.min(255,Math.round((top-3.5*s*d)*8));
        data[i+j*size]=Math.max(data[i+j*size],h);
      }
    }
  }
  const t=new DataTexture(data,size,size,RedFormat);
  t.generateMipmaps=true;
  t.minFilter=LinearMipmapLinearFilter;
  t.magFilter=LinearFilter;
  t.needsUpdate=true;
  return t;
}

export function lakeReflection(source,items,ground,level){
  const lake=source.clone();
  const heights=canopy(items,ground,level);
  lake.addEventListener('dispose',()=>heights.dispose());
  lake.onBeforeCompile=s=>{
    s.uniforms.lakeCanopy={value:heights};
    s.uniforms.lakeGrid={value:new Vector3(left,north,step*size)};
    s.vertexShader='varying vec2 lakePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      lakePoint=position.xz;
    `);
    s.fragmentShader=`
      varying vec2 lakePoint;
      uniform sampler2D lakeCanopy;
      uniform vec3 lakeGrid;
    `+s.fragmentShader.replace('#include <lights_fragment_maps>',`
      #include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        // Keep the incoming sky light and direct sun glints. Only tint
        // the portion of the environment reflected through the foliage.
        vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        float cover=0.;
        for(int i=0;i<9;i++){
          float k=float(i);
          float d=3.+k*(5.+1.28*k);
          vec2 st=(lakePoint+ray.xz*d-lakeGrid.xy)/lakeGrid.z;
          float h=textureLod(lakeCanopy,st,.26*k).r*(255./8.);
          cover=max(cover,smoothstep(-1.,3.,h-d*max(ray.y,0.))*smoothstep(.1,3.,h));
        }
        radiance*=mix(vec3(1.),vec3(.065,.165,.035),cover);
      #endif
    `);
  };
  return lake;
}
