import {worksBlocked,worksTrees,groves,tracks,worksRing} from '../east-works.js';
import {shedRing} from '../east-shed.js';
import {landing,westChannel} from '../mingwang-court.js';
import {eastChannel} from '../mingwang-east.js';
import {escalatorRing,escalatorBCRing,linkRings} from '../mingwang-links.js';
import {forecourt,podiumRings,shopRings,courtRings,mingwangBlocked,forecourtTrees} from '../mingwang-site.js';
import {platformRings,gallery as yardGallery,galleryWidth,yardTrees} from '../oldyard-site.js';
import {yardApron,yardApronBlocked} from '../oldyard-apron.js';
import {yardLinkPlan,yardLinkBlocked} from '../oldyard-link.js';
import {flowers,onPlaza} from '../wonderland-plaza.js';
import {shoppingCentre,isWonderland} from '../architecture.js';
import {towerStackIndex} from '../tower-stacks.js';
import {lobbyIndex} from '../tower-entry.js';
import {deckPlan} from '../wonderland-deck.js';
import {bridgePlans,buildWonderlandBridges,clearBridgeApproaches} from '../wonderland-bridges.js';
import {wonderlandWest,blocksWonderlandWest} from '../wonderland-west.js';
import {wonderlandSouth,blocksWonderlandSouth} from '../wonderland-south.js';
import {wonderlandTrip} from '../wonderland-ride.js';
import {officeBlocked,tower,podium} from '../office-site.js';
import {officeGardensBlocked,makeOfficeGardens,officeBeds} from '../office-gardens.js';
import {officeLinkBlocked} from '../office-link.js';
import {academyMap,academyBlocked} from '../academy-site.js';
import {academyPlazaBlocked} from '../academy-plaza.js';
import {hospitalMap,hospitalBlocked} from '../hospital-courts.js';
import {hospitalWestBlocked} from '../hospital-west.js';
import {vehicleYardMap,vehicleYardBlocked} from '../vehicle-yard.js';
import {lakeStreetMap,lakeStreetBlocked} from '../lake-street.js';
import {xiaofengBlocked,xiaofengMap} from '../xiaofeng-site.js';
import {lakesideBlocked,lakesideMap} from '../lakeside-site.js';
import {eastCourtBlocked,eastCourtMap} from '../east-court.js';
import {crescentBlocked,crescentMap} from '../crescent-club.js';
import {boardingPaint} from '../transport-sides.js';
import {terminalBuses,terminalForecourt,terminalTop,isTerminal} from '../transport-site.js';
import {makeTransportRoof,transportBlocked} from '../transport-roof.js';
import {westBlocked,westMap} from '../west.js';
import {estatesBlocked,estatesMap} from '../estates-school.js';
import {cultureClubBlocked,cultureClubMap} from '../culture-club.js';
import {atKangyiInfill} from '../kangyi-infill.js';
import {atWaterClub,waterClubMap} from '../water-club.js';
import {channelDeck} from '../club-water.js';
import {flumeAt,flumeLength} from '../club-flume.js';
import {garden as clubGarden} from '../club-pool.js';
import {walkBeds} from '../club-walk.js';
import {mingjiaBlocked,mingjiaMap} from '../mingjia.js';
import {hilltopBlocked,hilltopMap} from '../hilltop.js';
import {atYuxiu,yuxiuMap} from '../yuxiu.js';
import {banshanMap,banshanBlocked,banshanPlants} from '../banshan-garden.js';
import {huoliVerge} from '../huoli2-bank.js';
import {gardenCourt} from '../huoli2-court.js';
import {eastMap,eastBlocked,eastPlants} from '../huoli2-gate.js';
import {atFireStation,fireStationMap} from '../fire-station.js';
import {atServiceHall} from '../service-hall.js';
import {atLuyi25} from '../hongfu-site.js';
// Ground-plan data only. Use the game's own road revisions, campus model,
// station exclusions, courtyard transforms and vegetation clearances.
import {hupanPools,fitHupan,oldHupanPlant,sceneBuildings} from '../hupan-site.js';
import {hupanTrees} from '../hupan-trees.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {haiqingPools,haiqingBanks} from '../haiqing-park.js';
import {mingduMap,mingduBlocked,mingduCars,mingduPlants} from '../mingdu-court.js';
import {mingduGateMap,mingduGateBlocked,mingduGateCars,mingduGatePlants} from '../mingdu-gate.js';
import {huoliMap,huoliBlocked,huoliPlants} from '../huoli-lake.js';
import {huoliGateMap,blocksHuoliGate,gatePlants} from '../huoli-gate.js';
import {schoolGround,gallery} from '../yuxian-site.js';
import {yuxianCourts} from '../yuxian-school.js';
import {straight,radius,lane} from '../yuxian-sport.js';
import {breezePools,breezeMap,breezeBlocked,breezePlants} from '../breeze-pools.js';
import {breezeMonuments,blocksBreezeSign,inSignView} from '../breeze-signs.js';
import {lakePools,lakeBlocked,lakePlants} from '../lake-courts.js';
import {lowBlocked,shorePaths} from '../shore-gardens.js';
import {equPoint} from '../equ-site.js';
import {equCars,equBlocked} from '../equ-parking.js';
import {equGardens} from '../equ-gardens.js';
import {equPaths} from '../equ-paths.js';
import {aquDoor,aquPoint} from '../aqu-site.js';
import {aquCars,aquTrees,aquBlocked} from '../aqu-parking.js';
import {bquDoor,bquPoint} from '../bqu-site.js';
import {bquCars,bquTrees,bquBlocked} from '../bqu-parking.js';
import {cquPoint} from '../cqu-site.js';
import {cquCars,cquTrees,cquBlocked} from '../cqu-parking.js';
import {hujingPoint} from '../hujing-site.js';
import {hujingBays,hujingBlocked,hujingTrees} from '../hujing-parking.js';
import {hujingCourts,hujingCourtPlants} from '../hujing-courts.js';
import {shanGardens,shanBlocked} from '../shan-gardens.js';
import {shanPools,shanBanks} from '../shan-park.js';
import {courtPools,courtBanks} from '../shan-court.js';
import {shanBays} from '../shan-parking.js';
import {shanWalks} from '../shan-site.js';
import {yueGardens,yueBlocked} from '../yue-gardens.js';
import {yuePools,yueBanks} from '../yue-park.js';
import {yuePoint} from '../yue-site.js';
import {gardenPoint,oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {villas, gardenTrees, gardenBlocked, replacedGardenBuilding} from '../garden-lane.js';
import {blocksSchoolGarage} from '../school-garage.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {dquSiteIndex} from '../dqu-site.js';
import {luyiSiteIndex} from '../luyi-site.js';

// Each revision builds on the previous scene. Unwrap them newest first.
const beforeKangyi=process.argv.includes('--without-kangyi');
const beforeHaiqing=beforeKangyi||process.argv.includes('--without-haiqing');
const beforeYueming=beforeHaiqing||process.argv.includes('--without-yueming');
const beforeShanquan=beforeYueming||process.argv.includes('--without-shanquan');
const beforeHujing=beforeShanquan||process.argv.includes('--without-hujing');
const beforeCqu=process.argv.includes('--without-cqu');
const beforeBqu=process.argv.includes('--without-bqu');
const beforeAqu=process.argv.includes('--without-aqu');
const beforeEqu=process.argv.includes('--without-equ');
const beforeShore=process.argv.includes('--without-shore');
const beforeBreeze=process.argv.includes('--without-breeze');
const beforeYuxian=beforeHujing||beforeCqu||beforeBqu||beforeAqu||beforeEqu||beforeShore||
  beforeBreeze||process.argv.includes('--without-yuxian');
const beforeHuoli=beforeYuxian||process.argv.includes('--without-huoli');
const beforeMingdu=beforeHuoli||process.argv.includes('--without-mingdu');
const beforeYuxiu=beforeMingdu||process.argv.includes('--without-yuxiu');
const beforeEstates=beforeYuxiu||process.argv.includes('--without-estates');
const beforeHospital=beforeEstates||process.argv.includes('--without-hospital');
const beforeAcademy=beforeHospital||process.argv.includes('--without-academy');
// Skip the early overlays at source so later district snapshots retain
// the original rings, swimming pool bounds and planting clearances.
const raw=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8'));
if(beforeAcademy||process.argv.includes('--without-office'))raw.office=false;
if(raw.office===false||process.argv.includes('--without-busyard'))raw.oldYard=false;
if(raw.oldYard===false||process.argv.includes('--without-mingwang'))raw.mingwang=false;
const beforeClub=raw.mingwang===false||process.argv.includes('--without-club');
if(beforeAcademy)raw.academy=false;
if(beforeYuxiu)raw.yuxiu=true;
if(beforeYuxian)raw.yuxian=raw.dquSouth=true;
W.setData(raw);
const {D,pts,metroSite}=W;
if(beforeHospital){
  delete D.hospitalNorth;
  delete D.vehicleYard;
  delete D.lakeStreet;
}
if(beforeEstates){
  delete D.xiaofeng;
  delete D.lakeside;
  delete D.crescent;
  delete D.eastCourt;
  delete D.west;
  delete D.estatesSchool;
  delete D.cultureClub;
  D.pois=raw.pois;
}
if(beforeYuxiu){
  delete D.hilltop;
  delete D.yuxiu;
  delete D.mingjia;
  delete D.waterClub;
  delete D.kangyiInfill;
}
if(beforeYuxian)delete D.banshan;
if(beforeHuoli)delete D.huoli2;
if(beforeMingdu){delete D.mingdu;delete D.serviceHall;delete D.fireStation}
if(beforeHuoli)delete D.huoli;
if(beforeYuxian){delete D.yuxian;delete D.dquSouth}
if(beforeHujing||beforeCqu||beforeBqu||beforeAqu||beforeEqu||beforeShore||beforeBreeze)delete D.breeze;
if(beforeHujing||beforeCqu||beforeBqu||beforeAqu||beforeEqu||beforeShore)delete D.shore;
if(beforeHujing||beforeCqu||beforeBqu||beforeAqu||beforeEqu)delete D.equ;
if(beforeHujing||beforeCqu||beforeBqu||beforeAqu)delete D.aqu;
if(beforeHujing||beforeCqu||beforeBqu)delete D.bqu;
if(beforeHujing||beforeCqu)delete D.cqu;
if(beforeHujing)delete D.hujing;
if(beforeShanquan)delete D.shan;
if(beforeYueming){
  D.roads=D.roads.slice(0,D.yue.start);
  delete D.yue;
}
if(beforeHaiqing)delete D.haiqing;
if(beforeKangyi){
  D.roads=D.roads.slice(0,D.kangyi.start);
  delete D.kangyi;
}
W.prepRoads();
// Archive the previous two short covers. Keep their tree clearances in
// every prior district snapshot, even after revising the live galleries.
const terminalMode=process.argv.find(s=>s.startsWith('--terminal='))?.split('=')[1];
const southLength=Math.hypot(86.3,33.4),ux=86.3/southLength,uz=33.4/southLength;
const covers=[
  {a:[742.81,-935.65],dx:1,dz:0,length:22.36,width:4.85},
  {a:[785.8+16*ux,-892.8+16*uz],dx:-uz,dz:ux,length:26.6,width:5.65}
];
function terminalTree(t){
  if(terminalMode==='after')return transportBlocked(t)||terminalForecourt(t);
  const {x,z,k}=t;
  if(k!==0||x<741||x>805||z< -945||z> -855)return false;
  return covers.some(({a,dx,dz,length,width})=>{
    const u=(x-a[0])*dx+(z-a[1])*dz,v=(z-a[1])*dx-(x-a[0])*dz;
    return u> -1&&u<length+2.5&&Math.abs(v)<width/2+2.34;
  });
}
function terminalPlan(){
  const b=D.buildings[38];
  if(!terminalMode||!isTerminal(b))return;
  const revised=terminalMode==='after',p=pts(b[4]);
  const t={name:b[3],floors:b[1],p,top:terminalTop};
  const panels=[],caps=[],fans=[],screen=[],paint=[];
  const project=(...q)=>q.map(([x,,z])=>[x,z]);
  const deck={
    nv:0,v(){this.nv++},tri(){},
    quad(a,b,c,d,normal,uv,col){
      if(normal[1]===1)panels.push([project(a,b,c,d),col]);
    }
  };
  const result=makeTransportRoof({
    D,tops:[t],ground:W.ground,solid(){},lin:x=>x,
    buf:()=>deck,
    box(m,x,y,z,w,h,d,col,angle){
      // Keep the four fan plinths on both plans. Stair head positions
      // changed, as did the slatted screen at the shop landing.
      if(y>t.top&&w>1&&d>1&&(revised||y<t.top+1))caps.push([x,z,w,d,angle]);
      if(m==='white'&&y<40&&h>5)screen.push([x,z,w,d,angle,col]);
    },
    cyl(m,x,y,z,r){
      if(r>2)fans.push([x,z]);
    }
  });
  if(!result)return;
  // Use the same strokes as the street view, with darker inks on
  // the ivory ground plan. Omit sub-metre service covers at this scale.
  if(revised)boardingPaint({
    ground:W.ground,lin:W.lin,buf:m=>({quad(a,b,c,d,normal,uv,[,green,blue]){
      if(m==='white')paint.push([project(a,b,c,d),blue<green*.64]);
    }})
  },t);
  const metro=metroSite.portals.find(q=>q.ref==='B');
  const buses=revised?terminalBuses(p,W.ground).flatMap((bays,kind)=>
    bays.map(({x,z,heading})=>[x,z,heading,kind])):[];
  return {revised,p,panels,caps,fans,screen,paint,buses,spans:revised?result.spans:covers,
    metro:metro&&[metro.point(0,0),metro.point(0,-metro.length)]};
}

// Compare to the pre-rebuild game model at the same scale. Keep the
// tennis deck in both, and only clear the clock and new hall in the latter.
function clubBlocked(t){
  if(!beforeClub)return atWaterClub(t);
  return t.x<=654.801&&t.z>=-754.401&&Math.hypot(t.x-654.8,t.z+754.4)<=20.1;
}
function clubPlan(trees){
  if(!beforeClub){
    const flume=Array.from({length:225},(_,i)=>{
      const {x,z}=flumeAt(flumeLength*i/224);
      return [x,z];
    });
    // Project the island rims and the axes of the long raised planters.
    const islands=[],beds=[];
    const plants=clubGarden({
      cyl(mat,x,y,z,r){if(mat==='white')islands.push([x,z,r])},
      box(mat,x,y,z,w,h,d,c,yaw){
        if(yaw===undefined||h<.1)return;
        const u=Math.cos(yaw)*w/2,v=-Math.sin(yaw)*w/2;
        beds.push([[x-u,z-v],[x+u,z+v],d]);
      },
      sign(){}
    });
    for(const {x,z,s,k} of plants)if(k<2)trees.push([x,z,s,k]);
    for(const [x,z,,,dx=0,dz=0,s=.67] of walkBeds)trees.push([x+dx,z+dz,s,0]);
    return {...waterClubMap,channelDeck,flume,islands,beds,walkBeds};
  }
  // Earlier ellipses, spiral and parasols from landmarks.js at 1f5ba8c.
  const {courts,decks}=waterClubMap,r=W.rng(77),parasols=[];
  const oval=(x,z,a,b,yaw)=>Array.from({length:30},(_,i)=>{
    const u=a*Math.cos(i*Math.PI/15),v=b*Math.sin(i*Math.PI/15);
    return [x+u*Math.cos(yaw)-v*Math.sin(yaw),z+u*Math.sin(yaw)+v*Math.cos(yaw)];
  });
  for(let i=0;i<34;i++){
    const a=i/34*2*Math.PI,x=708+Math.cos(a)*(25+r()*5),z=-808+Math.sin(a)*(22+r()*5);
    if(x<679||x>742||z< -840||z> -776||Math.hypot(x-690,z+822)<7||Math.hypot(x-732,z+790)<8)continue;
    parasols.push([x,z,i]);
  }
  return {courts,decks,parasols,ovals:[oval(703,-806,20,14,.35),oval(724,-813,12,10,-.3)]};
}
const homes=dquSiteIndex(D,W),rows=luyiSiteIndex(D,W);
const buildings=[],pairs=cuiyiIndex(D.buildings,W.roads);
if(D.fireStation)buildings.push([5,3,pts(D.fireStation[4])]);
// The Cultural Club reuses one original ring in its new plan. Draw every
// plan in full and suppress the source records by identity in the main loop.
const replaced=new Set([D.mingjia?.old,D.cultureClub?.old,...(D.estatesSchool?.old??[]),...(D.west?.old??[])]);
for(const b of [...(D.kangyiInfill??[]),...(D.mingjia?.plan??[]),...(D.hilltop?.plan??[]),
    ...(D.lakeStreet?.plan??[]),...(D.vehicleYard?.plan??[]),
    ...(D.xiaofeng?.plan??[]),...(D.lakeside?.plan??[]),...(D.eastCourt?.plan??[]),...(D.crescent?.plan??[]),
    ...(D.west?.plan??[]),...(D.estatesSchool?.plan??[]),...(D.cultureClub?.plan??[])])
  buildings.push([b[0],b[1],pts(b[4])]);
for(const b of sceneBuildings(D)){
  if(replaced.has(b))continue;
  const pair=pairs.get(b);
  if(metroSite.replaced.has(b)||homes.skipped.has(b)||replacedGardenBuilding(b)||
      (pair&&pair.owner!==b))continue;
  if(b===D.serviceHall){buildings.push([5,2,pts(b[4])]);continue}
  if(b===D.hongfu){buildings.push([5,0,pts(b[4])]);continue}
  buildings.push([b[0],b[1],homes.get(b)?.p??pair?.p??pts(b[4])]);
}
for(const v of villas)buildings.push([0,3,v.p]);
for(const {point:P,length:L} of metroSite.portals)
  buildings.push([7,1,[P(-3.95,0),P(3.95,0),P(3.95,-L),P(-3.95,-L)]]);
const trees=gardenTrees.filter(t=>t.k<2).map(({x,z,s,k})=>[x,z,s,k]);
for(const [X,Z,k,s] of D.items){
  if(k>1)continue;
  const t={x:X/10,z:Z/10,k,s:s/100};
  if((D.lakeside&&lakesideBlocked(t))||(D.eastCourt&&eastCourtBlocked(t))||
      (D.crescent&&crescentBlocked(t))||(!beforeEstates&&terminalTree(t)))continue;
  if((D.hospitalNorth&&(hospitalBlocked(t)||hospitalWestBlocked(t)))||
     (D.vehicleYard&&vehicleYardBlocked(t))||(D.lakeStreet&&lakeStreetBlocked(t)))continue;
  if(D.mingwang&&mingwangBlocked(t,!beforeClub))continue;
  if(D.eastWorks&&worksBlocked(t,W.inside))continue;
  if(onPlaza(t)||D.oldYard&&(yardApronBlocked(t)||yardLinkBlocked(t)))continue;
  if(D.office&&(officeBlocked(t)||officeGardensBlocked(t)||officeLinkBlocked(t)))continue;
  if(D.academy&&(academyBlocked(t)||academyPlazaBlocked(t)))continue;
  if(D.xiaofeng&&xiaofengBlocked(t))continue;
  if(D.west&&westBlocked(t))continue;
  if((D.estatesSchool&&estatesBlocked(t))||(D.cultureClub&&cultureClubBlocked(t)))continue;
  if((D.hilltop&&hilltopBlocked(t))||(D.yuxiu&&atYuxiu(t))||(D.mingjia&&mingjiaBlocked(t))||
     (D.waterClub&&clubBlocked(t))||(D.kangyiInfill&&atKangyiInfill(t)))continue;
  if(D.luyi25&&atLuyi25(t))continue;
  if(D.fireStation&&atFireStation(t))continue;
  if((D.serviceHall&&atServiceHall(t))||(D.banshan&&banshanBlocked(t))||(D.huoli2&&eastBlocked(t)))continue;
  if(D.mingdu&&(mingduBlocked(t)||mingduGateBlocked(t)))continue;
  if(D.huoli&&(huoliBlocked(t)||blocksHuoliGate(t)))continue;
  if(D.yuxian&&schoolGround(t))continue;
  if(D.breeze&&(inSignView(t)||breezeBlocked(t)||blocksBreezeSign(t.x,t.z,1.35)))continue;
  if(D.shore&&(lakeBlocked(t)||lowBlocked(t)))continue;
  if((D.equ&&equBlocked(t))||(D.aqu&&aquBlocked(t))||(D.bqu&&bquBlocked(t))||(D.cqu&&cquBlocked(t))||(D.hujing&&hujingBlocked(t))||shanBlocked(t,D.shan?.sites)||yueBlocked(t,D.yue?.sites)||(D.haiqing&&haiqingBlocked(t))||
     (D.kangyi&&oldKangyiPlant(t))||(D.hupan&&oldHupanPlant(t))||
     gardenBlocked(t)||blocksSchoolGarage(t)||homes.blocksItem(t)||rows.blocksItem(t))continue;
  trees.push([t.x,t.z,s/100,k]);
}
if(D.eastWorks)for(const {x,z,s,k} of worksTrees(W))trees.push([x,z,s,k]);
if(D.mingwang)for(const {x,z,s,k} of forecourtTrees)trees.push([x,z,s,k]);
if(D.oldYard)for(const {x,z,s,k} of yardTrees)if(k<2)trees.push([x,z,s,k]);
if(D.office){
  const batch=new W.Buf();
  for(const {x,z,k,s} of makeOfficeGardens({...W,buf:()=>batch}))if(k<2)trees.push([x,z,s,k]);
}
// Six crowns at the ends of the four galleries in academy-plaza.js.
if(D.academy)for(const sx of [-1,1])for(const sz of [-1,1]){
  trees.push([307.65+sx*18,-152.45+sz*17.65,sx>0?.94:.72,0]);
  if(sx>0)trees.push([335.35,-152.45+sz*18.39,1.05,0]);
}
for(const campus of [D.academy&&academyMap,D.lakeStreet&&lakeStreetMap,D.vehicleYard&&vehicleYardMap,D.hospitalNorth&&hospitalMap,
    D.xiaofeng&&xiaofengMap,D.lakeside&&lakesideMap,D.eastCourt&&eastCourtMap,D.crescent&&crescentMap,
    D.west&&westMap,D.estatesSchool&&estatesMap,D.cultureClub&&cultureClubMap,
    D.hilltop&&hilltopMap,D.yuxiu&&yuxiuMap,D.mingjia&&mingjiaMap])
  for(const {x,z,k=0,s=1} of campus?.trees??[])if(k<2)trees.push([x,z,s,k]);
const {origin,box,attribution}=D;
const removedSport=new Set();
if(D.waterClub)removedSport.add('blue,641,-850,671,-783');
if(D.estatesSchool)removedSport.add('dark,-643,2,-597,62');
if(D.cultureClub)removedSport.add('blue,673,-425,700,-393').add('courts,703,-424,745,-393');
const sport=D.sport.filter(s=>!removedSport.has(s.join(',')));
// Source patches extend beyond the new track and court aprons. Keep D.areas
// untouched so the Yuxian pitches and other indexed overlays stay stable.
const replacedAreas=new Set([
  // The existing Clifford School athletics deck and pool already have
  // detailed records. Avoid drawing a second, offset track and water.
  10,13,42,
  ...(D.estatesSchool?[9,84,85,86,87,88,89,90]:[]),
  ...(D.cultureClub?[38,39,40,65,66,148]:[])
]);
const areas=D.areas.filter((_,i)=>!replacedAreas.has(i)).map(([k,p])=>[k,pts(p)]);
const privatePools=[],walks=[],parking=[];
// Phase II is already in both maps. The new overlay adds the garden
// surfaces, footbridge and entrance between the two southern towers.
if(D.banshan)for(const t of banshanPlants())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
let huoli2;
if(D.huoli2){
  for(const t of eastPlants())trees.push([t.x,t.z,t.s,t.k]);
  // Match the street's tree order, including the two court wells. Keep
  // scooter placements from the same helper out of the tree overlay.
  const local=trees.filter(([x,z])=>x>=173&&x<=225&&z>=-768&&z<=-675);
  const plants=local.map(([x,z,s,k])=>({x,z,s,k}));
  huoliVerge(plants);
  local.forEach((row,i)=>{
    const {x,z,s}=plants[i];
    row[0]=x;row[1]=z;row[2]=s;
  });
  const panels=[];
  const deck={quad(a,b,c,d,n,uv,col){
    panels.push([[a,b,c,d].map(([x,,z])=>[x,z]),col]);
  }};
  gardenCourt({ground:W.ground,lin:x=>x,buf:()=>deck,cyl(){},solid(){}});
  huoli2={...eastMap,panels};
}
let huoli;
if(D.huoli){
  huoli={...huoliMap,pools:D.huoli.pools,gate:huoliGateMap};
  for(const t of [...huoliPlants(),...gatePlants()])if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
}
// Both tower groups retain their fourteen ground outlines. Use the same
// ring, decks, paths, monument orientations and tree clearances as the ride.
let breeze;
if(D.breeze){
  for(const t of breezePlants())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  const signs=breezeMonuments.map(({x,z,w,d,a})=>{
    const c=Math.cos(a),s=Math.sin(a);
    return [[-1,-1],[1,-1],[1,1],[-1,1]]
      .map(([u,v])=>[x+(w*u*c+d*v*s)/2,z+(d*v*c-w*u*s)/2]);
  });
  const {decks,flags,tracks}=breezeMap;
  const [tree,neck,plaza,pavilion,link]=flags[0];
  const [southern,bridge,second,spur]=flags[2];
  breeze={pools:breezePools,decks,signs,bridge,courts:[tree,southern],
    landings:[plaza,neck,link,spur],pavilions:[pavilion,second],tracks};
}
// The seven low rises, atrium and curved building are in sceneBuildings.
// Include their street approaches and both gardens' palms. Flower bowls
// and hedge plants are smaller than the map's canopy symbols.
if(D.shore){
  const paths=shorePaths(D.shore.sites,W.ground,W.roads);
  for(const w of paths.walks)walks.push([9,2*w.half,[w.point(0),w.point(w.l)]]);
  for(const t of lakePlants())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
}
function parkingPads(bays){
  for(const [X,Z,A] of bays){
    const c=Math.cos(A/100),sn=Math.sin(A/100);
    parking.push([[-2.9,-1.75],[2.9,-1.75],[2.9,1.75],[-2.9,1.75]]
      .map(([u,v])=>[X/10+sn*u+c*v,Z/10+c*u-sn*v]));
  }
}
// Fuhua, Fulin and Fuxiang have unmarked parking. Draw small car silhouettes separately from
// painted bays, at the existing headings in both versions of the street.
const cars=[],pitched=[];
function parkedCar({x,z,s}){
  const c=Math.cos(s),sn=Math.sin(s);
  cars.push([[-2.22,-.91],[2.22,-.91],[2.22,.91],[-2.22,.91]]
    .map(([u,v])=>[x+sn*u+c*v,z+c*u-sn*v]));
}
// Outline each roof once. Lighter transverse seams show the individual
// houses sharing it, with streetside paths aligned to their actual gates.
const terraceRoofs=[];
function terraces(district,parked,plants,point,entry,reach){
  parked().forEach(parkedCar);
  for(const t of plants())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of district.sites){
    if(s.first)terraceRoofs.push([]);
    terraceRoofs.at(-1).push(s.p);
    const u=entry(s);
    walks.push([9,1.32,[point(s,u,10.8),point(s,u,reach(s,u))]]);
  }
}
function earlierCars(blocked){
  for(const [X,Z,k,S] of D.items){
    if(k!==4)continue;
    const t={x:X/10,z:Z/10,k,s:S/100};
    if(blocked(t))parkedCar(t);
  }
}
// The former platforms displace 17 cars and their bays along road 538.
// The next two cars sit beyond the hardstanding and stay in both maps.
const yardParking=t=>t.x>=250&&t.x<=390&&t.z>=-1000&&t.z< -915&&(!D.oldYard||!yardApronBlocked(t));
parkingPads(D.bays.filter(([x,z])=>yardParking({x:x/10,z:z/10,k:4})));
earlierCars(yardParking);
// Preserve the approach and kerbside cars unless displaced by the overlay.
const mingwangParking=t=>t.x>618&&t.x<855&&t.z>=-779&&t.z< -609&&
  (!D.mingwang||!mingwangBlocked(t,!beforeClub));
parkingPads(D.bays.filter(([x,z,s])=>mingwangParking({x:x/10,z:z/10,k:4,s:s/100})));
earlierCars(mingwangParking);
// Mingdu keeps the eleven tower outlines. Show the new low shop links,
// gate, inner court and parked cars using the same geometry as the ride.
let mingdu;
if(D.mingdu){
  mingdu={...mingduMap,gate:mingduGateMap};
  for(const t of [...mingduPlants(),...mingduGatePlants()])if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  mingduCars().forEach(parkedCar);
  mingduGateCars().forEach(parkedCar);
}else if(beforeMingdu&&!beforeHuoli)earlierCars(t=>mingduBlocked(t)||mingduGateBlocked(t));
// E区 keeps the full roof in the game data. Split the map face along
// the same divisions as the door model, and retain the apartment courts.
const cuihuBlocks=[];
if(D.equ){
  const {sites}=D.equ;
  const paths=equPaths(sites,W.ground,W.roads);
  const parked=equCars(sites,W.ground,W.roads,paths);
  parked.forEach(parkedCar);
  for(const t of equGardens(sites,W.ground,W.roads,parked,paths))
    if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const {a,b,half} of paths.walks)walks.push([9,2*half,[a,b]]);
  for(const s of sites){
    if(!s.side){cuihuBlocks.push(s.p);continue;}
    const d=s.d/2,w=s.w/s.n;
    terraceRoofs.push(Array.from({length:s.n},(_,i)=>{
      const x=i*w-s.w/2;
      return [[x,-d],[x+w,-d],[x+w,d],[x,d]].map(([u,v])=>equPoint(s,u,v));
    }));
  }
}else if(beforeEqu&&D.aqu)earlierCars(equBlocked);
if(D.aqu)terraces(D.aqu,aquCars,aquTrees,aquPoint,aquDoor,(s,u)=>s.apron(u));
else if(beforeAqu&&D.bqu)earlierCars(aquBlocked);
if(D.bqu)terraces(D.bqu,bquCars,bquTrees,bquPoint,bquDoor,(s,u)=>s.kerb(u)-(s.road===4?2.1:0));
else if(beforeBqu&&D.cqu)earlierCars(bquBlocked);
if(D.cqu){
  cquCars().forEach(parkedCar);
  for(const t of cquTrees())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of D.cqu.sites){
    if(s.pitched)pitched.push(s.p);
    walks.push([9,1.9,[cquPoint(s,0,10.8),cquPoint(s,0,s.kerb(0)-(s.road===4?2.1:0))]]);
  }
}else if(beforeCqu&&!beforeHujing)earlierCars(cquBlocked);
if(D.hujing){
  parkingPads(hujingBays());
  for(const t of [...hujingTrees(),...hujingCourtPlants()])
    if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of D.hujing.sites)
    walks.push([9,1.86,[hujingPoint(s,0,8.22),hujingPoint(s,0,s.kerb(0))]]);
}
if(D.shan){
  const {sites}=D.shan;
  parkingPads(shanBays());
  privatePools.push(...shanPools(),...courtPools());
  for(const t of [...shanBanks(),...courtBanks(),...shanGardens(sites,W.roads,D.items)])
    if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const w of shanWalks)walks.push([9,w.width,w.p]);
  walks.push([9,5,[[-1310,163],[-1176.45,163]]],[9,4,[[-1308,128],[-1308,163]]],
    [9,2.74,[[-1246.764442,151.5],[-1246.764442,160.5]]],
    [9,3.5,[[-1313,107.55],[-1313,122]]],
    [9,2.74,[[-1330.29,140],[-1330.29,138],[-1318.65,126]]]);
  for(const s of sites)
    walks.push([9,2.74,[yuePoint(s,0,s.entry*s.sill),yuePoint(s,0,s.entry*s.reach)]]);
}
if(D.yue){
  const {sites}=D.yue;
  privatePools.push(...yuePools());
  for(const t of yueBanks())trees.push([t.x,t.z,t.s,t.k]);
  for(const t of yueGardens(sites,W.roads,D.items))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of sites)
    walks.push([9,2.74,[yuePoint(s,0,s.entry*s.sill),yuePoint(s,0,s.entry*s.reach)]]);
}
if(D.haiqing){
  privatePools.push(...haiqingPools());
  for(const t of haiqingBanks())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const t of haiqingGardens(D.haiqing.sites,W.roads,D.items))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of D.haiqing.sites)
    walks.push([9,2.54,[gardenPoint(s,0,s.depth/2-2.92),gardenPoint(s,0,s.reach)]]);
}
if(D.kangyi){
  for(const t of kangyiTrees(D.kangyi.sites,W.roads))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
}
if(D.hupan){
  const sites=Array.from(D.hupan.sites,s=>fitHupan(s,W.ground));
  for(const t of hupanTrees(sites))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  privatePools.push(...hupanPools.map(pool=>pool.p));
  for(const a of sites.filter(s=>s.end)){
    const b=sites.find(s=>s.front===a.front&&s.group===a.group+1&&s.start);
    if(!b)continue;
    const z=(a.z+a.pitch/2+b.z-b.pitch/2)/2;
    walks.push([9,1.56,[[a.outer,z],[a.apron,z]]]);
  }
}
// South and west street edges of the mall. Project the same roof, paving,
// shade cloths and school stair flights that the rider sees in the scene.
const wonderlandMode=process.argv.find(s=>s.startsWith('--wonderland='))?.split('=')[1];
function wonderlandPlan(trees){
  if(!wonderlandMode)return;
  const revised=wonderlandMode==='after';
  const mall=D.buildings[925];
  if(!isWonderland(mall))throw new Error('Expected the Clifford Wonderland outline');
  const stack=towerStackIndex(D.buildings,W.ground),entry=lobbyIndex(D,W.roads,W);
  const centre={st:mall[0],name:mall[3],p:pts(mall[4])},towers=[];
  D.buildings.forEach(([style,n,,,ring],i)=>{
    if(style!==2||n!==33)return;
    const p=pts(ring),{base,podiumHeight}=stack(i,p,0);
    if(podiumHeight===null)return;
    centre.top=podiumHeight;
    towers.push({p,lobby:entry(i,p,base,base-shoppingCentre.threshold)});
  });
  const deck=deckPlan(centre,towers);
  const {point,length}=bridgePlans([centre],W.ground)[0];
  const start=point(0,0),end=point(length,0);
  const project=(...corners)=>corners.map(([x,,z])=>[x,z]);
  const pave=[],caps=[],shades=[],steps=[],route=[];
  const site={
    ground:W.ground,SHOPS:[],plants:[],rng:W.rng,lin:c=>c,
    sign(){},solid(){},cyl(){},beam(){},V(){},blob(){},
    patch(a,b,c,d){pave.unshift([[[a,b],[c,b],[c,d],[a,d]],'#d7cbb9'])},
    buf:m=>({quad(a,b,c,d,normal,uv,tint){
      if(normal[1]<=0)return;
      const p=project(a,b,c,d);
      if(m==='white'&&normal[1]<1)shades.push([p,tint]);
      if(m==='lane'||m==='paint'||m==='kerb'||m==='pave')
        pave.push([p,m==='lane'?'#fffcf2':m==='paint'?'#7f8075':tint]);
    }}),
    box(m,x,y,z,w,h,d,c,angle=0){
      if(w<.5||d<.35||typeof c!=='string'||y+h<30)return;
      caps.push([x,z,w,d,c,angle,y+h]);
    }
  };
  if(revised){
    wonderlandWest(centre,site);
    const plants=wonderlandSouth(centre,site);
    const kept=trees.map(([x,z,s,k])=>({x,z,s,k})).filter(t=>
      !blocksWonderlandWest(t)&&!blocksWonderlandSouth(t)).concat(plants);
    clearBridgeApproaches([centre],kept,W.ground);
    trees.length=0;
    for(const {x,z,s,k} of kept)trees.push([x,z,s,k]);
    buildWonderlandBridges([centre],{...site,box(m,x,y,z,w,h,d,c){
      // Section below the canopy. Local +width runs south on this turn.
      if(z>end[1]-4&&x>start[0]+2&&(m==='foyer'||m==='plain'&&w>1&&d>.12))
        steps.push([x,z,d,w,m==='foyer']);
    }});
    const trip=wonderlandTrip(W.roads);
    for(const s of trip.segments){
      const lane=([x,z])=>[x+Math.cos(s.heading)*s.r.w*.2,z+Math.sin(s.heading)*s.r.w*.2];
      if(!route.length)route.push(lane(s.a));
      route.push(lane(s.b));
    }
  }else{
    // Archive the regular upper bays and straight west stairs.
    for(const i of [2,3,4]){
      const [x,z]=centre.p[i],[u,v]=centre.p[i+1],L=Math.hypot(u-x,v-z);
      const n=Math.ceil(L/10.5),dx=(u-x)/L,dz=(v-z)/L;
      for(let j=0;j<n;j++){
        const s=L*(j+.5)/n;
        if(i===4&&Math.abs(x+s*dx-353)<L/n/2+5)continue;
        const depth=.45+((j*5+i*3+Math.floor(j/3))%7)%3*.19;
        caps.push([x+s*dx-dz*(depth/2+.1),z+s*dz+dx*(depth/2+.1),
          L/n-.04,depth+.25,'#e9d5b0',Math.atan2(-dz,dx),centre.top]);
      }
    }
    for(let i=trees.length-1;i>=0;i--){
      const [x,z]=trees[i];
      if(z>=start[1]&&z<=end[1]+2&&(Math.abs(x-start[0])<4.15||
        Math.abs(z-end[1]+1.6)<3.25&&x>start[0]-16.9&&x<start[0]-.1))trees.splice(i,1);
    }
  }
  caps.sort((a,b)=>a[6]-b[6]);
  return {revised,p:centre.p,towers:towers.map(t=>t.p),deck,pave,caps,shades,start,end,steps,route};
}

const wonderland=wonderlandPlan(trees);
const waterClub=D.waterClub?clubPlan(trees):null;
process.stdout.write(JSON.stringify({origin,box,attribution,sport,pools:D.pools,privatePools,trees,buildings,
  eastWorks:D.eastWorks?{groves,tracks,worksRing,shedRing}:null,
  mingwang:D.mingwang?{
    shopRings:beforeClub?[...podiumRings.slice(0,5),...linkRings.slice(0,2)]:shopRings,
    courtRings,forecourt:beforeClub?forecourt.slice(0,2):forecourt,
    channels:[westChannel,eastChannel],landing,
    escalators:beforeClub?[escalatorRing]:[escalatorRing,escalatorBCRing]
  }:null,
  flowers,busyard:D.oldYard?{platformRings,gallery:yardGallery,galleryWidth,yardApron,yardLinkPlan}:null,
  office:D.office?{tower,podium,beds:officeBeds}:null,
  academy:D.academy?academyMap:null,
  hospital:D.hospitalNorth?hospitalMap:null,vehicleYard:D.vehicleYard?vehicleYardMap:null,
  lakeStreet:D.lakeStreet?lakeStreetMap:null,
  xiaofeng:D.xiaofeng?xiaofengMap:null,
  lakeside:D.lakeside?lakesideMap:null,eastCourt:D.eastCourt?eastCourtMap:null,
  crescent:D.crescent?crescentMap:null,
  west:D.west?westMap:null,
  estates:D.estatesSchool?estatesMap:null,cultureClub:D.cultureClub?cultureClubMap:null,
  hilltop:D.hilltop?hilltopMap:null,
  yuxiu:D.yuxiu?yuxiuMap:null,mingjia:D.mingjia?mingjiaMap:null,
  waterClub,terminal:terminalPlan(),wonderland,
  yuxian:D.yuxian?{straight,radius,lane,courts:yuxianCourts,canopies:gallery.map(s=>s.p),
    basketball:D.areas.slice(144,148).map(a=>pts(a[1]))}:undefined,
  fireStation:D.fireStation?fireStationMap:null,
  banshan:D.banshan?banshanMap:null,huoli2:huoli2??null,
  mingdu,huoli,breeze,lakePools:D.shore?lakePools:[],parking,cars,pitched,cuihuBlocks,terraceRoofs,courts:D.hujing?hujingCourts:[],shan:!!D.shan,kangyi:!!D.kangyi,
  roads:W.roads.map(({c,w,p})=>[c,w,p]).concat(walks),estate:D.estate.map(pts),
  water:D.water.map(([,ring,holes])=>[pts(ring),holes.map(pts)]),
  areas,zones:D.zones.map(z=>pts(z[3]))}));
