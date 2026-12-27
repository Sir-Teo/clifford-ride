// The empty apron retains the footprint of the earlier station. See
// docs/oldyard.md. Draw into the existing sheet at its native resolution.
import {platforms,gallery,galleryWidth,frame} from './oldyard-site.js';

export function pierGrid(a,b){
  const {L}=frame(a,b),n=Math.round((L-7.3)/8.35);
  return {n,step:(L-7.3)/n};
}

export function apronWear(g,random){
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

// The underside fixtures are 6–8 metres above the hardstanding. A small
// bank of broad overlapping washes follows the exact sloping row axes.
// One patch material covers the whole apron in either graphics profile.
export function apronLight(mesh,mats){
  const m=mesh.material,prepare=m.onBeforeCompile,key=m.customProgramCacheKey();
  const spans=[...platforms,...gallery.slice(1).map((b,i)=>[gallery[i],b,galleryWidth])];
  const fields=spans.map(([a,b,w],i)=>{
    const {L,c,s}=frame(a,b);
    const {step}=pierGrid(a,b);
    const pitch=i<3?step:L/Math.ceil(L/8.1);
    const start=i<3?1.42+.5*pitch:.44*pitch+.74;
    return `{
      vec2 q=apronPoint-vec2(${a[0]},${a[1]});
      vec2 uv=vec2(dot(q,vec2(${c},${s})),dot(q,vec2(${-s},${c})));
      float k=clamp(floor((uv.x-${start})/${pitch}+.5),0.,${Math.floor((L-start)/pitch)}.);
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
    s.fragmentShader='varying vec2 apronPoint;uniform float yardGlow;\n'+s.fragmentShader.replace(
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
