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
  const add=(x,z,y,level=1)=>lamps.push({x,z,h:y-ground(x,z),level});
  // One dome hangs at the centre of each crossbeam.
  for(let i=0;i<=bays;i++)add(walkX,firstBay+i*pitch+.145,lampY);
  for(const z of linkLights)add(linkX,z,ground(linkX,z)+linkLift(z)+2.86);
  for(const z of [-25.83,-22.29,-18.75])add(362.45,z,36.95);
  const gate=ground(258.4,-153.2)+.39;
  for(const sign of [-1,1])for(const d of [3.4,10,16.92]){
    add(257,-153.2+sign*d*.893,gate+4.5,.62);
  }
  for(const [z,offsets] of [[-132.36,[1.7,5.12]],[-174.15,[-1.7,-6.6,-11.5]]]){
    for(const d of offsets)add(307.65,z+d,ground(307.65,z)+4.09);
  }
  for(const d of [1.4,5.6,9.55])add(330.14+d,-153.28,ground(330.14,-153.28)+3.83);
  return lamps;
}

// Columns and walls near a fitting, as the collision segments already
// used on foot. A ray from the lamp to each corner of a texel meets them
// and leaves soft wedges between the pools.
function occluders(walls){
  const cell=8,grid=new Map();
  for(const w of walls){
    const [x,z,X,Z]=w;
    if(Math.max(x,X)<x0||Math.min(x,X)>x0+width/2||Math.max(z,Z)<z0||Math.min(z,Z)>90)continue;
    for(let i=Math.floor(Math.min(x,X)/cell);i<=Math.floor(Math.max(x,X)/cell);i++)
      for(let j=Math.floor(Math.min(z,Z)/cell);j<=Math.floor(Math.max(z,Z)/cell);j++){
        const k=i*4096+j;
        grid.has(k)?grid.get(k).push(w):grid.set(k,[w]);
      }
  }
  return (x,z,r)=>{
    const out=new Set();
    for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
      for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++)
        for(const w of grid.get(i*4096+j)??[]){
          const a=w[2]-w[0],b=w[3]-w[1],t=Math.max(0,Math.min(1,((x-w[0])*a+(z-w[1])*b)/(a*a+b*b||1)));
          const d=Math.hypot(w[0]+a*t-x,w[1]+b*t-z);
          if(d<r&&d>.16)out.add(w);
        }
    return [...out];
  };
}
function open(walls,x,z,u,v){
  for(const [a,b,c,d] of walls){
    const p=(c-a)*(z-b)-(d-b)*(x-a),q=(c-a)*(v-b)-(d-b)*(u-a);
    if(p*q>=0)continue;
    const r=(u-x)*(b-z)-(v-z)*(a-x),s=(u-x)*(d-z)-(v-z)*(c-x);
    if(r*s<0)return 0;
  }
  return 1;
}

export function bakeCampus(ground,trees,lamps,fittings=[],walls=[]){
  const nearby=walls.length?occluders(walls):()=>[];
  const data=new Uint8Array(width*height*4);
  // R and G store warm and cool irradiance. B holds source elevation.
  // The fourth channel stores sky loss in the shade of an actual tree.
  function dab(x,z,r,s,k,y=0,screen=[]){
    const u=(x-x0)*2-.5,v=(z-z0)*2-.5,R=2*r,inv=1/(R*R);
    const a=Math.max(0,Math.ceil(u-R)),b=Math.min(width-1,u+R);
    const e=Math.max(0,Math.ceil(v-R)),f=Math.min(height-1,v+R);
    for(let j=e;j<=f;j++)for(let i=a;i<=b;i++){
      const h=1-((i-u)*(i-u)+(j-v)*(j-v))*inv;
      if(h<=0)continue;
      let w=s*h*h*255;
      if(screen.length){
        const X=x0+(i+.5)/2,Z=z0+(j+.5)/2;
        w*=.16+.21*(open(screen,x,z,X-.13,Z-.13)+open(screen,x,z,X+.13,Z-.13)+
          open(screen,x,z,X-.13,Z+.13)+open(screen,x,z,X+.13,Z+.13));
      }
      const off=(j*width+i)*4,p=off+k;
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
  for(const {x,z,h,level=1} of lamps){
    const y=ground(x,z)+h;
    const screen=nearby(x,z,h*1.53);
    dab(x,z,h*1.53,.58*level,0,y,screen);
    dab(x,z,h*.7,.39*level,0,y,screen);
  }
  // Recessed and grazing lights have a wider, lower pool and a small
  // bright heart. Warm unless the fitting itself is a cool one.
  for(const {x,y,z,reach,level,lift=0,free,cold} of fittings)if(reach){
    const screen=free?[]:nearby(x,z,reach);
    dab(x,z,reach,level*.75,cold?1:0,y+lift,screen);
    dab(x,z,reach*.5,level*.55,cold?1:0,y+lift,screen);
  }
  // Light escaping from the guardhouses, porticos and glazed lobbies.
  for(const [x,z,r,s=.34] of [[252,-179,7],[252,-130,7],[257,-154.45,17,.12],
    [286,-152.45,10,.1],[307.65,-133,13],[307.65,-173,13],[330,-153.28,12],
    [310,42.5,12],[340,46,12],[304.3,-321,20,.15],[336.9,-307.75,14,.3],[306.75,-289.7,13,.38],[350,-195.2,11]]){
    dab(x,z,r,s,0,ground(x,z)+4);
  }
  const y=schoolDeckHeight(ground);
  for(const z of [-557,-508,-456,-420]){
    for(const x of [267,341,380])dab(x,z,x===380?33:59,.55,1,y+6);
  }
  for(const z of [-261,-235,-207])dab(356,z,26,.48,1,38);
  // Filtering must not blend a lit elevation with sea level at the rim
  // of a pool. Give unlit texels the height of a lamp above their ground.
  for(let j=0;j<height;j+=16)for(let i=0;i<width;i+=16){
    const level=Math.max(1,Math.min(255,Math.round((ground(x0+i/2+4,z0+j/2+4)+4)*4)));
    for(let v=j;v<j+16;v++)for(let k=(v*width+i)*4+2,e=k+64;k<e;k+=4)if(!data[k])data[k]=level;
  }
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
  uniform vec2 campusIndoors;
  vec3 schoolLight(vec3 c,vec3 p,float z){
    if(campusDay+campusNight<=0.||z>180.)return c;
    // Walking in raises the bounced light for the whole scene. Take it
    // back off the night grounds seen through the doors of 国际楼.
    c*=mix(vec3(1.),vec3(.30,.36,.52),campusIndoors.x*smoothstep(.1,.7,p.z-campusIndoors.y));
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
    if(campusNight>0.&&mask.r+mask.g>.002){
      float h=p.y-mask.b*63.75;
      float gain=(1.-smoothstep(2.,8.4,h))*smoothstep(-13.,-6.,h);
      // Geometric normal from depth, turned towards the walker. The slope
      // of the map points back to the fitting, so posts and leaves take
      // light on that side only.
      vec3 eye=p-streetEye;
      vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(0.,1e-9,0.));
      if(dot(n,eye)>0.)n=-n;
      float warm=mask.r+.7*mask.g;
      vec2 px=vec2(1.2)/vec2(${width/2}.,${height/2}.);
      const vec2 both=vec2(1.,.7);
      vec2 slope=vec2(dot(texture2D(campusLight,uv+vec2(px.x,0.)).rg,both),
        dot(texture2D(campusLight,uv+vec2(0.,px.y)).rg,both))-warm;
      vec3 toLamp=normalize(vec3(slope.x*19.,clamp(.35-h,-2.6,4.6),slope.y*19.));
      float facing=.34+.92*max(0.,dot(n,toLamp))+.16*max(0.,-n.y);
      // At an edge the two neighbours lie on different surfaces.
      facing=mix(facing,.46,max(smoothstep(.01,.03,length(fwidth(p))/z-.002),smoothstep(45.,95.,z)));
      vec3 spill=mask.r*vec3(1.,.68,.40)+mask.g*vec3(.24,.32,.4)/(1.+lum*lum*600.);
      // Divide the blue of the night sky out of the surface before the
      // lamp colour goes on. Keep the hue, compress only its brightness.
      // Ceilings see the pale floor, not the lamp.
      vec3 bounce=c*mix(vec3(1.16,1.,.68),vec3(1.09,1.,.9),smoothstep(.3,.9,-n.y))*(3.7/sqrt(lum+.006));
      vec3 add=air*campusNight*gain*facing*spill*bounce*(1.-smoothstep(.15,.68,lum));
      c+=add/(1.+1.5*dot(add,vec3(.3,.6,.1)));
      // Glazed tile carries a soft image of the lamps overhead. Trace the
      // mirrored ray up to their height and read the same map there.
      if(n.y>.94&&h<-.8&&z<60.){
        vec3 r=normalize(eye);
        float grazing=1.+r.y;
        r.y=-r.y;
        vec2 q=r.xz*(min(-h/max(r.y,.06),26.)/vec2(${width/2}.,${height/2}.));
        // Worn tile spreads a lamp along the line of sight. One sample
        // would squeeze the whole pool into a thin bar across the square.
        float s=0.;
        for(int i=0;i<4;i++){
          float a=texture2D(campusLight,uv+q*(.5+.3*float(i))).r;
          s+=.25*a*a*a;
        }
        float turf=smoothstep(.0,.35,(c.g-max(c.r,c.b))/(lum+.004));
        float glaze=(.05+.62*grazing*grazing*grazing)*(.25+.75*smoothstep(.015,.06,lum))*(1.-turf);
        c+=2.*air*campusNight*(1.-smoothstep(30.,60.,z))*glaze*s*vec3(1.,.68,.37);
      }
    }
    return c;
  }
`;
