// The open strip between the last parking row and the north arc of
// the circle. Tuck its outer edges under the three existing pavements.
const west=z=>-149.91-.045*(z-22.5);
const east=z=>-135.3+.05*(z-22.5);
const rise=z=>.137+Math.min(1,(z-22.5)/1.75)*.116;
export function landingLift(x,z){
  return z>22.5&&z<=29.85&&x>=west(z)&&x<=east(z)?rise(z):0;
}

export function avenueLanding({buf,ground}){
  const floor=buf('pave',-142,27),up=[0,1,0],stone=[.52,.67,.845];
  const vertex=(z,i)=>{
    const x=west(z)+(east(z)-west(z))*i/10;
    return [x,ground(x,z)+rise(z),z];
  };
  const rows=[22.5,23.375,24.25,25.65,27.05,28.45,29.85];
  for(let j=1;j<rows.length;j++)for(let i=0;i<10;i++){
    const a=rows[j-1],b=rows[j];
    const p=[vertex(a,i),vertex(b,i),vertex(b,i+1),vertex(a,i+1)];
    floor.quad(...p,up,p.map(([x,,z])=>[x*.45,z*.45]),stone);
  }

  // A pale rectangular patch with nine dark transverse joints,
  // seen from both drive directions. No change to the road height.
  const B=buf('plain',-125,33);
  const p=(u,v,h)=>{
    const x=-125.83+u+.05*v,z=33.38+v-.05*u;
    return [x,ground(x,z)+h,z];
  };
  const strip=(a,b,h,c)=>{
    const q=[p(-1.28,a,h),p(-1.28,b,h),p(1.28,b,h),p(1.28,a,h)];
    B.quad(...q,up,[[0,0],[0,1],[1,1],[1,0]],c);
  };
  for(let i=-2;i<2;i++)strip(i*.454,(i+1)*.454,.158,[.342,.335,.313]);
  for(let i=-4;i<=4;i++)strip(i*.215-.017,i*.215+.017,.162,[.091,.089,.078]);
}
