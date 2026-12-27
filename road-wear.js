// Keep the photographed aggregate fixed in world space, even through a
// mitred bend. The road UVs can then describe the actual path in metres.
// The spare alpha holds a forecourt flag, a 11-bit width in 5 cm units
// and a 4-bit fade into the end caps. Leave 65535 for parking bays,
// the hand-modelled 18th Street and other non-ribbon surfaces.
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
      vRoad=vec4(uv,code>=32768.?-width:width,mod(code,16.)/15.);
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
    float finish=1.+grit-.21*polish-.32*silt;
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
