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
  [.863,.111,.127,.066],[.944,.092,.103,.059],[.992,.044,.064,.053],[1,0,0,.053]];

// x, z, height, clockwise yaw from south, plumage pattern.
// White chicks stand on the low ledge in front of the adults.
export const figures=[
  [1153.89,173.19,1.13,.54,1],[1154.9,173.61,.91,-2.91,0],
  [1155.4,172.89,1.19,.89,0],[1155.97,173.09,1.02,.51,2],
  [1156.08,173.54,.41,.22,0],[1157.19,173.65,.43,.49,1],
  [1157.48,173.03,1.32,-.42,2],[1158.94,173.48,1.02,1.07,1]
];

function bird({quad,lin,base,buf},x,z,h,a,pattern){
  const c=Math.cos(a),s=Math.sin(a),scale=h<.6?1.2:1;
  const N=(u,v,w)=>[u*c+w*s,v,w*c-u*s];
  const p=(u,v,w)=>{
    const [X,Y,Z]=N(h*u*scale,h*v,h*w*scale);
    return [x+X,.443+Y,z+Z];
  };
  // Share neighbouring rings across the seam, splitting only where paint
  // changes. The crown ends at one pole so the head stays closed overhead.
  const B=buf('white',x,z),top=profile.length-1;
  const colours=[black,belly,'#efb934'].map(c=>lin(c)),indices=[];
  function vertex(i,j,paint){
    const k=j===top?0:i%10,key=(j*10+k)*3+paint;
    if(indices[key]!==undefined)return indices[key];
    const [y,u,v,d]=profile[j],t=TAU*k/10;
    const [X,H,Z]=p(u*Math.sin(t),y,d+v*Math.cos(t));
    const [lo,r]=profile[Math.max(j-1,0)],[hi,R]=profile[Math.min(j+1,top)];
    const pitch=j===top?Math.PI/2:Math.atan2((r-R)*scale,hi-lo),cos=Math.cos(pitch);
    return indices[key]=B.v(X,base+H,Z,...N(Math.sin(t)*cos,Math.sin(pitch),Math.cos(t)*cos),0,0,...colours[paint]);
  }
  for(let i=0;i<10;i++)for(let j=0;j<top;j++){
    const front=i<2||i>=8;
    const paint=front&&j<5?(pattern===2&&j===4?2:1):0;
    const l=vertex(i,j,paint),r=vertex(i+1,j,paint),tip=vertex(i+1,j+1,paint);
    B.tri(l,r,tip);
    if(j+1<top)B.tri(l,tip,vertex(i,j+1,paint));
  }
  for(const d of [-1,1]){
    // Beak, eye, webbed foot and a swept flipper.
    // A tapered bill with a ridge and two sides. The old flat centre
    // triangle almost disappeared when viewed along the ledge.
    const tip=p(0,.9,.354),edge=p(.057*d,.883,.155);
    const k=B.nv;
    for(const v of [p(0,.922,.148),edge,p(0,.848,.153),tip])
      B.v(v[0],base+v[1],v[2],...N(.8*d,.36,.48),0,0,...colours[0]);
    if(d<0)B.tri(k,k+1,k+3,k+1,k+2,k+3);
    else B.tri(k,k+3,k+1,k+1,k+3,k+2);
    quad([p(d*.096,.911,.11),p(d*.108,.911,.084),p(d*.111,.934,.082),p(d*.091,.934,.112)],
      N(d,0,0),'#d0bc83','white');
    const toe=(u,v,w)=>p(d*u,v,w);
    for(const [y,z,Y,Z,col] of [[.089,.016,.057,.19,beak],[.057,.19,.035,.322,'#b95831'],
      [.035,.322,0,.338,'#773321']]){
      quad([toe(.009,y,z),toe(.139,y,z),toe(.124,Y,Z),toe(.018,Y,Z)],N(0,.8,.6),col,'white');
    }
    for(const u of [.009,.139])quad([toe(u,0,.03),toe(u,.089,.02),toe(u,.035,.322),toe(u,0,.338)],
      N(d,0,0),'#953a27','white');
    // Dark grooves separate the three toes in the close foreground.
    for(const u of [.05,.093])
      quad([toe(u,.053,.224),toe(u+.006,.053,.224),toe(u+.006,.037,.322),toe(u,.037,.322)],
        N(0,.986,.167),'#773321','white');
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
