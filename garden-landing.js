// The door recess, shallow threshold and practice-board wall in photo 9.
// Keep the occlusion local to this entrance. Trees and the gate continue
// to cast their own moving shadows on top of this diffuse contribution.
export function landingFinish({P,N,buf,x,z,lin,metal,a,k,left,mid,f,edge,floor,door,face,offset}){
  const b=buf('white',x,z),top=floor+.035;
  function patch(m,n,s,t,w,h,at,normal,tint,exposure){
    const [r,g,l]=lin(tint);
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const u=s+w*i/m,v=t+h*j/n;
      const light=exposure(u,v);
      const p=b.v(...at(u,v),...normal,i/m,j/n,r*light,g*light,l*light);
      if(i&&j)b.tri(p-m-2,p-m-1,p,p-m-2,p,p-1);
    }
  }
  // Distance to the part of an object that rests on the stone.
  const near=(u,v,w,d,falloff)=>Math.exp(-Math.hypot(Math.max(0,Math.abs(u)-w/2),
    Math.max(0,Math.abs(v)-d/2))/falloff);
  const posts=[left+.173,k-.173];
  patch(95,40,-a,f,a+k,edge-f,(u,v)=>P(u,top,v),N(0,1,0),'#b49e87',(u,v)=>{
    let value=.68-.345*Math.exp(-Math.max(0,v-door)/.37);
    value*=1-.44*near(u-mid,v-f-.748,.814,.453,.048);
    value*=1-.56*near(u-mid+.573,v-f-.675,.196,.215,.064);
    value*=1-.68*near(u-mid-1.034,v-f-.207,.231,.229,.085);
    value*=1-.52*near(u-(left-a)*.5,v-f,a+left,.96,.156);
    for(const p of posts)value*=1-.7*near(u-p,v-face+.18,.392,.36,.142);
    value*=1-.49*near(u+a-.376,v-f-.741,.41,.26,.091);
    value*=1-.56*near(u+a-.715,v-f-.78,.212,.241,.042);
    return value*(.96+.04*Math.sin(9*u+v)*Math.cos(11*v-u));
  });
  // The sheltered plaster above the worktop is darker along the soffit.
  patch(21,16,-a,.73,a+left,1.708,(u,h)=>P(u,h,f+.016),N(0,0,1),
    '#a48d70',(u,h)=>.64-.37*Math.exp((h-2.438)*2.35)-.15*Math.exp((u-left)*3));
  // A few damp marks survive on the vertical return below the overhang.
  for(const [l,r] of [[-a,left],[left+.369,k-.369]]){
    patch(38,6,l,top-.37,r-l,.367,(u,y)=>P(u,y,edge+.008),N(0,0,1),'#ae9986',
      (u,y)=>(.57+.34*Math.exp((y-top)*7))*(.88+.08*Math.sin(19*u)+.04*Math.cos(47*u)));
  }
  // Darkest just under the lintel, with warm bounce off the paving.
  const front=N(0,0,1);
  const under=h=>.765-.50*Math.exp(Math.min(0,h-2.44)*1.58)-.27*Math.exp((-h-.11)*8);
  patch(8,4,mid-.84,2.467,1.68,.35,(u,h)=>P(u,h,f+.006),front,'#99816d',(_,h)=>under(h));
  for(const sign of [-1,1]){
    const centre=mid+sign*.392+offset/2,span=.771-sign*offset;
    patch(8,20,centre-span/2,-.088,span,2.486,(u,h)=>P(u,h,door+.024),front,
      sign<0?'#9c9080':'#93877e',(u,h)=>under(h)*(.98-.16*(2*Math.abs(u-centre)/span)**6));
    const leftEnd=sign<0?left:mid+.84,rightEnd=sign<0?mid-.84:k;
    patch(4,20,leftEnd,top,rightEnd-leftEnd,2.82-top,(u,h)=>P(u,h,f+.006),front,
      '#99816d',(u,h)=>under(h)*(.95-.35*Math.exp(-Math.abs(Math.abs(u-mid)-.84)*11)));
  }
  // A continuous dark meeting stile and threshold gasket replace the
  // subpixel gap between the two pale door leaves.
  metal(mid+offset,-.092,door+.026,.019,2.497,.009,lin('#352e29'));
  metal(mid,-.123,door+.01,1.665,.036,.081,lin('#42372f'));
  metal(mid+offset-.091,.66,door+.106,.041,.035,.012,lin('#ada392'));
  // Narrow warm-grey joints between the cupboard doors to the left.
  const c=(left-a)/2;
  for(let i=0;i<4;i++)metal(c+(i-1.5)*.453,-.073,f+.48,.013,.762,.007,lin('#8a817a'));
  metal(c,-.122,f+.459,a+left-.127,.049,.037,lin('#817069'));
}
