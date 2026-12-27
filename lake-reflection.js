// 祈福湖. The island and wooded banks intercept much of the sky at
// grazing angles. Store the local tree tops above the waterline in a
// two-metre grid. Detached pools and ponds keep the original material.
import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Vector3,Vector4} from './lib/three.module.min.js';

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

// Both renderers supply the same mapped 30-storey shoreline row. Fit a
// vertical cylinder to each footprint, keeping its own roof height.
export function reflectionBlocks(tops,level){
  return tops.filter(t=>t.st===2&&t.floors===30&&t.p?.length&&t.p[0][0]>100&&t.p[0][0]<750&&
    t.p[0][1]>680&&t.p[0][1]<930).map(({p,top})=>{
    const x=p.reduce((a,q)=>a+q[0],0)/p.length,z=p.reduce((a,q)=>a+q[1],0)/p.length;
    const r=Math.max(...p.map(([u,v])=>Math.hypot(u-x,v-z)));
    return new Vector4(x,z,r*.92,top-level+3);
  });
}

export function lakeReflection(source,items,ground,level,tops=[]){
  const lake=source.clone();
  const heights=canopy(items,ground,level);
  const blocks=reflectionBlocks(tops,level);
  // Use a fixed shader variant, including for maps without the towers.
  while(blocks.length<14)blocks.push(new Vector4(0,0,0,-1));
  lake.addEventListener('dispose',()=>heights.dispose());
  lake.onBeforeCompile=s=>{
    s.uniforms.lakeBlocks={value:blocks.slice(0,14)};
    s.uniforms.lakeCanopy={value:heights};
    s.uniforms.lakeGrid={value:new Vector3(left,north,step*size)};
    s.vertexShader='varying vec2 lakePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      lakePoint=position.xz;
    `);
    s.fragmentShader=`
      varying vec2 lakePoint;
      uniform sampler2D lakeCanopy;
      uniform vec4 lakeBlocks[14];
      uniform vec3 lakeGrid;
    `+s.fragmentShader.replace('#include <lights_fragment_maps>',`
      #include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        // Keep the incoming sky light and direct sun glints. Only tint
        // the portion of the environment reflected through the foliage.
        vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        // Use a gentler normal for distant silhouettes. The full animated
        // normal above still controls sky highlights and glints.
        vec3 view=inverseTransformDirection(-geometryViewDir,viewMatrix);
        vec3 beam=mix(view*vec3(1.,-1.,1.),ray,.37);
        float wave=sin(lakePoint.x*3.73+sin(lakePoint.y*2.3)*1.7);
        float ripple=sin(lakePoint.y*8.13+lakePoint.x*12.27+wave*3.1);
        float edgeWave=(1.-smoothstep(.18,1.,length(fwidth(lakePoint))))*(.005*wave+.004*ripple);
        beam.xz+=vec2(-beam.z,beam.x)*edgeWave;
        beam.y+=edgeWave*.68;
        vec2 along=beam.xz/max(.001,length(beam.xz)),across=vec2(-along.y,along.x);
        float slope=beam.y/max(.001,length(beam.xz));
        float cover=0.;
        for(int i=0;i<14;i++){
          float k=float(i);
          float d=3.+k*(5.+1.57*k);
          vec2 st=(lakePoint+along*d-lakeGrid.xy)/lakeGrid.z;
          float h=textureLod(lakeCanopy,st,.26*k).r*(255./8.);
          cover=max(cover,smoothstep(-1.,3.,h-d*max(slope,0.))*smoothstep(.1,3.,h));
        }
        float skyline=0.;
        for(int i=0;i<14;i++){
          vec4 b=lakeBlocks[i];
          vec2 delta=b.xy-lakePoint;
          float depth=dot(delta,along),u=dot(delta,across);
          float height=(depth-b.z*.67)*slope;
          float edge=smoothstep(-2.,2.,b.z-abs(u))*smoothstep(-2.,2.,b.w-height);
          float bands=abs(fract(u*.097)-.5);
          float slats=.47+.12*smoothstep(.19,.35,bands);
          slats+=.13*smoothstep(.49,.99,abs(u)/max(1.,b.z));
          skyline=max(skyline,edge*slats*step(1.,depth)*step(0.,b.w));
        }
        float grazing=smoothstep(-.055,.055,slope);
        vec3 reflection=mix(vec3(.10,.108,.053),vec3(1.-skyline),grazing);
        reflection=mix(reflection,vec3(.105,.127,.078),cover);
        // Ivory fabric and the red cap catch the sky between tree trunks.
        vec2 tent=vec2(384.,803.)-lakePoint,rotunda=vec2(562.,795.)-lakePoint;
        float h=dot(tent,along)*slope;
        float shade=(1.-smoothstep(5.,8.,abs(dot(tent,across))))*
          smoothstep(2.,4.,h)*(1.-smoothstep(5.,7.,h))*step(.0,dot(tent,along));
        float cap=(1.-smoothstep(4.,7.,abs(dot(rotunda,across))))*
          smoothstep(.5,3.,dot(rotunda,along)*slope)*(1.-smoothstep(7.,10.,dot(rotunda,along)*slope))*step(.0,dot(rotunda,along));
        reflection=mix(reflection,vec3(.63,.56,.49),shade);
        reflection=mix(reflection,vec3(.49,.26,.14),cap);
        radiance*=reflection*vec3(.86,.81,.6);

      #endif
    `);
  };
  return lake;
}
