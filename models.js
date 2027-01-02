import {leafGlow,lacyShadow,lowSun} from './street-dusk.js';
import {fixedArtwork} from './texture-copies.js';
import {dropUploadedArray} from './static-storage.js';
import {greens,mandarins,basketMotion} from './market-basket.js';
import {glovePoses,stitchGlove,handlebarControls,leverPath,leverPivot} from './handlebar.js';
import {shrubShoots} from './shrub-shoots.js';
import {streetTree,figTree,streetBark,barkGrain,barkNormals,horizonPalm,palmFan,fanCrown,fanBark} from './street-trees.js';
import {canopyProfile} from './distance-canopy.js';
// Procedural models: trees, cars, lamps, the bike and its rider.
import * as T from './lib/three.module.min.js';
import {rng,photoTex} from './world.js';
const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
// Write the final arrays once. Shared input shapes are never modified.
// Some vehicle shaders address individual triangle corners, so preserve the
// expanded layout by default. Static parts can retain their vertex indices.
export function merge(list,indexed=false){
  let vertices=0,corners=0;
  for(const [g] of list){
    const n=g.attributes.position.count, count=g.index?.count??n;
    vertices+=indexed?n:count;
    corners+=count;
  }
  const P=new Float32Array(vertices*3),N=new Float32Array(vertices*3);
  const U=new Float32Array(vertices*2),C=new Float32Array(vertices*3);
  const index=indexed?new (vertices<65536?Uint16Array:Uint32Array)(corners):null;
  const point=new T.Vector3(),normal=new T.Vector3(),matrix=new T.Matrix3(),color=new T.Color();
  let base=0,offset=0;
  for(const [g,m,c] of list){
    const {position,normal:n,uv}=g.attributes,src=g.index?.array;
    const size=src?.length??position.count,count=indexed?position.count:size;
    if(index)for(let j=0;j<size;j++)index[offset++]=base+(src?src[j]:j);
    color.set(c??'#fff');
    if(m)matrix.getNormalMatrix(m);
    for(let j=0;j<count;j++){
      const i=!indexed&&src?src[j]:j,k=base+j;
      point.fromBufferAttribute(position,i);
      normal.fromBufferAttribute(n,i);
      if(m){point.applyMatrix4(m);normal.applyNormalMatrix(matrix)}
      point.toArray(P,3*k);
      normal.toArray(N,3*k);
      if(uv){U[2*k]=uv.getX(i);U[2*k+1]=uv.getY(i)}
      color.toArray(C,3*k);
    }
    base+=count;
  }
  const out=new T.BufferGeometry();
  out.setAttribute('position',new T.BufferAttribute(P,3));
  out.setAttribute('normal',new T.BufferAttribute(N,3));
  out.setAttribute('uv',new T.BufferAttribute(U,2));
  out.setAttribute('color',new T.BufferAttribute(C,3));
  if(index)out.setIndex(new T.BufferAttribute(index,1));
  return out;
}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,n=8,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o);
export const wind={value:0},carLight={value:0};
// One brake signal per moving instance. Reuse the existing lamp surfaces
// so a queue of braking cars costs no extra meshes, lights or draw calls.
export function brakeLamps(material,mask,indicator='0.'){
  const prepare=material.onBeforeCompile;
  const key=material.customProgramCacheKey===T.Material.prototype.customProgramCacheKey?'':material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
    prepare.call(material,shader,renderer);
    shader.vertexShader='attribute float brake; attribute vec3 turn; varying vec3 vLamps;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vLamps=vec3(brake,turn.x*position.x,abs(position.x)-(position.z>0.?turn.y:turn.z));`);
    shader.fragmentShader='varying vec3 vLamps;\n'+shader.fragmentShader
      .replace('#include <lights_fragment_begin>',`
        totalEmissiveRadiance+=vec3(1.65,.045,.012)*vLamps.x*(${mask});
        if(vLamps.y>.01){
          float amber=(${indicator});
          totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(3.7,.78,.018),amber);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.22,.004),amber);
        }
        #include <lights_fragment_begin>`);
  };
  material.customProgramCacheKey=()=>key+'-brake-turn-'+mask;
  return material;
}

// only white parts take the paint colour; lights, glass, plates and trim keep their own. moving ones light up at night
export function tintPaint(m,moving){
  const f=m.onBeforeCompile;
  // Keep bodies with custom wheel cutouts separate from stock paint.
  const hasKey=m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey;
  const stock=f===T.Material.prototype.onBeforeCompile&&!hasKey;
  const key='tint'+!!moving+m.type+(hasKey?'-'+m.customProgramCacheKey():stock?'':m.uuid);
  m.onBeforeCompile=s=>{f(s);s.uniforms.carL=moving?carLight:{value:0};s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(min(color.r,min(color.g,color.b))>.99)vColor*=instanceColor;\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float carL;').replace('#include <emissivemap_fragment>','if(vColor.r>.4&&vColor.g<.02&&vColor.b<.02)totalEmissiveRadiance+=vec3(1.,.03,.02)*(.12+carL*.6);if(vColor.b>.97&&vColor.r<.8)totalEmissiveRadiance+=vec3(1.,.93,.8)*carL*2.2;')};m.customProgramCacheKey=()=>key;
  return moving?brakeLamps(m,'vColor.r>.4 && vColor.g<.02 && vColor.b<.02 ? 1. : 0.',
    '(vColor.r>.4 && vColor.g<.02 && vColor.b<.02 || vColor.b>.97 && vColor.r<.8) ? smoothstep(-.007,.007,vLamps.z) : 0.'):m}
// Every leaf sheet of one build step is drawn on the same canvas, and only
// its pixels are kept until the upload.
let leafPen=null;
function leafSheet(S){
  if(leafPen?.canvas.width!==S){
    const c=document.createElement('canvas');c.width=c.height=S;
    leafPen=c.getContext('2d',{willReadFrequently:true});
    setTimeout(()=>{leafPen=null});
  }else leafPen.canvas.width=S; // clears the sheet and the pen's state
  return leafPen;
}
// Share of the 紫荆 flowers on the street trees that are open, by month.
// Petals are the only magenta in any leaf sheet.
export const flowering={value:1};
function leafMat(draw,opt={},S=512,sheer=0){const g=leafSheet(S);g.scale(S/256,S/256);draw(g);
  // Spread leaf colour into the empty pixels. A canvas holds colour times
  // alpha in whole steps, so at an alpha of one each channel is on or off.
  const a=g.getImageData(0,0,S,S).data,step=v=>v<127.5?0:255;let R=0,G=0,B=0,n=0;
  for(let i=0;i<a.length;i+=4)if(a[i+3]>200){R+=a[i];G+=a[i+1];B+=a[i+2];n++}
  R=step(R/n);G=step(G/n);B=step(B/n);
  for(let i=0;i<a.length;i+=4)if(a[i+3]<8){a[i]=R;a[i+1]=G;a[i+2]=B;a[i+3]=1}
  const t=new T.DataTexture(new Uint8Array(a.buffer),S,S);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=t.flipY=t.needsUpdate=true;
  fixedArtwork(t);
  const m=new T.MeshStandardMaterial({map:t,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,vertexColors:true,roughness:1,envMapIntensity:.6,...opt});
  m.onBeforeCompile=s=>{s.uniforms.wind=wind;s.uniforms.lowSun=lowSun;s.uniforms.flowering=flowering;s.uniforms.sheer={value:sheer};s.fragmentShader='uniform float lowSun,flowering,sheer;\n'+s.fragmentShader;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z;transformed.xz+=vec2(sin(wind*1.3+ph+position.y),cos(wind*1.1+ph+position.x))*.01*position.y;transformed.y+=sin(wind*2.7+position.x*3.+position.z*2.+ph)*.012;');
    // Stabilise cutout coverage against bright sky. A derivative-based
    // threshold changes with the neighbouring pixels as a twig moves.
    // Use a slightly coarser mip and a continuous, fixed coverage ramp.
    s.fragmentShader=s.fragmentShader
     .replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('map, vMapUv )','map, vMapUv, sheer>0.?.1:.46 )')+`
       // Distant mips blend petals into the leaves. Judge by hue so that the
       // blend turns green too, and leave bark alone.
       {vec3 c=diffuseColor.rgb;
       float petal=smoothstep(.35,.6,c.b/max(c.g,.001))*smoothstep(.5,.68,c.b/max(c.r,.001))*(1.-flowering);
       float leafy=max(c.g,.24*(c.r+c.b));
       diffuseColor.rgb=mix(c,leafy*vec3(.52,1.,.22),petal);}`)
     .replace('#include <alphatest_fragment>',`
       // A spray seen along its own plane smears into a pale streak. Let it
       // go; the sprays round it cover the place.
       vec3 across=vec3(0.,0.,1.);
       if(sheer>0.){
         across=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
         diffuseColor.a*=smoothstep(.05,.24,abs(dot(across,normalize(vViewPosition))));
       }
       #ifdef ALPHA_TO_COVERAGE
         diffuseColor.a=smoothstep(.17,.97,diffuseColor.a);
         if(diffuseColor.a==0.)discard;
       #else
         #include <alphatest_fragment>
       #endif`)
     .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g,''))
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     #if NUM_DIR_LIGHTS > 0
     // With the sun behind the blade, only some yellow green comes through.
     if(sheer>0.){float far=dot(across,normalize(vViewPosition))*dot(across,directLight.direction);
       reflectedLight.directDiffuse*=mix(vec3(.36,.46,.16),vec3(1.),smoothstep(-.12,.1,far));}
     {float back=pow(saturate(dot(-geometryViewDir,directLight.direction)*.6+.4),4.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.,1.15,.3)*(back*.3+.05)*(1.-.4*sheer);}
     #endif
     // Light filters down through a street tree, so its shade stays olive.
     // The crown normal can face away from the view, where the highlight runs
     // off to white. These leaves do without one.
     if(sheer>0.){reflectedLight.indirectDiffuse*=vec3(1.5,1.48,.8);reflectedLight.directSpecular=reflectedLight.indirectSpecular=vec3(0.);}
     ${leafGlow}`)};m.customProgramCacheKey=()=>'leaf-wind';m.userData.shade=lacyShadow(m);return m}
const card=(p,n,s,q,shade,bend=0,warmth=0)=>{
  const g=new T.PlaneGeometry(s,s);
  if(bend){
    // Give the two triangles different slopes, so the entire cluster
    // can't disappear edge-on. The normal still follows the whole crown.
    const v=g.attributes.position;
    for(let i=0;i<4;i++)v.setZ(i,(i===0||i===3?1:-1)*s*bend);
  }
  g.applyMatrix4(new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)));
  for(let i=0;i<4;i++)g.attributes.normal.setXYZ(i,n.x,n.y,n.z);
  const color=new T.Color().setRGB(1+warmth*.34,1+warmth*.064,1-warmth*.26);
  return [g,null,color.multiplyScalar(shade)];
};
function canvasTex(w,h,f,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function barkMaterial(){
  const map=photoTex('bark',150,.68,1.08);
  const c=map.image;
  barkGrain(c,rng);
  const {pixels,size}=barkNormals(c.getContext('2d').getImageData(0,0,c.width,c.height));
  const normalMap=new T.DataTexture(pixels,size,size);
  normalMap.wrapS=normalMap.wrapT=T.RepeatWrapping;
  normalMap.magFilter=T.LinearFilter;
  normalMap.minFilter=T.LinearMipmapLinearFilter;
  normalMap.generateMipmaps=true;
  normalMap.anisotropy=map.anisotropy;
  normalMap.needsUpdate=true;
  fixedArtwork(map);fixedArtwork(normalMap);
  const material=new T.MeshStandardMaterial({map,normalMap,color:0xb9b2a6,vertexColors:true,roughness:.96});
  // The bark photograph and its normal field move together. Draw the same
  // side of each tree through the near and intermediate mesh transition.
  material.onBeforeCompile=s=>{
    // No two stems bow alike. The bend fades out below the first leaves, so
    // the crown still sits on its branches and the foot on its spot.
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      varying float vStem;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vStem=position.y;
      #ifdef USE_INSTANCING
        vec2 bow=6.283*fract(instanceMatrix[3].xz*vec2(.1381,.1927));
        float stem=clamp(position.y/3.3,0.,1.);
        transformed.xz+=sin(3.1416*stem)*(.03+.012*bow.y)*vec2(cos(bow.x),sin(bow.x))
          +sin(6.2832*stem)*.035*vec2(cos(bow.y),sin(bow.y));
      #endif
    `).replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec2 barkPhase=fract(instanceMatrix[3].xz*vec2(.1381,.1927));
        vMapUv+=barkPhase;
        vNormalMapUv+=barkPhase;
      #endif
    `);
  };
  // Pale lichen sits in patches on the stem. The foot is dark with damp.
  const shade=material.onBeforeCompile;
  material.onBeforeCompile=s=>{
    shade(s);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vStem;`).replace('#include <color_fragment>',`#include <color_fragment>
      float patchy=texture2D(map,vMapUv*.21+.37,1.5).g;
      float lichen=smoothstep(.2,.34,patchy)*smoothstep(.5,1.5,vStem)*(1.-smoothstep(3.,6.,vStem));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.2,.16),.42*lichen);
      diffuseColor.rgb*=.8*mix(vec3(1.),vec3(.42,.47,.34),.75*(1.-smoothstep(.1,.7+patchy*2.,vStem)));`);
  };
  material.customProgramCacheKey=()=>'bark-phase';
  material.name='bark';
  return material;
}
export function treeModels(compact=false){
  const foliage=(draw,opt,S=compact?256:512,sheer)=>leafMat(draw,opt,S,sheer);
  const bark=barkMaterial();
  const leafDraw=(n,sz,h0)=>g=>{const r=rng(2);for(let i=0;i<n;i++){const k=i/n,a=r()*7,d=Math.sqrt(r())*112,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,s=sz*(.7+r()*.6),l=13+k*15+r()*9;g.save();g.translate(x,y);g.rotate(r()*7);g.scale(s,s*(.55+r()*.45));const q=g.createLinearGradient(0,-6,0,6);q.addColorStop(0,`hsl(${h0+r()*22},${34+r()*18}%,${l+5}%)`);q.addColorStop(.5,`hsl(${h0+r()*18},${34+r()*18}%,${l}%)`);q.addColorStop(1,`hsl(${h0+10},38%,${l*.72}%)`);g.fillStyle=q;g.beginPath();g.moveTo(-11,0);g.bezierCurveTo(-5,-7.5,5,-6,12,0);g.bezierCurveTo(5,6,-5,7.5,-11,0);g.fill();g.restore()}};
  const leaf=foliage(g=>shrubShoots(g,rng,{seed:275,hue:76,density:29,width:1.08,crown:true}),{},undefined,1),bush=foliage(g=>shrubShoots(g,rng));
  const frond=foliage(g=>{const r=rng(4);for(let i=0;i<252;i+=2.6)for(const s of[-1,1]){const l=(26+86*Math.sin(Math.min(1,(i+24)/256)*Math.PI*.93))*(.88+r()*.2);g.strokeStyle=`hsl(${76+r()*20},${32+r()*16}%,${13+r()*13}%)`;g.lineWidth=2.5;g.beginPath();g.moveTo(i,128);g.quadraticCurveTo(i+13,128+s*l*.55,Math.min(254,i+30+r()*6),128+s*l);g.stroke()}g.strokeStyle='#7f8449';g.lineWidth=4;g.beginPath();g.moveTo(0,128);g.lineTo(250,128);g.stroke()});
  const wood=(W,n)=>{
    const L=W.map(([a,b,r0,r1,k])=>{
      const sides=k===0?n+4:(k===1||r1===0)?n:4;
      const g=cyl(r1,r0,a.distanceTo(b)*1.03,sides,true);
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
      const matrix=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,new T.Vector3(1,1,1));
      return [g,matrix,k===0?'#a39a8c':'#8f8678'];
    });
    L.push([new T.CylinderGeometry(.19,.34,.5,n+4,1,true),M(0,.15,0),'#8a8174']);
    return merge(L,true);
  };
  const crown=(tips,per,size,seed,jx,jy,proxy=0,shoots=[],mantle=0)=>{
    const r=rng(seed),L=[],c=new T.Vector3();
    let lo=Infinity,hi=-Infinity;
    for(const t of tips){c.add(t);lo=Math.min(lo,t.y);hi=Math.max(hi,t.y)}
    c.multiplyScalar(1/tips.length);
    // Each mid-distance cluster sits on the same shoot, with the same
    // orientation as the first leaf card in the close canopy.
    for(const t of tips){
      const direction=rng(seed+Math.round(t.x*2345+t.y*789+t.z*1234));
      const yaw=direction()*Math.PI*2;
      // Sprays on one twig share a flush of new leaves. Keep the colour
      // field stable at the same fork in either canopy mesh.
      const warmth=.52*Math.sin(t.x*2.1+t.z*1.2+seed)+.36*Math.cos(t.y*3.5-seed);
      // Overlap the exposed upper shoots. A single large folded
      // polygon at the top reads as a spike against the sky.
      const pair=proxy&&t.y>hi-(hi-lo)*.23&&jy>.2;
      for(let i=0;i<(proxy?pair?2:1:per);i++){
        const angle=yaw+i*2.4+(direction()-.5)*.47;
        if(mantle){
          // Shoots point outward and up, and only their ends droop. Most
          // sprays lie like tiles on that slope, turned to the light. Every
          // third one follows the shoot itself and breaks the edge.
          const out0=new T.Vector3(t.x-c.x,0,t.z-c.z).normalize();
          const rise=(t.y-c.y)/(hi-lo);
          const facing=i%3===1?out0.multiplyScalar(-.55).setY(.8):
            out0.multiplyScalar(.75).setY(.62+.9*Math.max(0,rise));
          facing.add(new T.Vector3(direction()-.5,direction()-.5,direction()-.5).multiplyScalar(i%3===2&&per>3?1.7:.95)).normalize();
          const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),facing)
            .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),yaw+i*2.4));
          const p=t.clone();
          if(i)p.add(new T.Vector3(jx*(.2+r()*.2),0,0).applyQuaternion(q));
          // The last sprays fill the shade behind the leaf shell.
          if(i===4&&direction()<.5)continue;
          const inner=i===4?.24:0;
          p.lerp(c,inner);
          // The skirt hangs half a metre below its twigs and no further. People
          // walk under it and read the plates beside it.
          const side=(pair?proxy*.8:proxy||size)*(.82+direction()*.4);
          p.y=Math.max(p.y,lo-.5+side*.5);
          const out=p.clone().sub(c),n=new T.Vector3(out.x,out.y*1.23+.86,out.z).normalize();
          const level=Math.min(1,Math.max(0,(p.y-lo)/(hi-lo)));
          // Fresh leaves catch the light on some of the outer sprays.
          const fresh=!inner&&level>.3&&direction()<.17?.5:0;
          const rim=Math.min(1,Math.hypot(t.x-c.x,t.z-c.z)/mantle);
          const sh=(inner?.3:.34+.3*rim*rim+.14*direction())+.42*level+fresh*.34;
          const bend=(direction()<.5?-1:1)*(.05+.04*direction());
          L.push(card(p,n,side,q,sh,bend,inner?-.2:warmth*.55+fresh*.55));
          continue;
        }
        const tilt=i===0?.32+.48*direction():(direction()-.5)*1.78;
        const q=new T.Quaternion().setFromEuler(
          new T.Euler(-Math.PI/2+tilt,angle,(direction()-.5)*1.19,'YXZ'));
        // Grow out along the local blade. The inner part of each
        // spray always overlaps the twig, including at the skyline.
        const offset=new T.Vector3(i?jx*(.14+r()*.15):0,0,0).applyQuaternion(q);
        offset.y*=jy/jx;
        const p=t.clone().add(offset);
        const out=p.clone().sub(c);
        out.y=out.y*1.23+.86;
        const dist=out.length(),n=out.normalize();
        const sh=.48+.58*Math.min(1,Math.max(0,((p.y-lo)/(hi-lo+.8))*.65+dist*.13));
        const bend=(direction()<.5?-1:1)*(.039+.031*direction());
        L.push(card(p,n,(pair?proxy*.78:proxy||size)*(.85+direction()*.33),q,sh,bend,warmth));
      }
    }
    // A few hanging sprays grow from the lower fork joints. Their
    // orientation and shading stay fixed across both close detail levels.
    for(const point of shoots){
      const d=rng(seed+Math.round(point.x*1097+point.z*497));
      const a=Math.atan2(point.x,point.z),s=.83+.44*d();
      const normal=new T.Vector3(Math.sin(a),.46,Math.cos(a)).normalize();
      for(let j=0;j<(proxy?1:3);j++){
        const p=point.clone().addScaledVector(normal,j*.13);
        p.y-=.09+j*.073;
        const q=new T.Quaternion().setFromEuler(new T.Euler(.27+d()*.42,a+2.1*j-.58,d()-.5,'YXZ'));
        L.push(card(p,normal,s*(proxy?1.21:1),q,.71+.15*d(),.086));
      }
    }
    return merge(L,true);
  };
  const A=streetTree(17,0,rng),B=streetTree(29,1,rng),O=streetTree(43,2,rng);
  const F=figTree(23,rng);
  const TI=(()=>{const r=rng(61),W=[],tips=[],V=(x,y,z)=>new T.Vector3(x,y,z);for(let i=0;i<5;i++)W.push([V(0,i*1.75-.1,0),V(0,i*1.75+1.7,0),.17-i*.03,.14-i*.03,0]);[[2.6,2.9],[3.9,3],[5.2,2.5],[6.4,1.9],[7.5,1.2],[8.4,.5]].forEach(([y,R],t)=>{const n=6;for(let i=0;i<n;i++){const a=i/n*6.283+t*.6+r()*.3,e=V(Math.cos(a)*R,y+.45+r()*.15,Math.sin(a)*R),s=V(0,y,0);W.push([s,e,.05,.02,1]);for(const f of[.42,.72,1]){const m=s.clone().lerp(e,f);tips.push(m);if(f>.5)for(const o of[-1,1]){const q=m.clone().add(V(Math.cos(a+1.57*o)*R*.26,.05,Math.sin(a+1.57*o)*R*.26));W.push([m,q,.018,.01,2]);tips.push(q)}}}});return{W,tips}})();
  const leafB=foliage(g=>shrubShoots(g,rng,{seed:220,hue:82,density:31,width:1.13,crown:true}),{},undefined,1),fine=foliage(leafDraw(620,.62,78)),bloom=foliage(g=>{leafDraw(330,.98,80)(g);const r=rng(12);for(let i=0;i<29;i++){const a=r()*7,d=Math.sqrt(r())*108;g.save();g.translate(128+Math.cos(a)*d,128+Math.sin(a)*d);g.rotate(r()*7);g.scale(.75+r()*.5,.6+r()*.5);for(let k=0;k<5;k++){g.rotate(1.2566);g.fillStyle=`hsl(${312+r()*14},${41+r()*16}%,${37+r()*22}%)`;g.beginPath();g.ellipse(7,0,7.5,3.3,0,0,7);g.fill()}g.fillStyle='#e9c9dd';g.beginPath();g.arc(0,0,1.8,0,7);g.fill();g.restore()}});
  const kind=(Q,lf,per,s,sd,jx,jy,ps)=>{
    const tiered=Q===TI;
    const full=tiered?(compact?null:wood(Q.W,7)):streetBark(Q,true,compact);
    const simple=tiered?wood(Q.W.filter(w=>w[4]<2),3):streetBark(Q,false);
    const tips=tiered?Q.tips.filter((_,i)=>i%2===0):Q.tips;
    const mantle=tiered||Q===O?0:Q===F?5.4:3.4;   // radius of the lit rim, or none
    const shoots=tiered?[]:Q.paths.filter(p=>p.level===2).map(p=>p.points[2]);
    return {
      hi:[[full||simple,bark],[crown(Q.tips,compact?Math.min(3,per):per,s,sd,jx,jy,0,shoots,mantle),lf]],
      mid:[[simple,bark],[crown(tips,per,s,sd,jx,jy,ps,shoots,mantle),lf]]
    };
  };
  const palm=(n,seg)=>{const r=rng(8),L=[];for(let i=0;i<n;i++){const a=i*2.4+r()*.2,up=1.05-(i/n)*1.45;for(const sd of[-1,1]){let x=.1,y=7.5,e=up;const g=new T.BufferGeometry(),P=[],U=[],N=[],I=[];for(let k=0;k<=seg;k++){const t=k/seg,w=.62*sd,dr=.12+.34*t;P.push(x,y,0,x-.05,y-dr*.9,w);U.push(t,.5,t,.5+sd*.5);N.push(.2,.9,-sd*.1,.15,.8,sd*.5);if(k<seg)I.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);x+=Math.cos(e)*3.3/seg;y+=Math.sin(e)*3.3/seg;e-=(1.5+t*1.1)/seg}
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);L.push([g,M(0,0,0,0,a,0),new T.Color().setScalar(.62+.38*(1-i/n))])}}return merge(L,true)};
  const ptrunk=(n,fan=false)=>{
    const shape=fan?[[.3,-.2],[.27,.12],[.215,.4],[.18,1.85],[.17,3.5],[.24,3.85],[.33,4.3],[.27,4.75],[.05,5.1]]:
      [[.27,-.1],[.24,.4],[.185,1.2],[.2,3],[.19,4.8],[.145,6.1],[.15,6.3],[.13,7.1],[.07,7.6]];
    const g=new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),n);
    const o=merge([[g,null,'#fff']],true),{color,uv,position}=o.attributes;
    for(let i=0;i<position.count;i++){
      const y=position.getY(i),shade=.56+.44*T.MathUtils.smoothstep(y,.02,1.2);
      const q=fan?y>3.6?[.5,.4,.34]:[1,1,1]:y>6.2?[.2,.3,.1]:[.56,.55,.5];
      color.setXYZ(i,q[0]*shade,q[1]*shade,q[2]*shade);
      uv.setY(i,(y-shape[0][1])/(shape.at(-1)[1]-shape[0][1]));
    }
    return o;
  };
  const fanLeaf=leafMat(g=>palmFan(g,rng),{},256);
  const fanMap=canvasTex(128,512,(g,w,h)=>fanBark(g,w,h,rng),true);
  fixedArtwork(fanMap);
  const fanStem=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,map:fanMap});
  const horizon=close=>[[ptrunk(close?12:7,true),fanStem],[fanCrown(close,rng),fanLeaf]];
  const shrub=(()=>{const r=rng(6),L=[];for(let i=0;i<30;i++){const a=r()*6.3,h=r(),p=new T.Vector3(Math.cos(a)*.62*(1-h*.35),.16+h*.62,Math.sin(a)*.42*(1-h*.35)),n=new T.Vector3(p.x*1.2,.75,p.z*1.2).normalize();L.push(card(p,n,.62+r()*.25,new T.Quaternion().setFromEuler(new T.Euler(r()*6,r()*6,r()*6)),.42+h*.58,(i%2?1:-1)*.077))}return merge(L,true)})();
  const low=[
    [A,5,8.7,1.15],[B,4.4,8.9,1.1],[O,5.1,7.15,1.25],[TI,4.45,10.28,1.03],
    [{},3.7,9.38,0],[F,6.9,11,1.6]
  ].map(([s,r,h,w],k)=>canopyProfile(s,r,h,w,k===5?0:k,k<2||k===5?g=>foliage(g,{},undefined,1):foliage,rng));
  const pbMap=canvasTex(64,512,(g,w,h)=>{const r=rng(5);g.fillStyle='#c4bfb2';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6+r()*7){g.fillStyle=`rgba(50,44,36,${.12+r()*.3})`;g.fillRect(0,y,w,1+r()*2)}for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()<.5?'40,40,34':'240,238,230'},.16)`;g.fillRect(r()*w,r()*h,2+r()*8,1+r()*5)}},true);
  fixedArtwork(pbMap);
  const pb=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,map:pbMap});
  return {
    low:[...low.slice(0,4),low[5],low[5]],
    twins:compact?[]:[kind(streetTree(38,0,rng),leaf,5,1.5,1,1.5,1.05,2.05),
      kind(streetTree(58,1,rng),leafB,5,1.4,5,1.3,1.2,1.9)],
    more:[kind(B,leafB,5,1.4,5,1.3,1.2,1.9),kind(O,bloom,6,1.3,7,1.35,.9,2.08),
      kind(TI,fine,3,1.05,9,.8,.18,1.75),
      // The fig row, and the two great figs with more and finer sprays.
      kind(F,leaf,6,1.8,3,1.55,1.05,2.9),kind(F,leaf,compact?6:9,compact?1.8:1.45,3,1.5,1.1,2.9)],
    tree:{...kind(A,leaf,5,1.5,1,1.5,1.05,2.05),low:[low[0]]},
    fan:{matches:horizonPalm,hi:horizon(true),mid:horizon(false)},
    palm:{hi:[[ptrunk(14),pb],[palm(17,8),frond]],mid:[[ptrunk(5),pb],[palm(11,3),frond]],low:[low[4]]},
    shrub:[[shrub,bush]]
  };
}
const releaseGeo=g=>{g.computeBoundingBox();g.computeBoundingSphere();for(const a of Object.values(g.attributes))a.onUpload(dropUploadedArray);if(g.index)g.index.onUpload(dropUploadedArray);return g};
// grass tufts and fallen leaves, scattered around the rider
export function litterModels(){
  const r=rng(41),P=[],N=[],C=[],I=[];for(let b=0;b<13;b++){const a=r()*6.28,d=Math.sqrt(r())*.24,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.035+r()*.06,w=.0045+r()*.0035,t=r()*6.28,lx=Math.cos(t),lz=Math.sin(t),be=.02+r()*.06,k=P.length/3;for(let s=0;s<3;s++){const q=s/2,ww=w*(1-q*.92),cx=x+lx*be*q*q,cz=z+lz*be*q*q;P.push(cx-lz*ww,h*q,cz+lx*ww,cx+lz*ww,h*q,cz-lx*ww);for(let j=0;j<2;j++){N.push(lx*.25,1,lz*.25);const c=.28+q*.64;C.push(c*.84,c,c*1.07)}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);releaseGeo(g);
  const gm=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75,envMapIntensity:.5});gm.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wind;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(wind*2.+instanceMatrix[3].x*.9+instanceMatrix[3].z*.6)*position.y*.18;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g,''))};gm.customProgramCacheKey=()=>'turf-wind';
  const l=new T.BufferGeometry(),q=[[-.035,0,0],[-.012,.004,.014],[.014,.006,.013],[.038,.012,0],[.014,.006,-.013],[-.012,.004,-.014]];l.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));l.setAttribute('normal',new T.Float32BufferAttribute(q.flatMap(()=>[0,1,0]),3));l.setIndex([0,1,5,1,2,5,2,4,5,2,3,4]);releaseGeo(l);
  return{grass:g,gm,leaf:l,lm:new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8})}}
// Distant poles retain their height, arm and light, without the base
// moulding and the small plates above each luminaire.
export function distantLamp(){
  return releaseGeo(merge([
    [cyl(.05,.085,6.4,4,true),M(0,3.2,0),'#4b5652'],
    [cyl(.035,.035,1.5,3,true),M(.7,6.45,0,0,0,-1.4),'#4b5652'],
    [box(.73,.105,.32),M(1.5,6.56,0,0,0,.12),'#424b51']
  ],true));
}
export function lampModel(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4}),h=new T.MeshStandardMaterial({color:0xf4efe2,emissive:0xffd08a,emissiveIntensity:0,roughness:.4});
  return{m,h,g:releaseGeo(merge([[cyl(.05,.085,6.4,7),M(0,3.2,0),'#4b5652'],[cyl(.13,.16,.5,8),M(0,.25,0),'#3c4643'],[cyl(.035,.035,1.5,6),M(.7,6.45,0,0,0,-1.4),'#4b5652'],
    [box(.73,.105,.32),M(1.5,6.56,0,0,0,.12),'#424b51'],
    [box(.49,.04,.24),M(1.5,6.63,0,0,0,.12),'#636e72']],true)),
    k:releaseGeo(merge([[box(.60,.034,.24),M(1.508,6.49,0,0,0,.12)]],true))}}
// Distant parked cars: a body, tapered glass cabin and four wheel faces.
// White vertices pick up the original instance paint, including the roof.
export function parkedCarSilhouette(){
  // A raked bonnet, inset sill and lamp pairs still fit in forty
  // triangles. Only white faces take the individual paint colour.
  const belt=z=>.897-z*.036;
  const body=box(1.8,.69,4.48).translate(0,.6,0);
  const sidewall=body.attributes.position;
  for(let i=0;i<sidewall.count;i++){
    if(sidewall.getY(i)>.6)sidewall.setY(i,belt(sidewall.getZ(i)));
    else sidewall.setX(i,sidewall.getX(i)*.93);
  }
  body.computeVertexNormals();
  const cab=box(1.58,.5,2.8).translate(0,1.18,-.28);
  const pos=cab.attributes.position;
  for(let i=0;i<pos.count;i++){
    const z=pos.getZ(i);
    if(pos.getY(i)>1)pos.setXYZ(i,pos.getX(i)*.88,1.43,z*.55-.27);
    else pos.setY(i,belt(z)-.006);
  }
  cab.computeVertexNormals();
  const parts=[[body,null,'#fff'],[cab,null,'#1a242a']];
  for(const side of [-1,1]){
    for(const z of [-1.35,1.35]){
      parts.push([new T.PlaneGeometry(.56,.56),M(side*.91,.28,z,0,side*Math.PI/2),'#141414']);
    }
    parts.push([new T.PlaneGeometry(.43,.164),M(side*.59,.773,-2.25,0,Math.PI),'#c01616'],
      [new T.PlaneGeometry(.45,.138),M(side*.59,.669,2.25),'#d5eaff']);
  }
  const g=merge(parts,true);
  const {normal,color}=g.attributes;
  for(let i=0;i<normal.count;i++) if(normal.getY(i)>.99) color.setXYZ(i,1,1,1);
  return releaseGeo(g);
}
export function carLow(){
  const ex=(pt,w,b)=>{const s=new T.Shape();pt.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:3});g.translate(0,0,-(w-2*b)/2);return g};
  const L=[[ex([[-2.15,.34],[2.1,.34],[2.2,.52],[2.12,.78],[1.15,.93],[-1.75,.98],[-2.2,.92],[-2.25,.5]],1.8,.07),null,'#ffffff'],[ex([[-1.75,.95],[1.05,.92],[.28,1.38],[-1.2,1.42]],1.56,.05),null,'#10171b'],[ex([[-1.2,1.41],[.24,1.38],[.1,1.45],[-1,1.48]],1.4,.04),null,'#ffffff']];
  for(const x of[-1.35,1.35])for(const z of[-.82,.82]){L.push([cyl(.34,.34,.24,16),M(x,.34,z,Math.PI/2),'#141414'],[cyl(.2,.2,.25,10),M(x,.34,z,Math.PI/2),'#8e9496']);}
  // Put lights and trim outside the bevel. The previous lamp boxes sat
  // partly inside the boot and the white headlamps inherited body paint.
  const panel=(x,y,z,w,h,color)=>L.push([new T.PlaneGeometry(w,h),M(x,y,z,0,Math.sign(x)*Math.PI/2),color]);
  for(const side of [-1,1]){
    const z=side*.62;
    panel(2.26,.68,z,.4,.12,'#d5eaff');
    panel(-2.315,.78,z,.4,.14,'#c01616');
    panel(-2.317,.76,z,.24,.025,'#ebba91');
    L.push([box(.2,.13,.1),M(.72,.98,z*1.58),'#1b1b1b'],
      [box(.072,.45,.025),M(-.35,1.18,side*.784),'#1e2529']);
  }
  panel(2.274,.56,0,.8,.26,'#212729');
  panel(2.28,.48,0,.42,.11,'#1d5fc0');
  panel(-2.329,.55,0,.42,.11,'#1d5fc0');
  panel(-2.323,.394,0,1.48,.052,'#303539');
  const g=merge(L,true);g.rotateY(-Math.PI/2);  // nose toward +z
  return{g,m:tintPaint(new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.25}))}}
export function carModel(){
  const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},loft=(st,sec,col,cap)=>{const V=st.map(z=>sec(z).map(p=>[p[0],p[1],z]));if(cap)for(const e of[0,1]){const q=e?V[V.length-1]:V[0],cy=(q[0][1]+q[q.length>>1][1])/2,z=q[0][2]+(e?.03:-.03);const c=q.map(p=>[p[0]*.05,cy+(p[1]-cy)*.05,z]);e?V.push(c):V.unshift(c)}
    const m=V[0].length,I=[],g=new T.BufferGeometry();for(let a=0;a<V.length-1;a++)for(let b=0;b<m-1;b++){const o=a*m+b;I.push(o,o+m,o+1,o+1,o+m,o+m+1)}
    g.setAttribute('position',new T.Float32BufferAttribute(V.flat(2),3));g.setIndex(I);g.computeVertexNormals();const h=g.toNonIndexed(),C=[];for(let a=0;a<V.length-1;a++)for(let b=0;b<m-1;b++){const c=new T.Color(col((V[a][0][2]+V[a+1][0][2])/2,b,m));for(let k=0;k<6;k++)C.push(c.r,c.g,c.b)}h.setAttribute('color',new T.Float32BufferAttribute(C,3));return h};
  const L=2.28,Z=[];for(let i=0;i<=34;i++)Z.push(-L+i/34*2*L);
  const belt=z=>.93-.2*ss(1,2.25,z)-.05*ss(1.7,2.28,-z)+.02*Math.cos(z),wid=z=>.905*(1-.2*Math.pow(Math.abs(z)/L,5)-.08*Math.pow(Math.abs(z)/L,2)),end=z=>ss(L,L-.16,Math.abs(z));
  const body=loft(Z,z=>{const W=wid(z),B=belt(z),e=end(z),lo=.24+.03*(1-e),o=[];const pr=[[.9,0],[.97,.12],[1,.32],[1,.5],[.985,.66],[.965,.74],[.955,.8],[.9,.93],[.74,.985],[.4,1.01],[0,1.02]];const right=pr.map(([a,b])=>[a*W,lo+(B-lo)*(b*(.86+.14*e)+(1-e)*.05)]);for(const p of right)o.push([p[0],p[1]]);for(const p of right.slice(0,-1).reverse())o.push([-p[0],p[1]]);return o},(z,k,m)=>k<1||k>m-3?'#1a1b1c':'#ffffff',true);
  const G=[];for(let i=0;i<=22;i++)G.push(-1.98+i/22*3.05);const roof=z=>belt(z)-.03+.55*Math.min(ss(-2.05,-1.05,z),ss(1.1,.12,z));
  const pil=z=>(z>-.42&&z<-.3)||z<-1.62;
  const glass=loft(G,z=>{const B=belt(z)-.035,R=roof(z),W=wid(z)*.93,o=[],pr=[[1,0],[.955,.3],[.9,.62],[.84,.88],[.76,.97],[.5,1],[0,1.012]];for(const[a,b]of pr)o.push([a*W,B+(R-B)*b]);for(const[a,b]of pr.slice(0,-1).reverse())o.push([-a*W,B+(R-B)*b]);return o},(z,k,m)=>{const top=k>=4&&k<=7,edge=k===3||k===8;return(top&&z>-1.2&&z<.25)||(edge&&z<.95)||(!top&&!edge&&pil(z))?'#ffffff':'#07090a'});
  const X=g=>g.index?g.toNonIndexed():g,bits=[];const J=(g,m,c)=>bits.push([g,m,c]);
  for(const x of[-1,1]){J(new T.SphereGeometry(1,12,8),M(x*.62,.63,2.06,0,x*.35,0,.2,.075,.13),'#dfe6ff');J(new T.SphereGeometry(1,12,8),M(x*.6,.77,-2.15,0,0,0,.25,.075,.13),'#c01616');J(new T.SphereGeometry(1,10,8),M(x*.98,.99,.72,0,0,0,.1,.07,.06),'#fff');J(box(.02,.022,.17),M(x*.905,.76,-.55),'#d8dadb');J(box(.02,.022,.17),M(x*.905,.76,.36),'#d8dadb')}
  J(box(1.1,.16,.05),M(0,.4,2.295),'#0c0d0e');J(box(.8,.09,.05),M(0,.6,2.29),'#111');J(box(.44,.13,.02),M(0,.42,2.325),'#1f8a58');J(box(.46,.14,.02),M(0,.58,-2.32),'#1f8a58');J(box(.3,.05,.012),M(0,.58,-2.332),'#e8efe9');J(box(.3,.05,.012),M(0,.42,2.337),'#e8efe9');J(box(.62,.02,.02),M(0,.72,-2.3),'#aeb3b6');J(box(.5,.035,.02),M(0,1.02,-1.86),'#c01616');J(box(1.3,.14,.04),M(0,.35,-2.3),'#15171a');
  const nn=g=>{const n=X(g);return n},mg=(list)=>{const P=[],N=[],C=[];for(const g of list){const h=nn(g);if(g.index){const c=h.attributes.color.array;for(let i=0;i<c.length;i+=9)for(let k=3;k<9;k++)c[i+k]=c[i+k%3]}P.push(...h.attributes.position.array);N.push(...h.attributes.normal.array);C.push(...h.attributes.color.array)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));return o};
  const paint=mg([body,glass,merge(bits)]);const W=[];for(const x of[-1,1])for(const z of[-1.36,1.38]){W.push([cyl(.385,.385,.05,28),M(x*.68,.35,z,0,0,Math.PI/2),'#060606'],[new T.TorusGeometry(.265,.07,8,24),M(x*.765,.33,z,0,Math.PI/2),'#17181a'],[cyl(.2,.2,.1,20),M(x*.775,.33,z,0,0,Math.PI/2),'#6d7174'],[cyl(.05,.05,.12,10),M(x*.782,.33,z,0,0,Math.PI/2),'#2b2d2f']);for(let i=0;i<5;i++)W.push([box(.02,.17,.045),M(x*.83,.33+Math.cos(i*1.257)*.105,z+Math.sin(i*1.257)*.105,i*1.257,0,0),'#b9bdc0'])}W.push([box(1.6,.2,3.9),M(0,.25,0),'#08090a']);
  const paintM=mv=>{const pm=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.32,metalness:.05,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide});
  pm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 oP;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(oP.x)>.55&&min(distance(oP.zy,vec2(-1.36,.34)),distance(oP.zy,vec2(1.38,.34)))<.375)discard;')};pm.customProgramCacheKey=()=>'car-arch';return tintPaint(pm,mv)};
  return{g:paint,m:paintM(false),mv:paintM(true),w:merge(W),wm:tintPaint(new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.2}))}}
import {busSide,busEnds,busWheel,busTrim,busGlass} from './bus-detail.js';
// a city bus (red 312) or the estate's own white and teal bus, painted on one sheet
// Share normals across gentle folds, so a bent panel shades as a curve.
function softenEdges(P,N){
  const at=new Map(),n=N.length/3,out=new Float32Array(N.length);
  const key=i=>Math.round(P[3*i]*500)+','+Math.round(P[3*i+1]*500)+','+Math.round(P[3*i+2]*500);
  for(let i=0;i<n;i++){const k=key(i);if(!at.has(k))at.set(k,[]);at.get(k).push(i)}
  for(const group of at.values())for(const i of group){
    for(const j of group){
      if(N[3*i]*N[3*j]+N[3*i+1]*N[3*j+1]+N[3*i+2]*N[3*j+2]<.72)continue;
      for(let k=0;k<3;k++)out[3*i+k]+=N[3*j+k];
    }
    const l=Math.hypot(out[3*i],out[3*i+1],out[3*i+2])||1;
    for(let k=0;k<3;k++)out[3*i+k]/=l;
  }
  for(let i=0;i<N.length;i++)N[i]=out[i];
}
export function busModel(city,compact=false){
  const W0=1.25,L=5.3,Y0=.42,Y1=3.02,ring=[[-W0,Y0],[-W0,2.55],[-W0+.06,2.8],[-W0+.22,Y1-.06],[-W0+.5,Y1],[0,Y1+.05],[W0-.5,Y1],[W0-.22,Y1-.06],[W0-.06,2.8],[W0,2.55],[W0,Y0]],nose=.26,tail=.13,zs=[-L+tail,-L+.35,L-.55,L-nose];
  const c=document.createElement('canvas');c.width=compact?768:2048;c.height=compact?384:1024;const g=c.getContext('2d'),body=city?'#c4182b':'#f1f3f0',F='"Noto Sans SC","PingFang SC",sans-serif';if(compact)g.scale(.375,.375);g.fillStyle=body;g.fillRect(0,0,2048,1024);
  // side: 0..2048 x 0..512, one metre = 193 px along, 197 up
  const gl=(x,y,w,h)=>{const q=g.createLinearGradient(x,y,x+w*.3,y+h);q.addColorStop(0,'#46565e');q.addColorStop(.5,'#1a2226');q.addColorStop(1,'#0c1012');g.fillStyle=q;g.fillRect(x,y,w,h)};
  // +Z is forward. The kerb side (-X) gets the full top row. Use the
  // remaining half-width panel next to the end caps for the driver's side.
  for(const kerb of [true,false]){
    g.save();
    if(!kerb){g.translate(1024,512);g.scale(.5,1)}
    if(!city){g.fillStyle='#1d8f8a';g.beginPath();g.moveTo(0,512);g.lineTo(0,350);g.bezierCurveTo(600,300,1300,460,2048,330);g.lineTo(2048,512);g.fill();g.fillStyle='#7cc6bd';g.beginPath();g.moveTo(0,350);g.bezierCurveTo(600,300,1300,460,2048,330);g.lineTo(2048,312);g.bezierCurveTo(1300,440,600,270,0,330);g.fill()}
    busSide(g,kerb,city);
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#111';g.fillRect(560,40,420,46);g.fillStyle='#ff9b2e';g.font=`700 38px ${F}`;g.fillText(city?'312 祈福新邨':'祈福新邨',770,64);
    g.fillStyle=city?'#fff':'#0d6b66';g.font=`700 42px ${F}`;
    const labelX=city?(kerb?1420:628):(kerb?1225:1024);
    g.fillText(city?'广州公交':'祈福新邨 CLIFFORD ESTATES',labelX,city?356:338,kerb?500:720);
    g.restore();
  }
  g.textAlign='center';g.textBaseline='middle';
  // front 0..512, back 512..1024 on the lower half
  for(const X of[0,512]){const fr=X===0;g.fillStyle=body;g.fillRect(X,512,512,512);g.fillStyle='#121517';if(city||fr){g.beginPath();g.roundRect(X+14,524,484,fr?320:250,40);g.fill()}gl(X+34,fr?600:560,444,fr?215:150);g.fillStyle='#0a0a0a';g.fillRect(X+70,534,372,56);g.fillStyle='#ff8d24';g.font=`700 ${fr&&city?40:44}px ${F}`;g.fillText(city?(fr?'祈福新邨 312 滘口客运站':'312'):'祈福新邨',X+256,563,360);
    if(!fr){
      g.fillStyle='#212326';for(let k=0;k<7;k++)g.fillRect(X+128,791+k*14,256,8);
    }
    if(!city){g.fillStyle='#1d8f8a';g.fillRect(X,890,512,134)}
    for(const x of [36,392]){
      const y=fr?872:880;
      g.fillStyle='#303538';g.beginPath();g.roundRect(X+x-6,y-6,96,52,18);g.fill();
      g.fillStyle=fr?'#fbfdff':'#ff3a2a';g.beginPath();g.roundRect(X+x,y,84,40,14);g.fill();
      g.fillStyle=fr?'#929ea4':'#a8120d';g.fillRect(X+x+(x<256?32:47),y,5,40);
      g.fillStyle='#ff9d29';g.fillRect(X+x,y-16,84,7);
    }
    g.fillStyle='#137a48';g.fillRect(X+196,936,120,38);g.fillStyle='#fff';g.font='700 26px sans-serif';g.fillText(city?'粤A·033':'粤A·066',X+256,956);g.fillStyle='#16191a';g.fillRect(X,992,512,32)}
  busEnds(g,city);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  fixedArtwork(t);
  const P=[],N=[],U=[],Cc=[],tri=(q,uv)=>{const a=new T.Vector3(...q[0]),n=new T.Vector3(...q[1]).sub(a).cross(new T.Vector3(...q[2]).sub(a)).normalize();q.forEach((v,i)=>{P.push(...v);N.push(n.x,n.y,n.z);U.push(...uv(v,n));Cc.push(1,1,1)})};
  const side=(v,n)=>{
    if(Math.abs(n.x)<.5)return [.3,.99];
    const right=n.x<0,u=.5+(right?1:-1)*v[2]/(2*L),h=(v[1]-Y0)/(Y1-Y0);
    return right?[u,.503+.494*h]:[.503+.494*u,.003+.494*h];
  };
  const cap=o=>v=>[(o?.5-v[0]/(2*W0):.5+v[0]/(2*W0))*.25+(o?.25:0),(v[1]-Y0)/(Y1-Y0+.05)*.5];
  const R=zs.map(z=>ring.map(([x,y])=>[x,y,z]));
  // Replace each long side quad with a strip whose bottom edge follows
  // the two wheel openings. The tyres stay just inside the body envelope.
  const axles=[-3.1,3],arch=.58,tyre=.49,angle=Math.asin((tyre-Y0)/arch);
  const sill=[[zs[1],Y0]];
  for(const z of axles)for(let i=0;i<=14;i++){
    const a=-angle+(Math.PI+2*angle)*i/14;
    sill.push([z-arch*Math.cos(a),tyre+arch*Math.sin(a)]);
  }
  sill.push([zs[2],Y0]);
  for(let i=0;i<R.length-1;i++)for(let j=0;j<ring.length-1;j++){
    if(i===1&&(j===0||j===ring.length-2)){
      const x=R[i][j][0];
      for(let k=1;k<sill.length;k++){
        const [z,y]=sill[k-1],[z1,y1]=sill[k];
        const a=[x,y,z],b=[x,y1,z1],d=[x,2.55,z1],e=[x,2.55,z];
        tri(x<0?[a,b,d]:[a,d,b],side);tri(x<0?[a,d,e]:[a,e,d],side);
      }
      continue;
    }
    const a=R[i][j],b=R[i+1][j],d=R[i+1][j+1],e=R[i][j+1];tri([a,b,d],side);tri([a,d,e],side)
  }
  // Both ends round off towards the sides and roof, and the screen bows a
  // little. Each step is the same outline drawn in towards the sill.
  const steps=[1,.985,.955,.91,.855,.8,.5,0];
  for(const o of [0,1]){
    const deep=o?tail:nose,shell=steps.map(c=>ring.map(([x,y])=>{
      const e=Math.max(0,(c-.8)/.2),z=L-deep*(1-Math.sqrt(1-e*e))+(o?.01:.05)*(1-c*c);
      return [x*c,Y0+(y-Y0)*c,o?-z:z];
    }));
    for(let i=0;i<steps.length-1;i++)for(let j=0;j<ring.length-1;j++){
      const a=shell[i][j],b=shell[i+1][j],d=shell[i+1][j+1],e=shell[i][j+1];
      tri(o?[a,d,b]:[a,b,d],cap(o));tri(o?[a,e,d]:[a,d,e],cap(o));
    }
  }
  softenEdges(P,N);
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  const K=[],rolling=[];
  for(const sign of [-1,1])for(const z of axles){
    K.push([box(.05,.73,1.2),M(sign*.86,.77,z),'#090c0d']);
    busWheel(rolling,M,sign,z,tyre);
  }
  K.push([box(2.3,.35,9.6),M(0,.4,0),'#111315'],[box(1.9,.28,3),M(0,3.12,-1),city?'#8d0f1e':'#dfe3e0'],[box(1.7,.24,1.4),M(0,3.12,2.4),'#cfd4d2']);
  busTrim(K,M,axles,tyre,arch,angle);
  const paint=new T.MeshPhysicalMaterial({map:t,roughness:.42,clearcoat:.52,clearcoatRoughness:.245,side:T.DoubleSide});
  // Rear lamp centres in the 2048 × 1024 atlas. Match the painted 84 × 40
  // rounded rectangles, keeping the red city bus body dark around them.
  paint.onBeforeCompile=shader=>{
    shader.uniforms.busNight=carLight;
    shader.vertexShader='attribute float shuttle; varying float vShuttle;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvShuttle=shuttle;');
    shader.fragmentShader='varying float vShuttle; uniform float busNight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 atlas=vMapUv*vec2(2048.,1024.);
      vec2 tail=abs(atlas-vec2(768.,124.));
      vec2 lens=abs(tail-vec2(178.,0.))-vec2(28.,6.);
      float stopLamp=1.-smoothstep(12.,14.,length(max(lens,vec2(0.))));
      vec2 upper=abs(atlas-vec2(768.,416.5))-vec2(44.,1.5);
      float highStop=1.-smoothstep(3.,5.,length(max(upper,vec2(0.))));
      vec2 projector=vec2(abs(atlas.x-256.)-178.,atlas.y-132.);
      projector.x-=clamp(floor(projector.x/32.+.5),-1.,1.)*32.;
      float headLamp=1.-smoothstep(11.,13.,length(projector));
      float night=min(1.,busNight);
      bool flank=atlas.y>512.||atlas.x>1024.;
      vec2 panel=atlas.y>512.?vec2(atlas.x,(1024.-atlas.y-3.072)/.988):
        vec2((atlas.x-1030.144)/.494,(512.-atlas.y-3.072)/.988);
      bool signPanel=flank?abs(panel.x-770.)<210.&&abs(panel.y-64.)<22.:
        abs(mod(atlas.x,512.)-256.)<186.&&abs(atlas.y-461.)<28.;
      // The cobalt wrap in the October 2025 boarding photographs.
      // Reuse the white shuttle atlas and reverse its teal lettering.
      if(vShuttle>.5&&!signPanel){
        vec3 paint=diffuseColor.rgb;
        float lettering=flank&&panel.y>312.&&panel.y<364.&&abs(panel.x-1030.)<395.?
          (1.-smoothstep(.18,.43,paint.g))*smoothstep(.06,.127,paint.g):0.;
        float enamel=max(smoothstep(.55,.8,min(paint.g,paint.r)),
          smoothstep(.08,.17,paint.g-paint.r)*smoothstep(.10,.2,paint.b));
        vec3 blue=mix(vec3(.007,.062,.37),vec3(.026,.28,.78),smoothstep(.13,.97,paint.g));
        if(!flank&&atlas.y>82.&&atlas.y<170.)enamel*=1.-max(headLamp,stopLamp);
        diffuseColor.rgb=mix(mix(paint,blue,enamel),vec3(.94,.97,.98),lettering);
      }
      if(signPanel)totalEmissiveRadiance+=diffuseColor.rgb*(.45+.85*night);
      if(flank){
        if(abs(panel.x-1024.)<990.&&abs(panel.y-200.)<104.)
          totalEmissiveRadiance+=night*vec3(1.18,1.,.73)*diffuseColor.rgb;
        // Only the inset side markers light up, never the gold coach paint.
        if(abs(panel.y-468.5)<6.&&diffuseColor.g>.15&&diffuseColor.b<.06){
          float u=atlas.y>512.?atlas.x:2048.-(atlas.x-1024.)*2.;
          if(any(lessThan(abs(vec4(u)-vec4(142.,638.,1362.,1992.)),vec4(11.))))
            totalEmissiveRadiance+=night*vec3(.65,.18,.01);
        }
      }
      totalEmissiveRadiance+=night*(vec3(2.2,2.1,1.9)*headLamp+vec3(.16,.006,.002)*stopLamp);
    `);
    busGlass(shader);
  };
  paint.customProgramCacheKey=()=>'bus-lamps';
  // Use the packed cars' wheel tag for tyres, hubs and fasteners. The
  // wheel wells and other fixed trim stay in this same draw call.
  const w=merge([...rolling,...K]);
  const count=rolling.reduce((n,[g])=>n+(g.index?.count??g.attributes.position.count),0);
  const kinds=new Uint8Array(w.attributes.position.count);
  kinds.fill(3,0,count);
  w.setAttribute('kind',new T.BufferAttribute(kinds,1));
  return {g:G,m:brakeLamps(paint,'stopLamp+highStop',
    'flank ? 0. : max(stopLamp*smoothstep(183.,187.,tail.x),headLamp*smoothstep(194.,198.,abs(atlas.x-256.)))'),w};
}
// ---------- smooth organic shapes: a distance field turned into a mesh (surface nets)
function netMesh(f,lo,hi,h){const n=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),[X,Y,Z]=n,F=new Float32Array(X*Y*Z),id=new Int32Array(X*Y*Z).fill(-1),ix=(x,y,z)=>x+X*(y+Y*z),P=[],I=[];
  // measure coarsely first and look closely only near the surface
  const B=5;for(let z=0;z<Z;z+=B)for(let y=0;y<Y;y+=B)for(let x=0;x<X;x+=B){const m=(B-1)/2,d=f(lo[0]+(x+m)*h,lo[1]+(y+m)*h,lo[2]+(z+m)*h),near=Math.abs(d)<h*(m*1.74+3);for(let k=z;k<Math.min(Z,z+B);k++)for(let j=y;j<Math.min(Y,y+B);j++)for(let i=x;i<Math.min(X,x+B);i++)F[ix(i,j,k)]=near?f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h):d}
  for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const s0=F[ix(x,y,z)]<0;if(s0===(F[ix(x+1,y,z)]<0)&&s0===(F[ix(x,y+1,z)]<0)&&s0===(F[ix(x+1,y+1,z)]<0)&&s0===(F[ix(x,y,z+1)]<0)&&s0===(F[ix(x+1,y,z+1)]<0)&&s0===(F[ix(x,y+1,z+1)]<0)&&s0===(F[ix(x+1,y+1,z+1)]<0))continue;let c=0,a=0,b=0,d=0;for(let e=0;e<12;e++){const ax=e>>2,i=e&1,j=e>>1&1,p=[0,0,0];p[(ax+1)%3]=i;p[(ax+2)%3]=j;const q=[...p];q[ax]=1;const u=F[ix(x+p[0],y+p[1],z+p[2])],v=F[ix(x+q[0],y+q[1],z+q[2])];if(u<0!==v<0){const t=u/(u-v);p[ax]=t;a+=p[0];b+=p[1];d+=p[2];c++}}if(c){id[ix(x,y,z)]=P.length/3;P.push(lo[0]+(x+a/c)*h,lo[1]+(y+b/c)*h,lo[2]+(z+d/c)*h)}}
  for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const u=F[ix(x,y,z)]<0;for(let a=0;a<3;a++){const d=[0,0,0];d[a]=1;if(u===(F[ix(x+d[0],y+d[1],z+d[2])]<0))continue;const b=[0,0,0],c=[0,0,0];b[(a+1)%3]=1;c[(a+2)%3]=1;const q=[id[ix(x,y,z)],id[ix(x-b[0],y-b[1],z-b[2])],id[ix(x-b[0]-c[0],y-b[1]-c[1],z-b[2]-c[2])],id[ix(x-c[0],y-c[1],z-c[2])]];if(q.some(v=>v<0))continue;u?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2])}}
  const N=[],C=[],e=h*.5;for(let i=0;i<P.length;i+=3){const[x,y,z]=[P[i],P[i+1],P[i+2]],v=new T.Vector3(f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)).normalize();N.push(v.x,v.y,v.z);f(x,y,z);C.push(...f.c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
let HAND;
function makeHand(compact){ // right hand round a grip lying along x; back of the hand toward the rider (+z)
  const caps=[],at=(x,t,R)=>[x,Math.sin(t)*R,Math.cos(t)*R],gl=new T.Color('#3a2f28').toArray(),pd=new T.Color('#2a221d').toArray(),sm=new T.Color('#211b18').toArray(),wr=[.004,.02,.092];
  [-.0335,-.0115,.0105,.031].forEach((x,i)=>{const l=[1,1.06,1,.86][i],r=[1,1.03,1,.88][i],K=at(x*1.02,1.02,.041),A=i<2?[x,.025,-.016]:at(x,1.02+1.02*l,.0285),
      B=i<2?[x,.009-.001*i,-.054-.001*i]:at(x,1.02+2.15*l,.0275),
      D=i<2?[x,-.016-.002*i,-.062-.001*i]:at(x,1.02+3*l,.0275),H=A.map((v,k)=>K[k]*.66+v*.34);
    caps.push([K,H,.0108*r,.0104*r,i,gl],[H,A,.0099*r,.0101*r,i,gl],[A,B,.0101*r,.0094*r,i,gl],[B,D,.0092*r,.0082*r,i,gl],[K,[wr[0]+x*.55,wr[1],wr[2]],.0112,.0135,9,gl])});
  caps.push([[-.02,.004,.074],[-.045,.002,.044],.0165,.0135,9,gl],[[-.045,.002,.044],[-.049,-.015,.027],.0125,.0112,8,gl],[[-.049,-.015,.027],[-.05,-.024,.009],.0112,.0095,8,gl],[[.028,.002,.04],[.018,.008,.082],.0145,.016,9,gl],[wr,[.01,.016,.142],.0215,.0245,9,sm]);
  const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
  // capsules laid out flat, so that measuring a point makes no garbage
  const CN=caps.length,Q=new Float64Array(CN*9),QG=caps.map(c=>c[4]),QC=caps.map(c=>c[5]),G=new Float64Array(10);caps.forEach(([a,b,r0,r1],i)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];Q.set([...a,...d,d[0]*d[0]+d[1]*d[1]+d[2]*d[2],r0,r1-r0],i*9)});
  const f=(x,y,z)=>{G.fill(1e9);let bd=1e9,bc=gl;for(let i=0,k=0;i<CN;i++,k+=9){const dx=Q[k+3],dy=Q[k+4],dz=Q[k+5],px=x-Q[k],py=y-Q[k+1],pz=z-Q[k+2],t=Math.min(1,Math.max(0,(px*dx+py*dy+pz*dz)/Q[k+6])),ex=px-dx*t,ey=py-dy*t,ez=pz-dz*t,d=Math.sqrt(ex*ex+ey*ey+ez*ez)-(Q[k+7]+Q[k+8]*t),q=QG[i];if(d<bd){bd=d;bc=QC[i]}G[q]=G[q]===1e9?d:smin(G[q],d,q===9?.017:.005)}let o=G[9];for(let i=0;i<4;i++)o=smin(o,G[i],.0075);o=smin(o,G[8],.01);
    // stitched lines down the back, creases over the knuckles, padding, and a strap round the wrist
    if(y>.008&&z>-.03)for(const X of[-.0225,-.0005,.021]){const e=Math.abs(x-X-(z-.03)*.06),q=Math.max(0,1-Math.abs(z-.035)/.04);o+=.0012*Math.exp(-e*e/.0000035)*q}
    const a=Math.atan2(y,z),R=Math.hypot(y,z);if(z<.05&&R<.06){for(const[A0,k]of[[1.02,.0011],[2.04,.0009],[3.1,.0008],[-2.2,.0007]])o+=k*Math.max(0,Math.cos((a-A0)*34))*Math.exp(-((a-A0)**2)/.02);if(a>.72&&a<1.36&&R>.043)bc=pd}
    o+=.0006*Math.sin(z*330+Math.sin(x*160)*1.3)*Math.max(0,Math.min(1,(z-.055)/.03));
    if(z>.104&&z<.12){o-=.0014;bc=sm}else if(z>.136)bc=sm;f.c=bc;return o};
  const g=netMesh(f,[-.074,-.05,-.078],[.06,.066,.15],compact?.004:.0026),p=g.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(p.getX(i)*26,p.getZ(i)*26);g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  const weave=canvasTex(256,256,(c)=>{const r=rng(3);c.fillStyle='#8a8a8a';c.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const x=r()*256,y=r()*256,R=2+r()*4.5;c.strokeStyle=`rgba(40,40,40,${.16+r()*.22})`;c.lineWidth=.8+r();c.beginPath();c.ellipse(x,y,R,R*(.6+r()*.5),r()*3,0,7);c.stroke()}});
  glovePoses(g);
  HAND={g,m:new T.MeshStandardMaterial({vertexColors:true,roughness:.56,bumpMap:weave,bumpScale:.8,envMapIntensity:.8,side:T.DoubleSide})};
  stitchGlove(HAND.m);
}
function armTube(par,w,e,s,compact){const A=new T.Vector3(...w),B=new T.Vector3(...e),d=B.clone().sub(A),l=d.length(),mk=(t0,t1,rad,n,m,wr)=>{const g=new T.CylinderGeometry(1,1,1,compact?16:32,compact?n/2:n,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=.5-p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),T0=t0+(t1-t0)*t,R=rad(T0)*(1+wr*(Math.sin(t*46+Math.sin(a*2+t*5)*1.7)*.5+Math.sin(t*23-a*3)*.5));p.setXYZ(i,Math.cos(a)*R,-T0*l,Math.sin(a)*R*.88)}g.computeVertexNormals();const o=new T.Mesh(g,m);o.position.copy(A);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.clone().normalize());par.add(o)};
  mk(.002,.62,t=>.026+.017*Math.min(1,Math.max(0,t)*1.7),20,new T.MeshStandardMaterial({color:'#b98562',roughness:.6,envMapIntensity:.7}),.004);mk(.4,1.1,t=>.05+t*.016,60,new T.MeshStandardMaterial({color:'#cfd3cf',roughness:.95,side:T.DoubleSide}),.045)}
// ---------- the bike, from the rider's seat. forward is -z
export function bikeModel(compact=false){makeHand(compact);performance.mark('L-hand');
  const root=new T.Group(),bar=new T.Group();root.add(bar);
  const std=(c,r=.4,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),alu=std('#c3c7c8',.28,.85),blk=std('#17191a',.75),teal=std('#0f5a4f',.3,.1),grip=std('#4a2c1a',.8),wire=std('#2a2d2e',.45,.6);
  const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);p.add(o);return o};
  const rod=(p,a,b,r,m,r2=r,n=12)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=new T.Mesh(cyl(r2,r,A.distanceTo(B),n),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());p.add(o);return o};
  const V=a=>new T.Vector3(...a),HB=[[-.335,1.1,-.6],[-.24,1.115,-.655],[-.13,1.13,-.735],[-.05,1.12,-.765],[.05,1.12,-.765],[.13,1.13,-.735],[.24,1.115,-.655],[.335,1.1,-.6]];
  add(bar,new T.TubeGeometry(new T.CatmullRomCurve3(HB.map(V)),48,.0135,12),alu);
  rod(bar,[0,1.12,-.765],[0,.72,-.9],.026,teal,.021);rod(bar,[0,1.145,-.755],[0,1.05,-.79],.03,alu,.028);
  const hands=[],levers=[];
  // Fixed hardware is batched below, independently of the bell and screen.
  const graphite=std('#44494b',.42,.32),steel=std('#a2a6a7',.32,.48);
  const curve=(points,r,m,n=16)=>add(bar,new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(V)),n,r,7),m);
  const bolt=(x,y,z,r)=>{
    add(bar,cyl(r,r,.003,12),steel,x,y,z);
    add(bar,cyl(r*.5,r*.5,.001,6),blk,x,y+.0016,z);
  };
  for(const s of[-1,1]){
    const a=[s*.332,1.1,-.602],b=[s*.225,1.117,-.664];
    rod(bar,a,b,.0175,grip);
    const along=t=>V(a).lerp(V(b),t).toArray();
    rod(bar,along(-.07),along(.01),.019,graphite);
    rod(bar,along(.01),along(.032),.0188,steel);
    for(const t of [.06,.1,.14,.89,.93,.97])rod(bar,along(t),along(t+.018),.0182,grip);
    // Split clamp, lever pivot, curved lever and a cable barrel inboard of the grip.
    rod(bar,along(1),along(1.16),.020,graphite);
    rod(bar,along(1.13),along(1.15),.0203,steel);
    const pivot=[s*.207,1.118,-.7];
    rod(bar,[s*.211,1.12,-.67],pivot,.014,graphite,.012);
    bolt(s*.207,1.131,-.7,.0065);
    rod(bar,pivot,[s*.188,1.125,-.721],.0056,steel);
    rod(bar,[s*.202,1.12,-.706],[s*.198,1.121,-.71],.008,graphite);
    // Each housing bends down the gap between the basket and the steering tube.
    curve([[s*.188,1.125,-.721],[s*.138,1.15,-.789],[s*.058,1.084,-.844],
      [s*.029,.99,-.842],[s*.023,.877,-.848]],.003,blk,24);
    rod(bar,[s*.024,.897,-.847],[s*.021,.868,-.848],.005,graphite);
    const ax=V(b).sub(V(a)).normalize(),h=new T.Group();h.position.copy(V(a).lerp(V(b),.46));h.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),s<0?ax:ax.clone().negate());bar.add(h);
    const hm=new T.Mesh(HAND.g,HAND.m);hm.scale.x=s;h.add(hm);
    hm.name=s<0?'Left glove':'Right glove';
    hands.push(hm);
    const lever=new T.Group();
    lever.name=s<0?'Left brake lever':'Right brake lever';
    lever.position.fromArray(leverPivot);
    const hinge=new T.Group();
    hinge.scale.x=s;
    h.add(hinge);hinge.add(lever);
    const path=leverPath.map(p=>V(p).sub(lever.position));
    add(lever,new T.TubeGeometry(new T.CatmullRomCurve3(path),16,.0056,8),steel);
    add(lever,new T.SphereGeometry(.007,10,6),steel,...path.at(-1).toArray());
    levers.push(lever);
    // Follow the mirrored glove's cuff, even with the bar swept back.
    const cuff=V([s*.004,.019,.147]).applyQuaternion(h.quaternion).add(h.position);
    const elbow=V([s*.318,.87,-.13]);
    armTube(bar,cuff.toArray(),elbow.toArray(),s,compact);
    // A short flared leather gauntlet bridges the change of wrist angle.
    const wrist=t=>cuff.clone().lerp(elbow,t).toArray();
    rod(bar,wrist(-.022),wrist(.055),.0295,grip,.029,20);
    rod(bar,wrist(.038),wrist(.044),.0297,blk,.0297,20);
    // Rubber computer bands and basket stays to the near edge of the wire rim.
    rod(bar,[s*.052,1.121,-.765],[s*.065,1.123,-.762],.017,blk);
    rod(bar,[s*.057,1.125,-.76],[s*.04,1.146,-.751],.009,graphite);
    rod(bar,[s*.023,1.054,-.788],[s*.067,1.05,-.87],.006,graphite);
    add(bar,box(.019,.019,.015),graphite,s*.067,1.05,-.87);
    bolt(s*.067,1.06,-.87,.005);
  }
  // Rolled brass shell and a spring striker within reach of the left thumb.
  const bellProfile=[[.024,0],[.024,.002],[.022,.003],[.022,.008],
    [.02,.014],[.014,.02],[.007,.022],[.004,.022],[.004,.024],[0,.024]];
  const bell=add(bar,new T.LatheGeometry(bellProfile.map(p=>new T.Vector2(...p)),28),
    std('#d9a53a',.24,.82),-.155,1.15,-.715);
  rod(bar,[-.164,1.126,-.71],[-.146,1.129,-.723],.0165,graphite);
  add(bar,cyl(.021,.014,.009,20),blk,-.155,1.144,-.715);
  const paddle=new T.Group();
  paddle.name='Bell paddle';
  paddle.position.set(-.154,1.143,-.71);
  bar.add(paddle);
  rod(paddle,[0,0,0],[-.053,-.012,.067],.0035,steel);
  add(paddle,box(.016,.012,.023),blk,-.053,-.012,.067,0,-.4,0);
  for(let i=-1;i<=1;i++)add(paddle,box(.012,.002,.002),graphite,-.053-i*.002,-.006,.067+i*.005,0,-.4,0);
  const controls=handlebarControls(hands,levers,paddle,bell);

  const sc=document.createElement('canvas');sc.width=256;sc.height=160;
  const st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;
  const cp=new T.Group();cp.position.set(0,1.158,-.745);cp.rotation.x=.55;bar.add(cp);
  const bezel=new T.Shape();
  bezel.moveTo(-.044,-.035);bezel.lineTo(.044,-.035);bezel.quadraticCurveTo(.051,-.035,.051,-.028);
  bezel.lineTo(.051,.028);bezel.quadraticCurveTo(.051,.035,.044,.035);
  bezel.lineTo(-.044,.035);bezel.quadraticCurveTo(-.051,.035,-.051,.028);
  bezel.lineTo(-.051,-.028);bezel.quadraticCurveTo(-.051,-.035,-.044,-.035);
  const shell=new T.ExtrudeGeometry(bezel,{depth:.018,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:3});
  add(cp,shell,graphite,0,-.009,0,-Math.PI/2);
  add(cp,box(.092,.002,.059),blk,0,.011,0);
  for(const s of [-1,1])add(cp,box(.014,.003,.004),blk,s*.023,.011,-.032);
  const scr=add(cp,new T.PlaneGeometry(.088,.055),new T.MeshBasicMaterial({map:st,toneMapped:false}),0,.0125,0,-Math.PI/2);
  // basket with market shopping
  const K=new T.Group();K.position.set(0,.93,-1.0);bar.add(K);const W2=.19,D2=.13,H2=.12;
  for(let j=0;j<5;j++){const y=-H2+j*H2/2,f=.86+.035*j;for(const[a,b]of[[[-W2,-D2],[W2,-D2]],[[W2,-D2],[W2,D2]],[[W2,D2],[-W2,D2]],[[-W2,D2],[-W2,-D2]]])rod(K,[a[0]*f,y,a[1]*f],[b[0]*f,y,b[1]*f],j===4?.006:.0028,wire,undefined,6)}
  for(let i=0;i<=12;i++)for(const z of[-1,1]){const x=-W2+i*W2/6;rod(K,[x*.86,-H2,z*D2*.86],[x,H2,z*D2],.0024,wire,undefined,5)}for(let i=1;i<8;i++)for(const x of[-1,1]){const z=-D2+i*D2/4;rod(K,[x*W2*.86,-H2,z*.86],[x*W2,H2,z],.0024,wire,undefined,5)}
  add(K,box(.31,.004,.21),wire,0,-H2,0);
  const shopping=greens(rng(299)),sway=basketMotion(shopping);
  K.add(shopping,mandarins(rng(12)));
  // front wheel, fender, frame
  const wh=new T.Group();wh.position.set(0,.34,-1.07);bar.add(wh);add(wh,new T.TorusGeometry(.32,.021,10,48),blk,0,0,0,0,Math.PI/2);add(wh,new T.TorusGeometry(.295,.009,6,48),alu,0,0,0,0,Math.PI/2);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;rod(wh,[0,0,0],[0,Math.sin(a)*.295,Math.cos(a)*.295],.0013,alu,undefined,4)}
  add(bar,new T.TorusGeometry(.36,.026,6,32,Math.PI*.95),teal,0,.34,-1.07,0,Math.PI/2,0);for(const s of[-1,1])rod(bar,[s*.035,.74,-.9],[s*.045,.34,-1.07],.013,teal);
  rod(bar,[-.036,.735,-.902],[.036,.735,-.902],.016,teal);
  rod(bar,[0,.75,-.89],[0,.78,-.88],.026,graphite);
  const F=new T.Group();root.add(F);rod(F,[0,.8,-.87],[0,.4,-.2],.022,teal);rod(F,[0,.4,-.2],[0,.86,.12],.018,teal);rod(F,[0,.4,-.2],[0,.34,.42],.012,teal);
  const bw=new T.Group();bw.position.set(0,.34,.42);F.add(bw);add(bw,new T.TorusGeometry(.32,.021,8,40),blk,0,0,0,0,Math.PI/2);
  // Only collapse rigid siblings. Wheel rotation, bell feedback, rider
  // animation and the changing CanvasTexture each retain their own transform.
  for(const parent of [K,wh,bar,cp,F,paddle,...levers]){
    const batches=new Map();
    for(const child of parent.children){
      if(!child.isMesh||child===bell||child===scr)continue;
      const material=child.material;
      if(!batches.has(material))batches.set(material,[]);
      batches.get(material).push(child);
    }
    for(const [material,parts] of batches)if(parts.length>1){
      const geometry=merge(parts.map(o=>{o.updateMatrix();return [o.geometry,o.matrix]}),true);
      parent.remove(...parts);
      add(parent,geometry,material);
    }
  }
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scr.castShadow=false;
  // unseen rider: only there to throw a shadow
  const gh=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),G=new T.Group();root.add(G);const cap=(r1,l,x,y,z,rx=0,rz=0)=>{const o=add(G,new T.CapsuleGeometry(r1,l,4,12),gh,x,y,z,rx,0,rz);o.castShadow=true;o.renderOrder=99;return o};
  cap(.17,.36,0,1.22,.16,.18);cap(.105,.06,0,1.72,.04);for(const s of[-1,1]){cap(.055,.24,s*.3,1.28,-.02,.5,s*.5)}const legs=[-1,1].map(s=>[cap(.075,.34,s*.1,.78,-.06,1),cap(.055,.36,s*.1,.45,-.2,-.2)]);
  let last='';return{root,bar,wh,bw,bell,legs,controls,sway,screen(v,m){const k=v+m;if(k===last)return;last=k;const g=sc.getContext('2d');g.fillStyle='#0c1512';g.fillRect(0,0,256,160);g.fillStyle='#d8ffe9';g.textAlign='right';g.font='600 104px Outfit,sans-serif';g.fillText(v,158,112);g.font='600 32px Outfit,sans-serif';g.textAlign='left';g.fillText('km/h',168,108);g.fillStyle='#4fd39a';g.fillRect(18,134,clampW(v),8);g.font='24px Outfit,sans-serif';g.fillStyle='#9fd8bf';g.textAlign='right';g.fillText(m,240,34);st.needsUpdate=true}}}
const clampW=v=>Math.min(220,v*5.5);
