// 湖景居 · Lake View. The visible apartment unit is a mirrored pair of
// homes around one stair, including the upper terraces and rear galleries.
import {hujingBlock} from './hujing-block.js';
import {makeHujingGardens} from './hujing-gardens.js';
import {luyiMirror} from './luyi-mirror.js';
import {hujingNorthHouse} from './hujing-north.js';
import {hujingNorth} from './hujing-site.js';
import {hujingCourtDetails} from './hujing-courts.js';

function enclose(walls,p){
  for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
}

export function makeHujing(env,sites){
  for(const s of sites){
    hujingBlock(env,s);
    enclose(env.walls,s.p);
    env.tops.push({hujing:s,p:s.p,st:0,name:'',lo:s.base,top:s.base+12.74,floors:4});
  }
  for(const s of hujingNorth)hujingNorthHouse(env,s);
  luyiMirror(env);
  return [...makeHujingGardens(env,sites),...hujingCourtDetails(env)];
}
