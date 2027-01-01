// Ground finishes at walking distance. The painted sheets hold four to
// thirty pixels a metre, so their edges and mottling turn to fog under a
// walker's feet. Resolve the grain, joints and paint in the fragment
// instead. No images, no extra triangles. See docs/school-ground.md.
import {pitchCentres,pitchHalf} from './academy-west-plan.js';

const num=n=>n.toFixed(4);
// Value noise and a cell hash. Each layer fades before its cells fall
// below a pixel, so nothing crawls as the walker moves.
const noise=`
  varying vec2 groundPoint;
  float cellHash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float soft(vec2 p){
    vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
    return mix(mix(cellHash(i),cellHash(i+vec2(1.,0.)),f.x),
      mix(cellHash(i+vec2(0.,1.)),cellHash(i+vec2(1.)),f.x),f.y);
  }
  float resolved(float cell,float pixel){return 1.-smoothstep(.3,.95,pixel/cell);}
  float paintLine(float d,float half_,float pixel){
    return clamp((half_+.5*pixel-abs(d))/pixel,0.,min(1.,2.*half_/pixel));
  }
`;
// Nearest texel with an antialiased seam between texels. Straight paint
// keeps a hard edge however close the camera comes.
const crisp=`
  #ifdef USE_MAP
  {
    vec2 size=vec2(textureSize(map,0)),t=vMapUv*size;
    vec2 wide=max(fwidth(t),vec2(1e-4));
    // Centre of the nearest texel when magnified, plain filtering beyond.
    vec2 near=(floor(t-.5)+.5+clamp((fract(t-.5)-.5)/min(wide,vec2(1.))+.5,0.,1.))/size;
    diffuseColor=vec4(diffuse,opacity)*textureGrad(map,near,dFdx(vMapUv),dFdy(vMapUv));
  }
  #endif
`;

const asphalt=`
  {
    vec2 g=groundPoint;
    vec2 w=fwidth(g);
    float px=max(w.x,w.y),close=1.-smoothstep(.02,.16,px);
    // Settle the magnified blotches into a smooth undertone.
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*textureLod(map,vMapUv,3.2).rgb,.9*close);
    vec2 q=g-vec2(257.5,-286.);
    float slab=step(9.9,q.x);
    float drift=soft(g*.83)*.55+soft(g*2.9+7.)*.3+soft(g*9.1)*.15;
    float crumb=soft(g*46.)-.5;
    // Exposed aggregate. Pale chips in the concrete, dark in the lanes.
    vec2 chip=g*mix(190.,128.,slab);
    float stone=cellHash(floor(chip))-.5;
    float shade=1.+.34*(drift-.5)+.2*crumb*resolved(.022,px)+.36*stone*resolved(.0065,px);
    shade*=1.+.45*step(.43,stone)*resolved(.0065,px);
    // Sawn joints across the concrete row, each with a worn, paler lip.
    float row=abs(fract(q.y*.25+.5)-.5)*4.;
    float cut=slab*paintLine(row,.006,w.y);
    shade*=1.+slab*.1*(1.-smoothstep(.01,.07,abs(row)))*close;
    shade*=1.-.68*cut;
    // Tar-filled cracks wander along the lanes and give out.
    float wander=(soft(vec2(g.y*.55,3.))-.5)*1.3+(soft(vec2(g.y*3.1,9.))-.5)*.24+(soft(vec2(g.y*17.,5.))-.5)*.05;
    for(int i=0;i<2;i++){
      float at=i==0?3.46:8.35;
      float live=smoothstep(.43,.5,soft(vec2(q.y*.21,float(i)*11.+2.)));
      shade*=1.-(1.-slab)*live*.55*paintLine(q.x-at-wander*(i==0?1.:-.8),.011,w.x+.3*w.y);
    }
    // Drips under the engines, on the bays the buses come back to.
    float oil=0.;
    for(int i=0;i<4;i++){
      vec2 b=vec2(11.93,i==0?13.5:i==1?29.4:i==2?45.4:68.7);
      vec2 d=(q-b)*vec2(1.25,.72);
      oil=max(oil,(1.-smoothstep(.1,1.05,length(d)))*smoothstep(.36,.72,soft(g*5.3)+.35*soft(g*23.)));
    }
    shade*=1.-.5*oil;
    diffuseColor.rgb*=shade;
    groundSheen=-.26*oil+.1*(drift-.5);
  }
`;
const turf=`
  {
    vec2 g=groundPoint,w=fwidth(g);
    float px=max(w.x,w.y);
    vec2 q=g-vec2(256.,-120.);
    vec2 half_=vec2(7.5,${num(pitchHalf)});
    float first=step(q.y,33.855);
    vec2 p=vec2(q.x-7.5,q.y-mix(${num(pitchCentres[1])},${num(pitchCentres[0])},first));
    vec2 a=abs(p);
    // The sheet supplies only the red border. Lay the mat over it.
    float mat=clamp((6.88-a.x)/w.x+.5,0.,1.)*clamp((14.-a.y)/w.y+.5,0.,1.);
    float band=step(.5,fract((p.y+14.)/5.6));
    vec3 green=mix(vec3(.0212,.127,.0648),vec3(.0247,.147,.0742),band);
    vec3 red=vec3(.418,.095,.058);
    float worn=soft(g*.9)*.6+soft(g*3.3)*.4;
    green*=.84+.34*worn;
    // Scuffed pile in the goal mouths and on the two kick-off spots.
    float tread=max(1.-smoothstep(.3,3.1,length((vec2(p.x,a.y-${num(pitchHalf)}))*vec2(.72,1.))),1.-smoothstep(.1,1.5,length(p)));
    green=mix(green,vec3(.10,.145,.072),.5*tread*smoothstep(.35,.7,soft(g*4.7)+.3*soft(g*19.)));
    // Fibres lie along the roll, with black crumb showing between them.
    vec2 pile=vec2(g.x*310.+3.*soft(g*41.),g.y*74.);
    float fibre=cellHash(floor(pile))-.5,tuft=soft(g*vec2(88.,37.))-.5;
    green*=1.+.72*fibre*resolved(.0068,px)+.36*tuft*resolved(.019,px);
    green*=1.-.55*step(.44,-fibre)*resolved(.0068,px);
    float seam=abs(fract(p.x/2.75+.5)-.5)*2.75;
    green*=1.-.26*paintLine(seam,.005,w.x);
    // The red strip is the same short pile, trodden flatter.
    red*=.8+.16*soft(g*2.2)+.2*soft(g*vec2(9.,5.))+.07*soft(g*31.);
    red*=1.+.55*fibre*resolved(.0068,px)+.34*tuft*resolved(.019,px);
    red*=1.-.45*step(.44,-fibre)*resolved(.0068,px);
    red*=1.-.3*paintLine(abs(fract(g.y/3.6)-.5)*3.6,.004,w.y)*resolved(.03,px);
    red=mix(red,vec3(.25,.17,.12),.22*smoothstep(.55,.85,soft(g*1.3+7.)));
    vec3 c=mix(red,green,mat);
    vec2 gap=vec2(6.7,${num(pitchHalf)})-a;
    float ink=0.,t=.049;
    if(min(gap.x,gap.y)>-.08){
      ink=max(paintLine(gap.x,t,w.x)*step(-t-w.y,gap.y),paintLine(gap.y,t,w.y)*step(-t-w.x,gap.x));
      ink=max(ink,paintLine(p.y,t,w.y));
      float ring=.5*(w.x+w.y);
      ink=max(ink,paintLine(length(p)-2.12,t,ring));
      if(gap.y<3.76)ink=max(ink,paintLine(a.x-4.52,t,w.x));
      if(a.x<4.57)ink=max(ink,paintLine(gap.y-3.71,t,w.y));
      if(gap.y<1.94)ink=max(ink,paintLine(a.x-2.31,t,w.x));
      if(a.x<2.36)ink=max(ink,paintLine(gap.y-1.89,t,w.y));
      if(gap.y>3.71)ink=max(ink,paintLine(length(vec2(a.x,gap.y-2.6))-2.13,t,ring));
      ink=max(ink,1.-smoothstep(.075-ring,.075+ring,length(p)));
    }
    ink*=(.8+.3*worn)*(1.-.5*step(.27,fibre)*resolved(.0068,px));
    diffuseColor.rgb=mix(c,vec3(.68,.73,.66),clamp(ink,0.,1.));
  }
`;
// Sand in acrylic paint, polished along the runs, with thin scuffs.
const acrylic=`
  {
    vec2 g=groundPoint,w=fwidth(g);
    float px=max(w.x,w.y);
    float drift=soft(g*.47)*.55+soft(g*1.9+3.)*.3+soft(g*7.3)*.15;
    float sand=cellHash(floor(g*235.))-.5;
    float shade=1.+.17*(drift-.5)+.3*sand*resolved(.0043,px)+.1*(soft(g*61.)-.5)*resolved(.016,px);
    vec2 cell=floor(g*.9),r=vec2(cellHash(cell),cellHash(cell+17.));
    vec2 f=(fract(g*.9)-.25-.5*r)/.9;
    float turn=6.283*cellHash(cell+5.);
    f=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*f;
    f.y+=.9*f.x*f.x;
    float mark=step(.45,r.x)*paintLine(f.y,.005+.009*r.y,px)*(1.-smoothstep(.06,.1+.2*r.y,abs(f.x)));
    shade*=1.-.2*mark*(.5+.5*soft(g*90.));
    diffuseColor.rgb*=shade;
    groundSheen=.16*(drift-.5)-.1*mark;
  }
`;

const finishes={asphalt,turf,acrylic};
// extra: GLSL that runs after the finish, for joints or painted lines
// of one surface. sharp: resample the sheet with hard texel edges.
export function groundFinish(mesh,kind,{sharp=false,extra='',name=''}={}){
  const m=mesh?.material;
  if(!m?.isMaterial&&!m?.map)return mesh;
  const base=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=(s,renderer)=>{
    base?.call(m,s,renderer);
    s.vertexShader='varying vec2 groundPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n  groundPoint=position.xz;');
    // First in, so that paint added by an earlier caller stays on top.
    s.fragmentShader=noise+s.fragmentShader
      .replace('#include <map_fragment>','float groundSheen=0.;\n#include <map_fragment>'+(sharp?crisp:'')+(finishes[kind]??'')+extra)
      .replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n  roughnessFactor=clamp(roughnessFactor+groundSheen,.2,1.);');
  };
  m.customProgramCacheKey=()=>key+'/ground-'+kind+(sharp?'-sharp':'')+name;
  return mesh;
}
