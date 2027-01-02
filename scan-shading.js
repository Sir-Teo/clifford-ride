// Shading for the scanned surfaces: stochastic tiling and filtering, relief,
// small shadows and light. The pictures come from neural-pages.js.
//
// A surface keeps its own colours. `look` repeats the brightness, tint and
// contrast which world.js gives the same scan at 1K, so tints, wear and
// joints drawn on top still fit. Everything random uses one value a pixel
// from frame-noise.js.
import * as T from './lib/three.module.min.js';
import {frameNoise,noiseGLSL} from './frame-noise.js';
import {levelAt,SLOT,BORDER,PAGE} from './neural-pages.js';

export const FEEDBACK=20;                       // first camera layer of the scanned meshes
const none=new T.DataTexture(new Uint8Array(4),1,1);none.needsUpdate=true;
export const scan={
  scanA:{value:none},scanB:{value:none},scanTable:{value:null},scanTailA:{value:null},scanTailB:{value:null},
  scanDepth:{value:none},scanAsk:{value:new T.Vector4(0,1,0,0)},scanSteps:{value:new T.Vector2(8,4)},frameNoise
};
export function useCache(cache){
  [scan.scanA.value,scan.scanB.value]=cache.sheet.textures;
  [scan.scanTailA.value,scan.scanTailB.value]=cache.tail;
  scan.scanTable.value=cache.pages;
}
const f=v=>{const s=String(v);return /[.e]/.test(s)?s:s+'.'};

const library=cache=>`
  uniform sampler2D scanA,scanB,scanDepth;
  uniform highp usampler2D scanTable;
  uniform mediump sampler2DArray scanTailA,scanTailB;
  uniform vec4 scanAsk;uniform vec2 scanSteps;
  vec4 scanColour,scanShape;vec3 scanNormal;float scanSun,scanCrease;mat3 scanFrame;
  const float scanPx=${f(cache.side*SLOT)};
  ivec2 scanPlace(int level){ // where the table keeps this level
    int n=SCAN_PAGES>>level;
    return n==64?ivec2(0):n==32?ivec2(64,0):n==16?ivec2(64,32):n==8?ivec2(64,48):n==4?ivec2(72,48):n==2?ivec2(76,48):ivec2(78,48);
  }
  // A page in memory, its level width, and the corner of its slot.
  bool scanPage(vec2 uv,int level,out vec2 at,out float n){
    vec2 p=fract(uv);
    int pages=SCAN_PAGES>>level;
    uvec4 e=texelFetch(scanTable,scanPlace(level)+ivec2(p*float(pages))+ivec2(0,SCAN_LAYER*64),0);
    if(e.w==0u)return false;
    n=exp2(float(e.z));
    at=(vec2(e.xy)*${f(SLOT)}+${f(BORDER)}+fract(p*n)*${f(PAGE)})/scanPx;
    return true;
  }
  void scanTap(vec2 uv,vec2 dx,vec2 dy,int level,float lod){
    vec2 at;float n;
    if(lod<float(SCAN_LEVELS-1)&&scanPage(uv,level,at,n)){
      float k=n*${f(PAGE)}/scanPx;
      scanColour=textureGrad(scanA,at,dx*k,dy*k);
      scanShape=textureGrad(scanB,at,dx*k,dy*k);
    }else{
      scanColour=textureGrad(scanTailA,vec3(uv,float(SCAN_LAYER)),dx,dy);
      scanShape=textureGrad(scanTailB,vec3(uv,float(SCAN_LAYER)),dx,dy);
    }
  }
  float scanHeight(vec2 uv,int level){
    vec2 at;float n;
    if(scanPage(uv,level,at,n))return textureLod(scanA,at,0.).a;
    return textureLod(scanTailA,vec3(uv,float(SCAN_LAYER)),0.).a;
  }
  vec2 scanHash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
    return fract((q.xx+q.yz)*q.zy);
  }
  // One of the three cells around this point, chosen by weight. Averaged
  // over frames that is the full three-way blend for the price of one.
  vec2 scanCell(vec2 uv,float pick){
    vec2 s=uv*SCAN_CELLS,k=vec2(s.x-.57735027*s.y,1.15470054*s.y),b=floor(k);
    vec3 w=vec3(fract(k),0.);w.z=1.-w.x-w.y;
    vec2 p,q,r;
    if(w.z>0.){p=b;q=b+vec2(1.,0.);r=b+vec2(0.,1.);w=w.zxy;}
    else{p=b+1.;q=b+vec2(0.,1.);r=b+vec2(1.,0.);w=vec3(-w.z,1.-w.x,1.-w.y);}
    w=w*w*w;w*=w;w/=w.x+w.y+w.z;
    return pick<w.x?p:pick<w.x+w.y?q:r;
  }
  void scanSurface(vec2 uv,vec3 eye,vec3 N){
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    vec3 q0=dFdx(-eye),q1=dFdy(-eye);
    vec3 a=cross(q1,N),b=cross(N,q0),X=a*dx.x+b*dy.x,Y=a*dx.y+b*dy.y;
    float big=max(dot(X,X),dot(Y,Y));
    scanFrame=mat3(X,Y,N);
    float even=big==0.?0.:inversesqrt(big);scanFrame[0]*=even;scanFrame[1]*=even;
    float spin=0.;vec2 shift=vec2(0.);
    #if SCAN_TILING == 3
    {
      // Paving: every slab takes the place of another whole slab. Where a
      // slab is only a few pixels wide the plain repeat cannot be seen.
      vec2 slab=vec2(SCAN_JOINTS),wide=fwidth(uv)*slab;
      if(max(wide.x,wide.y)<.3)shift=floor(scanHash(floor(uv*slab)+float(SCAN_LAYER)*19.)*slab)/slab;
    }
    #elif SCAN_TILING > 0
    {
      vec2 h=scanHash(scanCell(uv,grain(gl_FragCoord.xy,1.))+float(SCAN_LAYER)*19.);
      #if SCAN_TILING == 1
        spin=h.x*6.2831853;
      #endif
      shift=h.yx+h;
      #ifdef SCAN_JOINTS
        shift=floor(shift*SCAN_JOINTS)/SCAN_JOINTS;
      #endif
    }
    #endif
    float c=cos(spin),s=sin(spin);mat2 R=mat2(c,s,-s,c)*mat2(1.,0.,0.,-1.);   // rows run down the scan
    vec2 at=R*uv+shift;
    // Blending the frames softens a picture by about half a level. Sample
    // that much finer, and the page request with it.
    dx=R*dx*scanAsk.y*.66;dy=R*dy*scanAsk.y*.66;
    // Level for the short side of the footprint. The sampler takes up to
    // eight steps along the other. One level is drawn by lot, not two.
    float l0=length(dx)*SCAN_SIZE,l1=length(dy)*SCAN_SIZE;
    float lod=log2(max(max(min(l0,l1),max(l0,l1)*.125),1e-6));
    int level=int(clamp(floor(lod+grain(gl_FragCoord.xy,2.)),0.,float(SCAN_LEVELS-1)));
    if(scanAsk.x>0.){
      // The visibility pass: name the page instead of shading it.
      int pages=SCAN_PAGES>>level;vec2 page=floor(fract(at)*float(pages));
      scanColour=vec4(page,float(SCAN_LAYER*8+level),255.)/255.;
      return;
    }
    scanSun=1.;
    float range=length(eye),near=1.-smoothstep(7.,15.,range);
    #if NUM_DIR_LIGHTS > 0
    if(near>0.&&scanSteps.x>0.){
      float perUv=sqrt(length(cross(q0,q1))/max(abs(dFdx(uv.x)*dFdy(uv.y)-dFdx(uv.y)*dFdy(uv.x)),1e-12));
      float deep=SCAN_RELIEF*near/perUv;
      vec3 V=normalize(eye);V=vec3(dot(scanFrame[0],V),dot(scanFrame[1],V),dot(N,V));
      // March down through the relief. The start is random, which turns
      // the steps into grain the temporal filter removes.
      vec2 run=-R*(V.xy/max(V.z,.22))*deep;
      int coarse=min(level+1,SCAN_LEVELS-1);
      float n=scanSteps.x,jitter=grain(gl_FragCoord.xy,3.),t=0.,gap=0.,t0=0.,g0=0.;
      for(float i=0.;i<n;i++){
        t=(i+jitter)/n;
        gap=1.-scanHeight(at+run*t,coarse)-t;
        if(gap<=0.)break;
        t0=t;g0=gap;
      }
      if(gap<=0.)t=mix(t0,t,g0/max(g0-gap,1e-4));else t=min(1.,t);
      at+=run*t;
      // From the point found, back up towards the sun.
      if(scanSteps.y>0.){
        vec3 L=directionalLights[0].direction;L=vec3(dot(scanFrame[0],L),dot(scanFrame[1],L),dot(N,L));
        if(L.z>.02){
          float h=1.-t,top=1.-h;vec2 rise=R*(L.xy/max(L.z,.12))*deep*top;
          float shade=0.;
          for(float i=0.;i<scanSteps.y;i++){
            float u=(i+.35+.65*jitter)/scanSteps.y;
            shade=max(shade,(scanHeight(at+rise*u,coarse)-h-top*u)*(1.-.6*u));
          }
          scanSun=1.-near*clamp(shade*7.,0.,.85);
        }
      }
    }
    #endif
    scanTap(at,dx,dy,level,lod);
    vec2 slope=(scanShape.xy*2.-1.)*vec2(1.,-1.);
    scanNormal=vec3(slope*R,sqrt(max(.04,1.-dot(slope,slope))));
    // The colours were balanced with an average hollow in them. Only what is
    // deeper than that loses light.
    scanCrease=min(1.,scanShape.w/SCAN_OPEN);
    // Past the last scanned texel, carry on with grains drawn by formula.
    float fine=clamp(-lod-.4,0.,2.)*.5;
    if(fine>0.){
      vec2 g=at*SCAN_SIZE*.9,i=floor(g),r=fract(g);r=r*r*(3.-2.*r);
      float v=mix(mix(scanHash(i).x,scanHash(i+vec2(1.,0.)).x,r.x),mix(scanHash(i+vec2(0.,1.)).x,scanHash(i+1.).x,r.x),r.y)-.5;
      scanColour.rgb*=1.+.16*fine*v;scanCrease*=1.-.12*fine*max(0.,-v);
    }
  }
  vec3 scanLook(vec3 v){
    const vec3 mean=SCAN_MEAN;const vec3 look=SCAN_LOOK;
    float l=dot(v,vec3(1./3.)),L=dot(mean,vec3(1./3.));
    v=((l+(v-l)*look.y-L)*look.z+L)*look.x/L;
    return pow(max(v,0.),vec3(2.2));
  }
`;
// `replace` stands in for the 1K picture. `detail` keeps the picture
// underneath, such as the land-use map or a façade, and adds the scan to it
// where `mask` allows.
const apply=detail=>`
  {
    // A pixel of the request pass covers many of the picture's. Allow for the
    // slope across it, which also scales the ground's depth offset.
    float scanSlope=fwidth(gl_FragCoord.z);
    if(scanAsk.x>0.&&gl_FragCoord.z>texture2D(scanDepth,gl_FragCoord.xy*scanAsk.zw).r+4e-5+2.*scanSlope)discard;
    float scanOn=SCAN_MASK;
    if(scanAsk.x>0.&&scanOn<.02)discard;
    scanSurface(SCAN_UV,vViewPosition,normalize(vNormal)*(gl_FrontFacing?1.:-1.));
    if(scanAsk.x>0.){gl_FragColor=scanColour;return;}
    ${detail?`vec3 ratio=scanColour.rgb*scanColour.rgb/(SCAN_MEAN*SCAN_MEAN);
    ratio=mix(vec3(dot(ratio,vec3(1./3.))),ratio,SCAN_LOOK.y);
    diffuseColor.rgb*=mix(vec3(1.),ratio,SCAN_LOOK.z*scanOn);
    scanNormal.xy*=scanOn;scanSun=mix(1.,scanSun,scanOn);scanCrease=mix(1.,scanCrease,scanOn);scanShape.z=mix(SCAN_ROUGH,scanShape.z,scanOn);`
    :'diffuseColor.rgb*=scanLook(scanColour.rgb);'}
  }
`;
// Small hollows lose the sun before a shadow map could show it, and lose
// sky light and reflections from the directions their walls cover.
const sun=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`$&
    directLight.color*=scanSun*clamp(abs(dot(geometryNormal,directLight.direction))+2.*scanCrease*scanCrease-1.,0.,1.);`);
if(!sun.includes('scanSun'))throw Error('Light chunk changed');
const sky=`
  #include <aomap_fragment>
  {
    float open=mix(1.,scanCrease,SCAN_CREASE);
    reflectedLight.indirectDiffuse*=open;
    float v=saturate(dot(geometryNormal,geometryViewDir));
    reflectedLight.indirectSpecular*=saturate(pow(v+open,exp2(-16.*material.roughness-1.))-1.+open);
  }
`;

// `tiling` 1 turns and shifts each cell, 2 only shifts, 3 swaps whole slabs,
// 0 repeats plainly.
// `joints` is the grid of slabs in the scan. Shifts stay on it.
export function scanned(material,cache,name,{look,cells=2.3,tiling=1,joints=null,relief,bump=1,crease=1,uv='vMapUv',detail=false,mask='1.',fit=null}){
  const layer=cache.layers.findIndex(l=>l.head.name===name);
  if(layer<0)return material;
  const {head}=cache.layers[layer],mean=head.mean.map(v=>v**.5);
  const defines={SCAN_LAYER:layer,SCAN_PAGES:head.size/PAGE,SCAN_SIZE:f(head.size),SCAN_LEVELS:head.levels,SCAN_TILING:tiling,
    SCAN_CELLS:f(cells),SCAN_RELIEF:f(relief??head.relief),SCAN_CREASE:f(crease),SCAN_UV:uv,SCAN_MASK:mask,SCAN_ROUGH:f(head.rough??.8),SCAN_OPEN:f(head.open??1),
    SCAN_MEAN:`vec3(${mean.map(v=>v.toFixed(4))})`,SCAN_LOOK:`vec3(${[look[0]/255,look[1],look[2]].map(v=>v.toFixed(4))})`};
  if(joints)defines.SCAN_JOINTS=`vec2(${joints.map(f)})`;
  const text=Object.entries(defines).map(([k,v])=>`#define ${k} ${v}\n`).join('');
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey;
  material.onBeforeCompile=(s,r)=>{
    prepare.call(material,s,r);
    // A clone may call the patched hook of the material it came from.
    if(s.fragmentShader.includes('#define SCAN_LAYER')||uv.includes('vP')&&!s.fragmentShader.includes('varying vec3 vP;'))return;
    Object.assign(s.uniforms,scan);
    if(fit)s.uniforms.scanFit={value:new T.Vector2(...fit)};
    // Without the guessed normal map its coordinates are gone as well.
    if(!detail)s.vertexShader=s.vertexShader.replace(/^\s*vNormalMapUv\s*\+?=.*;\s*$/gm,'');
    const before=s.fragmentShader;
    s.fragmentShader=text+(fit?'uniform vec2 scanFit;\n':'')+noiseGLSL+before
      .replace('void main() {',library(cache)+'\nvoid main() {')
      .replace(detail?'#include <color_fragment>':'#include <map_fragment>',apply(detail)+(detail?'\n#include <color_fragment>':''))
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor*mix(1.,scanShape.z/SCAN_ROUGH,.8),.12,1.);`)
      .replace('#include <normal_fragment_maps>',(detail?'#include <normal_fragment_maps>\n':'')+`{vec3 n=scanNormal;n.xy*=${f(bump)};${detail?'n.xy/=max(n.z,.3);normal=normalize(normal+scanFrame[0]*n.x+scanFrame[1]*n.y);':'normal=normalize(scanFrame*n);'}}`)
      .replace('#include <lights_fragment_begin>',sun)
      .replace('#include <aomap_fragment>',sky);
  };
  const own=Object.hasOwn(material,'customProgramCacheKey');
  material.customProgramCacheKey=()=>(own?key.call(material):'')+'|scan'+text;
  if(!detail)material.normalMap=null;
  material.userData.scan=name;
  return material;
}
