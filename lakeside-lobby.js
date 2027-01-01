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
  // The facilities view with the bins shows a raised play deck, pale
  // steps and a parallel timber slide. Only the front of the stair
  // and its treads show between the outer panels.
  const B=W.buf('schoolInside',731,717),uv=[[0,0],[1,0],[1,1],[0,1]];
  const P=(x,y,z)=>[728+x,base+y,717+z];
  const front=(x,y,z,h,w,c)=>B.quad(P(x,y,z),P(x,y,z+w),P(x,y+h,z+w),P(x,y+h,z),
    [-1,0,0],uv,W.lin(c));
  block(5.24,1.335,0,1.72,.14,5.5,wall);
  front(6.04,.03,-2.74,1.32,5.48,'#245750');
  front(6.04,1.47,-2.74,1.59,5.48,'#437e9a');
  for(let i=0;i<10;i++){
    const x=1.58+i*.28,y=.035+i*.144,h=y+.144;
    front(x,y,-.85,.144,.85,wall);
    B.quad(P(x,h,-.85),P(x,h,0),P(x+.28,h,0),P(x+.28,h,-.85),[0,1,0],uv,W.lin(wood));
  }
  // Split the slide lengthwise for the grain without another texture.
  const slope=Math.atan2(1.44,2.8),normal=[-Math.sin(slope),Math.cos(slope),0];
  for(let i=0;i<5;i++){
    const z=i*.17;
    B.quad(P(1.58,.035,z),P(1.58,.035,z+.17),P(4.38,1.475,z+.17),P(4.38,1.475,z),
      normal,uv,W.lin([wood,'#c29665','#d4ad7e'][i%3]));
  }
  // Join the two sides flush with the slope. The low centre strip
  // closes the triangular gaps between the treads and the slide.
  const rail=(z,w,h)=>{
    front(1.58,.035,z,h,w,wood);
    B.quad(P(1.58,.035+h,z),P(1.58,.035+h,z+w),P(4.38,1.475+h,z+w),
      P(4.38,1.475+h,z),normal,uv,W.lin(wood));
    for(const side of [-1,1]){
      const Z=side>0?z+w:z,a=P(1.58,.035,Z),b=P(4.38,.035,Z);
      const c=P(4.38,1.475+h,Z),d=P(1.58,.035+h,Z);
      B.quad(...(side>0?[a,b,c,d]:[b,a,d,c]),[0,0,side],uv,W.lin('#b99267'));
    }
  };
  rail(-.02,.04,.15);
  for(const side of [-1,1]){
    rail(side>0?.85:-.92,.07,.43);
    for(let i=0;i<8;i++)front(4.37,1.475,side*(1+i*.22)-.02,1.58,.04,wood);
  }
  for(const [x,z,d,w,c] of [[1.47,-1.18,1.4,1.91,'#4c9474'],[1.81,1.1,1.73,1.51,'#e0a84a'],
    [3.72,-1.01,1.41,2.3,'#ba5248']]){
    block(x,2.961,z,d,.087,w,c);
    block(x,2.949,z,d-.205,.072,w-.205,'#fffbef','schoolLamp');
  }
  block(2.75,.04,-1.734,.71,1.02,1.57,wood);
  for(let k=0;k<3;k++){
    const z=-2.26+k*.526;
    for(let i=0;i<3;i++)front(2.39,.102+i*.316,z-.21,.228,.42,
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
