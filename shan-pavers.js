// White stones interrupt every third course of open grass blocks in the
// straight residential rows. Both renderers share the same tiny tile.
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,MeshStandardMaterial,SRGBColorSpace}
  from './lib/three.module.min.js';

export function grassBlock(){
  const width=168,height=288,pixels=new Uint8Array(width*height*4);
  // The half-columns on the two long edges meet at the bay boundary.
  // Group the little holes into concrete units. Darken the inside lip
  // and leave grass on the edges and in the strip between wheel tracks.
  for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++){
    // Match the two edges at the seam before applying the fine grain.
    const column=i===width-1?0:i;
    const x=(column+3)%6,y=j%6,u=Math.floor((column+3)/6),v=Math.floor(j/6);
    const fleck=(column*251+j*61+column*j*31)%19-9,patch=(u*13+v*17+u*v*23)%37;
    const verge=Math.min(i,width-1-i),track=Math.abs(verge-45);
    const growth=Math.min(1,Math.max(0,(track-11)/23+.007*(j-177)+patch/88));
    const cell=x>0&&x<5&&y>0&&y<5;
    const joint=!((column+3)%12)||!(j%12);
    const dot=verge<2&&v%3===1&&y>0&&y<5;
    const light=dot?245:cell?82+patch+(y===4?-21:y===1?13:0):
      (joint?133:152)+patch*.31-32*growth;
    const green=dot?0:cell?.34+growth*.62:growth*.41;
    pixels[k++]=light+fleck;
    pixels[k++]=light+fleck+14*green-3;
    pixels[k++]=light+fleck-36*green-12;
    pixels[k++]=255;
  }
  const map=new DataTexture(pixels,width,height);
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.colorSpace=SRGBColorSpace;
  map.needsUpdate=true;
  map.onUpdate=()=>{map.image.data=null;map.onUpdate=null};
  return new MeshStandardMaterial({map,vertexColors:true,roughness:.94});
}

// Preserve the application's three-number bay format. Only the road 13 and
// 22 rows explicitly registered by shanBays can receive this material.
const registry=new WeakMap();
export function markShanBay(bay,slot){
  registry.set(bay,slot);
}
const point=({x,z,nx,nz,split},u,v,ground)=>{
  const a=x+u*nx+v*nz,b=z+u*nz-v*nx;
  // The steep diagonals bridge a shallow terrain dip at the foot of the bank.
  return [a,ground(a,b)+(split||x< -1278&&z<65?.066:.084),b];
};

export function paveShanBay(bay,ground,buf,mats){
  const t=registry.get(bay);
  if(!t)return false;
  mats.shanPaver??=grassBlock();
  const {x,z,nx,nz}=t;
  const at=(u,v)=>point(t,u,v,ground);
  const tone=.87+.053*Math.cos(x*17+z*.46);
  // The low concrete rim is exposed at the backs and row ends. Only
  // these faces need skirts. The front ends underneath the driveway.
  const edge=(a,b)=>{
    const down=([x,y,z])=>[x,y-.22,z],u=b[0]-a[0],v=b[2]-a[2],r=Math.hypot(u,v);
    buf('plain',x,z).quad(a,b,down(b),down(a),[-v/r,0,u/r],
      [[0,0],[1,0],[1,1],[0,1]],[.36,.32,.26]);
  };
  // On the school bend a single 5.8 m diagonal bridges a hollow
  // under one row and cuts into a crest under the next. Make two
  // shorter slabs with a common UV and height at the centre.
  function slab(l,r){
    const p=[at(r,-1.75),at(r,1.75),at(l,1.75),at(l,-1.75)];
    const [a,b,c,d]=p.map(q=>q[1]);
    const du=(a+b-c-d)/(2*(r-l)),dv=(b+c-a-d)/7,h=Math.hypot(du,dv,1);
    const normal=[(-nx*du-nz*dv)/h,1/h,(-nz*du+nx*dv)/h];
    const L=l/5.8+.5,R=r/5.8+.5,rear=.84+(1-R)*.16,front=.84+(1-L)*.16;
    buf('shanPaver',x,z).quad(...p,normal,[[0,R],[1,R],[1,L],[0,L]],
      [tone,tone,tone],undefined,[rear,rear,front,front]);
    if(r===2.9)edge(p[0],p[1]);
    if(t.left)edge(p[3],p[0]);
    if(t.right)edge(p[1],p[2]);
  }
  if(t.split){slab(-2.9,0);slab(0,2.9)}
  else slab(-2.9,2.9);
  return true;
}

// The Buf.quad diagonal connects the rear left and front right of each
// pad. Give a bike crossing an empty bay the same support as the tyres.
export function padHeight(t,u,v,ground){
  const l=t.split&&u>=0?0:-2.9,h=t.split&&u<0?0:2.9;
  const r=(u-l)/(h-l),s=.5+v/3.5;
  const y=(a,b)=>point(t,a,b,ground)[1];
  const a=y(h,-1.75),c=y(l,1.75);
  return r+s>1?a*(1-s)+c*(1-r)+y(h,1.75)*(r+s-1):
    a*r+c*s+y(l,-1.75)*(1-r-s);
}
