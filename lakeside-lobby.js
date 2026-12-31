// The facilities gallery shows a small stair behind coloured storage
// and curved light boxes. The depth and view through the doors are inferred.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {campusFloor as base} from './lakeside-site.js';
export function classroomLobby(W){
  const {mats,night}=W;
  const glass=mats.schoolDoor=new MeshStandardMaterial({side:DoubleSide,
    transparent:true,opacity:.45,roughness:.16,metalness:.34,depthWrite:false,vertexColors:true});
  glass.envMapIntensity=1.45;
  const inside=mats.schoolInside=new MeshStandardMaterial({vertexColors:true,
    roughness:.67,emissive:0xfff3d8,emissiveIntensity:.25});
  inside.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
  };
  inside.customProgramCacheKey=()=>'emissive-diffuse';
  night.push([inside,.37,.18]);
  const block=(x,y,z,d,h,w,col,m='schoolInside')=>W.box(m,x+728,y+base,z+717,d,h,w,col);
  const trim='#b8b6af',wall='#e4e6df',mint='#a5b7ac',wood='#d7ba92';
  block(3.1,-.24,0,6.35,.275,5.73,mint);
  block(3.1,3.05,0,6.35,.21,5.76,wall);
  for(const side of [-1,1])block(3.12,.03,side*2.81,6.35,3.1,.152,wall);
  block(6.16,0,0,.19,3.18,5.81,wall);
  block(6.04,.05,-1.75,.06,2.48,1.13,'#285561');
  // Receding treads, balusters and continuous sloped banister.
  for(let i=0;i<12;i++){
    const z=1.94-i*.28,h=(i+1)*.168;
    block(5.17,0,z,1.17,h,.281,wood);
    block(4.57,h,z,.041,.84,.04,trim);
  }
  W.box('schoolInside',732.57,base+1.885,717.4,.079,.063,3.85,wood,0,.54);
  for(const [x,z,d,w,c] of [[1.47,-1.18,1.4,1.91,'#4c9474'],[1.81,1.1,1.73,1.51,'#e0a84a'],
    [3.72,-1.01,1.41,2.3,'#ba5248']]){
    block(x,2.961,z,d,.087,w,c);
    block(x,2.949,z,d-.205,.072,w-.205,'#fffbef','schoolLamp');
  }
  for(let k=0;k<3;k++){
    const z=-2.26+k*.526;
    block(2.75,.04,z,.71,1.02,.518,wood);
    for(let i=0;i<3;i++)block(2.376,.102+i*.316,z,.085,.228,.415,
      ['#45899b','#e1a5ac','#debf65'][(k+i)%3]);
  }
  // The bike meets the wall at the threshold. Only the sightline
  // continues into the hall through the glass.
  const pane=W.buf('schoolDoor',728,717);
  pane.quad([727.973,base,714.28],[727.973,base,719.72],
    [727.973,base+2.85,719.72],[727.973,base+2.85,714.28],[-1,0,0],
    [[0,0],[1,0],[1,1],[0,1]],W.lin('#79a1aa'));
  for(const z of [-2.72,-1.32,0,1.32,2.72])
    block(-.075,.024,z,.12,2.85,.066,trim,'metal');
  for(const y of [.04,2.245,2.821])block(-.081,y,0,.123,.064,5.54,trim,'metal');
}
