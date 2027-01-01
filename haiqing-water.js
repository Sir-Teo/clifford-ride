// Watermark garden ornaments. Fang, November 2019. The conch forms
// project over a curved coping, with a clipped hedge behind each one.
import * as T from './lib/three.module.min.js';
import {waterTime} from './club-water.js';

const tau=Math.PI*2;
export const shellNiches=[[-725.16,114.93],[-727,117.66],[-727.85,120.34],
  [-729.15,122.81],[-731.48,124.38],[-733.33,126.64]];

export function conchBank({mesh,bead,box,rail},y){
  const ivory='#eee9db',tip='#f3f4eb',base='#c5b393';
  const cog=new T.CylinderGeometry(.68,.61,.23,15);
  const lip=new T.CylinderGeometry(.71,.73,.094,15);
  // Profile along the spiral axis. The first and last rings taper
  // into the broad mouth and the narrow point of the shell.
  const outline=[[-.65,.11],[-.57,.21],[-.46,.26],[-.33,.32],[-.12,.29],[.02,.29],
    [.08,.23],[.14,.25],[.22,.18],[.3,.18],[.39,.11],[.43,.13],[.64,.02]];
  const shell=new T.LatheGeometry(outline.map(([x,r])=>new T.Vector2(r,x+.68)),14)
    .translate(0,-.68,0).rotateZ(-Math.PI/2);
  const barb=new T.ConeGeometry(.066,.245,5);
  const spikes=Array.from({length:8},(_,j)=>barb.clone().translate(0,.09,0).rotateX(tau*j/8));
  for(const [i,[x,z]] of shellNiches.entries()){
    const [a,b]=shellNiches[Math.max(0,i-1)],[A,B]=shellNiches[Math.min(i+1,shellNiches.length-1)];
    const turn=Math.atan2(B-b,a-A),dx=Math.cos(turn),dz=-Math.sin(turn);
    const nx=-dz,nz=dx;
    mesh('plain',cog,x,y+.026,z,base);mesh('white',lip,x,y+.18,z,'#e3d4b6');
    rail('plain',[x,z],[x+nx*.86,z+nz*.86],y-.12,1.22,.31,base);
    box('hedge',x+nx*.87,y+.18,z+nz*.87,1.21,.42,.72,'#95af85',turn);
    box('plain',x+nx*1.16,y-.18,z+nz*1.16,1.23,.4,.78,base,turn);
    mesh('white',shell,x,y+.575,z,ivory,[1,1,1],turn);
    for(const [offset,radius] of [[-.37,.301],[-.1,.278],[.135,.214]]){
      for(let j=0;j<8;j++){
        const t=tau*j/8,c=radius*Math.cos(t),s=radius*Math.sin(t);
        mesh('white',spikes[j],x+dx*offset+nx*s,y+.575+c,z+dz*offset+nz*s,tip,[1,offset>0?.73:1,1],turn);
      }
    }
    bead(x-dx*.53+nx*.135,y+.5,z-dz*.53+nz*.135,'#e3dcc8',.21,.143,.09,turn);
  }
}

export function gardenWater({mats,night}){
  const jets=mats.haiqingJets=new T.MeshStandardMaterial({roughness:.17,metalness:.11,
    emissive:0xafdae0,emissiveIntensity:0,vertexColors:true});
  night.push([jets,.17]);
  // Wavelets break around the submerged ends of fourteen separate
  // arcs. The pool stays depth-writing and uses the ride's shared clock.
  const basin=mats.haiqingRound=mats.haiqingWater.clone();
  basin.onBeforeCompile=s=>{
    s.uniforms.fanTime=waterTime;
    s.vertexShader='varying vec2 radialPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nradialPosition=position.xz-vec2(-706.,148.3);');
    s.fragmentShader='varying vec2 radialPosition;uniform float fanTime;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        {
        float R=length(radialPosition);
        float a=atan(radialPosition.y,radialPosition.x+.00001);
        float p=fract(a*2.2281692+.5)-.5;
        float d=length(vec2(R-2.98,p*1.337));
        float wave=.5+.5*cos(53.*d-7.4*fanTime);
        float fade=1.-smoothstep(.012,.099,length(fwidth(radialPosition)));
        float white=(1.-smoothstep(.06,.21,d))*.41+wave*.16*fade*(1.-smoothstep(.04,.58,d));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.76,.77),white);
        diffuseColor.rgb*=1.-smoothstep(3.46,3.92,R)*.47;
        }
      `);
  };
  basin.customProgramCacheKey=()=>'haiqing-water-basin';
  // A narrow high light travels along the stream instead of moving
  // the entire arch. Return to the same static form in reduced motion.
  jets.onBeforeCompile=s=>{
    s.uniforms.fanTime=waterTime;
    s.vertexShader='varying vec3 sprayPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsprayPosition=position-vec3(-706.,0.,148.3);');
    s.fragmentShader='varying vec3 sprayPosition;uniform float fanTime;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        {
        float r=length(sprayPosition.xz);
        float glint=sin(36.*r-fanTime*11.)+.55*sin(sprayPosition.y*35.+31.*r-fanTime*19.);
        diffuseColor.rgb*=.71+.21*glint;
        }
      `);
  };
  jets.customProgramCacheKey=()=>'haiqing-water-jets';
}
