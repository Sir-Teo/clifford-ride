// 福华街 · C区. Keep each shared stair as one selectable roof section.
import {cquBlock} from './cqu-block.js';
import {makeCquGardens} from './cqu-gardens.js';

export function makeCqu(env,sites){
  for(const s of sites){
    cquBlock(env,s);
    const {p,base:lo,floors}=s;
    for(let j=0;j<p.length;j++)env.walls.push([...p[j],...p[(j+1)%p.length]]);
    env.tops.push({cqu:s,p,st:0,name:'',lo,top:lo+(s.pitched?11.1:11.33),floors});
  }
  return makeCquGardens(env,sites);
}
