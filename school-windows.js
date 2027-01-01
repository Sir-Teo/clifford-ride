// Classrooms behind the glass of 祈福英语实验学校.
//
// Every pane of the school's elevations shares one material. The vertices
// say where the pane sits in its room, and the fragment shader follows the
// view ray inside: curtains, desks, pupils, ceiling lights, fans and the
// board. There are no textures and no extra triangles. The rooms, their
// layout and which ones are in use are inferred. See docs/school-windows.md.
import * as T from './lib/three.module.min.js';

// Storey height assumed behind the glass, and the depth of a classroom.
export const storey=3.3,headroom=.28;
const wide=9;

const hash=(a,b,c)=>{
  const v=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;
  return v-Math.floor(v);
};

// Describe the room behind a vertical pane in world coordinates. Returns
// nothing for doors and sloping glass, which keep their own material.
export function roomBehind(points,n,study=.5){
  if(Math.abs(n[1])>.06)return null;
  const m=Math.hypot(n[0],n[2]),tx=n[2]/m,tz=-n[0]/m;
  const along=points.map(p=>p[0]*tx+p[2]*tz),ys=points.map(p=>p[1]);
  const l=Math.min(...along),r=Math.max(...along),w=r-l;
  const low=Math.min(...ys),high=Math.max(...ys),h=high-low;
  if(w<.75||h<.6||h>2.3&&w<3.6)return null;
  const mid=(l+r)/2,small=w<1.7&&h<1.6;
  let width=small?3:wide,left=small?mid-1.5:Math.round(mid/wide)*wide-wide/2;
  // A broad bank of windows fills its own room. Narrow neighbours share one.
  if(w>3.6||!small&&(l<left+.1||r>left+wide-.1)){width=Math.min(15,w+2.2);left=mid-width/2}
  const floor=high+headroom-storey;
  const depth=points[0][0]*n[0]+points[0][2]*n[2];
  const a=Math.round((left+width/2)*4),b=Math.round(floor*3),c=Math.round(depth);
  const lit=hash(a*.17,b*1.9,c*.31)<(small?study*.7:study);
  // 12 bits vary the furnishings. The top bits mark lights and small rooms.
  const seed=Math.floor(hash(a*.071,b*.83,c*.19)*4095)+(lit?4096:0)+(small?8192:0);
  return {seed,width,l:l-left,w,
    uv:points.map((p,i)=>[along[i]-left,ys[i]-floor])};
}

export const classroomView=`#include <common>
varying vec3 vRoomP,vRoomN;
varying vec2 vRoom;
uniform float roomL;
float rh(float a){return fract(sin(a*91.345)*47453.5453);}
float rh2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rn(float x){float i=floor(x),f=fract(x);return mix(rh(i),rh(i+1.),f*f*(3.-2.*f));}
// 1 inside [a,b], with an edge as soft as one pixel.
float band(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
float plate(vec2 p,vec2 a,vec2 b,float e){return band(p.x,a.x,b.x,e)*band(p.y,a.y,b.y,e);}
struct Room{float W,l,w,seed,lit,tiny;};
Room roomOf(vec4 c){
  Room r;r.W=c.r*16.;r.l=c.g*16.;r.w=c.b*16.;
  float id=floor(c.a*65535.+.5);
  r.tiny=step(8192.,id);id-=8192.*r.tiny;
  r.lit=step(4096.,id);r.seed=id-4096.*r.lit;
  return r;
}
// Two curtains per window, drawn to a different place in every room.
// x is how much cloth covers this point, y its pleats.
vec2 cloth(Room r,vec2 p,float e){
  float x=(p.x-r.l)/r.w,a=rh(r.seed+.7),b=rh(r.seed+2.3);
  float open=rh(r.seed+5.1);
  float q=max(.5,r.w/5.);
  a=(open<.5?.07+.09*a:.1+.5*a)/q;b=(open<.5?.06+.1*b:.06+.34*b)/q;
  float sway=.006*sin(p.y*2.1+r.seed);
  float s=e/r.w;
  float cover=max(1.-smoothstep(a-s,a+s,x+sway),smoothstep(1.-b-s,1.-b+s,x-sway));
  float f=p.x*31.+.9*sin(p.y*.8+r.seed)+2.1*rn(p.x*5.+r.seed);
  float fold=.5+.5*sin(f)*(1.-smoothstep(.02,.11,e));
  return vec2(cover*(1.-r.tiny),fold);
}
vec3 clothTint(Room r){
  float k=rh(r.seed+9.7);
  return k<.62?vec3(.36,.45,.52):k<.86?vec3(.55,.55,.5):vec3(.3,.46,.46);
}
// Sunlight that came through this same window, with its glazing bars.
float sunPatch(Room r,vec3 p,vec3 sun,float e){
  if(sun.z<.02)return 0.;
  vec2 q=p.xy+sun.xy*(p.z/sun.z);
  float in1=plate(q,vec2(r.l,1.02),vec2(r.l+r.w,3.02),.03+.02*p.z);
  float bar=abs(fract((q.x-r.l)/.9)-.5);
  return in1*(.25+.75*smoothstep(.0,.06+e,.5-bar))*(1.-.8*cloth(r,q,.05).x);
}
vec3 classroom(Room r,vec2 o,vec3 d,float px,float lamp,vec3 day,vec3 sunC,vec3 sun){
  float D=r.tiny>.5?2.6:7.4,H=3.3;
  vec3 tube=mix(vec3(1.,.93,.80),vec3(.90,.97,1.),step(.55,rh(r.seed+3.)))*lamp*r.lit;
  float tz=D/max(d.z,.02);
  float tx=(d.x>0.?r.W-o.x:o.x)/max(abs(d.x),1e-4);
  float ty=(d.y>0.?H-o.y:max(o.y,.01))/max(abs(d.y),1e-4);
  float t=min(tz,min(tx,ty));
  vec3 p=vec3(o,0.)+d*t,c;
  float e=px*(1.+t*.06)/max(.35,abs(t==ty?d.y:t==tx?d.x:d.z));
  float glow=0.;vec3 emit=vec3(0.);
  if(r.tiny>.5){
    c=t==ty?(d.y>0.?vec3(.8):vec3(.36,.37,.36)):vec3(.7,.72,.7);
    if(t==ty&&d.y>0.)glow=plate(p.xz,vec2(r.W*.5-.3,1.),vec2(r.W*.5+.3,1.25),e)*2.6;
    // Obscured glass: a soft bright patch under the lamp, darker at the sill.
    float soft=.45+.55*smoothstep(1.4,2.9,o.y)*(1.-.5*abs(o.x-r.W*.5));
    float ripple=.93+.07*sin(o.x*61.+3.*rn(o.y*9.+r.seed))*(1.-smoothstep(.01,.05,px));
    return mix(c*(tube*.3+day*exp(-p.z*.4))+glow*tube*.3,vec3(.62,.66,.64)*(tube*.42+day*.5)*soft,.72)*ripple;
  }
  if(t==ty&&d.y>0.){
    vec2 tile=abs(fract(p.xz/.6)-.5);
    c=vec3(.80,.81,.79)*(1.-.12*smoothstep(.48-e,.5,max(tile.x,tile.y))*(1.-smoothstep(.02,.12,e)));
    // Three rows of twin tubes, with a ceiling fan between each pair.
    for(int i=0;i<3;i++){
      float z=1.35+2.35*float(i);
      float u=(p.x-r.W*.5)/(r.W*.31)+.5,k=floor(u);
      if(k>-2.&&k<3.)glow+=plate(vec2((fract(u)-.5)*r.W*.31,p.z-z),vec2(-.62,-.07),vec2(.62,.07),e);
    }
    vec2 f=vec2(abs(p.x-r.W*.5)-r.W*.155,p.z-2.55);
    f.y=p.z>3.7?p.z-4.9:f.y;
    float R=length(f),A=atan(f.y,f.x)+r.seed;
    float blade=(1.-smoothstep(.62-e,.62+e,R))*smoothstep(.5,.5+2.*e+.05,.5+.5*cos(A*3.)-.12);
    c=mix(c,vec3(.25,.31,.31),max(blade*.75,1.-smoothstep(.1-e,.1+e,R)));
    glow*=3.2;
  }else if(t==ty){
    vec2 g=abs(fract(p.xz/.6)-.5);
    c=vec3(.47,.45,.41)*(1.-.16*smoothstep(.49-e,.5,max(g.x,g.y)));
    // Worn terrazzo picks up long reflections of the lights.
    float u=abs(fract((p.x-r.W*.5)/(r.W*.31)+.5)-.5);
    c+=tube*.16*(1.-smoothstep(.12,.42,u))*(.6+.4*sin(p.z*2.7));
  }else if(t==tx&&d.x<0.){
    // The teaching wall. Boards slide apart over a display in some rooms.
    c=vec3(.74,.75,.70);
    vec2 q=p.zy;
    float board=plate(q,vec2(1.3,.92),vec2(5.9,2.2),e),rim=plate(q,vec2(1.24,.86),vec2(5.96,2.26),e);
    c=mix(c,vec3(.52,.54,.54),rim);
    vec3 green=vec3(.035,.115,.085);
    float line=step(.35,rh2(floor(vec2(q.x*9.,q.y*6.5))+r.seed))*band(fract(q.y*6.5),.3,.62,.12)*
      band(q.x,1.5+rh(r.seed+floor(q.y*6.5)),4.9,.05)*step(.3,rh(r.seed+floor(q.y*6.5)*3.));
    green+=.28*line*(1.-smoothstep(.01,.07,e));
    c=mix(c,green,board);
    if(rh(r.seed+6.)<.48){
      float s=plate(q,vec2(2.75,.98),vec2(4.45,2.14),e);
      vec3 slide=mix(vec3(.16,.34,.62),vec3(.86,.9,.95),step(1.95,3.-q.y+.35*rh(r.seed)));
      slide*=.75+.25*step(.4,rh2(floor(q*vec2(4.,7.))+r.seed));
      c=mix(c,vec3(.03),plate(q,vec2(2.69,.93),vec2(4.51,2.19),e));
      emit=s*slide*lamp*r.lit*.95;c=mix(c,slide*.3,s);
    }
    float sign=plate(q,vec2(2.,2.46),vec2(5.2,2.78),e)*step(.16,fract((q.x-2.)/.4))*step(fract((q.x-2.)/.4),.86);
    c=mix(c,vec3(.56,.05,.04),sign*(1.-.5*smoothstep(.04,.2,e)));
  }else if(t==tx){
    // Pupils' work and cubbyholes at the back.
    c=vec3(.73,.74,.69);
    vec2 q=p.zy,k=floor(q*vec2(1.9,2.4));
    float card=plate(q,vec2(1.1,1.2),vec2(6.1,2.35),e);
    vec3 paper=mix(vec3(.78,.72,.55),vec3(.32,.55,.60),rh2(k+r.seed));
    paper=mix(paper,vec3(.74,.30,.22),step(.8,rh2(k*1.7+r.seed)));
    c=mix(c,paper,card*(.35+.65*plate(fract(q*vec2(1.9,2.4)),vec2(.1),vec2(.9),.05+e)));
    c=mix(c,vec3(.43,.33,.23)*(.6+.4*step(.08,fract(q.x/.42))*step(.1,fract(q.y/.4))),step(q.y,.82));
  }else{
    // Corridor wall: painted dado, high lights and a door at each end.
    c=mix(vec3(.38,.56,.53),vec3(.76,.77,.72),smoothstep(1.18-e,1.18+e,p.y));
    float u=fract(p.x/2.3);
    float pane=plate(vec2(u,p.y),vec2(.14,1.5),vec2(.86,2.5),e);
    c=mix(c,vec3(.10,.13,.14),pane);
    // Passage lights show through the high panes, even in a dark room.
    emit=pane*lamp*vec3(1.,.84,.58)*(.03+.05*rh(r.seed+8.))*(.6+1.1*smoothstep(1.5,2.5,p.y))*(.35+.65*smoothstep(.01,.03+e,abs(u-.5)));
    float door=min(abs(p.x-.85),abs(p.x-r.W+.85));
    door=(1.-smoothstep(.45-e,.45+e,door))*step(p.y,2.15);
    c=mix(c,vec3(.10,.30,.31),door);emit*=1.-door;
  }
  float corner=min(min(p.x,r.W-p.x),min(p.y,H-p.y));
  float ao=.58+.42*smoothstep(0.,1.1,corner);
  // The fittings hang just below the ceiling and light it only by bounce.
  float fall=t==ty?(d.y>0.?.56:.95):.5+.62*smoothstep(.1,2.5,p.y)*(1.-.45*smoothstep(2.5,3.2,p.y));
  vec3 light=tube*.44*ao*fall+day*(.16+.84*exp(-p.z*.36))*ao;
  vec3 col=c*light+glow*tube+emit;
  col+=c*sunC*sunPatch(r,p,sun,e)*(t==ty&&d.y<0.?max(sun.y,.1):t==tz?sun.z*.7:abs(sun.x)*.7);
  // Rows of desks seen from the side, furthest first. Pupils face the board.
  if(px<.09)for(int i=3;i>=0;i--){
    float z=1.25+1.42*float(i),k=z/max(d.z,.02);
    if(k>=t)continue;
    vec2 q=o+d.xy*k;
    if(q.y>1.9||q.x<1.9||q.x>r.W-.7)continue;
    float s=(q.x-1.9-.16*rh(r.seed+float(i)))/1.08,n=floor(s),a=(s-n)*1.08,f=px*(1.+k*.06)/max(.35,d.z)+.002;
    float id=rh(r.seed*1.7+n*3.1+float(i)*17.3);
    vec3 L=tube*(.46-.035*float(i))+day*(.16+.84*exp(-z*.36));
    float sunny=sunPatch(r,vec3(q,z),sun,f);
    // A desk with its shelf, a stool, then books left on top.
    float desk=max(plate(vec2(a,q.y),vec2(.06,.71),vec2(.56,.745),f),plate(vec2(a,q.y),vec2(.1,.55),vec2(.52,.57),f));
    desk=max(desk,plate(vec2(abs(a-.31),q.y),vec2(.2,0.),vec2(.225,.72),f));
    vec3 wood=vec3(.60,.45,.27);
    float stool=max(plate(vec2(a,q.y),vec2(.66,.42),vec2(.99,.45),f),plate(vec2(abs(a-.825),q.y),vec2(.13,0.),vec2(.152,.43),f));
    stool=max(stool,plate(vec2(a,q.y),vec2(.965,.43),vec2(.99,.86),f));
    col=mix(col,vec3(.22,.33,.36)*L,stool);
    col=mix(col,wood*(L*1.15+sunC*sunny*.5),desk);
    float pile=plate(vec2(a,q.y),vec2(.1,.745),vec2(.3,.78+.14*rh(id*7.)),f);
    col=mix(col,mix(vec3(.75,.73,.68),vec3(.24,.38,.55),step(.5,rh(id*9.+floor(q.y*40.))))*L,pile*step(.3,id));
    // Evening study fills most lit rooms. By day about half the seats.
    if(r.lit*step(.02,lamp)*.84+(1.-step(.02,lamp))*.5<id)continue;
    float lean=.09*(rh(id*5.)-.3);
    vec2 b=vec2(a-.77+lean*(q.y-.45)*2.2,q.y);
    float body=1.-smoothstep(-f,f,length(max(abs(b-vec2(0.,.74))-vec2(.035,.21),0.))-.082);
    float arm=1.-smoothstep(-f,f,length(max(abs(b-vec2(-.2,.79))-vec2(.13,.005),0.))-.04);
    float leg=1.-smoothstep(-f,f,length(max(abs(b-vec2(-.12,.46))-vec2(.16,.02),0.))-.065);
    // Most heads are bent over their work.
    float bow=.5+.5*rh(id*11.);
    vec2 hp=b-vec2(-.05-.05*bow-lean*.6,1.185-.045*rh(id*3.)-.03*bow);
    hp=mat2(.94,-.34*bow,.34*bow,.94)*hp;
    float headR=length(hp*vec2(1.3,1.02));
    float skull=1.-smoothstep(.112-f,.112+f,headR);
    float hair=skull*max(smoothstep(-.015,.02+f,hp.y-.35*hp.x*-1.-.02),smoothstep(.0,.03+f,hp.x-.02));
    float top=(.34+.66*smoothstep(.5,1.05,b.y))*(.72+.28*smoothstep(-.1,.1,b.x));
    vec3 wear=rh(id*13.)<.68?vec3(.66,.69,.70):vec3(.09,.17,.27);
    vec3 P=L*top+sunC*sunny*.6;
    col=mix(col,vec3(.05,.07,.13)*P,leg);
    col=mix(col,wear*P,max(body,arm));
    col=mix(col,vec3(.55,.36,.26)*P,arm*step(b.x,-.2));
    col=mix(col,vec3(.07,.20,.33)*P,body*band(b.y,.93,1.02,f));
    col=mix(col,vec3(.52,.34,.25)*P,skull);
    col=mix(col,vec3(.028,.024,.022)*P*(1.+2.2*smoothstep(.03,.11,hp.y)),hair);
  }
  return col;
}
// Trees and roofs across the way stand in the lower part of a reflection.
float skyline(vec3 r){
  float a=atan(r.x,r.z)*9.;
  float h=.07+.1*rn(a)+.045*rn(a*3.3+7.)+.02*rn(a*11.);
  return smoothstep(h-.012,h+.02,r.y);
}`;

export function classroomMaterial(roomLight){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.07,metalness:0,
    emissive:0xffffff,emissiveIntensity:0,side:T.FrontSide});
  m.onBeforeCompile=s=>{
    s.uniforms.roomL=roomLight;
    s.vertexShader=s.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vRoomP,vRoomN;varying vec2 vRoom;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvRoomP=position;vRoomN=normal;vRoom=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',classroomView)
      .replace('#include <color_fragment>',`
  Room room=roomOf(vColor);
  float roomPx=length(fwidth(vRoom))*.7;
  vec2 drape=cloth(room,vRoom,roomPx);
  diffuseColor.rgb=clothTint(room)*(.5+.5*drape.y)*drape.x*.8;
  vec3 roomN=normalize(vRoomN),roomT=vec3(roomN.z,0.,-roomN.x);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  // Every opening light hangs a fraction out of true, so the sky breaks
  // from pane to pane instead of sliding across one perfect mirror.
  {vec2 light=floor(vec2((vRoom.x-room.l)/max(.6,room.w/6.),vRoom.y*1.45));
   float a=rh2(light+room.seed*.013)-.5,b=rh2(light*1.9+room.seed*.021+4.)-.5;
   vec3 bend=roomT*(a*.028+.004*sin(vRoom.y*5.+a*9.))+vec3(0.,b*.022,0.);
   normal=normalize(normal+(viewMatrix*vec4(bend,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>','float lampLevel=totalEmissiveRadiance.r;totalEmissiveRadiance=vec3(0.);')
      .replace('#include <opaque_fragment>',`
  {vec3 toPane=vRoomP-cameraPosition;float far=length(toPane);vec3 v=toPane/far;
   vec3 dir=vec3(dot(v,roomT),v.y,max(.02,-dot(v,roomN)));
   vec3 day=roomL*vec3(.86,.98,1.12)*2.1+max(lampLevel-.5,0.)*vec3(.017,.015,.013);
   vec3 sunC=vec3(0.),sun=vec3(0.,1.,0.),sunDir=vec3(0.);
   #if NUM_DIR_LIGHTS>0
     vec3 w=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
     sun=vec3(dot(w,roomT),w.y,dot(w,roomN));
     sunDir=w;
     sunC=directLight.color*.32;
   #endif
   float evening=pow(max(lampLevel,0.),.62);
   // A few rooms keep their lights on through a dull morning.
   float lamp=max(evening,.2*step(.7,rh(room.seed+1.3)));
   vec3 inside=far<190.?classroom(room,vRoom,dir,roomPx,lamp,day,sunC,sun)
     :vec3(.34,.34,.31)*(lamp*room.lit+day*.5);
   float fres=.07+.93*pow(1.-clamp(dir.z,0.,1.),5.);
   // Cloth glows with the light behind it.
   vec3 through=clothTint(room)*(.55+.45*drape.y)*lamp*room.lit*vec3(1.,.9,.74)*.42;
   vec3 bounce=reflect(v,normalize(inverseTransformDirection(normal,viewMatrix)));
   float open=mix(.16,1.,skyline(bounce));
   outgoingLight=totalDiffuse+(1.-fres)*mix(inside,through,drape.x)
     +reflectedLight.indirectSpecular*2.1*open+reflectedLight.directSpecular*mix(.3,1.,open);
   // The low sun flares wherever a pane happens to face it.
   float flare=max(dot(bounce,sunDir),0.);
   outgoingLight+=sunC*3.*open*fres*(.5*pow(flare,18.)+2.6*pow(flare,160.));}
  #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'school-windows';
  return m;
}

// Send the panes drawn by an elevation to the shared classroom material.
// study is the share of rooms in use after dark.
const panes=new Set(['foyer','academyPane','academyQuiet']);
export function studyWindows(W,study=.5){
  if(!W.night||!W.roomLight||!W.mats)return W;
  if(!W.mats.classroom){
    W.mats.classroom=classroomMaterial(W.roomLight);
    W.night.push([W.mats.classroom,1]);
  }
  const proxies=new WeakMap();
  const buf=(name,x,z)=>{
    const own=W.buf(name,x,z);
    if(!panes.has(name))return own;
    if(proxies.has(own))return proxies.get(own);
    const proxy=Object.create(own);
    proxy.quad=(a,b,c,d,n,...rest)=>{
      const room=roomBehind([a,b,c,d],n,study);
      if(!room)return own.quad(a,b,c,d,n,...rest);
      W.buf('classroom',x,z).quad(a,b,c,d,n,room.uv,[room.width/16,room.l/16,room.w/16],room.seed);
    };
    // Counters and storage belong to the real batch.
    for(const k of ['v','tri','room'])proxy[k]=(...args)=>own[k](...args);
    proxies.set(own,proxy);
    return proxy;
  };
  return {...W,buf,study:true};
}
