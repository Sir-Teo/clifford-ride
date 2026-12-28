import {gardenWalkItems} from './kangyi-walk.js';
import {clearance} from './qinglu-canopy.js';

const thirdStreetPlans=new WeakMap();
export function bindKangyiCanopy(t,diewu,walkup){
  thirdStreetPlans.set(t,{p:t.p,diewu,walkup});
}

// The canopy in the southern part of the Esri image runs continuously
// between the roof lines. Infer the trunks in gaps on the wider verge,
// away from the paired entrances and from existing mature trees.
export function kangyiCanopy({D,tops,roads,roadGap,rng,ground},items){
  const blocks=tops.map(t=>thirdStreetPlans.get(t)??t).filter(t=>t.diewu?.side==='south');
  const walk=D?.kangyiInfill?gardenWalkItems(ground):[];
  if(!blocks.length)return walk;
  fitGardenCrowns(items);
  const near=items.filter(t=>t.x>-464&&t.x< -144&&t.z>420&&t.z<831),added=[];
  for(const road of roads){
    if(road.i<488||road.i>497||road.c!==7)continue;
    const [a,b]=road.p[0],[X,Z]=road.p.at(-1),length=Math.hypot(X-a,Z-b);
    const dx=(X-a)/length,dz=(Z-b)/length;
    if(dx<.98)continue;
    const local=near.filter(t=>Math.abs(t.z-b)<15);
    const row=blocks.filter(t=>road.i===490&&t.diewu.garden||t.p.some(([x,z])=>Math.abs(z-b)<20));
    const random=rng(170261+road.i);
    const add=(x,z,width=1)=>{
      if(x< -448||x> -165||roadGap(x,z)<.81)return;
      if(local.some(t=>Math.hypot(t.x-x,t.z-z)<
        (t.k<2?5.95:t.k===2?.67:t.k===4?3.2:1.78)))return;
      let gap=20;
      for(const {p,walkup:e} of row){
        if(e){
          const u=x-e.x,v=z-e.z,d=u*e.nx+v*e.nz;
          if(d>0&&d<Math.max(13,e.depth+.6)&&Math.abs(u*e.dx+v*e.dz)<2.18)return;
        }
        gap=Math.min(gap,clearance(p,x,z));
      }
      if(gap<4.5||gap>9.75)return;
      const wide=gap>6.12&&random()<.58;
      const s=Math.min(1.24+random()*.22,gap/(wide?4.95:4.12)),green=.76+random()*.23;
      const tree={x,z,k:0,crown:wide?0:1,s:s*width,azimuth:random()*6.28,
        stretch:(1.087+random()*.21)/width,c:[.87*green,green,.81*green]};
      local.push(tree);added.push(tree);
      return true;
    };
    // The two trees framing the stair in the ground reference fit in
    // small breaks in the shrub row on the opposite side of 3rd Street.
    if(road.i===490){
      add(-237.38,644.14,.91);
      add(-226.72,644.23,.782);
    }
    for(let u=6.5+random()*3;u<length-5;u+=5.5+random()*1.78){
      const side=random()<.45?-1:1;
      let placed=false;
      for(const sign of [side,-side]){
        // Slide past a shrub instead of replacing it with a trunk.
        for(const shift of [0,.91,-.82]){
          const v=sign*(road.w/2+.90+random()*.46);
          if(add(a+dx*(u+shift)-dz*v,b+dz*(u+shift)+dx*v)){placed=true;break}
        }
        if(placed)break;
      }
    }
  }
  // An opening between the east wall of the long block and the
  // next pair of wings. Keep the scooter cutout open to the lane.
  if(roads[490]?.n==='康怡三街'){
    for(const [x,z,s,azimuth] of [
      [-220.16,654.03,1.06,1.09],[-219.35,654.39,.83,1.97],[-218.57,654.04,1.29,4.43],
      [-217.74,653.56,.91,5.7],[-217.81,652.79,.73,3.22],[-216.75,653.84,1.16,2.71],
      [-215.2,652.65,.74,.89],[-214.89,653.3,.92,.38]
    ])added.push({x,z,s,azimuth,k:2,c:[1.06,1.22,.83]});
    added.push({x:-217.04,z:652.86,s:.97,stretch:1.05,azimuth:1.94,k:0,crown:1,c:[.81,.91,.74]});
    for(const [x,z,s,c] of [
      [-220.12,651.86,.125,[.137,.147,.168]],[-219.12,652.03,-.164,[.624,.224,.18]]
    ])added.push({x,z,k:5,s,c,y:ground(x,z)+.096});
  }
  return added.concat(walk);
}

// A small unmarked, two-tone paved turnout beside the end garden.
// Match the stone to irregular grades in short courses.
export function kangyiLanding({roads,buf,ground}){
  if(roads[490]?.n!=='康怡三街')return;
  const m=buf('pave',-220,652),tile=[.61,.449,.312],border=[.45,.29,.221];
  const P=(x,z)=>[x,ground(x,z)+.096,z];
  for(const [a,b] of [[650.24,650.43],[650.43,651.64],[651.64,653.08],[653.08,653.24]]){
    for(const [l,r] of [[-220.78,-220.62],[-220.62,-218.65],[-218.65,-218.49]]){
      const points=[P(l,a),P(l,b),P(r,b),P(r,a)];
      const inside=r-l>1&&b-a>1;
      m.quad(...points,[0,1,0],points.map(([x,,z])=>[x*.85,z*.85]),inside?tile:border);
    }
  }
}

// Trees with low branches across a stair approach in at least one of the
// two renderers. Building, trunk in decimetres, crown, yaw and height
// factor. Keep the original random draws for all subsequent trees.
const poses=[
  [956,-2337,7735,0,2.47,1.01],
  [957,-2028,7731,0,0.00,1.04],
  [960,-3944,7746,0,5.85,1.01],
  [960,-3880,7745,0,5.98,1.01],
  [963,-3884,6115,0,2.99,1.11],
  [975,-1856,5503,1,3.64,1.02],
  [978,-2046,5522,1,1.04,1.01],
  [985,-2356,6105,0,6.11,1.01],
  [986,-2928,6109,0,3.12,1.13],
  [1001,-2246,6920,3,2.08,1.01],
  [1007,-4183,6935,0,2.86,1.09],
  [1009,-4412,7338,0,2.99,1.19],
  [1010,-4157,7336,1,1.17,1.18],
  [1010,-4102,7335,0,0.00,1.01],
  [1023,-3815,7268,3,5.98,1.01],
  [1034,-3929,4076,1,1.17,1.01],
  [1035,-4205,4063,1,0.26,1.01],
  [1038,-4360,3632,2,3.64,1.01],
  [1039,-4206,3631,2,1.17,1.01],
  [1039,-4130,3630,2,2.21,1.01],
  [1046,-2424,4060,1,1.69,1.01],
  [1049,-2648,3622,1,0.52,1.01],
  [1050,-2330,3620,0,5.98,1.01],
  [1053,-2904,3186,0,2.99,1.25],
  [1055,-2007,3181,0,5.07,1.01],
  [1058,-3620,3190,0,0.26,1.19],
  [1059,-3947,3192,1,1.04,1.01],
  [1061,-4465,3195,0,6.11,1.01],
  [1066,-2614,2748,0,0.52,1.18],
  [1066,-2614,2770,0,6.11,1.25],
  [1068,-4194,2776,0,3.25,1.01],
  [1069,-3334,2766,0,2.99,1.01],
  [1070,-3870,2754,1,3.77,1.01],
  [1072,-4467,2320,0,0.91,1.01],
  [1084,-4392,1898,0,0.00,1.08],
  [1085,-4180,1882,0,2.34,1.07],
  [1087,-3940,1465,0,3.12,1.02],
  [1095,-2906,1898,0,6.11,1.12],
  [1105,-3270,1274,0,5.59,1.01],
];
const byTrunk=new Map(poses.map(([,x,z,crown,azimuth,stretch])=>
  [x*65536+z,{crown,crownPose:{azimuth,stretch}}]));

export function fitGardenCrowns(items){
  for(const t of items){
    if(t.k!==0||t.x< -447||t.x> -185||t.z<127||t.z>775)continue;
    const fit=byTrunk.get(t.x*10*65536+t.z*10);
    if(fit)Object.assign(t,fit);
  }
}
