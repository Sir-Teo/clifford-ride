// How finely a picture lies on its surface, measured while the vertices are
// still at hand. The coarsest triangle decides: from a given distance the
// sharpest mip level a GPU can ask for follows from its texels per metre.
// Anisotropic filtering takes the level of the less compressed axis, so use
// the smaller singular value of the texture mapping.
// `share` of a figure may lie more coarsely, for the folds of its clothes.
export function texelsPerMetre(geometry,w,h,share=0){
  const p=geometry.attributes.position,uv=geometry.attributes.uv,I=geometry.index?.array;
  if(!p?.array?.length||!uv||(uv.data??uv).array.length===0||p.isInterleavedBufferAttribute)return 0;
  const P=p.array,count=I?I.length:p.count;
  if(p.itemSize!==3||I&&!I.length)return 0;
  const plain=uv.array instanceof Float32Array&&uv.itemSize===2&&!uv.isInterleavedBufferAttribute?uv.array:null;
  let least=Infinity,all=0;
  const bands=share?new Float64Array(256):null;
  for(let i=0;i<count;i+=3){
    const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2,A=3*a,B=3*b,C=3*c;
    const x1=P[B]-P[A],y1=P[B+1]-P[A+1],z1=P[B+2]-P[A+2],x2=P[C]-P[A],y2=P[C+1]-P[A+1],z2=P[C+2]-P[A+2];
    const e=x1*x1+y1*y1+z1*z1,f=x1*x2+y1*y2+z1*z2,g=x2*x2+y2*y2+z2*z2,det=e*g-f*f;
    // Slivers under a square centimetre cannot fill a pixel's footprint.
    if(det<4e-8)continue;
    const u0=plain?plain[2*a]:uv.getX(a),v0=plain?plain[2*a+1]:uv.getY(a);
    const u1=((plain?plain[2*b]:uv.getX(b))-u0)*w,u2=((plain?plain[2*c]:uv.getX(c))-u0)*w;
    const v1=((plain?plain[2*b+1]:uv.getY(b))-v0)*h,v2=((plain?plain[2*c+1]:uv.getY(c))-v0)*h;
    const uu=(u1*u1*g-2*u1*u2*f+u2*u2*e)/det,vv=(v1*v1*g-2*v1*v2*f+v2*v2*e)/det;
    // A flat colour taken from one point of the sheet has no detail.
    if(share&&uu+vv<1)continue;
    const mix=(u1*v1*g-(u1*v2+u2*v1)*f+u2*v2*e)/det;
    const low=(uu+vv-Math.sqrt((uu-vv)**2+4*mix*mix))/2;
    if(low<least)least=low;
    if(bands){const area=Math.sqrt(det);all+=area;bands[Math.min(255,Math.max(0,Math.sqrt(Math.max(0,low))/8|0))]+=area}
  }
  if(bands)for(let i=0,sum=0;i<256;i++)if((sum+=bands[i])>all*share)return i*8;
  return least===Infinity?0:Math.sqrt(Math.max(0,least));
}

const keys=['map','emissiveMap'];
export const artKeys=keys;
export function artOf(material){
  for(const key of keys){
    const t=material?.[key],image=t?.image;
    if(t?.isTexture&&!t.isDataTexture&&!t.isRenderTargetTexture&&!t.channel&&
      image?.width*image?.height>=65536)return t;
  }
}
export function measureArt(geometry,material){
  const t=artOf(material);
  if(t&&geometry.attributes.uv)geometry.userData.texels=
    texelsPerMetre(geometry,t.image.width*Math.abs(t.repeat.x),t.image.height*Math.abs(t.repeat.y));
}
