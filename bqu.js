import {fulinPath} from './bqu-walk.js';
// 福临街 · B区. Homes may share the roof and side wall. Keep a
// separate addressable outline and a private garden for each door.
import {bquBlock} from './bqu-block.js';
import {makeBquGardens} from './bqu-gardens.js';
import {fulinCorner} from './bqu-corner.js';

export function makeBqu(env,sites){
  for(const s of sites){
    bquBlock(env,s);
    const {p,base:lo,floors}=s;
    for(let j=0;j<p.length;j++)env.walls.push([...p[j],...p[(j+1)%p.length]]);
    env.tops.push({bqu:s,p,st:0,name:'',lo,top:lo+11,floors});
  }
  fulinCorner(env);
  return makeBquGardens(env,sites).concat(fulinPath(env));
}
