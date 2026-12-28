// A folded cycad leaf uses the lower right foliage tile. Keep each
// clump rooted at its own point on the sloping verges in 海晴居.
export function frondBed(foliage,ground,r){
  return function fronds(x,z,h,m){
    const y=ground(x,z)-.036;
    for(let j=0;j<11;j++){
      const a=j*2.4+x,c=Math.cos(a),s=Math.sin(a),l=m*(.48+.56*r());
      const p=(t,k)=>{
        const w=(.05+t)*.407*l*k;
        return [x+c*t*l-s*w,y+h*(t*2.325-t*t*(1.52+.564*r0)),z+s*t*l+c*w];
      };
      const r0=r(),tint=.623+.187*r();
      for(let i=0;i<3;i++){
        const t=i/3,T=(i+1)/3;
        foliage.quad(p(t,-1),p(t,1),p(T,1),p(T,-1),[0,1,0],
          [[.754,.003+t*.49],[.996,.003+t*.49],[.996,.003+T*.49],[.754,.003+T*.49]],
          [tint*.95,tint*1.21,tint*.75]);
      }
    }
  };
}
