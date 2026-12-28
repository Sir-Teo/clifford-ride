// Narrow side approach west of the first bollards. The path slopes
// towards an exterior opening below 11座. It stops at the building.
import {serviceAxis as s,serviceHalf as w,serviceEnd as end,
  serviceHeight as height,passage as p} from './horizon-north.js';

export function serviceWalk({buf,walls,ground,lin},items){
  const batch=buf('plain',...p(s,10)),ivory=lin('#d7d6c7');
  const at=(u,d,v=0)=>{
    const [x,z]=p(s+u,d);
    return [x,height(s+u,d,ground)+v,z];
  };
  function facet(a,b,c,d,n,color){
    batch.quad(a,b,c,d,n,[[0,0],[1,0],[1,1],[0,1]],color);
  }
  const runs=[3.368,3.735,...Array.from({length:27},(_,k)=>3.735+(end-3.735)*(k+1)/27)];
  for(let i=1;i<runs.length;i++){
    const d=runs[i-1],D=runs[i];
    facet(at(-w,d),at(w,d),at(w,D),at(-w,D),[0,1,0],lin(i%3?'#b5b6a5':'#babbaf'));
    for(const k of [-1,1]){
      const u=k*w,A=at(u,d),B=at(u,D);
      const soil=([x,y,z])=>[x,ground(x,z)-.17,z];
      const l=Math.hypot(A[0]-B[0],A[2]-B[2]);
      const n=[(A[2]-B[2])*k/l,0,(B[0]-A[0])*k/l];
      const rim=[soil(A),A,B,soil(B)];
      facet(...(k<0?rim:rim.reverse()),n,lin('#a29e90'));
      // Low white edging along the deeper half of the upper bank.
      if(k>0&&i>=13){
        const v=u+.137,H=t=>.069+.287*Math.min(1,(t-runs[12])/2);
        const a=at(u,d,H(d)),b=at(u,D,H(D)),c=at(v,D,H(D)),f=at(v,d,H(d));
        if(i===13){
          const [x,,z]=at(u,d,0),[X,,Z]=at(v,d,0),l=Math.hypot(X-x,Z-z);
          facet(a,f,at(v,d),A,[(Z-z)/l,0,(x-X)/l],ivory);
        }
        facet(a,b,B,A,n.map(x=>-x),ivory);
        facet(a,f,c,b,[0,1,0],ivory);
        facet(soil(c),c,f,soil(f),n,ivory);
      }
    }
  }
  for(const u of [-w,w])walls.push([...p(s+u,4.612),...p(s+u,end)]);
  // Keep the planting out of the adjacent five-post passage and clear
  // of the short walk, including the large tree in the source imagery.
  function plant(u,d,k,size){
    const [x,z]=p(s+u,d);
    items.push({x,z,k,s:size,azimuth:(u+d)*2.92,...k===2?{c:[.29,.451,.19]}:{}});
  }
  plant(3.483,12.211,1,.817);
  plant(4.638,16.47,1,.673);
  for(let i=0;i<20;i++)plant(-1.421,6.271+i*.734,2,.726+.11*Math.sin(i));
  for(let i=0;i<12;i++)plant(1.69,11.557+i*.731,2,.817+.12*Math.cos(i));
  for(let i=0;i<7;i++)plant(5.116,8.387+i*.748,2,.788);
  for(let i=0;i<6;i++)plant(2.443+.738*i,20.557,2,.914);
}
