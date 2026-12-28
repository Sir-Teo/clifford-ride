// Broad skylight loss in the lanes between buildings. Screen-space AO can
// see up to 1.5 m away and loses the opposite wall as the camera turns.
// Integrate a soft kernel along each roof perimeter once, in metres. The
// two channels hold wall density and its first height moment, so bilinear
// filtering at the edge of a street doesn't lower the apparent roofline.
const spanX=4920,spanZ=3960;
export function streetSky(compact){
  const step=compact?5:3,width=spanX/step,height=spanZ/step;
  const data=new Uint8Array(width*height*2);
  function add(roofs,start=0){
    for(let k=start;k<roofs.length;k++){
      const {p,lo,top}=roofs[k];
      const rise=top-lo;
      if(!(rise>0))continue;
      const radius=Math.min(24,7+rise*.48)/step,inv=1/(radius*radius);
      const elevation=top*255/224;
      // Integrate by arc length, not vertex count. Long uninterrupted
      // terraces and the little returns around a bay use the same scale.
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const ax=p[j][0],az=p[j][1],dx=p[i][0]-ax,dz=p[i][1]-az;
        const length=Math.sqrt(dx*dx+dz*dz)/step,steps=Math.ceil(length);
        if(!steps)continue;
        const weight=.48*length/(steps*radius);
        for(let n=0;n<steps;n++){
          const t=(n+.5)/steps;
          const x=(ax+t*dx)/step+width*.5-.5,z=(az+t*dz)/step+height*.5-.5;
          const x0=Math.max(0,Math.ceil(x-radius)),x1=Math.min(width-1,Math.floor(x+radius));
          const z0=Math.max(0,Math.ceil(z-radius)),z1=Math.min(height-1,Math.floor(z+radius));
          for(let v=z0;v<=z1;v++){
            const m=1-(v-z)*(v-z)*inv;
            for(let u=x0;u<=x1;u++){
              const f=m-(u-x)*(u-x)*inv;
              if(f<=0)continue;
              const offset=(v*width+u)*2;
              // Softly saturate at party walls and dense clusters.
              const extra=Math.round((255-data[offset])*weight*f*f*f*f);
              if(!extra)continue;
              const old=data[offset+1];
              data[offset]+=extra;
              data[offset+1]=Math.round(old+(elevation-old)*extra/data[offset]);
            }
          }
        }
      }
    }
  }
  function finish(){
    // Premultiply only once. Rounding each small contribution directly
    // into an 8-bit moment would lose the low villa roofs.
    for(let i=0;i<data.length;i+=2)data[i+1]=Math.round(data[i+1]*data[i]/255);
    return {data,width,height};
  }
  return {add,finish};
}

export const streetShade=`
  uniform sampler2D streetSky;
  uniform vec3 streetEye;
  float streetShadow(float depth){
    if(depth>=600.)return 0.;
    vec3 world=streetEye+toW*vec3((u*2.-1.)*tn,-1.)*depth;
    vec2 p=world.xz/vec2(${spanX}.,${spanZ}.)+.5;
    if(any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.))))return 0.;
    vec2 walls=texture2D(streetSky,p).rg;
    float roof=224.*walls.g/max(.001,walls.r);
    float enclosed=smoothstep(0.,max(12.,.66*roof),roof-world.y);
    return walls.r*enclosed*(1.-smoothstep(200.,600.,depth));
  }
`;
