import {ninthVerge} from './shan-ninth-verge.js';
import {grassBlock} from './shan-pavers.js';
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
  shrubs(-1199.99,8.45,4,-.149,[.86,1.13,.67]);
  shrubs(-1200.22,268.73,9,-.073,[2.21,.47,.87]);
  shrubs(-1201.21,270.23,7,.208,[1.47,.64,.63]);
  shrubs(-1201.18,258.9,8,.078,[1.08,1.19,.66]);
  shrubs(-1199.99,362.9,9,-.017,[.97,1.19,.76]);
  return plants;
}

// 二街, along the grass blocks. Keep the hose on the ground, with
// the second pass lifted over the first at the crossing.
function gardenEdge({ground,buf,lin,walls}){
  const B=buf('white',-1200,11),hose=lin('#d0ac69'),fold=[lin('#212434'),lin('#41424c')];
  const line=[[.5,9.52],[.21,10.16],[.09,10.92],[.19,11.26],[.44,11.42],
    [.74,11.3],[.85,10.96],[.53,10.17],[.55,9.96],[.85,9.87],[1.26,10.27],
    [1.67,11.23],[2,11.54],[2.48,11.48],[2.64,11.27],[2.57,11.04],[2.23,10.98],
    [1.8,11.47],[1.44,11.54],[1.17,11.23],[1.24,10.69],[1.48,10.36],[1.53,10]];
  for(const [i,[d,z]] of line.entries()){
    const x=-1199.96-d,[a,b]=line[i-1]||line[i],[u,v]=line[i+1]||line[i];
    const f=.017/Math.hypot(u-a,v-b),h=ground(x,z)+.171+(i===17||i===20?.027:0);
    for(const j of [-1,0,1]){
      const k=B.v(x+j*f*(v-b),h+(j?0:.019),z+j*f*(u-a),0,1,0,0,0,...hose);
      if(i&&j>-1)B.tri(k-4,k-3,k,k-4,k,k-1);
    }
  }
  for(const [x,z,h] of [[-1198.17,10.68,.62],[-1198.58,10.25,.68],[-1197.95,10.1,.59]]){
    const y=ground(x,z)+.15;
    walls.push([x-.21,z,x+.21,z]);
    for(const [j,[r,t]] of [[.22,0],[.3,.18],[.274,.7],[.037,.93],[.074,1]].entries()){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.15*j,c=Math.cos(a),s=Math.sin(a),crease=Math.sin(i*3+j+13*x),w=r*(1+.154*crease);
        const k=B.v(x+w*c,y+h*t+(j?.045*crease:0),z+w*s,c,j===2?.58:.19,s,0,0,...fold[(i+j)%2]);
        if(j){
          const n=i===7?k-7:k+1;
          B.tri(k-8,n-8,n,k-8,n,k);
        }
      }
    }
  }
}

// The concrete lamp stands outside the dark bin. The blue rain tops
// sit farther inside the garden, above two parked scooters on the grid.
function secondStreet({box,ground,walls}){
  const x=-1199.6,z=18.12,y=ground(x,z),metal='#8f9796';
  box('plain',x,y-.13,z,.24,2.15,.24,'#b5b3a5');
  box('metal',x,y+2,z,.094,3.86,.094,metal);
  box('metal',x+.44,y+5.77,z,.96,.068,.068,metal,0,0,.13);
  box('metal',x+1.13,y+5.89,z,.65,.116,.32,'#656f71');
  box('white',x+1.13,y+5.86,z,.57,.04,.27,'#f7f0d9');
  walls.push([x-.115,z,x+.115,z]);
  const scooters=[{x:-1203.73,z:10.67,s:.03,k:5,c:[.032,.051,.14]},
    {x:-1205.66,z:10.69,s:.13,k:5,c:[.44,.45,.48]}];
  for(const t of scooters){
    const {x,z,s}=t,y=ground(x,z)+.16;
    box('metal',x,y+.91,z,.037,.83,.037,'#39454b');
    for(const d of [-1,1])box('plain',x+d*.224,y+1.71,z,.464,.025,1.83,'#2b61b0',s,0,-d*.22);
  }
  return scooters;
}

export function makeShanWest(env,sites,compact=false){
  if(!sites?.length)return [];
  env.mats.shanPaver??=grassBlock();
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
  gardenEdge(env);
  lantern(env,-1201.95,21.24);
  lantern(env,-1199.19,345.15);
  return [...walkShade(),...ninthVerge(env),...secondStreet(env)];
}
