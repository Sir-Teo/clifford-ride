// 祈福湖. The island and wooded banks intercept much of the sky at
// grazing angles. Store the local tree tops above the waterline in a
// two-metre grid. Detached pools and ponds keep the original material.
import {sailMasts} from './lake-lighting.js';
import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Vector3,Vector4} from './lib/three.module.min.js';

const left=184,north=352,step=2,size=256;
function canopy(items,ground,level){
  const data=new Uint8Array(size*size);
  for(const item of items){
    const packed=Array.isArray(item);
    const kind=packed?item[2]:item.k;
    if(kind>1)continue;
    const x=packed?item[0]/10:item.x,z=packed?item[1]/10:item.z,s=packed?item[3]/100:item.s;
    const u=(x-left)/step-.5,v=(z-north)/step-.5,r=(kind===1?3.2:4.4)*s/step;
    if(u+r<0||v+r<0||u-r>=size||v-r>=size)continue;
    const height=packed?1:item.crownPose?.stretch??item.stretch??item.growth??1;
    const top=(item.y??ground(x,z))+(item.lift??0)-level+(kind===1?9:9.8)*s*height;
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

export function lakeReflection(source,items,ground,level,tops=[],night=[]){
  const lake=source.clone();
  // Photo 1 has a soft olive bed and bright reflections of the grey sky
  // between the tower stacks. Keep the same animated map as the pools.
  lake.color.setHex(0x41431b);
  lake.normalScale.multiplyScalar(.49);
  lake.envMapIntensity*=2.53;
  // Reuse the same dusk and night control as the shoreline lamps. Send
  // their energy through the specular BRDF, never the water's diffuse colour.
  lake.emissive.set(0xffce99);
  lake.emissiveIntensity=0;
  night.push([lake,1]);
  let heights;
  const blocks=reflectionBlocks(tops,level);
  // Use a fixed shader variant, including for maps without the towers.
  while(blocks.length<14)blocks.push(new Vector4(0,0,0,-1));
  lake.addEventListener('dispose',()=>heights?.dispose());
  lake.onBeforeCompile=s=>{
    heights??=canopy(items,ground,level);
    s.uniforms.lakeSails={value:sailMasts.map(([x,z,h])=>new Vector3(x,z,h))};
    s.uniforms.lakeBlocks={value:blocks.slice(0,14)};
    s.uniforms.lakeCanopy={value:heights};
    s.uniforms.lakeGrid={value:new Vector3(left,north,step*size)};
    s.vertexShader='varying vec2 lakePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      lakePoint=position.xz;
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
      '#include <opaque_fragment>\ngl_FragColor.a=-1.-.2*lakeBend;');
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance=vec3(0.);');
    s.fragmentShader=`
      varying vec2 lakePoint;
      float lakeBend=0.;
      uniform sampler2D lakeCanopy;
      uniform vec4 lakeBlocks[14];
      uniform vec3 lakeSails[2];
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
        float grain=sin(23.2*lakePoint.x+3.7*lakePoint.y+2.4*ripple);
        float edgeWave=(1.-smoothstep(.23,2.,length(fwidth(lakePoint))))*(.0021*wave+.003*ripple+.0036*grain);
        // Fine capillary waves ride over the slower undulations. Use
        // the scrolling UVs, so both scales follow the same wind.
        #ifdef USE_NORMALMAP
          vec2 fine=texture2D(normalMap,vNormalMapUv*vec2(11.7,5.3)).xy*2.-1.;
          edgeWave+=.042*fine.x;
          beam.y+=.014*fine.y;
        #endif
        beam.xz+=vec2(-beam.z,beam.x)*edgeWave;
        beam.y+=edgeWave*.68;
        float tilt=(beam.y+view.y)*44.+edgeWave*18.;
        lakeBend=tilt*inversesqrt(1.+tilt*tilt);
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
        float skyline=0.,nearest=1000.;
        vec3 pane=vec3(0.);
        float towerEdge=0.;
        for(int i=0;i<14;i++){
          vec4 b=lakeBlocks[i];
          vec2 delta=b.xy-lakePoint;
          float depth=dot(delta,along),u=dot(delta,across);
          float height=(depth-b.z*.67)*slope;
          float edge=smoothstep(-2.,2.,b.z*.934-abs(u))*smoothstep(-2.,2.,b.w-height);
          float bands=abs(fract(u*.097)-.5);
          // The grey belt courses catch the sky on the bowed balconies.
          float ledge=abs(fract((b.w-height-4.)/3.1)-.5);
          float slats=.37+.19*smoothstep(.19,.35,bands);
          slats-=.115*smoothstep(.34,.5,ledge);
          slats+=.13*smoothstep(.49,.99,abs(u)/max(1.,b.z));
          skyline=max(skyline,edge*slats*step(1.,depth)*step(0.,b.w));
          if(depth>1. && depth<nearest && b.w>0. && edge>.01){
            nearest=depth;
            pane=vec3((u+b.z)/3.75,(b.w-height-4.)/3.1,float(i));
            towerEdge=edge*smoothstep(4.,11.,height);
          }
        }
        float grazing=smoothstep(-.055,.055,slope);
        vec3 reflection=mix(vec3(.10,.108,.053),vec3(1.-skyline),grazing);
        reflection=mix(reflection,vec3(.083,.081,.034),cover);
        // Ivory fabric and the red cap catch the sky between tree trunks.
        vec2 tent=lakeSails[0].xy-lakePoint,landing=vec2(561.967,795.10)-lakePoint;
        float shade=0.;
        for(int i=0;i<2;i++){
          vec2 offset=lakeSails[i].xy-lakePoint;
          float forward=dot(offset,along),h=forward*slope;
          float u=abs(dot(offset,across));
          float summit=4.02+(lakeSails[i].z-4.02)*pow(max(0.,1.-u/4.6),2.);
          shade=max(shade,(1.-smoothstep(3.,4.8,u))*smoothstep(3.1,4.,h)*
            (1.-smoothstep(summit-.5,summit+.5,h))*step(.0,forward));
        }
        // Project the square landing's two hipped roofs onto the ripple.
        float span=.707107*(abs(across.x+across.y)+abs(across.x-across.y));
        float offset=abs(dot(landing,across))/span;
        float rise=dot(landing,along)*slope;
        float summit=10.38-1.15*smoothstep(.1,2.53,offset)-1.36*smoothstep(2.53,2.84,offset)
          -1.34*smoothstep(2.84,6.02,offset);
        float cap=(1.-smoothstep(5.65,6.39,offset))*smoothstep(.55,1.12,rise)
          *(1.-smoothstep(summit-.45,summit+.45,rise))*step(.0,dot(landing,along));
        reflection=mix(reflection,vec3(1.42,1.4,1.36),shade);
        float column=smoothstep(.18,.89,abs(cos(dot(landing,across)*1.12)));
        reflection=mix(reflection,mix(vec3(.23+.49*column),vec3(.67,.36,.17),
          smoothstep(5.92,6.56,rise)*(1.-smoothstep(7.8,8.15,rise)+smoothstep(9.,9.36,rise))),cap);
        radiance*=reflection*vec3(1.10,.96,.59);
        if(emissive.r>0.){
          // Use one hash for the nearest intersected facade. Distortion is
          // driven by the same moving water normal as the tower silhouettes.
          vec3 cell=fract(floor(pane)*vec3(.1031,.11369,.13787));
          cell+=dot(cell,cell.yzx+19.19);
          float lamp=fract((cell.x+cell.y)*cell.z);
          vec2 aperture=1.-smoothstep(vec2(.14,.08),vec2(.49,.44),abs(fract(pane.xy)-.5));
          float room=towerEdge*aperture.x*aperture.y*step(0.,pane.y)*
            smoothstep(.5,.88,lamp)*(1.-cover);
          vec3 glow=mix(emissive,emissive.bgr,.62*step(.92,lamp));
          // Low pools at the boat landing and the twin sail shelter.
          float pools=shade*(.32+.68*pow(abs(cos(dot(tent,across)*.85)),4.))+
            cap*(.23+.77*pow(abs(cos(dot(landing,across)*1.1)),4.));
          radiance+=grazing*(.46*room*glow+.23*pools*emissive);
        }

      #endif
    `);
  };
  lake.customProgramCacheKey=()=>'lake-reflection';
  return lake;
}
