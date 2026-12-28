import {ninthVerge} from './shan-ninth-verge.js';
import {square} from './shan-eighth-plan.js';
// West of Spring Garden's two internal spines. See docs/shan-west.md.
import {shanWalks} from './shan-site.js';
import {westWalks,westWidth} from './shan-west-plan.js';
import {endHome} from './shan-west-homes.js';
import {lantern,mouth,ovals,paving} from './shan-walk-kit.js';

// The westward views on 八街 and 九街 look under an almost continuous
// canopy. Stagger the trunks in the free strips between apartment walks.
// Set both rotations and tints so the new planting consumes no random
// samples used by other residential areas.
function walkShade(){
  const plants=[];
  const trees=[[-1205.1,16.95],[-1218,10.28],[-1226,16.72],[-1233.5,8.99],
    [-1245.5,16.72],[-1254.5,10.28],[-1271.5,10.28],
    [-1205.3,260.78],[-1205.2,267.22],[-1218,260.78],[-1219.5,268.36],
    [-1246,260.78],[-1254,267.22],[-1274,260.78],[-1284,267.22],[-1295.83,256.94],
    [-1205.25,353.78],[-1217,360.22],[-1224.5,353.78],[-1243,360.22]];
  for(const [i,[x,z]] of trees.entries())plants.push({x,z,k:0,s:.88+.04*(i%5),
    stretch:1.15+.053*(i%3),azimuth:i*2.76,c:[.77+.038*(i%4),1.05,.82]});
  const shrubs=(x,z,n,dz,c)=>{
    for(let j=0;j<n;j++)plants.push({x:x-.84*j,z:z+dz*j+.14*Math.sin(j*2.48),
      k:2,c,s:.81+.07*(j%3),azimuth:2.43*j});
  };
  shrubs(-1199.98,19,9,-.109,[1,1.15,.71]);
  shrubs(-1199.99,8.45,4,-.149,[1.85,.51,.82]);
  shrubs(-1200.22,268.73,9,-.073,[2.21,.47,.87]);
  shrubs(-1201.21,270.23,7,.208,[1.47,.64,.63]);
  shrubs(-1201.18,258.9,8,.078,[1.08,1.19,.66]);
  shrubs(-1199.99,362.9,9,-.017,[.97,1.19,.76]);
  return plants;
}

export function makeShanWest(env,sites,compact=false){
  if(!sites?.length)return [];
  ovals(env,westWalks,'shanWest');
  for(const w of shanWalks){
    const section=westWalks[w.up];
    if(!section)continue;
    if(w.up==='w6'){
      // Keep the slab panel and the crossing path coplanar without
      // overlapping triangles or an old kerb showing through the disc.
      paving(env,{...w,x:square[2]},westWidth,section);
      paving(env,{...w,kerb:()=>square[0]},()=>w.width/2,section);
    }else paving(env,w,westWidth,section);
    for(const i of section.walls)endHome(env,sites[i],compact);
    mouth(env,w,westWalks,'shanWest');
  }
  lantern(env,-1201.95,21.24);
  lantern(env,-1199.19,345.15);
  return [...walkShade(),...ninthVerge(env)];
}
