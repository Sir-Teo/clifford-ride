// A small recirculating fountain at 祈福护老公寓. The nozzle spacing and
// spray heights are estimates. UV coordinates on the water are in metres.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {poolField,waterTime} from './club-water.js';

const TAU=2*Math.PI;
export const nozzles=6,spacing=.836;
function water(){
  const m=new MeshStandardMaterial({
    map:poolField(),roughness:.112,metalness:.26,envMapIntensity:1.35,vertexColors:true
  });
  m.onBeforeCompile=s=>{
    s.uniforms.jetTime=waterTime;
    s.fragmentShader='uniform float jetTime;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 p=vMapUv*vec2(1.,${spacing});
        float nearest=clamp(floor(vMapUv.y+.5),0.,${nozzles-1}.);
        vec2 q=p-vec2(0.,nearest*${spacing});
        vec4 a=texture2D(map,p*.352+vec2(.012,.009)*jetTime);
        vec4 b=texture2D(map,mat2(.72,-.48,.48,.72)*p+.054*a.gb-vec2(.015,.035)*jetTime);
        vec2 slope=b.gb+.66*a.gb-.83;
        float r=length(q);
        float phase=r*56.-jetTime*9.+nearest*1.723+.23*sin(11.*p.y)+.67*a.r;
        float sharp=1.-smoothstep(.012,.079,length(fwidth(p)));
        float ripple=(1.-smoothstep(.10,.45,r))*sharp;
        slope+=cos(phase)*ripple*q/max(.062,r)*.88;
        float foam=.54*b.r+.34*a.r;
        float fizz=(1.-smoothstep(.053,.175,r))*foam*(.81+.39*b.b);
        float crest=pow(.5+.5*sin(phase),4.);
        vec2 tile=abs(fract((p+.016*slope)*8.)-.5);
        float grout=smoothstep(.462,.5,max(tile.x,tile.y))*sharp;
        diffuseColor.rgb*=.92+.17*a.r+.19*b.r-.18*grout;
        diffuseColor.rgb+=vec3(.74,.89,.94)*(fizz+.13*crest*ripple);
      `).replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*.216);
      `);
  };
  m.customProgramCacheKey=()=>'yuzheng-water-pool';
  return m;
}

function spray(){
  const m=new MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:DoubleSide,roughness:.173,envMapIntensity:1.38});
  m.forceSinglePass=true;
  m.onBeforeCompile=s=>{
    s.uniforms.jetTime=waterTime;
    const head='uniform float jetTime; varying vec2 sprayPhase;\n';
    s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      sprayPhase=uv;
      if(uv.x>=2.){
        // Fragments of the jet follow a free trajectory back to the pool.
        float flight=.255+.235*fract(uv.x*8.651);
        float u=fract(uv.x+jetTime/flight);
        transformed.xz+=vec2(cos(uv.y),sin(uv.y))*flight*u*(.21+.28*fract(uv.y*8.3));
        transformed.y+=4.905*flight*flight*u*(1.-u);
        sprayPhase.y=sin(3.141593*u);
      }else{
        float wobble=sin(3.141593*uv.x);
        transformed.y+=.012*wobble*sin(uv.y*9.-jetTime*11.);
        transformed.xz+=.006*wobble*vec2(cos(uv.y*4.+jetTime*8.),sin(uv.y*3.+jetTime*9.));
      }
    `);
    s.fragmentShader=head+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=sprayPhase.x;
      if(u>=2.){
        diffuseColor.a=.79*sprayPhase.y;
      }else{
        float glint=.5+.33*sin(u*35.-jetTime*18.+5.*sprayPhase.y)+.17*sin(u*62.-jetTime*31.);
        diffuseColor.a=(.22+.42*glint)*(1.-smoothstep(.42,1.,u)*.73);
        diffuseColor.rgb*=.89+glint*.47;
      }
    `);
  };
  m.customProgramCacheKey=()=>'yuzheng-water-spray';
  return m;
}

export function reflectingPool({buf,mats,rng},x0,z0,x1,z1,y,x,z){
  mats.yzPool??=water();mats.yzSpray??=spray();
  const lake=buf('yzPool',x,z),b=buf('yzSpray',x,z),rnd=rng(4847);
  const corners=[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]];
  lake.quad(...corners,[0,1,0],corners.map(([X,,Z])=>[X-x,(Z-z)/spacing]),[.031,.063,.073]);
  for(let i=0;i<nozzles;i++){
    const Z=z+spacing*i;
    // Split the upwelling into uneven falling filaments. Each tube is
    // perpendicular to its own tangent, including through the apex.
    for(let j=0;j<5;j++){
      const a=j*TAU/5+i*1.28+.42*rnd(),c=Math.cos(a),s=Math.sin(a);
      const gap=.062+.086*rnd(),lift=.085+.086*rnd(),start=b.nv;
      for(let k=0;k<=10;k++){
        const u=k/10,h=.051*(1-u)+4*lift*u*(1-u),dy=4*lift*(1-2*u)-.051;
        const L=Math.hypot(gap,dy),radius=.0136-.007*u;
        for(let n=0;n<5;n++){
          const t=n*TAU/5,U=Math.cos(t),V=Math.sin(t),dx=-s*U-c*V*dy/L,dz=c*U-s*V*dy/L;
          b.v(x+c*gap*u+radius*dx,y+h+radius*V*gap/L,Z+s*gap*u+radius*dz,
            dx,V*gap/L,dz,u,a,.59,.78,.815);
          if(k){
            const p=start+(k-1)*5+n,q=start+(k-1)*5+(n+1)%5;
            b.tri(p,q,p+5,q,q+5,p+5);
          }
        }
      }
    }
    for(let j=0;j<31;j++){
      const start=b.nv,r=.0039+rnd()*.0047,phase=2+rnd(),a=rnd()*TAU;
      const ox=x+.009*Math.cos(a),oz=Z+.009*Math.sin(a);
      const add=(u,v,w)=>b.v(ox+r*u,y+r*v*1.41,oz+r*w,u,v,w,phase,a,.69,.852,.923);
      add(0,1,0);add(0,-1,0);
      for(let n=0;n<4;n++){
        add(Math.cos(n*TAU/4),0,Math.sin(n*TAU/4));
        const p=start+2+n,q=start+2+(n+1)%4;
        b.tri(start,q,p,start+1,p,q);
      }
    }
  }
}
