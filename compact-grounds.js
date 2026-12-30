import {worksCorner} from './east-works-corner.js';
import {compactKangyiBasin} from './kangyi-apron.js';
import {makeThird} from './shan-third.js';
import {compactShanFronts} from './shan-fronts.js';
import {makeShanSteps} from './shan-steps.js';
import {makeShanFifth} from './shan-fifth.js';
import {makeShanNorth} from './shan-north.js';
import {makeShanAncillary} from './shan-ancillary.js';
import {makeShanSouth} from './shan-south.js';
import {makeShanEast} from './shan-east.js';
import {makeShanWest} from './shan-west.js';
import {makeNotices} from './shan-notices.js';
// Compact streets retain the entrance, sports field and landscape builders
// used by the survey. Register their roof rings locally so the generic shells
// don't end up closing off cloisters or filling the glass of a school gate.
import {shoreRings} from './shore-compact.js';
import {compactHospitalShells} from './hospital-compact.js';
import {northernSite} from './north-landmarks.js';
import {trimBox} from './detail.js';
import {compactClubLobby} from './water-club.js';
import {makeCultureClub} from './culture-club.js';
import {makeEstatesSchool} from './estates-school.js';
import {makeWest} from './west.js';
import {makeMingjia} from './mingjia.js';
import {makeBanshanGarden} from './banshan-garden.js';
import {makeHilltop} from './hilltop.js';
import {makeYuxiu} from './yuxiu.js';
import {makeYuxian} from './yuxian.js';
import {westCampus} from './yuzheng-site.js';
import {makeYuzhengSchool} from './yuzheng-school.js';
import {makeYuzhengGate} from './yuzheng-gate.js';
import {makeYuzhengWalk} from './yuzheng-walk.js';
import {makeYuzhengVerge} from './yuzheng-verge.js';
import {makeYuzhengYard} from './yuzheng-yard.js';
import {makeYuzhengSports} from './yuzheng-sports.js';
import {makeYuzhengResidence} from './yuzheng-residence.js';
import {makeYuzhengForecourt} from './yuzheng-forecourt.js';
import {makeJinfu} from './jinfu.js';
import {makeLakeStreet} from './lake-street.js';
import {makeEastCourt} from './east-court.js';
import {makeLakeside} from './lakeside-school.js';
import {makeXiaofengGrounds} from './xiaofeng-site.js';
import {hongfuSite} from './hongfu-site.js';
import {makeEastWorks} from './east-works.js';
import {serviceHall} from './service-hall.js';
import {fireStation} from './fire-station.js';
import {kangyiFrontages,villaLamps} from './kangyi.js';
import {pearlFountain} from './kangyi-fountain.js';
import {gardenPlates} from './garden-plates.js';
import {compactKangyi} from './kangyi-compact.js';
import {compactSeventeen} from './cuiyi-seventeen.js';
import {compactNine} from './luyi-nine.js';
import {compactCuiyiSouth} from './cuiyi-south.js';
import {compactFifteen} from './cuiyi-fifteen.js';
import {compactSixteen} from './cuiyi-sixteen.js';
import {compactCuiyiEast} from './cuiyi-east.js';
import {compactDquCourts} from './dqu-street.js';
import {compactHaiqing} from './haiqing.js';
import {compactQingyi} from './qingyi-fronts.js';
import {compactDiewu} from './diewu-corners.js';
import {qingyiLows} from './qingyi-low.js';
import {diewuEnds} from './diewu-ends.js';
import {kangyiInfill} from './kangyi-infill.js';
import {makeMingduGate} from './mingdu-gate.js';
import {makeMingduCourt} from './mingdu-court.js';
import {huoliGate} from './huoli-gate.js';
import {makeHuoliLake} from './huoli-lake.js';
import {eastGate} from './huoli2-gate.js';
import {makeCrescent} from './crescent-club.js';
import {makeBreezePools} from './breeze-pools.js';
import {makeBreezeJunction} from './breeze-junction.js';
import {breezeFire} from './breeze-fire.js';
import {breezeSigns} from './breeze-signs.js';
import {makeShanPark} from './shan-park.js';
import {makeShanCourt} from './shan-court.js';
import {makeHaiqingPark} from './haiqing-park.js';
import {makeAcademyHall,academyBlock} from './academy-hall.js';
import {upperCourt} from './academy-court.js';
import {makeInternationalWing,makeTeachingWing} from './international-wing.js';
import {makeSchoolPool} from './school-pool.js';
import {makeYuePark} from './yue-park.js';

function reducedSite(e){
  // Use the existing instanced trim batch for small untextured projections.
  // Keep plaster on walls, columns and fascias large enough to show the tiles.
  const near=northernSite(e);
  const box=(mat,x,y,z,w,h,d,...rest)=>
    near.box(mat==='plain'&&trimBox(w,h,d)?'white':mat,x,y,z,w,h,d,...rest);
  return {...e,box,tops:[],
    cyl:(mat,x,y,z,r,h,c,n=14,r1=r)=>e.cyl(mat,x,y,z,r,h,c,Math.min(n,r>.4?16:7),r1),
    sign:(t,x,y,z,ry,w,h,o)=>e.sign(t,x,y,z,ry,w,h,{...o,pixelsPerMetre:o?.streetPlate?165:Math.min(42,480/w)}),
    cv(w,h=w){
      const [c,g]=e.cv(w/4,h/4);
      g.scale(.25,.25);
      return [c,g];
    },
    patch(x,z,X,Z,px,...args){
      const area=(X-x)*(Z-z);
      // Doubles sidelines are only 75 mm wide. Reserve finer sampling
      // for those painted court slabs instead of the surrounding paths.
      // The two-tone play court and striped gate apron share one sheet.
      const school=x===683&&z===689&&X===731&&Z===743;
      const track=x===-1452&&z===-5&&X===-1335&&Z===163;
      // Four samples across a 1.21 m lane keep the west finish visible.
      const estatesTrack=x===-597&&z===-110&&X===-505&&Z===60;
      const density=Math.min(px,school?11:track?4.5:estatesTrack?3.5:px>=20&&area<1300?13:area>3500?1.5:area>600?3:5);
      return e.patch(x,z,X,Z,density,...args);
    }
  };
}

// Match the centimetre precision and winding of tools/compact-map.mjs.
// Avoid mutating the roof list used for water reflections and navigation.
export function remainingBlocks(outlines,built){
  const key=p=>p.flat().map(n=>Math.round(n*100)).join(',');
  const rings=new Set(built.map(t=>key(t.p)));
  return outlines.filter(t=>!rings.has(key(t.p)));
}

export function compactGrounds(site){
  const e=reducedSite(site),{D,mats}=e,items=[];
  mats.lobbyGlass??=mats.foyer;
  mats.shop??=mats.foyer;
  if(D.zhongfu)e.tops.push({p:e.pts(D.zhongfu.garage[4])});
  if(D.hospitalNorth)e.tops.push(...compactHospitalShells(site));
  if(D.shore)e.tops.push(...shoreRings(site));
  if(D.cultureClub)items.push(...makeCultureClub(e,D.cultureClub));
  if(D.academy){
    // The exported stand remains a roof for map selection. Its tiered
    // seating replaces the closed shell, including its own solid edges.
    const sports={...e,tops:site.tops,compact:true};
    makeAcademyHall(sports);
    const international=site.tops.find(t=>t.academy===5774&&academyBlock(t,D));
    const teaching=site.tops.find(t=>t.academy===5775&&academyBlock(t,D));
    const upper=site.tops.find(t=>t.academy===5776&&academyBlock(t,D));
    if(international)makeInternationalWing(sports,international);
    if(teaching)makeTeachingWing({...sports,cv:site.cv},teaching);
    if(upper)upperCourt({...sports,cv:site.cv,patch:site.patch},upper);
    const stand=site.tops.find(t=>t.academy===5779&&academyBlock(t,D));
    if(stand){
      items.push(...makeSchoolPool(sports));
      e.tops.push(stand);
    }
  }
  if(D.estatesSchool)items.push(...makeEstatesSchool(e,D.estatesSchool));
  if(D.west)items.push(...makeWest(e));
  // Keep the new stems out of the shared colour/rotation random stream.
  const hillPlants=[];
  function hillside(plants){
    const rand=e.rng(5365);
    for(const t of plants)hillPlants.push({...t,azimuth:rand()*6.28,stretch:t.k===2?1:.9+rand()*.25,
      c:t.c??(t.k===2?[1.15,1.3,.95]:[.85,.96,.81])});
  }
  if(D.mingjia)hillside(makeMingjia(e,D.mingjia));
  if(D.banshan)hillside(makeBanshanGarden({...e,compact:true}));
  if(D.hilltop)items.push(...makeHilltop(e,D.hilltop));
  if(D.yuxiu)items.push(...makeYuxiu(e,D.yuxiu));
  if(D.yuxian)items.push(...makeYuxian(e,D.areas.slice(144,148)));
  if(D.jinfu)makeJinfu(e);
  if(D.yuzheng){
    makeYuzhengSchool(e,westCampus);
    makeYuzhengResidence(e,westCampus);
    makeYuzhengGate(e,westCampus);
    makeYuzhengYard(e,westCampus);
    makeYuzhengForecourt(e,westCampus);
    items.push(...makeYuzhengWalk(e,westCampus),...makeYuzhengVerge(e));
    makeYuzhengSports(e);
  }
  if(D.lakeside)items.push(...makeLakeside(e));
  if(D.eastCourt)items.push(...makeEastCourt({...e,compact:true}));
  if(D.lakeStreet)items.push(...makeLakeStreet(e));
  if(D.xiaofeng)items.push(...makeXiaofengGrounds(e));
  if(D.eastWorks){makeEastWorks(e);worksCorner(e)}
  for(const [record,draw] of [[D.fireStation,fireStation],[D.serviceHall,serviceHall],[D.hongfu,hongfuSite],
    ...(D.kangyiInfill||[]).map(b=>[b,kangyiInfill])]){
    if(!record)continue;
    const p=e.pts(record[4]);
    for(let i=0;i<p.length;i++)e.walls.push([...p[i],...p[(i+1)%p.length]]);
    draw(e,p,record);
    e.tops.push({p});
  }
  e.numberPlate=gardenPlates(site,true);
  compactKangyi(e,site.tops);
  compactDiewu(e,site.tops);
  diewuEnds(e,site.tops);
  qingyiLows(e,site.tops);
  compactQingyi(e,site.tops,{allPassages:true});
  compactHaiqing(e,site.tops);
  compactDquCourts(e,site.tops);
  compactCuiyiEast(e,site.tops);
  compactNine(e,site.tops);
  compactCuiyiSouth(e,site.tops);
  compactFifteen(e,site.tops);
  compactSixteen(e,site.tops);
  const north17=compactSeventeen(e,site.tops);
  if(D.kangyi){
    const ball=villaLamps(e.put,e.at,true);
    items.push(...kangyiFrontages({...e,ball},D.kangyi.sites));
    pearlFountain(e);
    compactKangyiBasin(e);
  }
  if(D.mingdu){
    makeMingduGate({...e,cv:site.cv,compact:true});
    items.push(...makeMingduCourt(e));
  }
  if(D.huoli){
    huoliGate(e);
    items.push(...makeHuoliLake({...e,tops:site.tops}));
  }
  if(D.huoli2)eastGate(e);
  if(D.crescent)items.push(...makeCrescent(e));
  if(D.shan)items.push(...makeShanAncillary(e));
  if(D.shan)items.push(...makeNotices(e),...makeShanPark(e,D.shan.sites),...makeShanCourt(e,D.shan.sites),
    ...makeShanSteps(e),...makeShanFifth(e,D.shan.sites,true),...makeShanSouth(e,D.shan.sites,true),...makeShanNorth(e),...makeShanWest(e,D.shan.sites,true),...makeShanEast(e,D.shan.sites,true),...makeThird(e));
  if(D.haiqing)items.push(...makeHaiqingPark(e,D.haiqing.sites));
  if(D.yue)items.push(...makeYuePark(e,D.yue.sites));
  if(D.breeze){
    items.push(...makeBreezePools(e),...makeBreezeJunction(e));
    breezeSigns(e);
    breezeFire(e);
  }
  const blocks=remainingBlocks(site.tops,e.tops);
  if(north17?.size)for(const [i,t] of blocks.entries()){
    const edges=north17.get(t);
    if(edges)blocks[i]={...t,north17:edges};
  }
  if(D.shan)compactShanFronts(e,blocks);
  if(D.waterClub){
    // Flag only the local shell, retaining its collision and map records.
    for(const [i,t] of blocks.entries()){
      if(t.st!==5||!compactClubLobby(e,t.p))continue;
      blocks[i]={...t,clubLobby:true};
      break;
    }
  }
  return {items,blocks,hillPlants};
}
