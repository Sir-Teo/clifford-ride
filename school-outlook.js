// What a school window shows. By day the painted panes stay, and plain
// corridor panes look out on pale sky, crowns and a distant block. At
// sunset the tint follows the sky. After dark the glass is nearly black:
// a few lit windows opposite, and the room's own lamps reflected in
// their real positions. Inferred. No textures, lights or extra passes.
// See docs/school-interior-light.md.
import {ClampToEdgeWrapping,MeshBasicMaterial,MirroredRepeatWrapping,SRGBColorSpace,Texture,Vector2,Vector3,Vector4} from './lib/three.module.min.js';
import {loadImage} from './loading.js';

const COUNT=24;
const head=`
varying vec3 paneP,paneN,paneEye;
uniform vec2 paneHour;uniform float paneWet;
uniform vec4 paneLamp[${COUNT}];uniform float paneLampY[${COUNT}];
float ph(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+1.),f.x),f.y);}
// A point on a vertical plane at a fixed distance beyond the glass, in
// metres, so that it slides behind the frames as the walker moves.
vec2 beyond(vec3 r,vec3 n,float distance){
  vec3 q=paneP+r*(distance/max(.07,-dot(r,n)));
  return vec2(dot(q,vec3(n.z,0.,-n.x)),q.y);
}
vec4 blockFace(vec2 q){
  float id=floor(q.x/31.),roof=13.5+8.*ph(vec2(id,7.)),gap=abs(fract(q.x/31.)-.5)*31.;
  return vec4(step(q.y,roof)*step(gap,13.4),fract(q/vec2(3.3,3.4))-.5,ph(floor(q/vec2(3.3,3.4))+id*17.));
}
float crowns(vec2 q,float w){
  float top=.7+2.2*pn(vec2(q.x*.19,2.))+1.1*pn(q*.9)+.5*pn(q*2.7);
  return 1.-smoothstep(-w,w,q.y-top);
}
vec3 dayView(vec3 r,vec3 n){
  vec3 c=mix(vec3(.79,.85,.88),vec3(.47,.66,.83),smoothstep(-.02,.62,r.y));
  c=mix(c,vec3(.86,.88,.88),.6*smoothstep(.46,.74,pn(r.xy*vec2(5.,11.)+r.z*4.)));
  vec2 q=beyond(r,n,58.)+vec2(0.,4.5);vec4 f=blockFace(q);
  float w=max(.02,fwidth(q.x)*.4);
  float open=(1.-smoothstep(.27-w,.27+w,abs(f.y)))*(1.-smoothstep(.24-w,.24+w,abs(f.z-.05)));
  c=mix(c,mix(vec3(.72,.735,.72),vec3(.49,.575,.62),open*.72),f.x*.68);
  vec2 k=beyond(r,n,13.)+vec2(0.,.8);
  float leaf=pn(k*1.9)*.6+pn(k*5.3)*.4;
  return mix(c,mix(vec3(.26,.36,.22),vec3(.58,.66,.42),leaf),crowns(k,.2)*.8);
}
// Classrooms across the lightwell, each bay switched on or off.
vec3 litPane(vec3 printed){
  vec2 bay=vec2(floor(dot(paneP.xz,vec2(.25))+.5),floor(paneP.y/3.6+.1));
  float on=step(.34,ph(bay+3.7)),tone=ph(bay.yx+9.1),l=dot(printed,vec3(.3,.55,.15));
  vec3 lamp=mix(vec3(.80,.56,.31),vec3(.66,.70,.68),step(.4,tone))*(.55+.45*fract(tone*7.));
  return mix(printed*vec3(.05,.07,.11),lamp*(.25+.66*l),on);
}
vec3 duskTint(vec3 r){return mix(vec3(.96,.55,.30),vec3(.58,.55,.74),smoothstep(-.06,.52,r.y));}
// The lamps behind the walker, mirrored in the pane.
vec3 paneGlint(vec3 c,vec3 r,vec3 n){
  vec3 m=reflect(r,n);float glint=0.;
  if(m.y>.01)for(int i=0;i<${COUNT};i++){
    vec4 l=paneLamp[i];if(l.z<=0.)break;
    float t=(paneLampY[i]-paneP.y)/m.y;if(t<=0.)continue;
    vec2 d=abs(paneP.xz+m.xz*t-l.xy)-l.zw;
    float soft=.014+.006*t;
    glint+=(1.-smoothstep(-soft,soft,d.x))*(1.-smoothstep(-soft,soft,d.y))*exp(-.035*t);
  }
  float graze=1.-abs(dot(r,n));graze*=graze;
  c+=vec3(1.,.94,.82)*min(glint,1.5)*(.27+.3*graze);
  // Pale walls and floor come back as a faint veil.
  return c+vec3(.030,.028,.025)*(.5+graze)*(1.-.5*smoothstep(-.3,.5,m.y));
}
vec3 nightView(vec3 r,vec3 n){
  vec3 c=mix(vec3(.040,.041,.052),vec3(.008,.012,.026),smoothstep(0.,.5,r.y));
  vec2 q=beyond(r,n,58.)+vec2(0.,4.5);vec4 f=blockFace(q);
  float w=max(.03,fwidth(q.x)*.45);
  float open=(1.-smoothstep(.27-w,.27+w,abs(f.y)))*(1.-smoothstep(.24-w,.24+w,abs(f.z-.05)));
  float tone=fract(f.w*17.3),lit=step(.56,f.w);
  vec3 lamp=mix(vec3(.50,.33,.17),vec3(.40,.45,.46),step(.45,tone))*(.35+.65*fract(f.w*71.))*(.75+.5*f.z);
  c=mix(c,mix(vec3(.011,.013,.018),mix(vec3(.010,.014,.022),lamp,lit),open),f.x);
  vec2 k=beyond(r,n,13.)+vec2(0.,.8);
  c=mix(c,vec3(.007,.011,.009),crowns(k,.16));
  return paneGlint(c,r,n);
}`;
// The picture was taken level, 3.6 wide and 1.4 high at unit distance,
// with .9 below the eye. It stands 9 m beyond glass on the +x side.
const beyondGlass=`if(paneReady>0.&&r.x>0.){
  vec2 q=(paneP+r*(9./max(.1,r.x))-paneFrom).zy/9.;
  vec3 scene=texture2D(paneScene,vec2(q.x/3.6+.5,max(.002,1.-abs(1.-(q.y+.9)/1.4)))).rgb;
  c=paneHour.y>.5?paneGlint(scene*.55,r,n):scene;
}`;
// cloth: the painted map is a drawn curtain, lit from the room side.
// scene: a picture of our own grounds, placed beyond the glass so that it
// slides behind the frames. See docs/school-inside-rooms.md.
function patch(m,u,{map=false,cloth=false,lit=false,scene=null,haze=0}={}){
  const kind=(map?'map':'plain')+(cloth?'cloth':'')+(lit?'lit':'')+(scene?'scene':'')+haze;
  m.customProgramCacheKey=()=>'school-outlook-'+kind;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,scene);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 paneP,paneN,paneEye;')
      .replace('#include <project_vertex>',`#include <project_vertex>
        paneP=position;paneN=normal;paneEye=transpose(mat3(modelViewMatrix))*(-mvPosition.xyz);`);
    const day=map?'diffuseColor.rgb':haze?`mix(dayView(r,n),vec3(.80,.85,.87),${haze.toFixed(2)})*paneTint`:'dayView(r,n)*paneTint';
    const night=lit?'litPane(diffuseColor.rgb)':cloth?'diffuseColor.rgb*vec3(.44,.40,.34)':haze?'mix(nightView(r,n),vec3(.030,.036,.048),.35)':'nightView(r,n)';
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+head+(scene?'uniform sampler2D paneScene;uniform vec3 paneFrom;uniform float paneReady;\n':''))
      .replace('#include <color_fragment>',`
        vec3 paneTint=vec3(1.);
        #ifdef USE_COLOR
        paneTint=mix(vec3(1.),vColor.rgb,.25);
        #endif
        #include <color_fragment>
        {vec3 n=normalize(paneN),r=-normalize(paneEye);if(dot(r,n)>0.)n=-n;
        vec3 c=paneHour.y>.5?${night}:${day};
        if(paneHour.x>0.)c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*1.08-.03,.62*paneHour.x)*mix(vec3(1.),duskTint(r)*1.18,paneHour.x);
        ${scene?beyondGlass:''}
        diffuseColor.rgb=c*(paneHour.y>.5?1.:paneWet);}`);
  };
}
export const paintedPanes=new Set(['daylight','glazing','day','sky','gymWindow','sash','cloth','milkGlass','frost']);
export function outlook(){
  const u={
    paneHour:{value:new Vector2()},paneWet:{value:1},
    paneLamp:{value:Array.from({length:COUNT},()=>new Vector4())},
    paneLampY:{value:new Array(COUNT).fill(0)}
  };
  const mark=(m,o)=>{patch(m,u,o);m.userData.outlook=u.paneHour.value;return m};
  return {
    // Plain panes for corridors and stairs. Haze whitens a textured glass.
    material(haze=0){
      return mark(new MeshBasicMaterial({vertexColors:true}),{haze});
    },
    // Keep a painted view by day and replace it after dark.
    adopt(m,name){mark(m,{map:true,cloth:name==='cloth'||!!m.userData.cloth,lit:name==='sash',
      haze:name==='milkGlass'||name==='frost'?.5:0})},
    // Show one of three pictures by the hour. Only the one in use is kept.
    vista(m,name,x,y,z){
      const scene={paneScene:{value:null},paneFrom:{value:new Vector3(x,y,z)},paneReady:{value:0}};
      let wanted=-1,gone=false;
      const drop=()=>{scene.paneScene.value?.dispose();scene.paneScene.value=null;scene.paneReady.value=0};
      const show=time=>{
        if(wanted===time||gone||typeof Image==='undefined')return;
        wanted=time;
        loadImage('./tex/'+name+'-'+['day','dusk','night'][time]+'.webp').then(image=>{
          if(gone||wanted!==time)return;
          drop();
          const t=new Texture(image);
          t.colorSpace=SRGBColorSpace;t.wrapS=MirroredRepeatWrapping;t.wrapT=ClampToEdgeWrapping;
          t.anisotropy=4;t.needsUpdate=true;
          scene.paneScene.value=t;scene.paneReady.value=1;
        }).catch(error=>console.warn('Window view unavailable',error));
      };
      patch(m,u,{map:true,scene});
      m.userData.outlook=u.paneHour.value;
      m.userData.setSky=show;
      m.addEventListener('dispose',()=>{gone=true;drop()});
      // A room opened in the evening asks for its hour before this runs.
      setTimeout(()=>wanted<0&&show(0),0);
    },
    setLamps(list){
      // Long rows keep every nth fitting, so the spread stays even.
      const n=Math.min(COUNT,list.length);
      for(let i=0;i<n;i++){
        const [x,y,z,w,,d]=list[Math.floor(i*list.length/n)];
        u.paneLamp.value[i].set(x,z,w/2,d/2);u.paneLampY.value[i]=y;
      }
    },
    setSky(time,rain){
      u.paneHour.value.set(time===1?1-rain*.6:0,time===2?1:0);
      u.paneWet.value=1-rain*.33;
    }
  };
}
