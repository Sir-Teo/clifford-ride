// The empty apron retains the footprint of the earlier station. See
// docs/oldyard.md. Draw into the existing sheet at its native resolution.
import {gardenAxis} from './oldyard-west.js';
import {platforms,gallery,galleryWidth,frame} from './oldyard-site.js';

export function pierGrid(a,b){
  const {L}=frame(a,b),n=Math.round((L-7.3)/8.35);
  return {n,step:(L-7.3)/n};
}

export function apronWear(g,random){
  // The public approach has a segmented rectangular utility cover.
  g.save();g.translate(246.1,-919.5);g.rotate(.13);
  g.fillStyle='#534f48';g.fillRect(-1.77,-.61,3.54,1.22);
  for(let j=0;j<7;j++){
    g.fillStyle=j%2?'#898477':'#90897f';
    g.fillRect(-1.66+j*.479,-.505,.417,1.01);
  }
  g.restore();
  const {L,yaw}=frame(...gardenAxis);
  g.save();g.translate(...gardenAxis[0]);g.rotate(-yaw);
  for(let i=0;i<7;i++){
    const d=i*.21;
    g.fillStyle='#312e2912';g.fillRect(-d,-2.94-d,L+2*d,5.88+2*d);
  }
  for(const v of [-2.34,2.34]){
    for(const u of [1.23,L/2-5.95,L/2+5.95,L-1.24]){
      for(let j=0;j<6;j++){
        const r=.47+j*.127;
        g.fillStyle='#302e2a22';g.fillRect(u-r,v-r,2*r,2*r);
      }
    }
  }
  g.restore();
  // Concrete repairs, expansion joints and a few overlapping tyre arcs.
  // Avoid subpixel lines disappearing in the compact sheet.
  for(const [x,z,r,start,turn] of [[271,-931,11,.62,1.17],[283,-907,13,3.15,1.3],
    [365,-935,10,.17,1.24],[346,-955,12,1.38,1.34],[303,-918,8,1.7,1.37]]){
    for(const wheel of [0,1.86])for(let j=0;j<7;j++){
      g.strokeStyle='#4039330a';
      g.lineWidth=.22+random()*.22;
      g.beginPath();
      g.arc(x,z,r+wheel+random()*.76,start+random()*.16,start+turn-random()*.23);
      g.stroke();
    }
  }
  for(const [i,[a,b,w]] of platforms.entries()){
    const {L,yaw}=frame(a,b),{n,step}=pierGrid(a,b);
    g.save();g.translate(...a);g.rotate(-yaw);
    // Soft occlusion under the walkways, strongest at pier feet. Dynamic
    // shadows in the full profile still move with the sun.
    for(let j=0;j<8;j++){
      const f=j*.27;
      g.fillStyle='#3633300f';
      g.fillRect(-f,-w/2-f,L+f*2,w+2*f);
    }
    for(let k=0;k<=n;k++){
      const u=1.42+k*step;
      for(const v of i?[.53-w/2,w/2-.53]:[2.225]){
        for(let j=0;j<6;j++){
          const r=.49+j*.148;
          g.fillStyle='#362f2925';
          g.fillRect(u-r,v-r,2*r,2*r);
        }
      }
    }
    // The lane between the southern rows has diagonal traces. Old
    // wheel lines run in parallel pairs to the open ends of the stalls.
    if(i===1){
      g.strokeStyle='#524b420b';
      for(let k=0;k<18;k++){
        const u=8.8+k*4.78;
        for(const side of [-1,1])for(const wheel of [0,1.87])for(let j=0;j<3;j++){
          const v=side>0?3.5:19.3,d=wheel+random()*.32;
          g.lineWidth=.28+random()*.15;
          g.beginPath();g.moveTo(u+d,v);
          g.lineTo(u+3.89+d,v+side*4.8);g.stroke();
        }
      }
    }
    g.restore();
  }
}

// Preserve fine pavement detail at riding height even on the 465 px
// compact sheet. Keep the slab divisions aligned to the painted patches.
const grain=`
float yardHash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float yardNoise(vec2 p){
  vec2 s=floor(p),f=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(yardHash(s),yardHash(s+vec2(1.,0.)),f.x),
    mix(yardHash(s+vec2(0.,1.)),yardHash(s+vec2(1.)),f.x),f.y);
}
`;
const slab=`
{
  vec2 p=apronPoint-vec2(264.,-934.5);
  p=mat2(.97205,.23479,-.23479,.97205)*p;
  vec2 aa=clamp(fwidth(p),.002,.42);
  float closeUp=1.-smoothstep(.035,.17,max(aa.x,aa.y));
  float aggregate=(yardNoise(p*28.)-.5)*closeUp;
  float wear=yardNoise(p*2.);
  vec2 spacing=vec2(5.,4.);
  vec2 seam=abs(mod(p+spacing*.5+aggregate*.011,spacing)-spacing*.5);
  vec2 groove=1.-smoothstep(vec2(0.),aa+.033,seam);
  float joint=max(groove.x*.037/(aa.x+.035),groove.y*.037/(aa.y+.035));
  float weather=.855+.17*aggregate+.158*(wear-.5)+.136*(yardNoise(p*.45)-.5);
  diffuseColor.rgb*=weather*(1.-joint*.55);
  // The zebra lies inside the opening between the two disc signs.
  vec2 road=apronPoint-vec2(263.565,-923.);
  vec2 band=mat2(.09457,-.99552,.99552,.09457)*road;
  vec2 width=max(fwidth(band),vec2(.013));
  if(abs(band.x)<5.1&&abs(band.y-1.8)<1.55){
    float stripe=1.-smoothstep(.185-width.x*.5,.185+width.x*.5,abs(mod(band.x+.39,.78)-.39));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.624,.607,.556),stripe*(.51+.37*wear+.18*aggregate));
  }
}
`;

// The underside fixtures are 4–8 metres above the hardstanding. A small
// bank of broad overlapping washes follows the exact sloping row axes.
// One patch material covers the whole apron in either graphics profile.
export function apronLight(mesh,mats){
  const m=mesh.material,prepare=m.onBeforeCompile,key=m.customProgramCacheKey();
  const spans=[...platforms,...gallery.slice(1).map((b,i)=>[gallery[i],b,galleryWidth])];
  spans.push([...gardenAxis,5.85]);
  const fields=spans.map(([a,b,w],i)=>{
    const {L,c,s}=frame(a,b);
    const {step}=pierGrid(a,b);
    const entrance=a===gardenAxis[0];
    const pitch=entrance?3.88:i<3?step:L/Math.ceil(L/8.1);
    const start=entrance?L/2-pitch:i<3?1.42+.5*pitch:.44*pitch+.74;
    return `{
      vec2 q=apronPoint-vec2(${a[0]},${a[1]});
      vec2 uv=vec2(dot(q,vec2(${c},${s})),dot(q,vec2(${-s},${c})));
      float k=clamp(floor((uv.x-${start})/${pitch}+.5),0.,${entrance?2:Math.floor((L-start)/pitch)}.);
      float dx=uv.x-${start}-k*${pitch};
      float dz=max(0.,abs(uv.y)-${w/2-1.02});
      float edge=1.-smoothstep(0.,3.5,max(-uv.x,uv.x-${L}));
      amount+=edge*(.22+.78*exp(-.122*dx*dx))*exp(-.13*dz*dz);
    }`;
  }).join('\n');
  m.onBeforeCompile=s=>{
    prepare(s);
    s.uniforms.yardGlow={get value(){return mats.yardLamp.emissiveIntensity}};
    s.vertexShader='varying vec2 apronPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\napronPoint=position.xz;');
    s.fragmentShader='varying vec2 apronPoint;uniform float yardGlow;\n'+grain+s.fragmentShader
      .replace('#include <map_fragment>','#include <map_fragment>\n'+slab).replace(
      '#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(yardGlow>.06){
        float amount=0.;
        ${fields}
        totalEmissiveRadiance+=vec3(1.,.69,.38)*diffuseColor.rgb*min(1.,amount)*yardGlow*.28;
      }`);
  };
  m.customProgramCacheKey=()=>key+'-old-yard';
}
