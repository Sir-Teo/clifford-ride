// Layer the reflection of the twelve Phase I blocks over the tiled bottom.
// Use their plan extents and parapet levels, so apparent height and parallax
// follow the camera without a second render of the estate.
import * as T from './lib/three.module.min.js';
import {poolField,waterTime} from './club-water.js';

export function gardenWater(tops=[],islands=[]){
  const blocks=tops.filter(t=>t.huoli);
  const bounds=blocks.map(({p})=>{
    const x=p.map(q=>q[0]),z=p.map(q=>q[1]);
    // Pull the balcony envelope back to the main face of each tower.
    return new T.Vector4(Math.min(...x)+2,Math.min(...z)+2,Math.max(...x)-2,Math.max(...z)-2);
  });
  const heights=blocks.map(t=>t.top);
  const m=new T.MeshStandardMaterial({map:poolField(),roughness:.21,metalness:.035,envMapIntensity:.55});
  m.defines={GARDEN_BLOCKS:blocks.length,GARDEN_FEET:islands.length};
  m.onBeforeCompile=s=>{
    s.uniforms.poolTime=waterTime;
    s.uniforms.gardenFeet={value:islands.map(([x,z,r])=>new T.Vector3(x,z,r))};
    s.uniforms.gardenBlocks={value:bounds};
    s.uniforms.gardenRoofs={value:heights};
    s.vertexShader='varying vec3 gardenPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      gardenPos=position;
    `);
    s.fragmentShader=`
      varying vec3 gardenPos;
      uniform float poolTime;
      #if GARDEN_FEET > 0
        uniform vec3 gardenFeet[GARDEN_FEET];
      #endif
      #if GARDEN_BLOCKS > 0
        uniform vec4 gardenBlocks[GARDEN_BLOCKS];
        uniform float gardenRoofs[GARDEN_BLOCKS];
      #endif
      // Suppress subpixel grout and mullions as the view pulls away.
      float opening(float phase,float width,float footprint){
        float border=abs(fract(phase)-.5);
        float aa=clamp(footprint*.55,.02,.25);
        return mix(1.-smoothstep(width-aa,width+aa,border),2.*width,smoothstep(.25,.9,footprint));
      }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=vMapUv;
      vec4 drift=texture2D(map,p*.44+vec2(.012,-.008)*poolTime);
      vec4 wave=texture2D(map,p*mat2(.74,.67,-.67,.74)+.064*drift.gb-vec2(.011,.019)*poolTime);
      vec2 ripple=wave.gb+.74*drift.gb-.865;
      vec2 tile=p*16.+ripple*.18;
      vec2 span=fwidth(tile);
      float edge=1.-opening(tile.x,.469,span.x)*opening(tile.y,.469,span.y);
      vec3 liner=vec3(.048,.241,.438)*(.93+.25*drift.r+.28*wave.r+.08*ripple.y+.14*edge);
      vec3 eye=normalize(cameraPosition-gardenPos);
      vec3 bounce=reflect(-eye,normalize(vec3(ripple.x*.014,1.,ripple.y*.014)));
      vec3 image=vec3(.46,.61,.72);
      #if GARDEN_BLOCKS > 0
        vec2 inv=mix(vec2(-1.),vec2(1.),step(vec2(0.),bounce.xz))/max(abs(bounce.xz),vec2(.0001));
        float best=1000.,side=0.,height=0.,start=0.;
        for(int i=0;i<GARDEN_BLOCKS;i++){
          vec4 box=gardenBlocks[i];
          vec4 t=(box-gardenPos.xzxz)*inv.xyxy;
          vec2 entry=min(t.xy,t.zw),exitAt=max(t.xy,t.zw);
          float d=max(entry.x,entry.y);
          if(d>0.&&d<best&&d<min(exitAt.x,exitAt.y)&&gardenPos.y+bounce.y*d<gardenRoofs[i]){
            best=d;
            side=step(entry.x,entry.y);
            start=mix(box.y,box.x,side);
            height=gardenRoofs[i];
          }
        }
        vec3 hit=gardenPos+bounce*min(best,250.);
        float storey=(height-hit.y)/3.1;
        float bay=(mix(hit.z,hit.x,side)-start)/3.25;
        float glass=opening(storey,.287,fwidth(storey))*opening(bay,.332,fwidth(bay));
        vec3 plaster=mix(vec3(.38,.335,.26),vec3(.125,.075,.053),smoothstep(13.75,14.15,storey));
        if(best<999.)image=mix(plaster,vec3(.047,.077,.092),glass)*(.7+.3*side);
      #endif
      float strength=.058+.77*pow(clamp(1.-eye.y,0.,1.),3.);
      float contact=1.;
      #if GARDEN_FEET > 0
        // Soft occlusion where the stone shelves meet the water.
        float gap=30.;
        for(int i=0;i<GARDEN_FEET;i++){
          vec3 f=gardenFeet[i];
          gap=min(gap,length(gardenPos.xz-f.xy+.12*ripple)-f.z);
        }
        // Sandstone and plantings interrupt long reflections at the banks.
        strength*=.38+.62*smoothstep(.5,9.,gap);
        contact=.52+.48*smoothstep(-.4,1.15,gap);
      #endif
      diffuseColor.rgb*=contact*mix(liner,image,strength);
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.09);
    `);
  };
  return m;
}
