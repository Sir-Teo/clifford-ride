import {MeshStandardMaterial} from './lib/three.module.min.js';

// Warm reflected light on the entrance stone. Reuse the weathered plaster
// shader's world coordinates, colour and maps. The roof, ironwork and
// planting keep their own materials. See docs/gate-tower.md.
export function litGateBox({mats,night,box},base){
  // The other face still reads through the blue-green transom. Its
  // front faces point outward so the tint is applied once per crossing.
  mats.mainGateGlass=new MeshStandardMaterial({vertexColors:true,metalness:.16,
    roughness:.26,transparent:true,opacity:.62,depthWrite:false});
  const stone=mats.mainGateStone=mats.plain.clone();
  stone.color.set(0xe3e4e6);
  stone.emissive.set(0xffd09a);
  stone.emissiveIntensity=0;
  night.push([stone,.215]);
  const prev=Object.hasOwn(mats.plain,'customProgramCacheKey')?mats.plain.customProgramCacheKey:null;
  stone.customProgramCacheKey=()=>(prev?prev.call(mats.plain)+'+':'')+'main-gate-stone';
  stone.onBeforeCompile=s=>{
    mats.plain.onBeforeCompile(s);
    s.uniforms.gateBase={value:base};
    s.fragmentShader='uniform float gateBase;\n'+s.fragmentShader.replace(
      '#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      {
        vec3 p=vP-vec3(-139.,gateBase,-529.);
        float h=p.y, x=abs(p.x);
        float wash;
        if(x<2.8 && (h>8. || x<=2.31 || abs(p.z)>1.6)){
          // The emblem has its own light. Downlight from the hood grazes
          // the surrounding plaster and the four faces of the tower.
          float u=min(x,abs(p.z));
          float crest=exp(-.65*abs(h-11.16)-.48*u*u);
          float shoulder=exp(-.87*abs(h-12.66));
          float shaft=exp(-.32*abs(h-7.2)-1.4*abs(u-1.68));
          wash=(crest+.35*shoulder+.43*shaft)*(1.-.74*abs(vNo.y));
        }else{
          // Pools below the lip of the cornice on either face of each span.
          float d=abs(h-7.32);
          float post=p.x<0.?19.:18.4;
          float pitch=x<post?(post-2.3)/6.:(29.-post)/4.;
          float u=mod(x-(x<post?2.3:post),pitch)-.5*pitch;
          float pools=exp(-1.5*u*u/(.33+d));
          float lip=exp(-1.26*d)*(.18+.82*pools);
          float pier=min(abs(x-post),abs(x-29.));
          float returnLight=exp(-1.3*pier*pier-.42*abs(h-4.05));
          wash=(lip+.045+.44*returnLight)*smoothstep(.9,1.22,abs(p.z));
          if(h>7.39){
            wash*=.32;
            // Recessed light visible from beneath the projecting ledge.
            if(vNo.y<-.9 && h<7.42){
              float radius=length(vec2(u,abs(p.z)-1.35));
              diffuseColor.rgb*=1.-.6*smoothstep(.07,.09,radius)*(1.-smoothstep(.09,.105,radius));
              wash+=5.*(1.-smoothstep(.06,.09,radius));
            }
          }
        }
        totalEmissiveRadiance*=diffuseColor.rgb*wash;
      }
    `);
  };
  return (m,...parts)=>box(m==='plain'?'mainGateStone':m,...parts);
}

// The edge of each gold letter stays dark against the stone, even with
// the bicycle lamp pointed straight at the sign. Use the sign's own type.
export function gateLetters(text,serif){
  return {fg:'#ac803a',serif,glow:1.55,draw(g,w,h){
    // A return and fine highlight on the raised metal lettering.
    const gold=g.createLinearGradient(0,h*.12,0,h*.88);
    for(const [at,c] of [[0,'#e4bb60'],[.35,'#ffe195'],[.54,'#ad7a29'],[1,'#e4b860']])
      gold.addColorStop(at,c);
    g.fillStyle=gold;g.fillText(text,w*.5,h*.53);
    g.globalCompositeOperation='destination-over';
    g.lineJoin='round';
    g.lineWidth=h*(serif?.038:.048);
    g.strokeStyle='#482f11';
    g.strokeText(text,w*.5,h*.549);
    g.strokeStyle='#20170e';
    g.strokeText(text,w*.5+h*.021,h*.573);
  }};
}
