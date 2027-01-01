// Coachwork for the yellow buses. Gloss paint, pressed rails, riveted
// seams, road dust and glass you can see into, all from the position on
// the body. Four kinds of surface are tagged in the vertex alpha. The
// seats behind the glass, rivets and dust are inferred.
// See docs/school-buses.md.
import {Color,MeshStandardMaterial} from './lib/three.module.min.js';

export const GLASS=.2,METAL=.45,RUBBER=.7;
export function busPaint(){
  const m=new MeshStandardMaterial({vertexColors:true,color:new Color(2,2,2),roughness:.34,metalness:0,envMapIntensity:.95});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 busPoint,busEye,busFace;\nvarying float busBody;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      busPoint=position;
      busFace=normal;
      // Buses are parked square to the yard, so the view needs no turn.
      // Wheels are instances too, on axles half a metre up.
      busBody=1.-step(.4,instanceMatrix[3].y);
      busEye=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz-cameraPosition;
    `);
    s.fragmentShader=`
      varying vec3 busPoint,busEye,busFace;
      varying float busBody;
      float busHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float busSoft(vec2 p){
        vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
        return mix(mix(busHash(i),busHash(i+vec2(1.,0.)),f.x),mix(busHash(i+vec2(0.,1.)),busHash(i+1.),f.x),f.y);
      }
      // Smooth step across one pixel either side of an edge.
      float busEdge(float d,float w){return clamp(.5+d/max(w,1e-4),0.,1.);}
      // What a ray sees past the near glass: seat backs, then daylight in
      // the windows opposite, otherwise the shaded lining.
      vec4 busInside(vec3 p,vec3 d,float side){
        vec3 tone=vec3(.022,.024,.026);
        float open=0.;
        float far_=side>0.?(-sign(p.x)*1.18-p.x)/d.x:9.;
        if(abs(d.x)<1e-4)far_=9.;
        float back=((side>0.?5.4*sign(d.z):5.4)-p.z)/(abs(d.z)<1e-4?1e-4:d.z);
        float roof_=((d.y>0.?2.95:.62)-p.y)/(abs(d.y)<1e-4?1e-4:d.y);
        float t=min(far_,min(back>0.?back:9.,roof_));
        vec3 q=p+d*t;
        if(t==far_){
          float bay=fract((q.z+3.935)/1.164);
          open=step(1.7,q.y)*step(q.y,2.69)*step(.06,bay)*step(bay,.95)*step(-3.9,q.z)*step(q.z,5.3);
          open*=1.-step(2.4,q.y)*step(q.y,2.44);
        }else if(t==roof_&&d.y>0.)tone=vec3(.085,.084,.078);
        // Two rows of seats either side of the aisle. Rounded tops.
        for(int i=0;i<4;i++){
          float X=i==0?.98:i==1?.38:i==2?-.38:-.98;
          float k=(X-p.x)/(abs(d.x)<1e-4?1e-4:d.x);
          if(k<=0.||k>t)continue;
          vec3 h=p+d*k;
          float u=fract((h.z+3.2)/.79);
          if(h.z<-3.2||h.z>5.1)continue;
          float top=1.86+.07*sqrt(max(0.,1.-pow((u-.2)/.17,2.)))-step(.37,u)*.62-step(u,.03)*.62;
          if(h.y<top){
            float lit=smoothstep(1.2,1.95,h.y);
            tone=mix(vec3(.018,.03,.05),vec3(.07,.12,.19),lit)*(u<.37?1.:.5);
            if(h.y>top-.16&&u<.37)tone=mix(tone,vec3(.34,.33,.3),.55);
            open=0.;t=k;
          }
        }
        return vec4(tone,open);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float busTag=vColor.a;
      vec3 busGlow=vec3(0.);
      float busGloss=.34;
      vec2 busAt=abs(busFace.x)>.6?busPoint.zy:abs(busFace.y)>.6?busPoint.xz:busPoint.xy;
      vec2 busW=fwidth(busAt);
      float busFine=1.-smoothstep(.006,.03,max(busW.x,busW.y));
      if(busTag<.3){
        vec3 d=normalize(busEye);
        vec4 inside=busInside(busPoint,d,abs(busFace.x)>.5?1.:0.);
        float film=.75+.5*busSoft(busAt*vec2(2.1,5.));
        diffuseColor.rgb=inside.rgb*.5+.006*film;
        #if NUM_HEMI_LIGHTS>0
          busGlow=hemisphereLights[0].skyColor*inside.a*vec3(.19,.215,.22);
        #endif
        busGloss=.045+.05*busSoft(busAt*7.);
      }else if(busTag<.55){
        busGloss=.3;
      }else if(busTag<.8){
        busGloss=.62;
      }else if(busBody>.5){
        float side=step(.6,abs(busFace.x)),low=busPoint.y;
        // Sky light washes yellow out. Hold the coach enamel's depth.
        diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(diffuseColor.rgb,vec3(.25,.65,.1))),diffuseColor.rgb,1.2));
        // Body panels meet at every window post, and across the roof.
        float seam=abs(fract((busPoint.z+3.965)/1.164+.5)-.5)*1.164;
        float cut=1.-busEdge(seam-.0035,busW.x);
        if(side<.5)cut=abs(busFace.y)>.6?1.-busEdge(seam-.0035,busW.y):0.;
        cut*=1.-.75*smoothstep(.01,.05,max(busW.x,busW.y));
        float rivet=0.;
        if(side>.5&&low<2.82){
          float y=abs(low-1.545)<.06?1.545:abs(low-1.1)<.1?1.1:.56;
          vec2 r=vec2((fract(busPoint.z/.082)-.5)*.082,low-y);
          float l=length(r);
          rivet=busFine*(1.-busEdge(l-.0085,busW.x));
          // Two pressed rails along the lower body catch the sky above
          // and shade the sheet below.
          for(int i=0;i<2;i++){
            float h=low-(i==0?.79:1.235);
            float form=(smoothstep(.034,.02,abs(h)))*clamp(h*42.,-1.,1.);
            diffuseColor.rgb*=1.+.2*form;
            diffuseColor.rgb*=1.-.24*smoothstep(.024,0.,abs(h+.047));
          }
        }
        diffuseColor.rgb*=1.+.25*rivet*sign(fract(low*80.)-.5);
        diffuseColor.rgb*=1.-.6*cut;
        // Road film thrown up from the wheels, rain marks under the roof.
        float cloud=busSoft(busAt*vec2(1.7,2.6))*.6+busSoft(busAt*vec2(7.,11.))*.4;
        float film=smoothstep(1.02,.3,low+.3*cloud-.14)*side;
        float streak=side*smoothstep(2.1,2.95,low)*smoothstep(.62,.9,busSoft(vec2(busPoint.z*9.,low*.7)));
        float settled=(1.-side)*step(.6,busFace.y)*(.1+.24*cloud);
        float dust=clamp(.5*film+.14*streak+settled,0.,.7);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.25,.175),dust);
        diffuseColor.rgb*=.95+.08*cloud;
        busGloss=.2+.5*dust+.07*cloud;
        // The sill stands over its own shade.
        diffuseColor.rgb*=.62+.38*smoothstep(.3,.78,low);
      }else busGloss=.5;
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=busGloss;
    `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=busGlow;');
  };
  m.customProgramCacheKey=()=>'school-bus';
  return m;
}
