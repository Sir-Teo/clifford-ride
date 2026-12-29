// 月明轩. The four central blocks face drive 1107 on one side and
// overlook the pond and the southern slope on the other.
import {gardenSpans} from './yue.js';
import {fitYue} from './yue-site.js';
import {hupanEnv} from './hupan-kit.js';

export function compactYueCentre(env,sites){
  const {walls,ground}=env;
  for(const site of sites){
    if(site.row!=='centre')continue;
    const s=fitYue(site,ground),{quad}=hupanEnv(env,s);
    gardenSpans(s,(l,r,v,w,last,A,B)=>{
      const a=ground(...A)-s.base,b=ground(...B)-s.base;
      const y=Math.max(a,b)+.21,low=Math.min(a,b)-.18;
      // Double-sided sheet for the plinth. The projecting cap hides
      // the joint at each change in level along the wing.
      const sheet=(m,h,H,c)=>quad(m,[[l,h,v],[r,h,v],[r,H,v],[l,H,v]],c,
        [[0,0],[w,0],[w,1],[0,1]]);
      sheet('plain',low,y,'#b6ac98');
      sheet('walkupIron',y,y+.86,'#596863');
      quad('plain',[[l,y,v-.12],[l,y,v+.12],[r,y,v+.12],[r,y,v-.12]],'#eeeae1');
      walls.push([...A,...B]);
    });
    // The compact roof already closes the stair to the height of
    // the crown. Project just its dark leading band and radial slats.
    const front=u=>s.depth/2+s.reachFront-1.39*(u/s.bow)**2;
    const y=21.694;
    for(let i=-4;i<4;i++){
      const u=s.bow*i/4,v=front(u)+.72;
      const U=u+s.bow/4,V=front(U)+.72;
      quad('plain',[[u,y-.224,v],[U,y-.224,V],[U,y,V],[u,y,v]],'#606968');
      for(const d of [.25,.75]){
        const x=u+(U-u)*d,X=.901*x,z=v+(V-v)*d,Z=front(X)-.18;
        quad('plain',[[x-.071,y-.136,z],[X-.071,y-.136,Z],
          [X+.071,y-.136,Z],[x+.071,y-.136,z]],'#efeee6');
      }
    }
  }
}
