// The rectangular courses continue between the two service buildings.
// See docs/lake-court-walk.md for the street views and estimated joints.
import {courtPaving} from './lake-court-plan.js';
import {walkU} from './road-wear.js';

export function courtWalk({buf,lin,ground}){
  const paving=buf('pave',530,508),stone=lin('#c1afa0');
  for(const [a,b,l,r] of courtPaving){
    // Use the existing scored edge material along the length of each arm.
    const east=b-a>r-l,width=east?r-l:b-a,code=Math.round(width*10);
    const vertex=(x,z)=>{
      const offset=(east?z-l:x-a)/width-.5;
      return paving.v(x,ground(x,z)+.116,z,0,1,0,
        walkU(code)+offset*code/10,east?x:z,...stone);
    };
    // Split on the grid and diagonal creases of the graded 12 m terrain.
    // Each row has one pair at either end and only the bends in between.
    const xs=a<530&&530<b?[a,530,b]:[a,b];
    const zs=[l,...[512,524,1042-a,1042-b,1054-a,1054-b].filter(z=>z>l&&z<r).sort((p,q)=>p-q),r];
    for(let i=1;i<xs.length;i++){
      const L=xs[i-1],R=xs[i];
      const row=z=>[L,...[1042-z,1054-z].filter(x=>x>L&&x<R),R].map(x=>[x,vertex(x,z)]);
      let top=row(l);
      for(let j=1;j<zs.length;j++){
        const bottom=row(zs[j]);
        let u=0,v=0;
        while(u+1<top.length||v+1<bottom.length){
          const p=top[u][1],q=bottom[v][1];
          if(v+1===bottom.length||u+1<top.length&&top[u+1][0]+zs[j-1]<=bottom[v][0]+zs[j])
            paving.tri(p,q,top[++u][1]);
          else paving.tri(p,q,bottom[++v][1]);
        }
        top=bottom;
      }
    }
  }
}
