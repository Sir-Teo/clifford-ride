// The finish of every packed car, in one material per use. Two drawings
// carry the bodywork: one holds the surface normal, the other holds outlines of
// the glass, shut lines, lamps and black trim. An outline is stored as a distance,
// so its edge stays sharp however close the camera comes.
//
// kind: 0 skin, 2 lamp cover, 3 wheel, 4 plate, 5 painted part, 6 trim,
// 7 cabin, 8 driver, 9 taxi lamp. tools/cars/build.py writes the same numbers.
import * as T from './lib/three.module.min.js';
import {carLight,brakeLamps} from './models.js';
import {plateShader,taxiPaint} from './car-mix.js';
import {fleetGlazing} from './street-probe.js';

// Shared by all cars. The app copies the weather into it each frame.
export const carWeather={wet:{value:0}};
export const parkedHash='sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*437.585';

const vertexHead=`
attribute float kind;
varying vec2 vAt;varying vec3 vCar;varying float vK;flat varying float vNo;flat varying mat3 vTurn;
`;
const fragmentHead=`
varying vec2 vAt;varying vec3 vCar;varying float vK;flat varying float vNo;flat varying mat3 vTurn;
uniform sampler2D shadeMap,trimMap,sheet;uniform float carL,carWet;
float cut(float d){float w=max(fwidth(d),.0004);return clamp(d/w+.5,0.,1.);}
float line(float d,float w){float f=max(fwidth(d),.0004);return (1.-smoothstep(w,w+f*1.2,abs(d)))*min(1.,w*2.2/f);}
float chance(float n){return fract(sin(vNo*12.9898+n*78.233)*43758.5453);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
`;

// Everything about a point of the car that does not depend on light.
const surface=near=>`
bool skin=vK<.5,lp=vK>1.5&&vK<2.5,wheel=vK>2.5&&vK<3.5,plate=vK>3.5&&vK<4.5,part=vK>4.5&&vK<5.5,cabin=vK>6.5&&vK<8.5;
bool gl=false;
float pt=0.,coat=0.,ao=1.,rough=.6,metal=0.,lensAt=0.,clearness=0.,seam=0.,doorAt=-1.;
vec3 carNormal=vec3(0.);
if(skin||lp){
  vec4 a=texture2D(shadeMap,vAt),b=texture2D(trimMap,vAt);
  // Close up the folded copy refines the first two channels.
  vec2 fine=floor(a.xy*8.),odd=mod(fine,2.);
  vec2 texel=vAt*vec2(textureSize(shadeMap,0));
  float keen=1.-smoothstep(.7,1.,max(length(dFdx(texel)),length(dFdy(texel))));
  vec2 n=mix(a.xy,(fine+mix(a.zw,1.-a.zw,odd))/8.,keen)*2.-1.;float m=sqrt(max(0.,1.-dot(n,n)));
  // The drawing a texel came from follows from the face it belongs to.
  vec3 g=normalize(cross(dFdx(vCar),dFdy(vCar)));g*=gl_FrontFacing?1.:-1.;
  float view=vView;
  carNormal=view<.5?vec3(m,n):view<1.5?vec3(n.x,m,n.y):view<2.5?vec3(n,m):vec3(n,-m);
  carNormal.x*=vCar.x<0.?-1.:1.;
  ao=skin?vShade:1.;lensAt=(b.z-.5)*.08;
  vec4 d=(b-.5)*.08;
  pt=1.;coat=1.;doorAt=d.y;
  float trim=cut(d.w),pane=cut(d.x);
  seam=max(line(d.y,.0021),line(d.z,.0021));
  pt*=1.-trim;
  float road=1.-smoothstep(.25,.75,vCar.y);
  // Light catches one lip of each shut line and the other falls dark.
  vec3 tint=vec3(1.);
  #ifdef USE_COLOR
    tint=vColor;
    if(vCar.y>1.34&&all(equal(vColor,vec3(.92,.618,.012))))tint=vec3(.018,.021,.026);
  #endif
  float facing=abs(dot(normalize(vTurn*carNormal),normalize(vViewPosition)));
  // Two cars in three wear a metallic colour, which darkens as it turns away.
  float flake=step(.34,chance(3.))*step(.02,dot(tint,vec3(.33)));
  ${near?`float sparkle=grain(vCar.zy*1100.+vCar.x*700.)*grain(vCar.zx*900.);
  flake*=1.+(sparkle-.25)*1.6*(1.-smoothstep(1.5,5.,length(vViewPosition)));`:''}
  tint*=mix(1.,.62+.62*facing*facing,flake*.8);
  diffuseColor.rgb=mix(tint,vec3(.014,.015,.016),trim);
  bool matt=vCar.y<.95&&(d.w>.03||abs(carNormal.x)<.6);
  rough=mix(.52,matt?.62:.26,trim);metal=.35*flake*pt;
  coat=mix(1.,matt?.15:.7,trim);
  diffuseColor.rgb*=1.-.9*seam;coat*=1.-.9*seam;
  if(pane>0.&&skin){
    gl=pane>.5;
    float rear=step(vCar.z,-.2);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.013,.0135),pane);
    rough=mix(rough,.06,pane);coat=1.;pt*=1.-pane;metal*=1.-pane;
    clearness=pane*smoothstep(.0,.022,d.x);
  }
  // Road film along the sills and behind the wheels, washed off by rain.
  float film=(.10+.30*chance(5.))*(1.-.55*carWet)*(road*(.45+.9*grain(vCar.zy*vec2(9.,14.)))+.14*carNormal.y*step(.4,carNormal.y))*(gl?.25:1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.185,.155),film*.55);coat*=1.-film*.8;rough=mix(rough,.9,film*.5);
  ${near?`// Beads stand on the flat panels and run down the glass.
  if(carWet>.02){
    vec2 q=(carNormal.y>.45?vCar.xz:vec2(vCar.x+vCar.z,vCar.y))*(gl?62.:74.);
    vec2 c=floor(q),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);
    vec2 o=fract(q)-.5-(h-.5)*.5;float r=.10+.30*h.x*h.y,l=length(o);
    float bead=carWet*step(h.y*.4+h.x*.6,.72)*(1.-smoothstep(r*.8,r,l))*(1.-smoothstep(4.,9.,length(vViewPosition)));
    vec3 side=normalize(abs(carNormal.y)>.45?vec3(o.x,0.,o.y):vec3(o.x*.7,o.y,o.x*.7));
    carNormal=normalize(carNormal+side*bead*1.5*l/max(r,.05));
    clearness*=1.-.35*bead;coat=mix(coat,1.,bead);
  }`:''}
  if(lp){
    pt=0.;metal=0.;coat=1.;rough=.3;
    float front=step(0.,vCar.z);
    // Look a little way into the housing, so its parts shift with the eye.
    vec3 eye=normalize(vViewPosition*vTurn);
    vec2 deep=vCar.xy-eye.xy/max(.3,abs(eye.z))*.035;
    // Three square lenses on a dark stage, under the running light.
    vec2 cell=vec2(abs(fract(abs(deep.x)*14.)-.5)/14.,abs(deep.y-lampMid(vCar.x,front)));
    float lens=max(cell.x-.019,cell.y-.016),stage=smoothstep(.013,.02,lensAt);
    vec3 head=mix(vec3(.34,.36,.38),vec3(.045,.05,.055),stage);
    head=mix(head,vec3(.55,.60,.66)*(.35+.65*smoothstep(.0,.03,cell.y+cell.x)),stage*smoothstep(.001,-.001,lens));
    head=mix(head,vec3(.05,.06,.075),stage*smoothstep(-.004,-.006,lens));
    head=mix(head,vec3(.80,.83,.86),drl(lensAt));
    vec3 tail=mix(vec3(.11,.004,.004),vec3(.30,.012,.010),.5+.5*cos(vCar.y*520.))*(.55+.45*smoothstep(0.,.02,lensAt));
    tail=mix(tail,vec3(.50,.03,.025),drl(lensAt));
    diffuseColor.rgb=mix(tail,head,front);
  }
}else if(wheel){
  vec2 f=vAt;
  if(f.x<.47){
    // Around the tyre: bead, sidewall ribs, shoulder, then four grooves.
    float s=f.x*18.18;
    diffuseColor.rgb=vec3(.020)*(1.+.35*grain(vCar.zy*38.));rough=.88;
    if(s>3.3&&s<4.95)diffuseColor.rgb*=.35+.65*smoothstep(.10,.16,abs(fract((s-3.3)*2.42)-.5));
    if(s>6.4)diffuseColor.rgb*=1.+.5*line(fract(s*3.)-.5,.08);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.095,.08),.25*chance(5.));
  }else{
    float k=(f.x-.5)*2.;k*=k;
    diffuseColor.rgb=vec3(k);rough=f.y;metal=k>.2?.85:.1;coat=k>.2?.35:0.;
    if(k>.4&&chance(8.)>.72){diffuseColor.rgb=vec3(.05);metal=.3;}
  }
  ao=.42+.58*smoothstep(.0,.34,vCar.y);
}else if(plate){
  vec2 pq=clamp(vAt,.004,.996);
  diffuseColor.rgb=texture2D(sheet,(pq+vec2(mod(vNo,4.),floor(vNo/4.)))/vec2(4.,16.)).rgb;rough=.42;coat=.3;
}else if(part){
  pt=1.;coat=1.;
  #ifdef USE_COLOR
    diffuseColor.rgb=vColor;
  #endif
  rough=.5;ao=.8;
}else if(vK>8.5){
  diffuseColor.rgb=vec3(.72,.70,.62);rough=.4;coat=.5;
}else{
  diffuseColor.rgb=vec3(vAt.x*vAt.x);rough=vAt.y;
  if(vAt.y<.1){metal=.9;coat=0.;}else if(vAt.y<.4)coat=.6;
  ${near?`if(cabin){
    if(vK>7.5){
      vec3 shirts=/*shirt*/chance(11.)<.34?vec3(.62,.63,.62):chance(11.)<.6?vec3(.05,.06,.09):chance(12.)<.5?vec3(.16,.20,.27):vec3(.30,.27,.22);
      diffuseColor.rgb=vAt.x<.2?vec3(.40,.245,.17):vAt.x<.45?vec3(.018,.015,.014):vAt.x<.75?shirts:vec3(.05,.055,.07);rough=.85;
    }
    // Daylight falls in from the windows and fades towards the floor.
    ao=.16+.55*smoothstep(.35,1.05,vCar.y);coat=0.;
  }else`:''} ao=vCar.y<.5?.55:.9;
}
/*door*/
`;

// drl: the lit strip that follows the lamp's own outline.
const lampHelp=(dims)=>`
uniform vec2 lampAt;
float lampMid(float x,float front){return front>.5?lampAt.x:lampAt.y;}
float drl(float d){return smoothstep(.0045,.0065,d)*(1.-smoothstep(.0115,.0135,d));}
`;

export function carMaterial({shade,trim,sheet,street,moving=false,part='far',lamps,split=.7}){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,envMapIntensity:1.1});
  // The close body is opaque with its windows cut out. They follow as a
  // second draw of those faces alone, after the cars and streets behind.
  const near=part!=='far',panes=part==='glass';
  if(panes){m.transparent=true;m.depthWrite=false;m.forceSinglePass=true}
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{shadeMap:{value:shade},trimMap:{value:trim},sheet:{value:sheet},
      carL:moving?carLight:{value:0},carWet:carWeather.wet,carSplit:{value:split},lampAt:{value:lamps??new T.Vector2(.72,.85)}});
    s.vertexShader=vertexHead+plateShader+'varying float vView,vShade,vLeaf,vTaxi;uniform float carSplit;'+(moving?'attribute float plate;attribute vec2 sway;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      // A door cut from the body adds sixteen to its kinds.
      float kd=mod(kind,16.);vLeaf=step(15.,kind);
      vAt=uv;vCar=position;vK=floor(kd+.001);
      // Lamp covers read the flank or an end, which sit side by side.
      vShade=fract(kd*4.)/.96;vView=kd<.9?floor(kd*4.):fract(uv.x*2.)<carSplit?0.:position.z>0.?2.:3.;
      #ifdef USE_INSTANCING
        vNo=floor(64.*fract(${moving?'plate/64.+.004':parkedHash}));
        vTurn=normalMatrix*mat3(instanceMatrix);
      #else
        vNo=0.;vTurn=normalMatrix;
      #endif
      // Fitted cars ride on their springs while the wheels stay down.
      ${moving?'if(vK!=3.)transformed.y+=position.x*sway.y-position.z*sway.x;':''}
      vTaxi=0.;
      #ifdef USE_INSTANCING_COLOR
        vTaxi=step(distance(instanceColor.xyz,vec3(${taxiPaint})),.001);
      #endif
      if(vK>8.5&&vTaxi<.5)transformed=vec3(0.,.4,0.);
      if(vK==4.){vNo=plateNumber(vNo,step(.25,fract(kd)));if(mod(vNo,4.)>2.5)transformed.x*=480./440.;}`);
    s.fragmentShader=fragmentHead+'varying float vView,vShade,vLeaf,vTaxi;'+lampHelp()+'\n'+s.fragmentShader
      .replace('#include <color_fragment>',surface(near)+(panes?'if(clearness<.02)discard;':near?'if(clearness>.02)discard;':''))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        if(skin||lp)normal=normalize(vTurn*carNormal)*(gl_FrontFacing?1.:-1.);`)
      .replace('#include <emissivemap_fragment>',`if(vK>8.5)totalEmissiveRadiance+=vec3(1.,.82,.5)*carL*1.6;
      if(lp){
        float band=drl(lensAt),mid=smoothstep(.016,.03,lensAt);
        totalEmissiveRadiance+=vCar.z>0.?vec3(1.,.95,.86)*(carL*(.35+4.6*mid*smoothstep(.028,.0,abs(vCar.y-lampAt.x)))+band*(${moving?'1.3+2.4*carL':'0.'})):
          vec3(1.,.022,.012)*(carL*(.10+1.9*band)+${moving?'.10*band':'0.'});
      }`)
      .replace('#include <aomap_fragment>',`
        reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.55,1.,ao);
        if(cabin)reflectedLight.indirectSpecular*=.1;
        if(gl)reflectedLight.indirectSpecular=reflectedLight.directSpecular=vec3(0.);`)
      .replace('#include <opaque_fragment>',`
        {
          // A hard, clear layer over the colour: the sky and the street
          // stand in it crisply while the paint below stays soft.
          vec3 eye=normalize(vViewPosition);
          float nv=clamp(dot(normal,eye),0.,1.),f=(.04+.96*pow(1.-nv,5.))*coat;
          #ifdef USE_ENVMAP
            vec3 mirror=getIBLRadiance(eye,normal,gl?.02:.045)*ao;
          #else
            vec3 mirror=vec3(0.);
          #endif
          vec3 glint=vec3(0.);
          #if NUM_DIR_LIGHTS > 0
            vec3 h=normalize(directLight.direction+eye);
            float nh=clamp(dot(normal,h),0.,1.),a2=.0000045+.000012*float(!gl);
            float q=nh*nh*(a2-1.)+1.;
            glint=directLight.color*min(60.,a2/(3.14159*q*q)*.25)*(.04+.96*pow(1.-clamp(dot(eye,h),0.,1.),5.))*clamp(dot(normal,directLight.direction)*8.,0.,1.);
          #endif
          outgoingLight=outgoingLight*(1.-f)+(mirror*f*1.25+glint*coat);
          ${panes?`{
            // Dark film on the rear panes, clear glass in front.
            float hold=mix(mix(.30,.50,chance(7.)),mix(.55,.90,chance(6.)),step(vCar.z,-.34)*step(.35,abs(vCar.x)));
            if(vCar.z<-.9)hold=max(hold,.6);
            if(!gl_FrontFacing){hold*=.35;f=0.;outgoingLight*=.3;}
            float keep=max(1.-clearness*(1.-hold),f);
            diffuseColor.a=keep;
            outgoingLight/=keep;
          }`:''}
        }
        #include <opaque_fragment>`);
    if(street)fleetGlazing(s,street);
  };
  m.customProgramCacheKey=()=>'car-'+part+ +moving+ +!!street;
  return moving?brakeLamps(m,'lp && vCar.z<0. ? .25+1.6*drl(lensAt) : 0.',
    'lp ? smoothstep(-.005,.005,vLamps.z)*(.10+.9*drl(lensAt)+.25*step(.5,fract(vCar.y*60.))) : 0.'):m;
}
