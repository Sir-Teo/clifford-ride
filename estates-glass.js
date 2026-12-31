// Windows facing the school access road, in both renderers. The groups
// retain their physical transoms, reveals and sills. The finer grilles and
// shades live on the glazing so that the bars fade out below one pixel.
import {MeshStandardMaterial} from './lib/three.module.min.js';

function glass({mats,night}){
  if(!mats||mats.estatesPane)return;
  const m=mats.estatesPane=new MeshStandardMaterial({vertexColors:true,
    roughness:.27,metalness:.38,emissive:0xffffff,emissiveIntensity:0});
  night.push([m,.86]);
  m.shareKey='estates-pane';
  m.customProgramCacheKey=()=>'estates-pane';
  m.onBeforeCompile=s=>{
    // Each pane group carries one fixed seed. Use it for the blind height,
    // tint and evening light so they stay put when changing quality.
    const vary='varying vec2 vSash; varying vec3 vBay;\n';
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vSash=uv;
      float bayID=floor(color.a*65535.+.5);
      vBay=fract(bayID*vec3(.12345,.20313,.31127));
    `);
    s.fragmentShader=vary+s.fragmentShader
      .replace('#include <color_fragment>',`
        diffuseColor.rgb*=vColor.rgb;
        vec2 pane=abs(vSash);
        bool school=vSash.y<0.,entry=vSash.x<0.;
        float x=fract(pane.x),y=pane.y;
        float widthX=fwidth(pane.x),widthY=fwidth(y);
        float close=1.-smoothstep(.07,.22,widthX);
        float shade=.5+.5*smoothstep(.0,.29,1.-y);
        float side=min(x,1.-x);
        shade*=mix(1.,.6+.4*smoothstep(.0,.125,side),close);
        // The dark upper strip under the concrete head remains clear.
        float leaf=fract(floor(pane.x)*.375+vBay.z);
        float bottom=.12+.47*leaf;
        float shut=entry||vBay.x<.59?0.:step(bottom,y)*(1.-step(.75,y));
        float slats=1.-smoothstep(.07,.32,widthY*23.);
        float cloth=.97+.03*cos(y*145.)*slats;
        // Integrate the narrow bars over one pixel before fading them out.
        float bar=abs(fract(pane.x*5.)-.5);
        float radius=max(widthX*2.5,.001);
        float cover=max(0.,min(.068,bar+radius)-max(-.068,bar-radius));
        float grille=school&&y<.73?close*cover/(2.*radius):0.;
        float tint=.42+.41*y+.31*leaf;
        if(y>.75&&leaf<.36)shade*=.32;
        diffuseColor.rgb=mix(diffuseColor.rgb*tint,vec3(.43,.445,.41)*cloth,shut)*shade;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.39,.39),grille*.8);
      `)
      .replace('#include <emissivemap_fragment>',`
        float on=step(school ? .79 : .63,vBay.y);
        vec3 lamp=mix(vec3(1.,.57,.30),vec3(.83,.92,1.),vBay.x);
        totalEmissiveRadiance*=on*(.20+.74*vBay.z)*lamp*shade*(.65+.42*leaf)*
          (1.-.66*shut)*(1.-.94*grille);
      `);
  };
}

// U counts individual lights between the real metal mullions. Negative U
// denotes the entry, negative V a teaching wing with a fine lower grille.
export function streetGlazing(e,point,normal,school){
  glass(e);
  return (u,y,t,w,h,n,seed,entry)=>{
    const l=u-w/2,r=u+w/2,U=entry?-n:n,V=school?-1:1;
    const a=point(l,y,t);
    const tint=['#798f91','#61777b','#637c82','#708283','#75918f'][seed%5];
    e.buf('estatesPane',a[0],a[2]).quad(a,point(r,y,t),point(r,y+h,t),point(l,y+h,t),normal,
      [[0,0],[U,0],[U,V],[0,V]],e.lin(tint),seed);
  };
}
