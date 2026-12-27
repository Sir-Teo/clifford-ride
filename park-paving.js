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
    data[k+3]=255;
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

export function parkFinish(material,texture){
  // World coordinates let the chips and moss continue over the expansion
  // joints. Leave the spare vertex alpha for gardenReceiver's lamp falloff.
  const prepare=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.uniforms.parkGrit={value:texture};
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec2 walkPoint;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwalkPoint=position.xz-vec2(120.,-304.);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec2 walkPoint; uniform sampler2D parkGrit;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 grit=texture2D(parkGrit,walkPoint*1.16).rgb;
      vec3 coarse=texture2D(parkGrit,vec2(walkPoint.y,-walkPoint.x)*.38).rgb;
      float weathered=smoothstep(.55,.87,.43*grit.g+.57*coarse.g);
      float exposed=.57*(grit.r-.5)+.26*(grit.b-.5)+.18*(coarse.b-.5);
      diffuseColor.rgb*=1.+exposed+.29*(grit.g-.5);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.62,.51),weathered);
      diffuseColor.rgb+=.135*smoothstep(.76,.94,.68*grit.r+.32*grit.b);`);
  };
  material.customProgramCacheKey=()=>key+'-park-finish';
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
