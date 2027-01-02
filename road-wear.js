import {cornerCode,cornerFinish} from './garden-concrete.js';

// Keep the photographed aggregate fixed in world space, even through a
// mitred bend. The road UVs can then describe the actual path in metres.
// The spare alpha holds a forecourt flag, a 11-bit width in 5 cm units
// and a 4-bit fade into the end caps. Leave 65535 for parking bays,
// the unmarked slabs and other non-ribbon surfaces. Only the corner
// at No. 2 uses the reserved profile immediately below 65535.
export function roadProfile(r,d,apron=false,metres=r.w){
  const width=Math.min(2046,Math.round(metres*20));
  const fade=apron?1:Math.max(0,Math.min(1,d/5,(r.len-d)/5));
  return (apron?32768:0)+16*width+Math.round(15*fade);
}

// Preserve the material boundaries of the survey. The forecourt and
// slab geometry at No. 2 bypass the normal concrete programme below.
export function streetFinish(r){
  if(r.finish)return ['lane',r.finish];
  if(r.c>=8)return ['pave',['cycle','foot','path','steps','track'][r.c-8]];
  if(r.c<5||/大道/.test(r.n))return ['road',r.c<3?'express':'avenue'];
  if(r.i===628&&r.n==='绿怡花园十八街')return ['lane','corner'];
  if(r.n==='学院路')return ['lane','school'];
  if(r.n==='福怡路')return ['lane','fuyi'];
  return ['lane',r.c===7?'service':'concrete'];
}

// These are linear multipliers after conversion. Compensate for the
// warm tint of the source photos particularly on the little footways.
export const streetTints={
  express:'#e6e2dd',avenue:'#ece7e1',concrete:'#cbc3ba',service:'#cec7bf',
  school:'#b6aea6',hongfu:'#fbeedd',fuyi:'#a39c96',corner:'#d9d6d0',
  cycle:'#a6b9c4',foot:'#b4cddd',path:'#b0c0cc',steps:'#aec6da',track:'#b6b5a6'
};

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
  vec2 period=vec2(width<5.1 && vRoad.z>0.?width*.5:pitch,width<6.?3.:4.5);
  vec2 panel=vec2(x,d)/period;
  vec2 gap=abs(fract(panel+.5)-.5)*period;
  // The paler repair between 绿怡居 and the garden wall follows the
  // middle of road 580. Replace the two nominal cuts inside this run.
  float repair=0.;
  if(width==9. && abs(vP.x-99.)<8. && vP.z< -330. && vP.z> -565.){
    float work=smoothstep(-565.,-550.,vP.z)*(1.-smoothstep(-365.,-330.,vP.z));
    float inset=mix(pitch*.5,.97,work);
    float local=vRoad.x-.15*work;
    float cut=abs(local)-inset+work*.018*grit;
    repair=work*(1.-smoothstep(-.025,.025,cut));
    panel.x=1.5+.5*local/inset;
    gap.x=min(abs(cut),edge);
  }
  vec2 coverage=clamp((.010+.5*foot-gap)/foot,vec2(0.),min(vec2(1.),.020/foot));
  float joint=max(coverage.x,coverage.y);
  vec2 rim=(1.-smoothstep(vec2(.006),vec2(.045),gap))*min(vec2(1.),.06/foot);
  float lip=max(rim.x,rim.y);
  float tone=wh(floor(panel)*.0387+2.);
  finish*=(.94+.12*tone)*(1.-.46*joint-.12*lip);
  if(vRoad.z>0.){
    // Replaced bays and darker, spalled margins.
    float young=smoothstep(.91,.98,tone);
    float old=smoothstep(.82,.98,1.-tone);
    finish*=1.+.16*young-.15*old;
    finish*=1.-.33*lip*smoothstep(.57,.83,streak-grit);
    finish*=1.+.21*repair;
    // Transverse brush marks in the paste. Fade past the first few metres
    // to prevent motion shimmer as their spacing drops below a pixel.
    float detail=1.-smoothstep(.006,.019,foot.y);
    float rake=abs(fract(d*31.+streak*.9+grit*.37)-.5);
    finish+=detail*(.065+.19*young)*(.5-2.*rake);
  }
  roughnessFactor+=.04*joint*fade;
`;

// Dark, lapped edges between paver runs, with a long staggered change
// in the sheen of the newly laid asphalt. Keep cold joints off the
// paint layer and do not apply a transverse grid to blacktop.
const asphalt=`
  float run=floor(x/pitch);
  float seamD=abs(fract(x/pitch+.5)-.5)*pitch;
  float seamW=clamp((.021+.5*foot.x-seamD)/foot.x,0.,min(1.,.042/foot.x));
  float binder=wh(vec2(run,floor((d+run*21.8)/68.)));
  finish*=.92+.13*binder-.092*seamW*(.35+streak);
  roughnessFactor-=.055*fade*polish*binder;
`;

// Scattered tips of the small leaves that collect along the edge, not
// geometry or a repeated decal. Coverage falls off with pixel size.
const litter=`
  if(edge<.94 && scatter>.05 && footprint<.049){
    vec2 cell=vP.xz*5.7;
    float r=wh(floor(cell)*.0327);
    vec2 axis=fract(vec2(r*18.3,r*9.1))-.5;
    vec2 uv=fract(cell)-.5-.28*axis;
    vec2 q=mat2(axis.x,axis.y,-axis.y,axis.x)*uv;
    float seed=fract(r*37.9);
    float size=.65+.55*seed;
    float blade=abs(q.y-.006)+1.87*q.x*q.x/size;
    float leaf=1.-smoothstep(.037*size,.058*size+.5*footprint,blade);
    float coat=step(.91-.37*scatter,r)*smoothstep(.10,.24,dot(axis,axis));
    float thin=(1.-smoothstep(.009,.049,footprint))*(1.-smoothstep(.12,.94,edge));
    vec3 ochre=mix(vec3(.26,.19,.11),vec3(1.48,.98,.27),fract(r*52.));
    diffuseColor.rgb*=mix(vec3(1.),ochre,leaf*coat*thin)*(1.-.19*leaf*coat*thin*step(q.y,0.));
  }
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
    float pitch=width/max(1.,floor(width/${concrete?'(width>15.?4.7:3.4)':'3.4'}+.5));
    float streak=wn(vec2(x*8.,d*.32));
    float wandering=.19*(wn(vP.xz*.12)-.5);
    float tyrePitch=width<6.?width:pitch;
    float wheel=abs(abs(mod(x+wandering,tyrePitch)-tyrePitch*.5)-.76);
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
      float footprint=max(foot.x,foot.y);
      float scatter=fade*smoothstep(.27,.84,stain+.14*grit)*${concrete?'1.':'.45'};
      finish*=1.-.31*scatter*(1.-smoothstep(.03,.69,edge));
      ${litter}
      finish+=.13*gutter-.27*contact-.35*score;
      finish*=1.-.15*smoothstep(.54,.91,stain+grit*.2);
    }
    ${concrete?panels:asphalt}
    diffuseColor.rgb*=mix(vec3(1.),finish*mix(vec3(1.),vec3(1.07,.98,.82),silt),fade);
    roughnessFactor=clamp(roughnessFactor+fade*(.06*silt-.2*polish-.1*grit),.52,1.);
  }
  #endif
`;
}

function chainKey(material,tag){
  const hasKey=Object.hasOwn(material,'customProgramCacheKey');
  const base=hasKey?material.customProgramCacheKey():Object.hasOwn(material,'onBeforeCompile')?material.customProgramCacheKey():'';
  const k=base?base+'-'+tag:tag;
  material.customProgramCacheKey=()=>k;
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
  chainKey(material,concrete?'road-wear-c':'road-wear-a');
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
  material.customProgramCacheKey=()=>'worn-paint';
  return material;
}

// Kerb batches also carry bollards, speed humps and bridge edges. Only the
// marked vertices below use metre-space UVs for joints and drain castings.
export const kerbstone=1,inlet=2,reflector=3;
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
        if(vKerb.z>2.5){
          // Reflective tape on the school divider. The shaft shares
          // the kerb batch and its UVs measure turns of the tape.
          float edge=abs(fract(vKerb.x+.5)-.5);
          float stripe=clamp(.5+(.25-edge)/pixel.x,0.,1.);
          stripe=mix(stripe,.5,smoothstep(.45,1.,pixel.x));
          stripe*=smoothstep(-.37,-.23,vKerb.x)*(1.-smoothstep(2.23,2.37,vKerb.x));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.82,.75),stripe);
          roughnessFactor=mix(.8,.45,stripe);
        }else if(vKerb.z<1.5){
          // Short precast lengths with discoloured joints and a worn arris.
          float distance=abs(fract(vKerb.x+.5)-.5);
          float joint=clamp((.009+.5*pixel.x-distance)/pixel.x,0.,min(1.,.018/pixel.x));
          float arris=min(abs(vKerb.y-.15),abs(vKerb.y-.33));
          float crown=1.-smoothstep(.003,.021+pixel.y*.5,arris);
          float tone=wh(vec2(floor(vKerb.x),.08));
          float dirt=1.-smoothstep(.015,.15,vKerb.y);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.54,.45),dirt);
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
  chainKey(material,'kerb-wear');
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

// Paving is shared by porches and many one-off courts. A band of the UV
// space beyond the whole map identifies only road walks. The bands are
// 8 m apart and hold the signed across-path distance in metres. Use the
// existing float UVs so the opaque RGB8 compaction remains available.
// Codes 0 / 1 denote a sidewalk and a shallow service-lane bevel. All
// others are free-standing paths with width in decimetres.
export const walkU=code=>4096+8*code;

export function walkWear(material){
  const prepare=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    prepare(shader);
    const varying='varying vec3 vWalk;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vWalk=vec3(0.);
      if(uv.x>4092. && uv.x<4352.){
        float code=floor((uv.x-4096.)*.125+.5);
        float u=uv.x-4096.-code*8.;
        vWalk=vec3(u,uv.y,code+1.);
        vMapUv=vec2(u,uv.y)*(code>1.?.4:.45);
        vNormalMapUv=vMapUv;
      }
    `);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      if(vWalk.z>.5){
        float width=vWalk.z<1.5?1.93:(vWalk.z-1.)*.1;
        float d=vWalk.y;
        vec2 foot=max(fwidth(vWalk.xy),vec2(.0001));
        if(vWalk.z>1.5 && vWalk.z<2.5){
          // The shallow precast edge on smaller streets in compact mode.
          float dist=abs(fract(d+.5)-.5);
          float joint=clamp((.009+.5*foot.y-dist)/foot.y,0.,min(1.,.018/foot.y));
          diffuseColor.rgb*=.86+.23*wh(vec2(floor(d),.08))-.59*joint;
        }else{
          float edge=width*.5-abs(vWalk.x);
          float footprint=max(foot.x,foot.y);
          float scatter=wn(vP.xz*.66);
          float margin=1.-smoothstep(.032,.26,edge);
          float cut=abs(edge-.148);
          float seam=clamp((.007+.5*foot.x-cut)/foot.x,0.,min(1.,.014/foot.x));
          float band=1.-smoothstep(.125,.155,edge);
          float granite=wh(vec2(floor(d/.6),sign(vWalk.x)));
          float joint=abs(fract(d/.6+.5)-.5)*.6;
          float score=clamp((.006+.5*foot.y-joint)/foot.y,0.,min(1.,.012/foot.y));
          diffuseColor.rgb*=1.-band*(.16+.21*granite+.38*score)-.42*seam;
          diffuseColor.rgb*=mix(vec3(1.),vec3(.65,.63,.53),margin*scatter);
          ${litter}
        }
      }
    `);
  };
  chainKey(material,'walk-wear');
  return material;
}

// The existing atlas maps 492 pixels across 3.6 m of street. A poured
// seal is a few centimetres wide. Trace its two lips from a single path
// so it cannot double back on itself. Keep the same 42 random samples
// and the original atlas footprint in both qualities.
export function sealedRepair(g,random){
  const points=[[30,256,1.2]];
  let y=256;
  for(let i=1;i<=21;i++){
    y+=(random()-.5)*19;
    const taper=Math.min(1,i/3,(22-i)/4);
    points.push([30+i*21,y,(2.4+random()*2.2)*taper]);
  }
  const strip=(f,offset,tint)=>{
    g.fillStyle=tint;
    g.beginPath();
    for(const [x,y,r] of points)g.lineTo(x,y-r*f+offset);
    for(let i=points.length-1;i>=0;i--){
      const [x,y,r]=points[i];
      g.lineTo(x,y+r*f+offset);
    }
    g.closePath();g.fill();
  };
  strip(1.67,0,'rgba(53,51,48,.22)');
  strip(1,0,'rgba(34,33,32,.61)');
  strip(.37,.7,'rgba(16,17,16,.44)');
}

// Roughened infill and a narrow cut lip. Reuse the aggregate samples
// at the perimeter to break the clean rectangular stamp of a repair.
export function asphaltPatch(g,random){
  g.fillStyle='rgba(49,49,51,.34)';
  g.fillRect(40,40,432,432);
  g.strokeStyle='rgba(21,22,22,.48)';
  g.lineWidth=3.8;
  g.strokeRect(40,40,432,432);
  for(let i=0;i<5000;i++){
    g.fillStyle=random()<.5?'rgba(104,105,103,.23)':'rgba(15,15,16,.24)';
    const x=38+random()*433,z=38+random()*433;
    if(x<43||x>466||z<43||z>466)g.fillRect(x-2,z-2,6,7);
    else g.fillRect(x,z,3,3);
  }
}
