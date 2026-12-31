import {mouths,half,run,offset} from './lakeview-grade.js';

export const inThreshold=z=>offset(z)<half-.01;
export const nearThreshold=z=>offset(z)<half+run+.01;

// The compact and full pavements normally sample different intervals.
// Use the same ends at the kerb cuts and avoid a sliver at the transition.
export function thresholdSamples(r,base){
  const out=base.slice();
  for(const z of mouths){
    const i=r.p.findIndex(p=>p[1]<z);
    if(i<1)continue;
    const a=r.p[i-1][1],b=r.p[i][1],scale=(r.L[i]-r.L[i-1])/(a-b);
    const d=r.L[i-1]+(a-z)*scale;
    for(let j=out.length-1;j>=0;j--)if(Math.abs(out[j]-d)<half+run+.08)out.splice(j,1);
    for(const v of [-half-run,-half,0,half,half+run])out.push(d+v*scale);
  }
  return out.sort((a,b)=>a-b);
}

// The first two rows bridge the kerb gap. Narrow to the tiled walk
// behind the hedge and meet the first section of hupan-paths.js.
export function thresholdPaving({buf,ground,lin,roads},r){
  const tint=[1.65,1.68,1.64];
  for(const z of mouths){
    const i=r.p.findIndex(p=>p[1]<z);
    const link=roads.find(p=>p.i===(z<570?715:719));
    if(i<1||!link)continue;
    const [a,b]=r.p[i-1],[x,y]=r.p[i];
    const edge=a+(x-a)*(z-b)/(y-b)+r.w/2;
    const B=buf('pave',edge,z);
    const section=(X,Z,w,h)=>[-1,1].map(s=>{
      const v=Z+s*w;
      return [X,ground(X,v)+h,v];
    });
    const trim=lin('#736857'),low=([x,y,z])=>[x,y-.2,z];
    let prev=section(edge-.025,z,half,.156);
    const [[X,Z],[U,V]]=link.p;
    const path=Z+(V-Z)*(125.4-X)/(U-X);
    for(const next of [section(edge+2.1,z,half,.156),section(edge+2.5,z,1.045,.154),section(125.4,path,1.042,.146)]){
      const q=[prev[0],prev[1],next[1],next[0]];
      B.quad(...q,[0,1,0],q.map(([X,,Z])=>[X*.68,Z*.68]),tint);
      for(const j of [0,1]){
        const a=prev[j],b=next[j],p=[a,b,low(b),low(a)];
        if(j)p.reverse();
        B.quad(...p,[0,0,2*j-1],p.map(([x,y])=>[x*.68,y*.68]),trim);
      }
      prev=next;
    }
  }
}
