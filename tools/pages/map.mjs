import {amenityRoofs} from '../../estate-annexes.js';
import {collegeBlockFits} from '../../college-verges.js';
import {hujingCourts} from '../../hujing-courts.js';
import {ridgeClear} from '../../ridge-court.js';
import {strandEdge} from '../../ridge-garden.js';
import {ridgePools,roundCourt} from '../../ridge-court-plan.js';
import {kangyiAddresses} from './kangyi.mjs';
import {entryRoof} from '../../qingyi-entry.js';
// Bake only what the WebGL-free planner draws or queries. Run after grading
// the terrain, adjusting streets and replacing surveyed building footprints.
import * as world from '../../world.js';
import {centre,square} from '../../shan-eighth-plan.js';
import {circle,outer} from '../../shan-star-plan.js';
import {kornvillePoolRing} from '../../kornville-pool.js';
import {courtPools} from '../../shan-court.js';
import {springPaths} from '../../shan-walk-map.js';
import {walkLinks} from '../../haiqing-walk.js';
import {frameRings} from '../../qianse-frames.js';
import {parkRoute,parkBranch,parkCentre,parkCourtEdge} from '../../park-walk.js';
import {tortoise,rabbit} from '../../park-animals.js';
import {sailSections} from '../../lake-sails.js';
import {sailRim} from '../../lake-view.js';
import {sailMasts} from '../../lake-lighting.js';
import {pierPoint,pierAxis,pierTip} from '../../lake-pier.js';
import {lakeRoute,westApproach} from '../../lake-walk.js';
import {westParkPlan} from '../../west-park-plan.js';
import {hallName,doorPoint} from '../../haiqing-hall-plan.js';
import {eastPlans} from '../../lakeview-east-plan.js';
import {fuyinRing} from '../../fuyin-mart-plan.js';
import {villas,COURT,courtPoint} from '../../garden-lane.js';
import {mapPlans,mapFootprints,layout} from '../../ride-charts.js';
import {dquSiteIndex} from '../../dqu-site.js';
import {isWonderland} from '../../architecture.js';
import {binfenWalks} from '../../binfen-walk.js';
import {banshanWalks} from '../../banshan-garden.js';
import {yiyunWalks} from '../../yiyun-parking.js';
import {huoliMap} from '../../huoli-lake.js';
import {huoliGateMap} from '../../huoli-gate.js';
import {mingduMap} from '../../mingdu-court.js';
import {qingyiWalks} from '../../qingyi-lanes.js';
import {qingyiLowId} from '../../qingyi-site.js';
import {louvredEnd} from '../../diewu-site.js';
import {threeStoreyD} from '../../dqu-courts.js';
import {mapPlaces} from '../../navigation.js';
import {landmarkGroups,landmarkLook} from '../../photo-views.js';
import {mapEye} from '../../explore-photos.js';
import {fuyiLook} from '../../fuyi-ride.js';
import {officeLook} from '../../office-site.js';
import {clubLook} from '../../club-ride.js';
import {terminalLook} from '../../transport-ride.js';

// Store the bilingual index and eye positions once. Search and map labels
// can then select all the neighbourhood views without booting the 3D scene.
function viewpoints(){
  return landmarkGroups.map(([area,areaZh,views])=>[area,areaZh,
    Object.entries(views).map(([hash,[en,zh,start]])=>{
      const pose=landmarkLook(hash,world.ground,world.metroSite,world.tunnel)||
        fuyiLook(hash)||terminalLook(hash)||clubLook(hash)||officeLook(hash);
      if(!pose)throw Error('Missing map camera for '+hash);
      const {x,z}=mapEye(pose);
      return [hash,en,zh,start,x,z];
    })
  ]);
}

// Plan symbols at walking scale. Keep the walkable surfaces distinct
// from selectable building footprints and from the fixed road network.
function sitePlans(){
  const details=[];
  function add(kind,points){
    details.push([kind,points.map(pair=>pair.map(n=>Math.round(n*100)/100))]);
  }
  const strip=(rows,edge)=>[...rows.map(r=>edge(r,-1)),...rows.map(r=>edge(r,1)).reverse()];
  const oval=(x,z,w,d)=>Array.from({length:24},(_,i)=>
    [x+w*Math.cos(Math.PI*i/12),z+d*Math.sin(Math.PI*i/12)]);
  if(world.D.huoli){
    const {decks,island}=huoliGateMap;
    add('court',decks[1].filter((_,i)=>i%2===0));
    add('pad',island.filter((_,i)=>i%2===0));
  }
  if(world.D.hujing)for(const {x,z,w,d} of hujingCourts){
    add('court',[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]);
  }
  if(world.D.ridgeCourt){
    for(const p of [...ridgePools,strandEdge])add('pool',p);
    add('court',oval(...roundCourt,10.4,10.4));
    add('roundel',oval(...roundCourt,5.7,5.7));
  }
  if(world.D.kornvilleEntry)add('pool',kornvillePoolRing);
  if(world.D.shan){
    const [x,z,X,Z]=square;
    add('court',[[x,z],[X,z],[X,Z],[x,Z]]);
    add('roundel',oval(...centre,3.76,3.76));
    add('court',oval(...circle,outer,outer));
    add('pad',oval(...circle,2.16,2.16));
    for(const p of courtPools())add('pool',p);
  }
  add('deck',strip(sailSections,([z,w],side)=>[384+side*w,z]));
  add('deck',[[371.1,840],[396,840],[396,843],[371.1,843]]);
  for(const [x,z] of sailMasts){
    const rim=Array.from({length:24},(_,j)=>{
      const [u,,v]=sailRim(x,z,0,Math.PI*j/12);
      return [u,v];
    });
    add('sail',rim);
    add('fold',[[x,z],...rim.slice(0,10)]);
    add('mast',oval(x,z,.43,.43));
  }
  add('deck',strip([[-14,6.175],[-1.65,6.175],[-1.65,3.32],[3.76,3.32],[3.76,2.5],[pierTip,2.5]],
    ([s,w],side)=>pierPoint(s,(w>6?-.8:pierAxis)+side*w)));
  const half=COURT.width/2;
  add('court',strip([0,-COURT.depth],(v,side)=>courtPoint(side*half,v)));
  add('gate',strip([.17,-.17],(v,side)=>courtPoint(side*2.17,v)));
  add('court',strip(Array.from({length:35},(_,i)=>i*.5-7),parkCourtEdge));
  for(const [model,w,d] of [[tortoise,2.44,2.94],[rabbit,1.61,1.85]]){
    const x=parkCentre[0]-model.u,z=parkCentre[1]+model.d;
    add('pad',oval(x,z,w,d));
    add(model===tortoise?'tortoise':'rabbit',oval(x,z,w*.59,d*.6));
  }
  for(const ring of frameRings)add('shelter',ring);
  if(world.D.qiEntry)add('gate',entryRoof);
  return details;
}

export function snapshot(){
  const {D,box,terr:{nx,nz,step,H,edge}}=world;
  // Most heights are still multiples of 5 cm. Keep the original integers
  // plus the few floating-point overrides so grading survives exactly.
  const h=D.terrain.h, grades=[];
  for(let i=0;i<H.length;i++)if(H[i]!==Math.fround(h[i]/20))grades.push(i,H[i]);
  const buildings=[],floorsByRoof=[],plans=mapPlans(world);
  const courts=new Set(),dHomes=dquSiteIndex(D,world);
  for(const site of dHomes.values())if(threeStoreyD(site))
    for(const id of site.members)courts.add(D.buildings[id]);
  const addresses=kangyiAddresses(world,dHomes);
  for(const [id,building] of plans.entries()){
    const [,levels,,name,ring]=building,floors=courts.has(building)?3:louvredEnd(building)?4:qingyiLowId(building)?2:levels;
    floorsByRoof.push(floors);
    const address=addresses.get(building);
    if(!name&&!address)continue;
    const half=ring.length/2;
    let x=0,z=0;
    for(let i=0;i<ring.length;i+=2){x+=ring[i];z+=ring[i+1]}
    const record=[name||address.name,Math.round(x/half)/10,Math.round(z/half)/10,floors,id];
    if(address)record.push(address.road,address.approach,address.turn);
    buildings.push(record);
  }
  for(const v of villas){
    if(v.feature)buildings.push(['绿怡花园十八街2号',v.x,v.z,3,floorsByRoof.length]);
    floorsByRoof.push(v.feature?3:null);
  }
  for(const shop of D.mingdu?.shops??[])floorsByRoof.push(null);
  for(const row of westParkPlan)floorsByRoof.push(3);
  const [[west,north],,[east,south]]=fuyinRing;
  buildings.push(['福荫路 · 便利店',(west+east)/2,(north+south)/2,1,floorsByRoof.length]);
  floorsByRoof.push(1);
  for(const t of eastPlans)floorsByRoof.push(t.floors);
  buildings.push([hallName,...doorPoint(0,14.5),3,floorsByRoof.length]);
  floorsByRoof.push(3);
  floorsByRoof.push(2); // louvred building on the inside of the 倚湖路 bend
  floorsByRoof.push(1,1); // the two low roofs between 5座 and 6座
  floorsByRoof.push(1); // tiled building between 7座 and 8座
  floorsByRoof.push(3,1); // 绿怡居 service block and the 倚湖路 shop row
  floorsByRoof.push(2,2,2); // three service buildings east of 12座
  floorsByRoof.push(2); // opposite the bend between 13座 and 15座
  if(D.funingMart)floorsByRoof.push(1); // west of 福宁路 at 18th Street
  if(D.haiqingAnnex)floorsByRoof.push(2); // white building west of 457 in 海晴居
  if(D.haiqingCorner)floorsByRoof.push(2); // estimated from the louvred roof on 459
  if(D.kangyiFirst)floorsByRoof.push(4); // estimated from four tiers beside 康怡一街
  if(D.ridgeCourt)floorsByRoof.push(2,2);
  if(D.yue)floorsByRoof.push(1); // straight parapet east of the last curved apartment
  if(collegeBlockFits(world))floorsByRoof.push(2); // white louvred block west of 学院路
  if(D.hujing)floorsByRoof.push(1); // shop on 湖景二十六街
  for(const t of amenityRoofs(world))floorsByRoof.push(t.floors);
  // A sparse survey of canopy positions keeps the vector map independent
  // of the 3D instance list. Retain one tree per occupied 12 m square.
  const trees=[],cells=new Set();
  for(const [x,z,k] of D.items)if(k===0||k===1){
    if(D.ridgeCourt&&ridgeClear(x/10,z/10))continue;
    const cell=Math.floor(x/120)*1024+Math.floor(z/120);
    if(cells.has(cell))continue;
    cells.add(cell);
    trees.push(Math.round(x/10),Math.round(z/10));
  }
  // Paths in the photo scenes are walkable but separate from the road
  // graph used by the fixed-stop planner. Bake the curves at centimetre
  // precision, so the map never needs to load their meshes or Three.js.
  const walk=(path,w,n)=>({n,w,c:8,p:path.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100])});
  const walks=[walk(parkRoute,2.12,'千色园'),walk(lakeRoute,2.68,'祈福湖'),walk(westApproach,4,'祈福湖')];
  // Paths have rounded ends. Keep the bike inside the north railing
  // and carry the south end across the kerb to the South Lake Road lane.
  walks.push({n:'双帆亭步道',w:3,c:8,p:[[384,869.8],[384,801.345]]});
  if(D.haiqingWalk)walks.push(...walkLinks());
  walks.push(walk(parkBranch,1.62,'千色园'));
  if(D.shan)walks.push(...springPaths(D.shan,world.ground));
  if(D.qiTurn)walks.push(...qingyiWalks());
  if(isWonderland(D.buildings[925]))walks.push(...binfenWalks());
  if(D.banshan)walks.push(...banshanWalks());
  if(D.yiyunCourt)walks.push(...yiyunWalks());
  if(D.huoli){
    // Follow the open east half of the gate. The opposite barrier is down.
    const link=(p,inset)=>walks.push({huoli:true,foot:true,c:8,w:2.8,p,inset});
    const {tracks}=huoliMap,[[,west],[,east]]=huoliGateMap.tracks;
    link([[42,-597.75],[42,-613],[45,-622],[45,-629],[42,-633],[37,-635],
      ...tracks.map(([p])=>p),tracks.at(-1)[1]]);
    // These level spurs have clear ends beside the two tower gardens.
    link([west,[30,-622],[29,-626],[30,-630],[33,-633],[37,-635]],.5);
    link([[45,-622],east],.5);
    link([[30,-622],[33,-619],[37.5,-617.5],[42,-619],[45,-622]]);
  }
  if(D.mingdu){
    // The east opening passes the fountain and rejoins road 20.
    // Follow the tested drive through the gate, keeping cars off the 2D walks.
    let lane;
    for(const [a,b,half] of mingduMap.paths){
      if(half<=2)continue;
      if(lane?.p.at(-1)===a&&lane.w===2*half)lane.p.push(b);
      else{
        lane={mingdu:true,foot:true,c:8,w:2*half,p:[a,b]};
        walks.push(lane);
      }
    }
    walks.push({mingdu:true,foot:true,c:8,w:4,p:[[-607.3,-129.1],[-607.3,-197],[-619,-196]]});
  }
  return {
    walks,
    D:{zones:D.zones,areas:D.areas,pois:D.pois,estate:D.estate,buildings,trees,views:viewpoints(),sitePlans:sitePlans(),
      sport:D.sport,pools:D.pools,floorsByRoof,water:D.water,breeze:{pools:D.breeze?.pools},huoli:{pools:D.huoli?.pools},
      mingwang:!!D.mingwang,oldYard:!!D.oldYard},
    pins:mapPlaces(D,world.roads),layout,footprints:mapFootprints(world),
    roads:world.roads.map(({L,len,...road})=>road),
    box,cause:D.cause,terrain:{nx,nz,step,h,grades,edge,bend:!!world.terr.bend,star:!!world.terr.star,eighth:!!world.terr.eighth,ninth:!!world.terr.ninth,third:!!world.terr.third,qingyi:!!world.terr.qingyi,porches:!!world.terr.porches,sixth:!!world.terr.sixth}
  };
}
