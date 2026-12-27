import {cornerCode,cornerFinish} from './garden-concrete.js';

// Keep the photographed aggregate fixed in world space, even through a
// mitred bend. The road UVs can then describe the actual path in metres.
// The spare alpha holds a forecourt flag, a 11-bit width in 5 cm units
// and a 4-bit fade into the end caps. Leave 65535 for parking bays,
// the unmarked slabs and other non-ribbon surfaces. Only the corner
// at No. 2 uses the reserved profile immediately below 65535.
export function roadProfile(r,d,apron=false){
  const width=Math.min(2046,Math.round(r.w*20));
  const fade=apron?1:Math.max(0,Math.min(1,d/5,(r.len-d)/5));
  return (apron?32768:0)+16*width+Math.round(15*fade);
}

const coordinates=`
  vRoad=vec4(0.);
  #ifdef USE_COLOR_ALPHA
    if(color.a<1.){
      float code=floor(color.a*65535.+.5);
      float width=floor(mod(code,32768.)/16.)*.05;
      vRoad=vec4(uv,code>=32768.?-width:width,code==${cornerCode}. ? -1. : mod(code,16.)/15.);
      vMapUv=position.xz*.21;
      vNormalMapUv=vMapUv;
      vColor.a=1.;
    }
  #endif
`;

// Coverage of a narrow saw cut integrated over the pixel footprint. The
// wider band is darkened paste at the lips of the joint.
const panels=`
  vec2 period=vec2(pitch,width<6.?3.:4.5);
  vec2 panel=vec2(x,d)/period;
  vec2 gap=abs(fract(panel+.5)-.5)*period;
  vec2 coverage=clamp((.010+.5*foot-gap)/foot,vec2(0.),min(vec2(1.),.020/foot));
  float joint=max(coverage.x,coverage.y);
  vec2 rim=(1.-smoothstep(vec2(.006),vec2(.045),gap))*min(vec2(1.),.06/foot);
  float lip=max(rim.x,rim.y);
  float tone=wh(floor(panel)*.0387+2.);
  finish*=(.94+.12*tone)*(1.-.46*joint-.12*lip);
  roughnessFactor+=.04*joint*fade;
`;

function finish(concrete){
  return `
  #ifdef USE_COLOR_ALPHA
  ${concrete?`if(vRoad.w<0.){${cornerFinish}}else`:''}
  if(vRoad.z!=0.){
    float width=abs(vRoad.z),fade=vRoad.w;
    float x=vRoad.x+.5*width,d=vRoad.y;
    vec2 foot=max(fwidth(vRoad.xy),vec2(.0001));
    // Use the same nominal lane pitch and wheel spacing as zebra-paint.
    float pitch=width/max(1.,floor(width/3.4+.5));
    float streak=wn(vec2(x*8.,d*.32));
    float wandering=.19*(wn(vP.xz*.12)-.5);
    float wheel=abs(abs(mod(x+wandering,pitch)-pitch*.5)-.76);
    float polish=(1.-smoothstep(.04,.49,wheel))*(.35+.65*streak);
    float edge=.5*width-abs(vRoad.x);
    float silt=1.-smoothstep(.0,.32+.32*streak,edge);
    if(vRoad.z<0.){silt=0.;polish=0.;}
    // A second scale of the same mipmapped surface breaks up the broad
    // photo with smaller flecks. No extra material, image or draw call.
    float stone=texture2D(map,vMapUv.yx*3.73).g;
    float grit=clamp((stone-${concrete?'.31':'.11'})*${concrete?'1.4':'3.8'},-.32,.32);
    // Keep a pale lip on each cast channel but let washed sediment collect
    // on the kerb side. The form joint wanders by a few mm at chipped edges.
    float seam=abs(edge-.245+.024*grit);
    float score=clamp((.008+.5*foot.x-seam)/foot.x,0.,min(1.,.016/foot.x));
    float gutter=(1.-smoothstep(.20,.25,edge))*(.45+streak);
    float contact=1.-smoothstep(.0,.11,edge);
    float finish=1.+grit-.24*polish-.30*silt;
    if(vRoad.z>0.){
      float stain=wn(vP.xz*.29+vec2(12.,5.));
      finish+=.13*gutter-.27*contact-.35*score;
      finish*=1.-.15*smoothstep(.54,.91,stain+grit*.2);
    }
    ${concrete?panels:''}
    diffuseColor.rgb*=mix(vec3(1.),finish*mix(vec3(1.),vec3(1.07,.98,.82),silt),fade);
    roughnessFactor=clamp(roughnessFactor+fade*(.06*silt-.2*polish-.1*grit),.52,1.);
  }
  #endif
`;
}

export function roadWear(material,concrete){
  const prepare=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    prepare(shader);
    const varying='varying vec4 vRoad;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n'+coordinates);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <metalnessmap_fragment>',
      '#include <metalnessmap_fragment>\n'+finish(concrete));
  };
  return material;
}

// Dashes and parking stripes share the asphalt grain underneath. Leave
// faint grey chips as the paint wears off, including on long continuous bars.
export function wornPaint(material,aggregate){
  material.map=aggregate;
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=position.xz*.37;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      float chip=texture2D(map,vMapUv).g;
      diffuseColor.rgb*=.49+.55*smoothstep(.028,.121,chip);
    `);
  };
  return material;
}

// Kerb batches also carry bollards, speed humps and bridge edges. Only the
// marked vertices below use metre-space UVs for joints and drain castings.
export const kerbstone=1,inlet=2;
export function kerbWear(material){
  const prepare=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    prepare(shader);
    const varying='varying vec3 vKerb;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vKerb=vec3(0.);
      #ifdef USE_COLOR_ALPHA
        if(color.a<.00005){
          vKerb=vec3(uv,floor(color.a*65535.+.5));
          vMapUv=uv*.45;
          vNormalMapUv=vMapUv;
          vColor.a=1.;
        }
      #endif
    `);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      if(vKerb.z>.5){
        vec2 pixel=max(fwidth(vKerb.xy),vec2(.0001));
        if(vKerb.z<1.5){
          // Short precast lengths with discoloured joints and a worn arris.
          float distance=abs(fract(vKerb.x+.5)-.5);
          float joint=clamp((.009+.5*pixel.x-distance)/pixel.x,0.,min(1.,.018/pixel.x));
          float arris=min(abs(vKerb.y-.15),abs(vKerb.y-.33));
          float crown=1.-smoothstep(.003,.021+pixel.y*.5,arris);
          float tone=wh(floor(vec2(vKerb.x,vP.z*.07)));
          diffuseColor.rgb*=.85+.18*tone-.53*joint+.18*crown*min(1.,.025/pixel.y);
        }else{
          // A 750 x 450 mm casting with a central spine, transverse slots
          // and a broad mortar collar. Filter individual bars as they recede.
          vec2 p=abs(vKerb.xy);
          float border=min(.375-p.x,.225-p.y);
          float rim=1.-smoothstep(.001,.012+pixel.y*.5,abs(border));
          float inner=smoothstep(.024,.035,border);
          float voids=abs(fract((p.x+.34)*19.11765)-.5)*.0523077;
          float slots=clamp((.014+.5*pixel.x-voids)/pixel.x,0.,min(1.,.028/pixel.x));
          slots*=smoothstep(.009,.019,p.y)*inner;
          float edge=1.-smoothstep(.002,.008+pixel.x*.5,abs(voids-.018));
          float metal=.18+.074*edge*inner*min(1.,.018/pixel.x)-.164*slots;
          float surround=.48-.21*rim;
          diffuseColor.rgb*=mix(surround,metal,smoothstep(-.002,.004,border));
          roughnessFactor=mix(.51,.93,slots);
        }
      }
    `);
  };
  return material;
}

// A dark lifting cover with a pressed grid and two opposing key slots.
// The drawing also supplies the small-scale height field for the iron.
export function stormLid(g,random){
  const disk=(r,c)=>{
    g.fillStyle=c;
    g.beginPath();
    g.arc(128,128,r,0,Math.PI*2);
    g.fill();
  };
  disk(126,'#88847b');
  disk(120,'#494745');
  disk(114,'#20211f');
  disk(111,'#74706a');
  disk(107,'#383839');
  g.save();
  g.beginPath();
  g.arc(128,128,103,0,Math.PI*2);
  g.clip();
  for(let i=0;i<2;i++){
    g.translate(256,0);g.rotate(Math.PI/2);
    for(let x=18;x<245;x+=20){
      g.fillStyle='#242425';g.fillRect(x-2,12,5,232);
      g.fillStyle='#696764';g.fillRect(x-1,12,3,232);
      g.fillStyle='#817f7a';g.fillRect(x-1,12,1,232);
    }
  }
  g.restore();
  for(const y of [43,213]){
    g.fillStyle='#83807a';g.fillRect(114,y-6,28,12);
    g.fillStyle='#151513';g.fillRect(116,y-5,23,8);
  }
  g.fillStyle='#76726d';g.fillRect(69,100,118,56);
  g.fillStyle='#424344';g.fillRect(72,103,112,50);
  g.font='700 38px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  for(const [d,c] of [[2,'#232420'],[0,'#a09e98']]){
    g.fillStyle=c;g.fillText('雨水',128+d,129+d);
  }
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<6600;i++){
    g.fillStyle=random()<.62?'rgba(20,18,14,.21)':'rgba(226,178,115,.19)';
    g.fillRect(256*random(),256*random(),random()*2,random()*2);
  }
  g.globalCompositeOperation='source-over';
}
