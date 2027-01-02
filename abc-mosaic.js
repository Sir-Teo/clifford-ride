// A区, B区, C区 and the E区 rows are faced with the same small square white
// mosaic. Keep bquTile as the shared buffer key. Joints, lost tiles, soot and
// drips are placed in world space by the shader, so there is no sheet to load
// and no repeat. Seen close up in 09004800121705021545346779B, …616127749B
// and …639199739B, 2 May 2017.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';

const common=`varying vec3 vP;varying vec3 vNo;
float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
float joints(vec2 q,vec2 w,float t){vec2 e=smoothstep(vec2(.5-t)-w*.6,vec2(.5-t)+w*.6,abs(fract(q)-.5));return max(e.x,e.y);}
float mosaicRough=.5;`;
// Tinted faces are the 20 cm clay tiles of the door hoods. They keep their own
// coordinates. Everything else takes the 47 mm grid along the wall. Far off,
// both settle on their mean so nothing shimmers.
const paint=`{float clay=smoothstep(.2,.3,1.-min(vColor.r,vColor.b)/max(vColor.r,1e-4));
 if(clay>.5){vec2 q=vUv*64.,w=fwidth(q);float on=1.-smoothstep(.25,.7,max(w.x,w.y));
  diffuseColor.rgb*=mix(.9,mix(.86+.24*wh(floor(q)*.0171+.3),1.35,joints(q,w,.05)),on);
  diffuseColor.rgb*=.8+.3*wn(vP.xz*1.7+vP.y);mosaicRough=.9;}
 else{vec2 h=normalize(vec2(-vNo.z,vNo.x)+1e-5);float u=dot(vP.xz,h),up=abs(vNo.y);
  vec2 q=(up>.7?vP.xz:vec2(u,vP.y))/.047,w=fwidth(q);float on=1.-smoothstep(.25,.7,max(w.x,w.y));
  float c=wh(floor(q)*.0137+.7),area=wn(q*.021+9.)*.45+wn(q*.16)*.55;
  float lost=step(c,smoothstep(.72,.95,area)*.38+.002),g=joints(q,w,.06);
  float tile=1.+.15*(wh(floor(q)*.031+.1)-.5),tone=mix(mix(tile,.5,lost),.56-.14*wn(q*.045),g);
  diffuseColor.rgb*=vec3(.93,.965,1.)*mix(.89-.2*smoothstep(.66,.9,area),tone,on);
  float side=1.-smoothstep(.4,.7,up);
  float drip=wn(vec2(u*4.6,vP.y*.34))*.55+wn(vec2(u*17.,vP.y*.5+3.))*.45,soot=wn(vec2(u,vP.y)*.37)*.6+wn(vec2(u,vP.y)*1.7)*.4;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.63,.58),side*smoothstep(.55,.85,drip)*(.1+.42*soot));
  diffuseColor.rgb*=.9+.17*soot;
  mosaicRough=mix(.45,mix(.34+.2*c,.95,max(g,lost)),on);}}`;

export function terraceMosaic({mats,cv,tx}){
  if(mats.bquTile)return 'bquTile';
  if(!cv||!tx)return 'plain';
  const m=mats.bquTile=new MeshStandardMaterial({vertexColors:true,roughness:.6,side:DoubleSide});
  m.defines.USE_UV='';
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNo;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+common)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mosaicRough;');
  };
  m.customProgramCacheKey=()=>'white-mosaic';
  return 'bquTile';
}

// Shift freshly generated UVs by whole tiles per home.
export function offsetMosaic(uv,seed){
  const u=(seed&63)/64,v=((seed>>>6)&63)/64;
  for(const p of uv){p[0]+=u;p[1]+=v}
}
