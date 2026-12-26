// The A and B terraces share their tiled shell, roof and internal stair.
import {bquBlock} from './bqu-block.js';
import {makeAquGardens} from './aqu-gardens.js';
import {fuxiangCorner} from './aqu-corner.js';
import {aquSigns} from './aqu-ride.js';

export function makeAqu(env,sites){
  for(const s of sites){
    bquBlock(env,s);
    const {p,base:lo,floors}=s;
    for(let j=0;j<p.length;j++)env.walls.push([...p[j],...p[(j+1)%p.length]]);
    env.tops.push({aqu:s,p,st:0,name:'',lo,top:lo+11,floors});
  }
  for(const args of aquSigns)fuxiangCorner(env,...args);
  const plants=makeAquGardens(env,sites);
  // The low clipped hedge runs behind the Eighth Street plates.
  const [,X,Z]=aquSigns[0],z=Z+.38;
  for(let j=0;j<8;j++){
    const x=X-1.08+j*.375;
    plants.push({x,z,k:2,s:.49,y:env.ground(x,z)+.07,c:[.84,1.09,.62]});
  }
  return plants;
}
