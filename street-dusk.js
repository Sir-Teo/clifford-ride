// Low sun and lamplight on 学院路. The sky, the crowns, the air and the
// concrete all take their colour from here. See docs/xueyuan-dusk.md.
import * as T from './lib/three.module.min.js';
import {releasePixels} from './texture-copies.js';

// 0 away from sunset, 1 in the last light. Shared by the crowns, their
// shadows and the street surfaces.
export const lowSun={value:0};

// ---- night sky. Panyu lies south of the city, so its glow is strongest
// to the north (-z) and falls off a few degrees above the rooftops.
export const nightSky=`
  vec3 nightSky(vec3 c,vec3 v,vec3 moonDir){
    float y=max(v.y,0.);
    float north=.5-.5*v.z/max(.001,length(v.xz));
    float city=exp(-y*7.5)*(.35+.65*north*north)+.24*exp(-y*2.1);
    c+=vec3(.105,.074,.046)*city;
    // One candidate per cell. The Jacobian turns the offset into pixels,
    // so stars stay round and about a pixel wide at any zoom.
    if(v.y>.03){
      vec2 q=v.xz/(v.y+.35)*46.,id=floor(q),at=fract(q)-.5;
      mat2 J=mat2(dFdx(q),dFdy(q));
      float det=abs(J[0][0]*J[1][1]-J[1][0]*J[0][1]);
      float pick=h(id+7.);
      if(det>1e-9&&pick>.895){
        vec2 p=inverse(J)*(at-.64*(vec2(h(id+3.),h(id+11.))-.5));
        float mag=h(id+19.),bright=.035+1.25*pow(mag,10.);
        float size=.62+.34*pow(mag,9.);
        vec3 tint=mix(vec3(1.,.82,.64),vec3(.76,.86,1.),h(id+5.));
        float twinkle=1.-.16*(.5+.5*sin(tm*(1.1+mag)+pick*90.))*(1.-y);
        c+=tint*bright*twinkle*exp(-dot(p,p)/(size*size))*smoothstep(.05,.5,y);
      }
    }
    // A gibbous moon a little over half a degree across.
    float m=dot(v,moonDir);
    c+=vec3(.16,.19,.25)*(pow(max(m,0.),1800.)*.55+pow(max(m,0.),90.)*.07);
    if(m>.99996){
      vec3 e=normalize(cross(vec3(0.,1.,0.),moonDir)),n=cross(moonDir,e);
      vec2 p=vec2(dot(v,e),dot(v,n))/.0068;
      float r=dot(p,p),edge=max(fwidth(length(p)),.02);
      float disc=1.-smoothstep(1.-edge,1.+edge,length(p));
      float maria=.72+.42*fb(p*1.9+4.);
      // The sun has set in the west, to the right of a viewer facing it.
      float lit=smoothstep(-.10,.34,p.x*.77-p.y*.36+.62*sqrt(max(0.,1.-r)));
      c=mix(c,vec3(1.,.95,.86)*(.05+1.75*lit*maria),disc);
    }
    return c;
  }`;

// Around sunset the photographed sky needs a direction. Warm the side
// of the sun and the undersides of the cloud, and cool the side opposite.
export const duskSky=`
  vec3 duskSky(vec3 e,vec3 v,vec3 sunDir){
    float y=max(v.y,0.);
    float side=.5+.5*dot(v.xz,sunDir.xz)/max(.001,length(v.xz)*length(sunDir.xz));
    float l=dot(e,vec3(.3,.59,.11)),low=exp(-y*3.4),cloud=smoothstep(.16,.8,l);
    vec3 warm=mix(vec3(1.06,.80,.84),vec3(1.27,.80,.52),side);
    e=max(mix(vec3(l),e,1.45),vec3(0.));
    return e*mix(vec3(.84,.94,1.10),warm,clamp(low*(.45+.55*side)+.50*cloud,0.,1.));
  }`;

// ---- leaves. A lit blade passes yellow green towards the viewer. Part of
// that light has already crossed the crown, so do not cut it to zero in
// the crown's own shadow.
export const leafGlow=`
  // Keep leaf colour within a metre or two of a lamp.
  reflectedLight.directDiffuse=min(reflectedLight.directDiffuse,vec3(.62));
  #if NUM_DIR_LIGHTS > 0
  if(lowSun>0.){
    vec3 source=directionalLights[0].color;
    float through=max(0.,dot(-geometryViewDir,directionalLights[0].direction));
    float open=directLight.color.r/max(.001,source.r);
    float lobe=.10+.34*through*through+.98*pow(through,7.);
    // Petals and red foliage are thicker and stay close to their own colour.
    float green=smoothstep(.45,.95,diffuseColor.g/max(.004,diffuseColor.r));
    vec3 glow=source*pow(diffuseColor.rgb,vec3(.84))*vec3(1.16,.87,.25)*
      lobe*(.13+.87*open)*(.15+.85*green);
    reflectedLight.directDiffuse+=lowSun*(1.-.35*sheer)*glow/(1.+.45*glow.r);
  }
  #endif`;

// Low sun comes through the gaps between leaves as soft ovals. A caster
// made of solid cards closes them after two or three layers. Open round
// holes in the shadow only. Nothing changes at the two higher lights.
export function lacyShadow(leaf){
  const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leaf.map,
    alphaTest:leaf.alphaTest,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.lowSun=lowSun;
    s.fragmentShader='uniform float lowSun;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      if(lowSun>0.){
        vec2 q=vMapUv*9.,cell=floor(q);
        float r=fract(sin(dot(cell,vec2(12.99,78.23)))*43758.5);
        if(length(fract(q)-.5)<lowSun*(.47+.18*r))discard;
      }`);
  };
  m.customProgramCacheKey=()=>'leaf-lace';
  return m;
}

// ---- air. Follow each view ray through the sun's own shadow map, so a
// bar hangs in the gap that lights the road below it.
const reach=78;
export const airMarch=`
  uniform sampler2D dep,shade;
  uniform bool plainDepth;
  uniform vec2 nf,tn;
  uniform mat4 shadeAt;
  uniform mat3 toW;
  uniform vec3 eye;
  float seen(vec3 p){
    vec3 q=(shadeAt*vec4(p,1.)).xyz;
    if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return .5;
    // The shadow is a depth texture, or packed colour where that is refused.
    vec4 s=texture2D(shade,q.xy);
    float d=plainDepth?s.r:dot(s,vec4(.99609375,.00389099121,.0000151991844,0.));
    return step(q.z,d+.0006);
  }
  void main(){
    float z=nf.x*nf.y/(nf.y-texture2D(dep,u).r*(nf.y-nf.x));
    vec3 ray=toW*vec3((u*2.-1.)*tn,-1.);
    float end=min(z,${reach}.);
    // A 4 by 4 pattern, averaged exactly by four bilinear taps later.
    ivec2 k=ivec2(gl_FragCoord.xy)&3;
    int b=((k.x^k.y)&1)*8+(k.y&1)*4+(((k.x^k.y)>>1)&1)*2+((k.y>>1)&1);
    float jitter=(float(b)+.5)/16.,sum=0.,all=0.;
    for(int i=0;i<STEPS;i++){
      float a=(float(i)+jitter)/float(STEPS),t=end*a*sqrt(a);
      vec3 p=eye+ray*t;
      float w=exp(-max(p.y-eye.y+1.2,0.)*.11);
      sum+=w*seen(p);all+=w;
    }
    gl_FragColor=vec4(sum/all,0.,0.,1.);
  }`;

export const airLight=`
  uniform float duskAir;
  uniform sampler2D shafts;
  vec3 duskHaze(vec3 c,float z,float m,float lift){
    vec2 d=1./vec2(textureSize(shafts,0));
    float seen=.25*(texture2D(shafts,u+d).r+texture2D(shafts,u-d).r+
      texture2D(shafts,u+vec2(d.x,-d.y)).r+texture2D(shafts,u+vec2(-d.x,d.y)).r);
    float path=1.-exp(-max(min(z,150.)-1.5,0.)*.019);
    path/=1.+5.*max(lift,0.);
    float m2=m*m,m4=m2*m2,m8=m4*m4;
    float phase=.12+.26*m2*m+.62*m8*m8+.9*pow(m,90.);
    vec3 gold=mix(vec3(1.,.66,.40),vec3(1.,.73,.38),m4);
    // Shaded air keeps a trace of blue, which sets the bars apart.
    c=mix(c,vec3(.20,.225,.29),.10*path*(1.-seen)*duskAir);
    return c+gold*duskAir*path*phase*seen*(.35+.9*seen);
  }`;

// ---- lamps. The pool map that covers the estate has a texel every 2.4 m.
// Along 学院路 the lenses stand among the crowns, so trace each ground
// sample to its lenses at half a metre and take out what the leaves stop.
export const strip={x:221,z:-604,w:36,d:984};
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z);
  let a=x-i,b=z-j;
  a=a*a*(3-2*a);b=b*b*(3-2*b);
  return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// Share of a lens's light left after the crowns on the way to the ground.
// Crowns are flattened balls fitted to the models in street-trees.js.
export function throughCrowns(lens,x,z,crowns){
  let depth=0,px=0,pz=0;
  for(const c of crowns){
    const r=3.5*c.s,half=2.2*c.s,cy=c.y+5.7*c.s;
    const ax=(lens.x-c.x)/r,ay=(lens.y-cy)/half,az=(lens.z-c.z)/r;
    const dx=(x-lens.x)/r,dy=(lens.ground-lens.y)/half,dz=(z-lens.z)/r;
    const A=dx*dx+dy*dy+dz*dz,B=ax*dx+ay*dy+az*dz,C=ax*ax+ay*ay+az*az-1;
    const disc=B*B-A*C;
    if(disc<=0)continue;
    const q=Math.sqrt(disc),t0=Math.max(0,(-B-q)/A),t1=Math.min(1,(-B+q)/A);
    if(t1<=t0)continue;
    const t=(t0+t1)/2;
    depth+=(t1-t0)*Math.hypot(x-lens.x,lens.y-lens.ground,z-lens.z);
    px=lens.x+(x-lens.x)*t;pz=lens.z+(z-lens.z)*t;
  }
  if(!depth)return 1;
  const clump=noise(px*2.3,pz*2.3)*.62+noise(px*5.7+9,pz*5.7)*.38;
  return Math.exp(-depth*(.07+.8*smooth((clump-.3)/.42)));
}

export function bakeStrip(lamps,trees,ground,step=.5){
  const width=Math.round(strip.w/step),rows=Math.round(strip.d/step);
  const data=new Uint8Array(width*rows);
  const near=trees.filter(t=>t.s>.3&&t.x>strip.x-4&&t.x<strip.x+strip.w+4&&t.z>strip.z-5&&t.z<strip.z+strip.d+5);
  for(const p of lamps){
    if(p.x<strip.x-8||p.x>strip.x+strip.w+8||p.z<strip.z||p.z>strip.z+strip.d)continue;
    const base=ground(p.x,p.z),h=p.h??6.45,lens={x:p.x,z:p.z,y:base+h,ground:base};
    const range=Math.min(19,h*2.9);
    const crowns=near.filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<range+3).map(t=>({x:t.x,z:t.z,s:t.s,y:t.y??ground(t.x,t.z)}));
    const a=Math.max(0,Math.floor((p.x-range-strip.x)/step)),b=Math.min(width-1,Math.ceil((p.x+range-strip.x)/step));
    const c=Math.max(0,Math.floor((p.z-range-strip.z)/step)),d=Math.min(rows-1,Math.ceil((p.z+range-strip.z)/step));
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
      const x=strip.x+(i+.5)*step,z=strip.z+(j+.5)*step;
      // A street optic throws further along the kerb than across it.
      const r=Math.hypot((x-p.x)*1.12,(z-p.z)*.78);
      if(r>=range*.9)continue;
      const cos=h/Math.hypot(h,r);
      const light=cos**3.1*smooth((range*.9-r)/(range*.7))*throughCrowns(lens,x,z,crowns);
      const k=j*width+i;
      data[k]=Math.min(255,data[k]+Math.round(235*light*(p.gain??1)));
    }
  }
  return {data,width,rows};
}

export function stripTexture({data,width,rows}){
  const t=new T.DataTexture(data,width,rows,T.RedFormat);
  t.magFilter=t.minFilter=T.LinearFilter;
  t.unpackAlignment=1;
  t.onUpdate=releasePixels;
  t.needsUpdate=true;
  return t;
}

// Glow in the damp air about a lens, in one draw for the whole estate.
// Quads beyond 420 m collapse before rasterisation.
export function lampHalos(scene,lenses,ground){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  const at=new Float32Array(lenses.length*3);
  lenses.forEach(({x,z,base},i)=>at.set([x,(base??ground(x,z))+6.46,z],i*3));
  const points=new T.InstancedBufferAttribute(at,3);
  points.onUpload(function(){this.array=null});
  g.setAttribute('at',points);
  g.instanceCount=lenses.length;
  const level={value:0},damp={value:0};
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:{level,damp},transparent:true,depthWrite:false,blending:T.CustomBlending,
    // Destination alpha marks wet and lake pixels for the final pass.
    blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    vertexShader:`
      attribute vec3 at;
      uniform float level,damp;
      varying vec2 p;
      varying float power;
      void main(){
        vec4 view=viewMatrix*vec4(at,1.);
        float far=-view.z;
        p=position.xy*(3.6+2.*damp);
        power=level*(1.-smoothstep(260.,420.,far))*smoothstep(.5,3.,far);
        view.xy+=p;
        // Clear the fitting and the nearest leaves.
        view.z+=.22;
        gl_Position=power>0.&&far>.5?projectionMatrix*view:vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      uniform float damp;
      varying vec2 p;
      varying float power;
      void main(){
        float r=length(p),outer=3.6+2.*damp;
        if(r>outer)discard;
        float edge=1.-r/outer;
        // The housing cuts light above the lens.
        float down=.42+.58*smoothstep(.55,-.9,p.y/(r+.25));
        float glow=.030/(r+.10)*down+.55*exp(-r*r*16.);
        gl_FragColor=vec4(vec3(1.,.67,.36)*power*glow*edge*edge*(1.+.7*damp),0.);
      }`
  }));
  mesh.name='Lamp glow';
  mesh.frustumCulled=false;
  mesh.matrixAutoUpdate=false;
  mesh.visible=false;
  mesh.renderOrder=1100;
  scene.add(mesh);
  return {mesh,setLevel(v){level.value=v;mesh.visible=v>.2},damp(v){damp.value=v}};
}
