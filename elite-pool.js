// Clifford Elite Kindergarten. The edge of the pool in the 2021 tour
// is a two-colour mosaic carrying painted penguin figures. The children’s
// pool is a separate court, so it doesn't need the main lake reflection.
import {DataTexture,MeshStandardMaterial,RepeatWrapping,SRGBColorSpace,LinearFilter,
  LinearMipmapLinearFilter} from './lib/three.module.min.js';

function tileSheet(){
  const n=128,pixels=new Uint8Array(n*n*4);
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    const k=4*(z*n+x),j=(x>>3)+(z>>3)*16;
    const v=!(x%8&&z%8)?156:218+Math.sin(j*741.83)*19+(x%8===1||z%8===1?13:0);
    pixels.set([v,v,v,255],k);
  }
  const map=new DataTexture(pixels,n,n);
  map.colorSpace=SRGBColorSpace;
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;
  map.magFilter=LinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return new MeshStandardMaterial({map,vertexColors:true,roughness:.26});
}

const TAU=2*Math.PI;
const black='#1d2737',belly='#fff8eb',beak='#d47138';
const profile=[[0,.125,.12,0],[.088,.177,.144,0],[.35,.227,.211,.032],
  [.55,.204,.208,.04],[.698,.153,.168,.049],[.786,.102,.137,.042],
  [.863,.111,.127,.066],[.944,.092,.103,.059],[.992,.044,.064,.053],[1,.012,.023,.053]];

// x, z, height, clockwise yaw from south, plumage pattern.
// White chicks stand on the low ledge in front of the adults.
export const figures=[
  [1153.89,173.19,1.13,.54,1],[1154.9,173.61,.91,-2.91,0],
  [1155.4,172.89,1.19,.89,0],[1155.97,173.09,1.02,.51,2],
  [1156.08,173.54,.41,.22,0],[1157.19,173.65,.43,.49,1],
  [1157.48,173.03,1.32,-.42,2],[1158.94,173.48,1.02,1.45,1]
];

function bird({quad,lin,base,buf},x,z,h,a,pattern){
  const c=Math.cos(a),s=Math.sin(a),scale=h<.6?1.2:1;
  const N=(u,v,w)=>[u*c+w*s,v,w*c-u*s];
  const p=(u,v,w)=>{
    const [X,Y,Z]=N(h*u*scale,h*v,h*w*scale);
    return [x+X,.443+Y,z+Z];
  };
  const ring=(i,j)=>{
    const [y,u,v,d]=profile[j],angle=TAU*i/10;
    return p(u*Math.sin(angle),y,d+v*Math.cos(angle));
  };
  for(let i=0;i<10;i++)for(let j=0;j<profile.length-1;j++){
    const angle=(i+.5)*TAU/10;
    const light=Math.cos(angle)>.25&&j<5;
    const col=light?(pattern===2&&j===4?'#efb934':belly):black;
    // Continuous normals across adjacent colour regions of the same shell.
    const B=buf('white',x,z),k=B.nv;
    for(const [u,v] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){
      const [y,r]=profile[Math.max(v-1,0)],[Y,R]=profile[Math.min(v+1,profile.length-1)];
      const pitch=Math.atan2((r-R)*scale,Y-y),cos=Math.cos(pitch),t=u*TAU/10;
      const [X,H,Z]=ring(u,v);
      B.v(X,base+H,Z,...N(Math.sin(t)*cos,Math.sin(pitch),Math.cos(t)*cos),0,0,...lin(col));
    }
    B.tri(k,k+1,k+2,k,k+2,k+3);
  }
  for(const d of [-1,1]){
    // Beak, eye, webbed foot and a swept flipper.
    quad([p(0,.916,.148),p(.054*d,.883,.149),p(0,.847,.163),p(0,.886,.354)],
      N(d,0,0),pattern===1?'#5c422b':black,'white');
    quad([p(d*.096,.911,.11),p(d*.108,.911,.084),p(d*.111,.934,.082),p(d*.091,.934,.112)],
      N(d,0,0),'#d0bc83','white');
    const toe=(u,v,w)=>p(d*u,v,w);
    for(const [y,z,Y,Z,col] of [[.089,.016,.057,.19,beak],[.057,.19,.035,.322,'#b95831'],
      [.035,.322,0,.338,'#773321']]){
      quad([toe(.009,y,z),toe(.139,y,z),toe(.124,Y,Z),toe(.018,Y,Z)],N(0,.8,.6),col,'white');
    }
    for(const u of [.009,.139])quad([toe(u,0,.03),toe(u,.089,.02),toe(u,.035,.322),toe(u,0,.338)],
      N(d,0,0),'#953a27','white');
    const lifted=pattern===1;
    const wing=lifted?[[.132,.697],[.276,.75],[.373,.811]]:[[.128,.692],[.222,.481],[.249,.247]];
    const F=(j,t)=>toe(wing[j][0],wing[j][1]+t*(lifted?[.057,.044,.008][j]:0),.01+t*[.073,.069,.011][j]);
    for(let j=0;j<2;j++)quad([F(j,-1),F(j,1),F(j+1,1),F(j+1,-1)],
      N(.8*d,0,.6),lifted?'#ab4931':'#273142','white');
  }
}

export function mosaicPool(e){
  const {block,quad,atGround,mats}=e;
  if(mats)mats.eliteTile??=tileSheet();
  const floor=Math.min(atGround(1152,173),atGround(1161,173),atGround(1161,183))-.23;
  block(1156.9,floor,177.81,9.15,-floor,10.63,'#d6d4c9');
  block(1156.68,0,177.82,6.68,.035,8.83,'#448ac6','white');
  const deck=(x,z,X,Z,y,col)=>quad([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],[0,1,0],col,
    'eliteTile',[[x,z],[X,z],[X,Z],[x,Z]]);
  const blue='#4289d7';
  deck(1153.34,173.405,1160.02,182.235,.039,'#4cbae8');
  for(const k of [-1,1]){
    block(1156.68+k*3.448,0,177.82,.21,.158,9.24,'#428fc4');
    block(1156.68,0,177.82+k*4.514,6.69,.158,.203,'#add6de');
  }
  block(1156.77,0,173.29,6.92,.436,1.612,'#2a69b0','white');
  for(const [x,X,col] of [[1153.31,1154.44,blue],[1154.44,1156.73,'#f7feff'],[1156.73,1160.23,blue]]){
    deck(x,172.484,X,174.096,.442,col);
    quad([[x,0,174.101],[X,0,174.101],[X,.441,174.101],[x,.441,174.101]],[0,0,1],
      col,'eliteTile',[[x,0],[X,0],[X,.441],[x,.441]]);
  }
  // The timber shade ends with a pierced screen facing the pool.
  for(const x of [1149.58,1152.82]){
    for(const z of [173.13,176.58,179.66])block(x,-.11,z,.167,2.78,.167,'#995c36');
    block(x,2.67,176.44,.179,.19,7.16,'#87512e');
  }
  for(let i=0;i<16;i++)block(1151.21,2.844,173.05+i*.453,3.78,.114,.13,'#b57340');
  for(let i=0;i<7;i++)block(1151.2,1.89+i*.113,173.12,3.14,.077,.067,'#884322');
  for(let i=0;i<11;i++)block(1149.79+i*.281,1.832,173.18,.053,.855,.051,'#a05431');
  block(1156.71,.116,172.395,7.66,.523,.238,[1.16,1.31,.68],'hedge');
  for(const args of figures)bird(e,...args);
}
