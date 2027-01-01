// Water and pool-edge masonry for the lower courtyard. Positions inferred
// from the 2022 and 2025 Wayback frames, see docs/water-club.md.
import {canalBank} from './club-canal.js';
import * as T from './lib/three.module.min.js';

const tau=2*Math.PI;
export const waterTime={value:0};
export const laps=(x,z,r,n=48)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*tau/n)*r,z+Math.sin(i*tau/n)*r]);
const smooth=p=>new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),true)
  .getPoints(p.length*6).slice(0,-1).map(v=>[v.x,v.z]);
// One continuous boundary. The narrow waist separates the pale shallows
// from the darker rounded end. It does not divide the water into two meshes.
export const lagoon=smooth([
  [697.9,-809.2],[695.7,-819.3],[700.3,-823.85],[708,-824.58],
  [715.64,-820.43],[721.43,-818.93],[730.88,-821.1],[738.2,-819.5],
  [742.35,-814.75],[742.31,-808.48],[739.18,-803.35],[734.9,-801.77],
  [729,-802.90],[726.18,-802.95],[724.87,-801.07],[724.25,-797.57],
  [722.75,-792.4],[718.1,-788.84],[710.36,-788.13],[701.44,-788.79],
  [696.33,-793.09],[696.46,-800.75]]);
export const canal=smooth([
  [751.6,-811.9],[754.7,-817.85],[762.7,-819.02],[771.84,-820.91],
  [775.56,-816.13],[774.24,-812.73],[778.83,-805.04],[778.01,-798.59],
  [774.91,-790.13],[774.62,-778.84],[769.8,-773.8],[763.45,-778.12],
  [760.86,-785.91],[755.8,-790.35],[754.2,-797.18],[750.32,-804.83]]);
export const gardenDeck=[[676.56,-844.48],[731.16,-844.81],[731.2,-858.3],[768,-847],[788,-807],
  [778.6,-778],[769.5,-765],[743.3,-781.3],[696,-781.3],[695.98,-773.32],[676.9,-773.2]];
export const channelDeck=[[744,-827],[772,-828],[786,-803],[776,-774],[769,-769],[746,-783],[747,-803]];
export const walkTop=38.48;
export const upperWalk=[[682,-841],[731,-841],[731,-860.7],[770.6,-845.9],[780.2,-825.6],[789,-811.52],
  [781.28,-805.22],[773,-821.99],[755.24,-819.11],[742.51,-831],[682,-831]];
export const lowerWalk=[[696,-783.5],[742,-783.5],[767.4,-765],[758.8,-757.2],[735.5,-773.8],[696,-773.8]];

export function surface({buf,lin},mat,p,y,c,holes=[],scale=3){
  const b=buf(mat,...p[0]),start=b.nv;
  const vec=v=>v.map(([x,z])=>new T.Vector2(x,z));
  const idx=T.ShapeUtils.triangulateShape(vec(p),holes.map(vec));
  for(const [x,z] of [p,...holes].flat())
    b.v(x,typeof y==='function'?y(x,z):y,z,0,1,0,(x-700)/scale,(z+800)/scale,...lin(c));
  for(const [a,u,v] of idx)b.tri(start+a,start+v,start+u);
}
export function strip({buf,lin},mat,p,lo,hi,c,closed=true){
  const b=buf(mat,...p[0]),color=lin(c);
  for(let i=0;i<p.length-(closed?0:1);i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
    b.quad([x,lo,z],[x,hi,z],[X,hi,Z],[X,lo,Z],[(Z-z)/L,0,(x-X)/L],
      [[0,0],[0,(hi-lo)/3],[L/3,(hi-lo)/3],[L/3,0]],color);
  }
}
function expanded(poly,r){
  return poly.map(([x,z],i)=>{
    const [a,b]=poly[(i+poly.length-1)%poly.length],[u,v]=poly[(i+1)%poly.length];
    const f=r/Math.hypot(u-a,v-b);
    return [x+(v-b)*f,z-(u-a)*f];
  });
}

// A tileable caustic field in R and two slopes in GB. Generate it once,
// then advect two scales in opposite directions on the GPU. Mip filtering
// fades the small ripples at aerial scale and during oblique views.
let field;
export function poolField(){
  if(field)return field;
  const n=256,pixels=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=tau*i/n,z=tau*j/n,k=(j*n+i)*4;
    const a=4*x+.78*Math.sin(z*5+x)+.28*Math.cos(x*9-z*7);
    const b=5*z+.74*Math.sin(x*4-z*2)+.3*Math.cos(10*z-5*x);
    const v=Math.cos(a)+Math.cos(b)+.36*Math.sin(2*a-b)+.26*Math.cos(b*2+a);
    pixels[k]=Math.round(250/(1+39*v*v));
    pixels[k+1]=127+65*Math.sin(a)+28*Math.cos(b*2)+19*Math.sin(2*a-b);
    pixels[k+2]=127+74*Math.sin(b)+31*Math.cos(a+b)+19*Math.cos(a);
    pixels[k+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  field=map;
  return map;
}

export function poolMaterial(){
  const map=poolField();
  const m=new T.MeshStandardMaterial({map,vertexColors:true,emissive:0xffffff,emissiveIntensity:0,roughness:.22,metalness:.035,envMapIntensity:1.12});
  m.onBeforeCompile=s=>{
    s.uniforms.poolTime=waterTime;
    s.fragmentShader='uniform float poolTime;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 p=vMapUv;
        vec4 swell=texture2D(map,p*.67+vec2(.019,.009)*poolTime);
        vec4 wave=texture2D(map,mat2(.83,-.56,.56,.83)*p +.072*swell.gb-vec2(.026,.017)*poolTime);
        vec2 slope=wave.gb+.72*swell.gb-.86;
        vec2 tile=p*20.+slope*.19;
        vec2 edge=abs(fract(tile)-.5);
        float grout=smoothstep(.421,.5,max(edge.x,edge.y))*(1.-smoothstep(.2,.86,length(fwidth(tile))));
        float deep=smoothstep(2.4,6.55,p.x+wave.r*.12+slope.x*.24);
        float bright=.83+.32*swell.r+.32*wave.r+.16*slope.y-grout*.11;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.46,.46,.8),deep)*bright;
        // Shadow at the submerged feet. p is in 4 m tiles relative to
        // (700,-800). Use a refracted position to soften contact edges.
        vec2 q=p*4.+slope*.106;
        float foot=min(length(q-vec2(3.,-10.))-1.05,
                       min(length(q-vec2(8.3,7.4))-2.35,length(q-vec2(19.5,-.4))-1.32));
        foot=min(foot,min(length(q-vec2(.3,8.02))-1.76,length(q-vec2(.35,-19.45))-1.53));
        foot=min(foot,length(q-vec2(31.48,-18.58))-1.32);
        diffuseColor.rgb*=.52+.48*smoothstep(-.26,.75,foot);
        // Disturb the water at the two beaks' ballistic landing points
        // and the slide runouts. Suppress fine rings on small screens.
        vec2 d=q-vec2(.878,-7.41);
        vec2 e=q-vec2(2.107,-5.91);
        vec2 f=q-vec2(24.64,-5.24);
        vec2 g=q-vec2(4.31,.70);
        vec2 hit=dot(d,d)<dot(e,e)?d:e;
        if(dot(f,f)*.39<dot(hit,hit))hit=f*.62;
        if(dot(g,g)<dot(hit,hit))hit=g;
        float r=length(hit);
        float phase=r*21.-poolTime*10.+wave.r*.61;
        float activity=(1.-smoothstep(.21,1.12,r))*(1.-smoothstep(.064,.21,length(fwidth(q))));
        float foam=activity*mix(.72+.27*wave.r,.49*pow(.5+.5*sin(phase),4.),smoothstep(.07,.32,r));
        // Break up the reflected sky around each impact.
        diffuseColor.rgb*=1.-.31*activity*smoothstep(.15,.6,swell.r+.3*slope.x);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,1.,.99),foam);
        slope+=hit*activity*cos(phase)*1.51;
      `).replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        // q is in metres relative to (700,-800). Tint only the canal.
        // A soft, distorted image of the lit edge without a second pass.
        vec3 light=vec3(0.);
        if(q.x>48.){
          float bank=55.15+.24*(q.y-8.)+5.9*smoothstep(8.,14.,q.y);
          float dx=max(0.,q.x-bank+.48*slope.x);
          float blue=smoothstep(12.8,14.,q.y);
          float bulbs=pow(.5+.5*cos(2.4*q.y+2.1*slope.y),3.);
          float shimmer=(.045+.39*wave.r+.69*swell.r)*exp(-1.25*dx);
          light=vec3(.002,.01,.032)*bright+
            mix(vec3(1.,.65,.22),vec3(.012,.16,1.)*(.13+bulbs),blue)*shimmer;
        }
        totalEmissiveRadiance*=light;
      `).replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*.19);
      `);
  };
  m.customProgramCacheKey=()=>'club-pool-water';
  return m;
}
// Use shorter lists only for the outside of the coping and the dry
// steps. Keep the water, inner wall, deck cutout and barriers identical.
// At most four chords may merge, within 11 cm of the original bank.
// The lit promenade needs all samples to match its LEDs and landings.
function compactRim(p){
  const keep=[];
  for(let i=0;i<p.length;){
    keep.push(i);
    const [x,z]=p[i];
    let j=i+1;
    extend:while(j<p.length&&j<i+4){
      if(p===canal&&j>=65&&j<=91)break;
      const [a,b]=p[(j+1)%p.length],dx=a-x,dz=b-z;
      for(let k=i+1;k<=j;k++){
        const [u,v]=p[k];
        if(Math.abs((u-x)*dz-(v-z)*dx)>.11*Math.hypot(dx,dz))break extend;
      }
      j++;
    }
    i=j;
  }
  return keep;
}

export function waterCourt(env){
  const {mats,walls}=env;
  mats.clubWater??=poolMaterial();
  env.night?.push([mats.clubWater,1]);
  canalBank(env,{canal,expanded,surface,strip});
  // Two separate water levels. The second canal adjoins Tower 1 on
  // higher ground. Continue the low deck underneath its raised plinth.
  for(const [i,[outer,inner,y]] of [[gardenDeck,lagoon,33.26],[channelDeck,canal,33.64]].entries()){
    const keep=env.compact&&compactRim(inner);
    const edgeAt=r=>{
      const edge=expanded(inner,r);
      return keep?keep.map(j=>edge[j]):edge;
    };
    const lip=edgeAt(.36);
    surface(env,i?'canalStone':'plain',outer,y,i?'#dccfbc':'#eddcc1',[inner],2.6);
    strip(env,'plain',outer,i?32.03:31.7,y,'#c6baa2');
    surface(env,'clubWater',inner,y-(i?.04:.09),i?'#1689a3':'#22c5e5',[],4);
    surface(env,'white',lip,y+.036,i?'#494f54':'#f1efdf',[inner]);
    strip(env,'plain',inner,y-.16,y+.036,i?'#324048':'#bfdacb');
    strip(env,'plain',lip,y-.012,y+.036,'#958b79');
    if(i)for(let j=1;j<4;j++){
      const a=edgeAt(.33+j*.29),b=edgeAt(.33+(j-1)*.29);
      surface(env,'canalStone',a,y+.035+j*.135,'#505557',[b]);
      strip(env,'plain',b,y+.025+(j-1)*.135,y+.035+j*.135,'#30373b');
      if(j===3)strip(env,'plain',a,y,y+.035+j*.135,'#424b4d');
    }
    // Keep the abrupt outer change of grade solid as well as the
    // coping. Neither court has a mapped ramp from a rideable street.
    for(const edge of [inner,outer])
      edge.forEach((p,j)=>walls.push([...p,...edge[(j+1)%edge.length]]));
  }
}
