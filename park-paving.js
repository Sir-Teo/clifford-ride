// Close-up surface of the Qianse paths. Generate one tile shared between
// both views. The red channel holds exposed grains, green the softer stains
// left by leaf mulch, blue the coarser aggregate under the top coat.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';

export function parkAggregate(rng){
  const random=rng(29051),n=256;
  const data=new Uint8Array(n*n*4);
  const grid=count=>{
    const values=Float32Array.from({length:count*count},()=>random());
    const at=(x,z)=>values[(x%count)+(z%count)*count];
    const mix=(a,b,f)=>a+f*f*(3-2*f)*(b-a);
    return (x,z)=>{
      const u=x*count/n,v=z*count/n,i=Math.floor(u),j=Math.floor(v);
      return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j);
    };
  };
  const fine=grid(118),medium=grid(37),patch=grid(9);
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    const k=(x+n*z)*4;
    data[k]=255*random();
    data[k+1]=255*(.51*patch(x,z)+.32*medium(x,z)+.17*fine(x,z));
    data[k+2]=255*fine(x,z);
    // Alpha is free. Twenty-four bars span four brick courses, including
    // one wide bar at the join between removable cast-iron panels.
    const bar=(z+.5)*24/n,i=Math.floor(bar),f=bar-i,w=i===0?.91:.57;
    data[k+3]=f<w?Math.round(188+30*Math.sin(2.32*i)+34*(1-f/w)):0;
  }
  const t=new DataTexture(data,n,n);
  t.wrapS=t.wrapT=RepeatWrapping;
  t.magFilter=LinearFilter;
  t.minFilter=LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=4;
  t.needsUpdate=true;
  return t;
}

// Flagstones, bricks and grates use separate negative U ranges. Keep a UV per
// paver for the rounded edge, while projecting stone grain in world space.
// The recessed drain cover gets a continuous UV every four brick courses.
export const brickUV=[[-2,0],[-2,1],[-1,1],[-1,0]];
export function grateUV(i,span=1){
  const a=(i%4)/4,b=a+.25*span;
  return [[-4,a],[-3,a],[-3,b],[-4,b]];
}

// Two successive half rows follow the slope across a single flag.
export const flagUV=[0,.5].map(v=>[[-6,v],[-5,v],[-5,v+.5],[-6,v+.5]]);

const paverDetail=`
      vec2 width=max(fwidth(paver),vec2(.001));
      if(paver.x< -2.5&&paver.x> -4.5){
        // Filter the entire panel profile when the slats project to
        // less than a pixel. The open slot, kerbs and flanges stay 3D.
        float iron=textureGrad(parkGrit,paver,vec2(width.x,0.),vec2(0.,width.y)).a;
        diffuseColor.rgb*=.27+iron*(.86+.24*coarse.g);
      }else if(paver.x<0.){
        bool flag=paver.x< -4.5;
        vec2 local=paver+vec2(flag?6.:2.,0.);
        vec2 edge=min(local,1.-local);
        vec2 bevel=(flag?vec2(.015):vec2(.031,.025))*(.62+.76*grit.g);
        vec2 line=clamp((bevel-edge)/width+.5,0.,1.)*min(2.*bevel/width,1.);
        float seam=max(line.x,line.y);
        diffuseColor.rgb*=1.-seam*(.43+.29*coarse.g);
      }`;

export function parkFinish(material,texture,[x,z],pavers=false){
  // World coordinates let the chips and moss continue over the expansion
  // joints. Leave the spare vertex alpha for gardenReceiver's lamp falloff.
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.uniforms.parkGrit={value:texture};
    if(pavers){
      shader.vertexShader='varying vec2 paver;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
        paver=uv;
        if(uv.x<0.){
          #ifdef USE_MAP
            vMapUv=position.xz*(uv.x< -4.5?1.4:.74);
          #endif
          #ifdef USE_NORMALMAP
            vNormalMapUv=position.xz*(uv.x< -4.5?1.4:.74);
          #endif
        }`);
      shader.fragmentShader='varying vec2 paver;\n'+shader.fragmentShader;
    }
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec2 walkPoint;').replace('#include <begin_vertex>',
      `#include <begin_vertex>\nwalkPoint=position.xz-vec2(${x.toFixed(3)},${z.toFixed(3)});`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec2 walkPoint; uniform sampler2D parkGrit;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 grit=texture2D(parkGrit,walkPoint*1.16).rgb;
      vec3 coarse=texture2D(parkGrit,vec2(walkPoint.y,-walkPoint.x)*.38).rgb;
      float weathered=smoothstep(.55,.87,.43*grit.g+.57*coarse.g);
      float exposed=.57*(grit.r-.5)+.26*(grit.b-.5)+.18*(coarse.b-.5);
      diffuseColor.rgb*=1.+exposed+.29*(grit.g-.5);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.62,.51),weathered);
      diffuseColor.rgb+=.135*smoothstep(.76,.94,.68*grit.r+.32*grit.b);
      ${pavers?paverDetail:''}`);
  };
  material.customProgramCacheKey=()=>key+(pavers?'-park-pavers':'-park-finish');
}

// Small folded leaves, including a centre rib, a curved point and a
// separate stalk. Heights measured from the local mortar or iron surface.
export function fallenLeaf(batch,at,u,d,h,length,angle,color,bend){
  const c=Math.cos(angle),s=Math.sin(angle);
  const point=(t,k=0)=>{
    const l=t*length,w=(k*.19*Math.sin(t*Math.PI)+bend*t*t)*length;
    return at(u+c*l-s*w,d+s*l+c*w,h+.006+
      length*(.089*(1-Math.abs(k))+.19*t*t*t));
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const side of [-1,1]){
    const normal=[-.31*s*side,.95,-.31*c*side];
    for(let i=0;i<3;i++){
      const a=i/3,b=(i+1)/3;
      batch.quad(point(a),point(b),point(b,side),point(a,side),normal,uv,
        color,undefined,[.96,1.12,.74,.58]);
    }
  }
  const stem=(t,v)=>at(u+c*t*length-s*v,d+s*t*length+c*v,h+.006+.089*length);
  batch.quad(stem(-.24,-.0015),stem(0,-.002),stem(0,.002),stem(-.24,.0015),
    [0,1,0],uv,color,undefined,[.34,.61,.68,.4]);
}
