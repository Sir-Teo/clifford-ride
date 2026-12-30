// Light around 学院路 and the school. Work in estate metres throughout.
// One texel per half metre keeps the light under the arcade roof distinct
// from the mini pitches. See docs/campus-art.md for placement assumptions.
import * as T from './lib/three.module.min.js';
import {releasePixels} from './texture-copies.js';
import {walkX,firstBay,pitch,bays,lampY} from './academy-arcade.js';
import {schoolDeckHeight} from './school-garage.js';
import {linkX,linkLift,linkLights} from './school-south-plan.js';

const x0=176,z0=-612,width=480,height=2048;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function schoolWeight(x,z){
  const road=Math.max(0,Math.abs(x-240)-14,-590-z,z-370);
  const yard=Math.max(0,244-x,x-398,-582-z,z-75);
  return smooth(1-Math.min(road,yard)/36);
}

export function campusLenses(ground){
  const lamps=[];
  const add=(x,z,y)=>lamps.push({x,z,h:y-ground(x,z)});
  // One dome hangs at the centre of each crossbeam.
  for(let i=0;i<=bays;i++)add(walkX,firstBay+i*pitch+.145,lampY);
  for(const z of linkLights)add(linkX,z,ground(linkX,z)+linkLift(z)+2.86);
  for(const z of [-29.28,-24.33,-19.38])add(362.45,z,36.95);
  const gate=ground(251.5,-154.45)+.39;
  for(const sign of [-1,1])for(const d of [3.4,10,16.92]){
    add(249.91,-154.45+sign*d,gate+5);
  }
  for(const [z,offsets] of [[-132.36,[1.7,5.12]],[-174.15,[-1.7,-6.6,-11.5]]]){
    for(const d of offsets)add(307.65,z+d,ground(307.65,z)+4.09);
  }
  for(const d of [1.4,5.6,9.55])add(330.14+d,-153.28,ground(330.14,-153.28)+3.83);
  return lamps;
}

export function bakeCampus(ground,trees,lamps){
  const data=new Uint8Array(width*height*4);
  // R and G store warm and cool irradiance. B holds source elevation.
  // The fourth channel stores sky loss in the shade of an actual tree.
  function dab(x,z,r,s,k,y=0){
    const u=(x-x0)*2-.5,v=(z-z0)*2-.5,R=2*r,inv=1/(R*R);
    const a=Math.max(0,Math.ceil(u-R)),b=Math.min(width-1,u+R);
    const e=Math.max(0,Math.ceil(v-R)),f=Math.min(height-1,v+R);
    for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){
      const h=1-((i-u)*(i-u)+(j-v)*(j-v))*inv;
      if(h<=0)continue;
      const off=(j*width+i)*4,p=off+k,w=s*h*h*255;
      if(k!==3&&w>data[p])data[off+2]=Math.round(y*4);
      data[p]+=Math.round(w*(1-data[p]/255));
    }
  }
  for(const {x,z,s} of trees){
    if(x<200||x>404||z< -608||z>385||s<.36||schoolWeight(x,z)<.3)continue;
    const scale=Math.min(s,1.45);
    dab(x,z,4.15*scale,.56,3);
    dab(x,z,1.26*scale,.83,3);
  }
  for(const {x,z,h} of lamps){
    const y=ground(x,z)+h;
    dab(x,z,h*1.53,.58,0,y);
    dab(x,z,h*.7,.39,0,y);
  }
  // Light escaping from the guardhouses, porticos and glazed lobbies.
  for(const [x,z,r] of [[252,-179,7],[252,-130,7],[255,-154.45,12],
    [286,-152.45,10],[307.65,-133,13],[307.65,-173,13],[330,-153.28,12],
    [310,42.5,12],[340,46,12],[304.3,-321,18],[336.9,-307.75,14],[306.75,-289.7,13],[350,-195.2,11]]){
    dab(x,z,r,.47,0,ground(x,z)+4);
  }
  const y=schoolDeckHeight(ground);
  for(const z of [-557,-508,-456,-420]){
    for(const x of [267,341,380])dab(x,z,x===380?33:59,.55,1,y+6);
  }
  for(const z of [-261,-235,-207])dab(356,z,24,.46,1,38);
  return {data,width,height};
}

export function lightCampus(out,baked){
  const tex=new T.DataTexture(baked.data,baked.width,baked.height,T.RGBAFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.onUpdate=releasePixels;
  tex.needsUpdate=true;
  out.campusLight.value=tex;
}

export const campusGrade=`
  uniform sampler2D campusLight;
  uniform float campusDay,campusNight;
  vec3 schoolLight(vec3 c,float z){
    if(campusDay+campusNight<=0.||z>180.)return c;
    vec3 p=streetEye+toW*vec3((u*2.-1.)*tn,-1.)*z;
    vec2 uv=(p.xz-vec2(${x0}.,${z0}.))/vec2(${width/2}.,${height/2}.);
    if(any(lessThanEqual(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return c;
    vec4 mask=texture2D(campusLight,uv);
    float air=1.-smoothstep(70.,180.,z);
    float lum=dot(c,vec3(.29,.59,.12));
    if(campusDay>0.){
      // Cool skylight under crowns, with a warmer edge to leaves in sun.
      float low=mask.a*(1.-smoothstep(.16,.58,lum));
      float leaf=smoothstep(.008,.12,c.g-max(c.r,c.b));
      float light=smoothstep(.09,.48,lum);
      vec3 shade=mix(vec3(.88,1.,1.14),vec3(1.04,1.,.91),light);
      shade*=1.-vec3(.36,.33,.26)*low;
      shade+=vec3(.27,.064,-.03)*leaf*light;
      c*=mix(vec3(1.),shade,air*campusDay);
    }
    if(campusNight>0.){
      float h=p.y-mask.b*63.75;
      float gain=(1.-smoothstep(1.2,6.4,h))*smoothstep(-13.,-6.,h);
      vec3 spill=mask.r*vec3(1.,.58,.265)+mask.g*vec3(.6,.81,1.);
      // Retain silhouettes and albedo, roll off near emissive glazing.
      vec3 bounce=sqrt(max(c,vec3(0.)))*.75+.008;
      c+=air*campusNight*gain*spill*bounce*(1.-smoothstep(.08,.46,lum));
    }
    return c;
  }
`;
