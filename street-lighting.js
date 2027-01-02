// Local map units are metres, +x east and +z south. The lens is 1.5 m
// along the bracket in lampModel. Keep the lit footprint under that lens.
import * as T from './lib/three.module.min.js';
import {beamShader,trafficLighting} from './traffic-lighting.js';
import {spatialHash} from './navigation.js';
import {releasePixels} from './texture-copies.js';
import {bakeStrip,stripTexture,strip,lowSun} from './street-dusk.js';

export function lensPosition(lamp){
  return {x:lamp.x+1.5*Math.cos(lamp.s),z:lamp.z-1.5*Math.sin(lamp.s)};
}

// A single-channel ground light map keeps every row of lamps visible beyond
// the four lights that shade moving characters. Approximate a downward beam
// incident on a horizontal surface, with a soft cutoff at a 0.96 rad cone.
const height=6.4;
function smooth(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}

export function bakeStreetLights(lenses,box,width=2048){
  const [west,east,north,south]=box;
  const rows=Math.ceil(width*(south-north)/(east-west));
  const sx=width/(east-west),sz=rows/(south-north);
  const data=new Uint8Array(width*rows);
  for(const {x,z,h=height,reach,spread=.96} of lenses){
    const radius=reach??h*Math.tan(spread);
    const cx=(x-west)*sx-.5,cz=(z-north)*sz-.5;
    const i0=Math.max(0,Math.ceil(cx-radius*sx)),i1=Math.min(width-1,Math.floor(cx+radius*sx));
    const j0=Math.max(0,Math.ceil(cz-radius*sz)),j1=Math.min(rows-1,Math.floor(cz+radius*sz));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const d2=((i-cx)/sx)**2+((j-cz)/sz)**2;
      if(d2>=radius*radius)continue;
      const cos=h/Math.sqrt(h*h+d2);
      // A bare globe also throws light sideways, so its pool fades slowly.
      const light=reach?1.2*cos**1.1*smooth((radius-Math.sqrt(d2))/(radius*.85)):
        cos**3*smooth((radius-Math.sqrt(d2))/(radius*.4));
      const index=j*width+i;
      data[index]=Math.min(255,data[index]+Math.round(180*light));
    }
  }
  return {width,rows,data};
}

// Fade each real light out before another one takes its slot. Only consider
// lights within 34 m. The fifth closest lens defines the cutoff in a cluster.
const emptyLamps=[];
export function localLights(lenses,ground){
  const grid=spatialHash(40);
  for(const {x,z,h=height,reach} of lenses){
    grid.put(x-34,z-34,x+34,z+34,{x,z,y:ground(x,z)+h,gain:reach?.6:Math.min(1,h*h/(height*height))});
  }
  const candidates=[];
  return (x,z,lights)=>{
    candidates.length=0;
    for(const p of grid.get(x,z,emptyLamps)){
      const d=Math.hypot(p.x-x,p.z-z);
      if(d<34)candidates.push({p,d});
    }
    candidates.sort((a,b)=>a.d-b.d);
    const cutoff=candidates[lights.length]?.d??34;
    for(let i=0;i<lights.length;i++){
      const light=lights[i],c=candidates[i];
      if(!c){light.intensity=0;continue}
      light.position.set(c.p.x,c.p.y,c.p.z);
      light.intensity=32*c.p.gain*smooth((cutoff-c.d)/Math.max(.01,cutoff*.38));
    }
  };
}

export function streetLighting(lamps,box,ground,mats,lights,fixtures=[],trees,compact=false,wet={value:0}){
  // Under a canopy the fitting is already at the measured centre. It
  // has no street bracket, and its mounting height sets the pool size.
  const lenses=lamps.map(lensPosition).concat(fixtures);
  const {width,rows,data}=bakeStreetLights(lenses,box);
  const field=new T.DataTexture(data,width,rows,T.RedFormat);
  field.magFilter=T.LinearFilter;
  field.minFilter=T.LinearMipmapLinearFilter;
  field.generateMipmaps=true;
  field.onUpdate=releasePixels;
  field.needsUpdate=true;
  // 学院路 gets its own narrow map with the shade of the crowns in it.
  const school=trees?stripTexture(bakeStrip(lenses,trees,ground,compact?1:.5)):null;
  const strength={value:0},traffic=trafficLighting();
  const transform=new T.Vector4(box[0],box[2],1/(box[1]-box[0]),1/(box[3]-box[2]));
  // These static batches use map coordinates directly. Modulate diffuse
  // irradiance to preserve the asphalt texture, markings and surface colour.
  // Clipped hedges take the pool too, or a garden under its own lamp goes
  // black at the kerb. Lawns follow below.
  for(const name of ['road','lane','pave','kerb','paint','iron','crack','tactile','zebra','flatpaint','hedge','vergeSprays']){
    const green=name==='hedge'||name==='vergeSprays';
    if((green||name==='tactile'||name==='zebra'||name==='flatpaint') && !mats[name])continue;
    const mat=mats[name],prepare=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.onBeforeCompile=(shader,renderer)=>{
      prepare.call(mat,shader,renderer);
      shader.uniforms.streetField={value:field};
      shader.uniforms.streetTransform={value:transform};
      shader.uniforms.streetStrength=strength;
      shader.uniforms.streetStrip={value:school};
      shader.uniforms.lowSun=lowSun;
      shader.uniforms.streetWet=wet;
      Object.assign(shader.uniforms,traffic.uniforms);
      shader.vertexShader='uniform vec4 streetTransform; varying vec2 vStreetUv,vStreetPoint;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vStreetPoint=position.xz;
          vStreetUv=(position.xz-streetTransform.xy)*streetTransform.zw;`);
      shader.fragmentShader='uniform sampler2D streetField,streetStrip; uniform float streetStrength,lowSun,streetWet; varying vec2 vStreetUv,vStreetPoint;\n'+beamShader+shader.fragmentShader
        .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
          if(streetStrength>0.0){
            float pool=texture2D(streetField,vStreetUv).r;
            ${school?`vec2 at=(vStreetPoint-vec2(${strip.x}.,${strip.z}.))/vec2(${strip.w}.,${strip.d}.);
            vec2 rim=min(at,1.-at)*vec2(${strip.w}.,${strip.d}.);
            float inside=clamp(min(rim.x,rim.y),0.,1.);
            vec3 away=-geometryViewDir*mat3(viewMatrix);
            if(inside>0.){
              pool=mix(pool,.035+texture2D(streetStrip,at).r*2.3,inside);
              // Traffic has polished two tracks in each lane. At a low
              // angle they pick up the lamp standing further along.
              float graze=1.-min(1.,abs(away.y)*3.4);
              // A wet surface does the same at full strength.
              float gloss=(smoothstep(.93,.60,roughnessFactor)+2.6*streetWet)*graze*graze;
              if(gloss>.01){
                vec2 lead=away.xz*min(9.,.42*vViewPosition.z)/vec2(${strip.w}.,${strip.d}.);
                float glint=texture2D(streetStrip,at+lead).r+texture2D(streetStrip,at+lead*1.9).r+
                  streetWet*(texture2D(streetStrip,at+lead*.5).r+texture2D(streetStrip,at+lead*3.).r);
                reflectedLight.indirectSpecular+=vec3(1.,.66,.36)*glint*gloss*streetStrength*.030*inside;
              }
            }`:''}
            ${green?'pool*=.25+.45*max(0.,dot(normal,mat3(viewMatrix)[1]));':''}
            irradiance+=vec3(1.,.60,.29)*pool*streetStrength;
          }
          float openness=1.;
          if(beamCount>0)irradiance+=trafficSpill(vStreetPoint,openness);`)
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
          // Rough concrete faces the low sun with the side of every grain.
          // A flat Lambert surface would take only a sixth of its light.
          reflectedLight.directDiffuse*=1.+4.2*lowSun;
          if(openness<1.){
            reflectedLight.indirectDiffuse*=openness;
            reflectedLight.indirectSpecular*=openness;
            reflectedLight.directDiffuse*=openness;
            reflectedLight.directSpecular*=openness;
          }`);
    };
    mat.customProgramCacheKey=()=>key+(green?'-street-light-green':'-street-light');
  }
  // Lawns and verges only need the pools.
  const turf=mats.terrain;
  if(turf){
    const prepare=turf.onBeforeCompile,key=turf.customProgramCacheKey();
    turf.onBeforeCompile=(shader,renderer)=>{
      prepare.call(turf,shader,renderer);
      shader.uniforms.streetField={value:field};
      shader.uniforms.streetTransform={value:transform};
      shader.uniforms.streetStrength=strength;
      shader.vertexShader='uniform vec4 streetTransform; varying vec2 vStreetUv;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vStreetUv=(position.xz-streetTransform.xy)*streetTransform.zw;`);
      shader.fragmentShader='uniform sampler2D streetField; uniform float streetStrength; varying vec2 vStreetUv;\n'+shader.fragmentShader
        .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
          if(streetStrength>0.0)irradiance+=vec3(1.5,1.,.5)*texture2D(streetField,vStreetUv).r*streetStrength;`);
    };
    turf.customProgramCacheKey=()=>key+'-pools';
  }
  const update=localLights(lenses,ground);
  let lastX=NaN,lastZ=NaN,lastAir=null;
  return {
    traffic:traffic.update,
    setLevel(level){strength.value=level*1.75},
    update(x,z,air){
      if(air){
        if(lastAir!==true){lastAir=true;lastX=NaN;for(const l of lights)l.intensity=0}
        return;
      }
      if(lastAir===false&&(x-lastX)**2+(z-lastZ)**2<.0625)return;
      lastAir=false;lastX=x;lastZ=z;
      update(x,z,lights);
    }
  };
}
