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
