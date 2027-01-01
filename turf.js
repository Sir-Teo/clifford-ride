import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from './lib/three.module.min.js';
import {parkCentre,parkRoute,parkBranch} from './park-walk.js';

// Terrain detail is baked into the existing ground map. Alpha is available
// after the CPU grass placement mask is built. Keep RGB and UVs intact.
export function plantShade(canvas,box,items){
  const x=canvas.getContext('2d'),s=canvas.width/(box[1]-box[0]);
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=24;
  const ctx=stamp.getContext('2d');
  const fade=ctx.createRadialGradient(12,12,0,12,12,12);
  fade.addColorStop(0,'rgba(0,0,0,.66)');
  fade.addColorStop(.36,'rgba(0,0,0,.33)');
  fade.addColorStop(1,'transparent');
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,24,24);
  x.save();
  x.globalCompositeOperation='destination-out';
  x.imageSmoothingQuality='medium';
  for(const p of items){
    if(p.k>1||p.y!==undefined)continue;
    const r=Math.max(1.1,s*Math.min(4,2.85*p.s));
    x.drawImage(stamp,(p.x-box[0])*s-r,(p.z-box[2])*s-r,2*r,2*r);
  }
  x.restore();
}

// Keep the kerbs, brick walk and buildings in the same metre frame in
// both profiles. Texture filtering feathers these bands into the turf.
export function marginMask(x,s,bounds,roads,footprints){
  x.save();
  x.scale(s,s);
  x.translate(-bounds[0],-bounds[2]);
  x.globalCompositeOperation='destination-out';
  x.strokeStyle='rgba(0,0,0,.56)';
  x.lineJoin=x.lineCap='round';
  function stroke(points,width,closed=false){
    x.lineWidth=width;
    x.beginPath();
    for(const [u,v] of points)x.lineTo(u,v);
    if(closed)x.closePath();
    x.stroke();
  }
  for(const [c,w,p,points] of roads)stroke(points,w+(p?4.2:c===7?.34:0)+.92);
  stroke(parkRoute,3.24);stroke(parkBranch,2.36);
  const [a,b]=parkCentre;
  stroke([[a,b-1],[a,b+4]],12.16);
  x.strokeStyle='rgba(0,0,0,.39)';
  for(const points of footprints)stroke(points,2.4,true);
  x.restore();
}

// R is tileable multi-scale cover. GB store the slope of individual blades
// across each clump. A stores their light and dark sides. All three lookups
// share this one tile, at different scales and orientations.
export function turfDetail(random){
  const n=256,data=new Uint8Array(n*n*4);
  const idx=(x,y)=>((x&255)+(y&255)*n)*4;
  for(let i=0;i<data.length;i+=4){
    data[i+1]=data[i+2]=128;
    data[i+3]=random()*256;
  }
  const sample=(x,y)=>data[idx(x,y)+3];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let v=0;
    for(let step=64,k=.465;step>=1;step/=2,k*=.54){
      const a=x-x%step,b=y-y%step;
      let u=(x-a)/step,w=(y-b)/step;
      u=u*u*(3-2*u);w=w*w*(3-2*w);
      v+=k*((1-w)*((1-u)*sample(a,b)+u*sample(a+step,b))+
        w*((1-u)*sample(a,b+step)+u*sample(a+step,b+step)));
    }
    data[idx(x,y)]=Math.max(0,Math.min(255,128+1.25*(v-127.5)));
  }
  for(let i=3;i<data.length;i+=4)data[i]=68+random()*67;
  for(let i=0;i<790;i++){
    const x=random()*n,y=random()*n,base=random()*6.28;
    for(let j=0;j<8;j++){
      const a=base+j*.784+random()*.85,c=Math.cos(a),s=Math.sin(a);
      const length=4+random()*9,width=.5+random()*.8,tone=109+75*random();
      for(let u=0;u<length;u+=.7)for(const f of [-.6,.6]){
        const v=width*f*(1-u/length);
        const k=idx(Math.floor(x+u*c-v*s),Math.floor(y+u*s+v*c));
        data[k+1]=128-170*s*f;
        data[k+2]=128+170*c*f;
        data[k+3]=tone+48*f-27*(1-u/length);
      }
    }
  }
  const map=new DataTexture(data,n,n);
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

const shade=`
  #include <map_fragment>
  vec2 turfP=vTurf.xy;
  float turfRange=length(vViewPosition);
  vec4 wood=texture2D(turfTile,turfP/86.);
  vec2 turfR=mat2(.8,-.6,.6,.8)*turfP;
  vec4 bed=texture2D(turfTile,turfR/9.7);
  vec4 blade=texture2D(turfTile,turfP/2.18);
  float cover=wood.r,tuft=bed.r;
  float closeGrass=1.-smoothstep(8.,36.,turfRange);
  float grain=texture2D(turfPhoto,turfR*.38).g*.64+texture2D(turfPhoto,turfP.yx*.091).g*.36;
  // Reject stone, water, court paint and white lines in the land-use map.
  vec3 land=diffuseColor.rgb;
  vec2 ratios=land.rb/max(land.g,.001);
  float lawn=(1.-smoothstep(.81,.98,ratios.x))*(1.-smoothstep(.39,.58,ratios.y));
  float edge=1.-diffuseColor.a;
  diffuseColor.a=opacity;
  float bank=smoothstep(.075,.31,vTurf.z);
  float dry=smoothstep(.38,.83,.54*cover+.31*tuft+.15*blade.r+.08*bank);
  vec3 turf=mix(vec3(.50,.64,.96),vec3(1.03,.95,1.16),dry);
  float contact=smoothstep(.02,.59,edge);
  float turfPatch=.32*cover+.41*tuft+.27*blade.r+.63*(grain-.5)+.10*bank;
  float bare=smoothstep(.74,1.02,turfPatch+.32*contact+.32*(bed.a-.5)+.20*(blade.a-.5));
  vec3 soil=vec3(1.33,.59,1.07);
  turf=mix(turf,soil,bare);
  float scatter=.62*(wood.a-.5)+1.18*(bed.a-.5)+.68*(blade.r-.5);
  float detail=clamp(1.+2.03*(grain-.5)+1.26*(blade.a-.5)*closeGrass+scatter,.36,1.83);
  turf*=detail*(.83+.34*tuft);
  diffuseColor.rgb*=mix(vec3(.96+.08*tuft),turf,lawn)*(1.-.36*contact);
  vec2 sprig=(blade.gb-.5)*closeGrass*lawn*(.47-.39*bare);
`;

// With a scanned lawn on top, the small photo stops short of the blades.
const quiet=shade.replace('2.03*(grain-.5)+1.26*(blade.a-.5)*closeGrass+scatter',
  'mix(2.03,.55,closeGrass)*(grain-.5)+.25*(blade.a-.5)*closeGrass+scatter*mix(1.,.6,closeGrass)');
export function turfMaterial(material,photo,random){
  const tile=turfDetail(random);
  tile.anisotropy=photo.anisotropy;
  material.onBeforeCompile=s=>{
    s.uniforms.turfPhoto={value:photo};
    s.uniforms.turfTile={value:tile};
    s.vertexShader='varying vec3 vTurf;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vTurf=vec3(position.xz,length(normal.xz));
    `);
    s.fragmentShader='varying vec3 vTurf; uniform sampler2D turfTile,turfPhoto;\n'+s.fragmentShader
      .replace('#include <map_fragment>',material.userData.scan?quiet:shade)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(sprig.x,0.,sprig.y));
      `);
  };
  material.customProgramCacheKey=()=>'turf-1';
}
