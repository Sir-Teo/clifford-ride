// A strip of worn stamped concrete facing 海晴居会所. Restrict the
// colour to the visible south-west arc, between the two parked vehicles.
import {paintRect} from './road-markings.js';
export function clubhouseBands({buf,lin},surface){
  const batch=buf('lane',-713,162);
  function patch(a,b,l,r,colour){
    const start=batch.nv;
    paintRect(batch,surface,a,b,l,r);
    const tint=lin(colour).map(v=>v*32768);
    for(let i=start;i<batch.nv;i++){
      batch.C.set(tint,4*i);
      batch.U[2*i]*=.31;
      batch.U[2*i+1]*=.31;
    }
  }
  const bands=[[.79,1.73,'#daad78'],[1.73,2.64,'#ab726a'],[2.64,3.78,'#d7aa87']];
  for(let i=0;i<6;i++){
    const a=48.8+i*2.13;
    for(const [l,r,c] of bands)patch(a+(l===2.64?.096:.016),a+2.114,l,r,c);
    patch(a+.016,a+.096,2.64,3.78,'#eeeeea');
  }
}
