import {tianhuBayLift} from './tianhu-parking.js';
import {mingjiaBayLift} from './mingjia-parking.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {atTianhu} from './tianhu-footway.js';
import {funingHatch} from './funing-mart-court.js';
import {funingPave} from './funing-mart-plan.js';
import {southBayCut} from './lakeview-south.js';
import {circleCut} from './avenue-circle-bays.js';
import {rearGarden} from './qingyi-garden-bed.js';
import {sixthFront} from './qingyi-sixth-corner.js';
import {qiTenthLift} from './qingyi-tenth.js';
import {qiTurnLift} from './qingyi-turn.js';
import {eastArmLift} from './qingyi-east.js';
import {qiNorthLift} from './qingyi-north.js';
import {rimLift} from './qingyi-rim.js';
import {qiWestLift} from './qingyi-west.js';
import {secondLift} from './qingyi-second.js';
import {qiCircleBay} from './qingyi-ring.js';
import {vergeBay} from './qingyi-verge.js';
import {junctionLift} from './qingyi-junction.js';
import {entryApron,entryBay} from './qingyi-entry.js';
import {firstGarden} from './qingyi-first.js';
import {qiBay} from './qingyi-south.js';
import {starConifer} from './shan-star-wing.js';
import {climbVerge} from './shan-climb-parking.js';
import {spinePosts} from './shan-spine.js';
import {bendCabinet} from './shan-bend.js';
import {ninthStops} from './shan-ninth-road.js';
import {forkSigns} from './shan-forks.js';
import {springCut} from './spring-lane.js';
import {innerCut} from './funing-inner-plan.js';
import {funingGardenCut} from './funing-garden-grade.js';
import {kerbCut} from './breeze-kerb.js';
import {clubCut} from './club-parking.js';
import {yiyunCut} from './yiyun-parking.js';
import {shadeApron,southRow,eastRows} from './luyi-east-parking.js';
import {occupiedVerge} from './parking-clearance.js';
import {benchCut} from './xiaofeng-parking.js';
import {releasePaint} from './static-paint.js';
import {dropUploadedArray} from './static-storage.js';
import {metroApproach} from './metro-b-approach.js';
import {crossingCut} from './qifu-crossing.js';
import {avenueCut} from './avenue-approach.js';
import {cuiyiWalkCut} from './cuiyi-walk.js';
import {cuiyiEastCut} from './cuiyi-east.js';
import {compactStreets} from './compact-streets.js';
import {isOffice,isTerminal,northernSite} from './north-landmarks.js';
import {laundryFront} from './laundry-view.js';
import {hedgeBlocked,walkFurniture} from './hedge-walk.js';
import {yihuCorner,yihuJunction} from './yihu-junction.js';
import {lakeRecreation,promenadeRail} from './lake-recreation.js';
import {lakePromenade,compactCrowns} from './lake-view.js';
import {vergeSpan} from './lakeview-verge.js';
import {westBayCut} from './lake-grid.js';
import {trimBox,trimRod} from './detail.js';
import {makeJinfu} from './jinfu.js';
import {westCampus} from './yuzheng-site.js';
import {makeYuzhengSchool} from './yuzheng-school.js';
import {makeYuzhengResidence} from './yuzheng-residence.js';
import {makeYuzhengForecourt} from './yuzheng-forecourt.js';
import {makeYuzhengGate} from './yuzheng-gate.js';
import {makeYuzhengYard} from './yuzheng-yard.js';
import {makeYuzhengWalk} from './yuzheng-walk.js';
import {makeYuzhengSports} from './yuzheng-sports.js';
import {makeYuzhengVerge} from './yuzheng-verge.js';
import {kangyiLanding} from './kangyi-canopy.js';
import {kangyiStreetHedge} from './kangyi-verge.js';
import {worksCorner} from './east-works-corner.js';
import {makeEastWorks} from './east-works.js';
import {wonderlandLetters} from './wonderland-letters.js';
import {mingwangBend} from './mingwang-bend.js';
import {makeMingwangPodium,mingwangLobby} from './mingwang-podium.js';
import {makeYardApron} from './oldyard-apron.js';
import {makeYardLink} from './oldyard-link.js';
import {makeYardPlatforms} from './oldyard-platforms.js';
import {conventionKerb} from './office-convention.js';
import {officeBank} from './office-bank.js';
import {makeOfficeTower} from './office-tower.js';
import {makeOfficeFountain} from './office-fountain.js';
import {makeOfficeLink} from './office-link.js';
import {makeOfficeGardens} from './office-gardens.js';
import {makeAcademyTheatre} from './academy-theatre.js';
import {makeAcademyHall,academyBlock} from './academy-hall.js';
import {academyWest} from './academy-west.js';
import {academyEntrance} from './academy-entrance.js';
import {makeAcademyPlaza} from './academy-plaza.js';
import {makeDormFacades} from './academy-dorms.js';
import {makeDormCourt} from './dorm-court.js';
import {makeRearWalk} from './school-rear-walk.js';
import {makeKindergarten} from './school-kindergarten.js';
import {makeDormRoofs} from './dorm-roofs.js';
import {upperCourt} from './academy-court.js';
import {makeInternationalWing,makeTeachingWing} from './international-wing.js';
import {makeLowerCourt} from './lower-court.js';
import {makeSchoolPool} from './school-pool.js';
import {makeSchoolSports} from './school-sports.js';
// Hand-built places: gates, schools, hospital, hotel, Clifford Wonderland, metro exits, the lake.
// Positions come from the map and from aerial pictures; looks come from photographs. x east, z south, metres.
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {hujingBays,hujingTrees} from './hujing-parking.js';
import {makeYuxian} from './yuxian.js';
import {luyi25} from './luyi-25.js';
import {hongfuSite} from './hongfu-site.js';
import {makeBanshanGarden} from './banshan-garden.js';
import {clubVeranda} from './club-veranda.js';
import {clubPool} from './club-pool.js';
import {clubNorth,clubNorthPlanting} from './club-hall.js';
import {waterClub,compactClubClock} from './water-club.js';
import {makeMingjia} from './mingjia.js';
import {makeYaofu} from './yaofu-tunnel.js';
import {fulinRoad} from './fulin-road.js';
import {nineteenthGarden} from './nineteenth-garden.js';
import {fuhuaPool} from './fuhua-pool.js';
import {eastPortals} from './east-portals.js';
import {cquLinks} from './cqu-links.js';
import {cquAvenue} from './cqu-avenue.js';
import {fuyinRoad} from './fuyin-road.js';
import {fuhuaFronts} from './fuhua-courts.js';
import {makeHilltop} from './hilltop.js';
import {makeFuyi} from './fuyi.js';
import {hospitalRound} from './hospital-round.js';
import {hospitalEntries} from './hospital-entries.js';
import {hospitalAvenue,hospitalConnection} from './hospital-avenue.js';
import {litHospital} from './hospital-lighting.js';
import {compactHospitalSite} from './hospital-compact.js';
import {makeHospitalSouth} from './hospital-court.js';
import {makeHospitalWest} from './hospital-west.js';
import {makeHospitalEast,hospitalFanlight} from './hospital-east.js';
import {makeHospitalJunction} from './hospital-junction.js';
import {hospitalCrossing} from './hospital-crossing.js';
import {makeHospitalCourts} from './hospital-courts.js';
import {makeVehicleYard} from './vehicle-yard.js';
import {makeLakeStreet} from './lake-street.js';
import {makeXiaofengTowers} from './xiaofeng-towers.js';
import {makeXiaofengGrounds} from './xiaofeng-site.js';
import {makeLakeside} from './lakeside-school.js';
import {makeEastCourt} from './east-court.js';
import {makeCrescent} from './crescent-club.js';
import {terminalForecourt} from './transport-site.js';
import {ensureClubGlass} from './club-walk.js';
import {metroCApproach} from './metro-c-approach.js';
import {metroAApproach} from './metro-a-approach.js';
import {metroEntrance} from './metro-entrance.js';
import {makeTransportNorth,stationGlass} from './transport-north.js';
import {makeTransportSides,transportMedian,boardingPaint,metroBeds,terminalApproach} from './transport-sides.js';
import {makeTransportSouth} from './transport-south.js';
import {makeTransportRoof} from './transport-roof.js';
import {makeWest} from './west.js';
import {makeEstatesSchool} from './estates-school.js';
import {makeCultureClub} from './culture-club.js';
import {makeYuxiu} from './yuxiu.js';
import {kangyiInfill} from './kangyi-infill.js';
import {stationVerge,lakeviewVerge} from './lakeview-verges.js';
import {fuyiIsland} from './fuyi-island.js';
import {fireStation} from './fire-station.js';
import {serviceHall} from './service-hall.js';
import {eastGate} from './huoli2-gate.js';
import {makeMingduGate} from './mingdu-gate.js';
import {makeMingduCourt} from './mingdu-court.js';
import {huoliGate} from './huoli-gate.js';
import {makeHuoliLake} from './huoli-lake.js';
import {makeBreezePools} from './breeze-pools.js';
import {breezeFire,fireApron} from './breeze-fire.js';
import {makeBreezeJunction} from './breeze-junction.js';
import {breezeSigns} from './breeze-signs.js';
import {makeShore} from './shore.js';
import {compactShore} from './shore-compact.js';
import {makeEqu} from './equ.js';
import {makeAqu} from './aqu.js';
import {makeBqu} from './bqu.js';
import {cquStreetDetails} from './cqu-gardens.js';
import {compactFulinGardens} from './bqu-gardens.js';
import {makeCqu} from './cqu.js';
import {makeHujing} from './hujing.js';
import {makeShan} from './shan.js';
import {makeYue} from './yue.js';
import {compactYueCentre} from './yue-centre.js';
import {makeHaiqing} from './haiqing.js';
import {southEntryApron} from './haiqing-service.js';
import {makeKangyi,villaLamps} from './kangyi.js';
import {pearlFountain} from './kangyi-fountain.js';
import {makeHupan} from './hupan.js';
import {gardenLane,replacedGardenYard} from './garden-lane.js';
import {garageOpenings,schoolDeckHeight,schoolGarage,schoolCanopy} from './school-garage.js';
import {nineGarden,nineCut} from './luyi-nine.js';
import {cuiyiSouthGarden} from './cuiyi-south.js';
import {fifteenGarden} from './cuiyi-fifteen.js';
import {seventeenGarden} from './cuiyi-seventeen-east.js';
import {sixteenGarden} from './cuiyi-sixteen.js';
import {dquWalks} from './dqu-walks.js';
import {dquDoors} from './dqu-doors.js';
import {luyiDoors} from './luyi-doors.js';
import {qingyiPaths} from './qingyi-lanes.js';
import {qingyiCircle} from './qingyi-circle.js';
import {qingluDoors,qingyiPlates} from './qinglu-doors.js';
import {qingyiLows} from './qingyi-low.js';
import {diewuEnds} from './diewu-ends.js';
import {gardenPlates} from './garden-plates.js';
import {diewuDoors} from './diewu-doors.js';
import {buildDeck} from './wonderland-deck.js';
import {compactWonderlandDeck} from './compact-wonderland-deck.js';
import {foodLane,wonderlandSouth} from './wonderland-south.js';
import {crossingPaving,junctionEdges} from './fuhua-crossing.js';
import {junctionSignals} from './fuhua-signals.js';
import {inJunction} from './fuhua-junction.js';
import {fuhuaVerge} from './fuhua-verge.js';
import {buildHuoliAnnex} from './huoli-annex.js';
import {fuhuaKerb,fuhuaPaving} from './fuhua-paving.js';
import {schoolVerge,schoolParking,gardenGates,dormFront,dormApron} from './college-road.js';
import {xueyuanSite} from './school-approach.js';
import {xueyuanCrossing} from './xueyuan-crossing.js';
import {xueyuanPlanter} from './xueyuan-planter.js';
import {hongfuRoad} from './hongfu-road.js';
import {hongfuGardens} from './hongfu-gardens.js';
import {wonderlandWest} from './wonderland-west.js';
import {wonderlandFront} from './wonderland-front.js';
import {suitesShops} from './suites-shops.js';
import {northPlaza} from './wonderland-plaza.js';
import {buildWonderlandBridges} from './wonderland-bridges.js';
import {lobbyPlates,buildLobby,lobbyLight} from './tower-entry.js';
import {lakeCanopy} from './lake-towers.js';
import {isCliffordHotel,hotelFront} from './hotel.js';
import {wallSeed} from './architecture.js';
import {terraceGateX} from './terrace-doors.js';
import {litGateBox,gateLetters} from './gate-lighting.js';
import {gateTower,gatePier} from './gate-tower.js';
import {gateGrille,gateFlag,gateApproach,onGateApron} from './gate-approach.js';
import {gateRoundabout} from './gate-roundabout.js';
import {gateFlowers,bannerPostX} from './gate-median.js';
import {zebraCrossings,crossingTiles} from './tactile.js';
import {zebraPaint} from './zebra-paint.js';
import {diewuPools} from './diewu-pools.js';
import {kangyiPool} from './kangyi-pool.js';
const {ground,buf,lin,rng,mats,night,walls,tops,inside}=W,PI=Math.PI,C=c=>typeof c==='string'?lin(c):c;
let S;const V=(x,y,z)=>new T.Vector3(x,y,z),nm=new T.Matrix3();
const WH=[.93,.93,.9];
// ---------- building blocks, all merged into the world's chunks
// Transform each distinct vertex once, keeping the source UV and normal seams.
function put(mat,g,m,c,small=false){
  const color=C(c),{position,normal,uv}=g.attributes,v=V().setFromMatrixPosition(m);
  // Tile the complete fixture before transforming its vertices. Never
  // separate the end caps or apply the size test to arbitrary imports.
  const trim=small&&W.details&&(mat==='plain'||mat==='metal'||mat==='white');
  const b=trim?W.details.batch(mat,v.x,v.z,W.Buf,mat==='plain'):buf(mat,v.x,v.z),base=b.nv;
  nm.getNormalMatrix(m);
  b.room(position.count);
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(m);
    const {x,y,z}=v;
    v.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize();
    b.v(x,y,z,v.x,v.y,v.z,uv?uv.getX(i):0,uv?uv.getY(i):0,color[0],color[1],color[2]);
  }
  const indices=g.index?.array;
  if(indices){
    for(let i=0;i<indices.length;i+=3)b.tri(base+indices[i],base+indices[i+1],base+indices[i+2]);
  }else{
    for(let i=0;i<position.count;i+=3)b.tri(base+i,base+i+1,base+i+2);
  }
}
const at=(x,y,z,ry=0,rx=0,rz=0,s=[1,1,1])=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(...s));
const UB=new T.BoxGeometry(1,1,1),UP=UB.attributes.position.array,UN=UB.attributes.normal.array,UU=UB.attributes.uv.array,UI=[...UB.index.array],RM=new T.Matrix4(),EU=new T.Euler();
const box=(mat,x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
  c=C(c);
  const trim=W.details&&w>0&&h>0&&d>0&&trimBox(w,h,d);
  // Untextured rails and frames all use the same unit cube and RGB tint.
  if(trim&&(mat==='metal'||mat==='white')){
    W.details.box(mat,x,y,z,w,h,d,c,ry,rx,rz);
    return;
  }
  const b=trim&&mat==='plain'?W.details.batch(mat,x,z,W.Buf):buf(mat,x,z);
  if(!rx&&!rz){// upright boxes need no matrix, and nearly all are upright
  const q=ry?Math.cos(ry):1,t=ry?Math.sin(ry):0,k=b.nv,Y=y+h/2;for(let i=0;i<24;i++){const f=i>>2,X=UP[i*3]*w,Z=UP[i*3+2]*d,a=UN[i*3],n=UN[i*3+2];b.v(x+q*X+t*Z,Y+UP[i*3+1]*h,z-t*X+q*Z,q*a+t*n,UN[i*3+1],q*n-t*a,UU[i*2]*(f<2?d:w)/3,UU[i*2+1]*(f===2||f===3?d:h)/3,c[0],c[1],c[2])}for(let i=0;i<36;i+=3)b.tri(k+UI[i],k+UI[i+1],k+UI[i+2]);return}
  const e=RM.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).elements,k=b.nv,Y=y+h/2;for(let i=0;i<24;i++){const f=i>>2,X=UP[i*3]*w,H=UP[i*3+1]*h,Z=UP[i*3+2]*d,a=UN[i*3],m=UN[i*3+1],n=UN[i*3+2];b.v(x+e[0]*X+e[4]*H+e[8]*Z,Y+e[1]*X+e[5]*H+e[9]*Z,z+e[2]*X+e[6]*H+e[10]*Z,e[0]*a+e[4]*m+e[8]*n,e[1]*a+e[5]*m+e[9]*n,e[2]*a+e[6]*m+e[10]*n,UU[i*2]*(f<2?d:w)/3,UU[i*2+1]*(f===2||f===3?d:h)/3,c[0],c[1],c[2])}for(const i of UI)b.tri(k+i)};
const cyl=(mat,x,y,z,r,h,c,n=14,r1=r)=>put(mat,new T.CylinderGeometry(r1,r,h,n),at(x,y+h/2,z),c,trimRod(2*Math.max(r,r1),h));
const pyr=(mat,x,y,z,w,h,c,ry=0,d=w)=>put(mat,new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(PI/4),at(x,y+h/2,z,ry,0,0,[w,h,d]),c);
const ball=(mat,x,y,z,r,c,sy=1)=>put(mat,new T.SphereGeometry(r,18,12),at(x,y,z,0,0,0,[1,sy,1]),c,2*r*Math.max(1,Math.abs(sy))<.45);
const beam=(mat,a,b,w,h,c)=>{const d=b.clone().sub(a),l=d.length(),ry=Math.atan2(d.x,d.z),rx=-Math.asin(d.y/l),m=a.clone().add(b).multiplyScalar(.5);put(mat,new T.BoxGeometry(w,h,l),at(m.x,m.y,m.z,ry,rx),c,trimRod(Math.max(w,h),l))};
const solid=(x,z,w,d,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2*c+j*d/2*s,z-i*w/2*s+j*d/2*c]);q.forEach((a,i)=>walls.push([...a,...q[(i+1)%4]]))};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const tx=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const FONT='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
// words on a wall. o: fg, bg (none = letters only), glow at night, serif, draw
function paintSign(text,w,h,o,density){
  const k=Math.min(o.pixelsPerMetre??110,2000/w,density);
  const [c,g]=cv(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
  if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height)}g.textAlign='center';g.textBaseline='middle';const L=[].concat(text),n=L.length;L.forEach((t,i)=>{let s=c.height/n*(o.fill||.74);const f=()=>g.font=`${o.weight||700} ${s}px ${o.serif?'Georgia,"Songti SC",serif':FONT}`;f();const m=g.measureText(t).width;if(m>c.width*.95){s*=c.width*.95/m;f()}
    if(Array.isArray(o.fg)){let X=c.width/2-g.measureText(t).width/2;g.textAlign='left';[...t].forEach((ch,j)=>{g.fillStyle=o.fg[j%o.fg.length];g.fillText(ch,X,c.height*(i+.53)/n);X+=g.measureText(ch).width});g.textAlign='center'}else{if(!o.bg){g.fillStyle='rgba(0,0,0,.35)';g.fillText(t,c.width/2+k*.03,c.height*(i+.53)/n+k*.03)}g.fillStyle=o.fg||'#222';g.fillText(t,c.width/2,c.height*(i+.53)/n)}});
  o.draw?.(g,c.width,c.height);
  return c;
}
const SIGN_GEO=(()=>{const g=new T.PlaneGeometry(1,1);g.computeBoundingBox();g.computeBoundingSphere();for(const a of Object.values(g.attributes))a.onUpload(dropUploadedArray);if(g.index)g.index.onUpload(dropUploadedArray);return g})();
const signCache=new Map(),staticMeshes=[],smallSigns=[];
export const freezeStatic=()=>{for(const m of staticMeshes){m.updateMatrix();m.matrixAutoUpdate=false}staticMeshes.length=0};
let signX=NaN,signY=NaN,signZ=NaN,signZoom=-1;
export function updateSigns(camera){
  const zoom=Math.max(1,camera.projectionMatrix.elements[5]/1.7);
  const {x,y,z}=camera.position;
  if(zoom===signZoom&&(x-signX)**2+(y-signY)**2+(z-signZ)**2<4)return;
  signX=x;signY=y;signZ=z;signZoom=zoom;
  const z2=zoom*zoom;
  for(let i=0;i<smallSigns.length;i++){
    const s=smallSigns[i],p=s.m.position,dx=p.x-x,dy=p.y-y,dz=p.z-z;
    s.m.visible=dx*dx+dy*dy+dz*dz<s.r2*z2;
  }
}
function sign(text,x,y,z,ry,w,h,o={}){
  // The same texture supplies the backing and the light at night. Wait for
  // the first visible frame, then keep only its GPU copy for the ride.
  const key=!o.draw?JSON.stringify([text,+w.toFixed(3),+h.toFixed(3),o.bg||'',o.fg||'',!!o.serif,o.weight||700,o.fill||.74,o.pixelsPerMetre??110,o.glow??.7,o.day??0]):null;
  let entry=key&&signCache.get(key);
  if(!entry){
    const t=new T.Texture();
    t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=8;
    const m=new T.MeshStandardMaterial({map:t,roughness:.6,transparent:!o.bg,alphaTest:o.bg?0:.25,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    // A wall sign across town is often just a few pixels. Upload a small
    // copy for the skyline, replacing it once as the rider approaches.
    m.onBeforeRender=(_renderer,_scene,camera,_geometry,object)=>{
      const p=camera.position,op=object?.position;
      const sx=op?op.x:x,sy=op?op.y:y,sz=op?op.z:z;
      const distant=(p.x-sx)**2+(p.z-sz)**2+(p.y-sy)**2>175**2;
      if(t.image){
        if(distant)return;
        t.dispose();
      }
      t.image=paintSign(text,w,h,o,distant?14:Infinity);
      t.needsUpdate=true;
      t.onUpdate=releasePaint;
      if(!distant)delete m.onBeforeRender;
    };
    night.push([m,o.glow??.7,o.day??0]);
    entry={t,m};
    if(key)signCache.set(key,entry);
  }
  const q=new T.Mesh(SIGN_GEO,entry.m);
  q.position.set(x,y,z);q.rotation.y=ry;q.scale.set(w,h,1);
  staticMeshes.push(q);
  const maxDim=Math.max(w,h);
  if(maxDim<4.5){
    const r=Math.max(180,140*maxDim);
    smallSigns.push({m:q,r2:r*r});
  }
  S.add(q);return q}
// nearest outside wall of a building near (x,z), looking toward (dx,dz)
function face(x,z,dx,dz,far=60){let b=null;for(const t of tops)for(let i=0;i<t.p.length;i++){const a=t.p[i],e=t.p[(i+1)%t.p.length],mxx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,d=Math.hypot(mxx-x,mz-z);if(d>far)continue;const L=Math.hypot(e[0]-a[0],e[1]-a[1]);if(L<3)continue;let nx=-(e[1]-a[1])/L,nz=(e[0]-a[0])/L;const f=nx*dx+nz*dz;if(f<.7)continue;const sc=d-L*.35;if((!b||sc<b.sc)&&!inBld(mxx+nx*1.2,mz+nz*1.2))b={sc,x:mxx+nx*.12,z:mz+nz*.12,nx,nz,L,top:t.top,lo:t.shop?ground(mxx,mz)+.15:t.lo,ry:Math.atan2(nx,nz)}}return b}
export const roadGap=W.roadGap;
let BG=null,BN=0;export const inBld=(x,z)=>{if(!BG||BN!==tops.length){BG=new Map();BN=tops.length;for(const t of tops){const X=t.p.map(q=>q[0]),Z=t.p.map(q=>q[1]);for(let i=Math.floor(Math.min(...X)/32);i<=Math.floor(Math.max(...X)/32);i++)for(let j=Math.floor(Math.min(...Z)/32);j<=Math.floor(Math.max(...Z)/32);j++){const k=i*8192+j;BG.has(k)?BG.get(k).push(t.p):BG.set(k,[t.p])}}}
  return(BG.get(Math.floor(x/32)*8192+Math.floor(z/32))||[]).some(p=>inside(p,x,z))};
// iron railings between white piers, left open where a street passes
let FM;function fence(P,h=1.9,step=6){if(!FM){const[c,g]=cv(256,256);g.fillStyle='#15191a';for(let i=0;i<16;i++)g.fillRect(i*16+5,10,5,246);for(const y of[24,120,236])g.fillRect(0,y,256,8);const t=tx(c);t.wrapS=T.RepeatWrapping;FM=new T.MeshStandardMaterial({map:t,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,roughness:.5,metalness:.4})}
  mats.estateFence??=FM;
  for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/step)),q=i=>[a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m];const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,l=L/m/1.6;for(let i=0;i<m;i++){const s=q(i),e=q(i+1),c=[(s[0]+e[0])/2,(s[1]+e[1])/2];if(Math.min(roadGap(...s),roadGap(...e),roadGap(...c))<.6||inBld(...c))continue;const y=ground(...s),y1=ground(...e);buf('estateFence',c[0],c[1]).quad([s[0],y,s[1]],[e[0],y1,e[1]],[e[0],y1+h,e[1]],[s[0],y+h,s[1]],[nx,0,nz],[[0,0],[l,0],[l,1],[0,1]],[1,1,1]);walls.push([...s,...e]);box('white',s[0],y-.3,s[1],.42,h+.55,.42,WH);box('white',s[0],y+h+.25,s[1],.56,.12,.56,WH)}}}
// a painted patch of ground: px pixels per metre
// where painted ground is hard underfoot, so that no grass comes up through it; a small copy of each picture is kept
const PAVED=[];export const paved=(x,z)=>{for(const p of PAVED){if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;const i=(Math.min(p.w-1,(x-p.x0)*2|0)+Math.min(p.h-1,(z-p.z0)*2|0)*p.w)*4,[r,g,b,a]=[p.d[i],p.d[i+1],p.d[i+2],p.d[i+3]];if(a>100&&!(g>r*1.1&&b<g*.66))return true}return false};
function patch(x0,z0,x1,z1,px,draw,yo=.06,rough=.9,cutGrass=true){
  const w=x1-x0,d=z1-z0,[c,g]=cv(Math.round(w*px),Math.round(d*px));
  g.scale(px,px);
  draw(g,w,d);
  {
    const W1=Math.ceil(w*2),H1=Math.ceil(d*2),[k,q]=cv(W1,H1);
    q.drawImage(c,0,0,W1,H1);
    PAVED.push({x0,z0,x1,z1,w:W1,h:H1,d:q.getImageData(0,0,W1,H1).data});
    k.width=k.height=1;
  }
  const G=new T.PlaneGeometry(w,d,Math.ceil(w/3),Math.ceil(d/3)).rotateX(-PI/2),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+(x0+x1)/2,z=p.getZ(i)+(z0+z1)/2;p.setXYZ(i,x,ground(x,z)+yo,z)}
  G.computeBoundingBox();G.computeBoundingSphere();
  for(const attr of Object.values(G.attributes))attr.onUpload(dropUploadedArray);
  if(G.index)G.index.onUpload(dropUploadedArray);
  const m=new T.Mesh(G,new T.MeshStandardMaterial({map:tx(c),roughness:rough,transparent:true,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  // The small paving mask above is all the ride needs after upload.
  m.material.map.onUpdate=releasePaint;
  if(cutGrass)lawn(m.material);m.receiveShadow=true;staticMeshes.push(m);S.add(m);return m}

// painted lawns give way to the real grass below them
const lawn=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=1.-smoothstep(1.12,1.3,diffuseColor.g/max(diffuseColor.r,1e-3))*(1.-smoothstep(.36,.46,diffuseColor.b/max(diffuseColor.g,1e-3)));')};m.customProgramCacheKey=()=>'patch'};
const speck=(g,w,d,n,a)=>{const r=rng(w*31+d);for(let i=0;i<n;i++){g.fillStyle=r()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`;g.fillRect(r()*w,r()*d,.15+r()*.5,.15+r()*.5)}};
const hedge=(x,z,R,a0,a1,h=.8,w=.9,c='#2f4a20')=>{const n=Math.ceil((a1-a0)*R/1.1),r=rng(R*7|0);for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R,k=C(c).map(v=>v*(.75+r()*.6));PLANTS.push([X,Z,ground(X,Z)-.06,w*.62,[k[0]*22+.35,k[1]*17+.3,k[2]*24+.25]])}};
let WM;const water=(g,x,y,z)=>{WM??=new T.MeshStandardMaterial({color:0x2f9fc4,roughness:.06,metalness:.1,normalMap:W.waterMat.normalMap,normalScale:new T.Vector2(.25,.25),envMapIntensity:1.2});mats.poolWater??=WM;const pos=g.attributes.position,uv=g.attributes.uv,cx=x+(pos.count?pos.getX(0):0),cz=z+(pos.count?pos.getZ(0):0),b=buf('poolWater',cx,cz),base=b.nv;b.room(pos.count);for(let i=0;i<pos.count;i++)b.v(pos.getX(i)+x,pos.getY(i)+y,pos.getZ(i)+z,0,1,0,uv?uv.getX(i):0,uv?uv.getY(i):0,1,1,1);const idx=g.index?.array;if(idx)for(let i=0;i<idx.length;i+=3)b.tri(base+idx[i],base+idx[i+1],base+idx[i+2]);else for(let i=0;i<pos.count;i+=3)b.tri(base+i,base+i+1,base+i+2)};
function pool(x0,z0,x1,z1,lanes){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,y=ground(x,z)+.1;for(const[a,b,c,e]of[[x,z0-.9,w+3.6,1.8],[x,z1+.9,w+3.6,1.8],[x0-.9,z,1.8,d],[x1+.9,z,1.8,d]])box('pave',a,y-.5,b,c,.62,e,'#e6dcc6');const g=new T.PlaneGeometry(w,d).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/7,u.getY(i)*d/7);water(g,x,y+.02,z);solid(x,z,w+1,d+1);if(lanes)for(let i=1;i<lanes;i++)box('white',x0+w*i/lanes,y+.03,z,.1,.05,d,i%2?'#d8432b':'#f3f3ee')}
// a pool of any outline: smooth closed line through P, level water, stone rim that reaches down on the low side
function pond(P,o={}){const c=o.sharp?null:new T.CatmullRomCurve3(P.map(p=>V(p[0],0,p[1])),true),R=c?c.getPoints(o.n||40).slice(0,-1).map(p=>[p.x,p.z]):P,ys=R.map(p=>ground(...p)),y=o.y??Math.max(...ys)+.12,lo=Math.min(...ys)-.5,g=new T.ShapeGeometry(new T.Shape(R.map(p=>new T.Vector2(p[0],-p[1])))).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/7,u.getY(i)/7);water(g,0,y,0);
  R.forEach((a,i)=>{const b=R[(i+1)%R.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);box('plain',(a[0]+b[0])/2,lo,(a[1]+b[1])/2,l+.35,y+.2-lo,.7,o.c||'#d3bf9c',Math.atan2(-(b[1]-a[1]),b[0]-a[0]));walls.push([...a,...b])});return y}
const SPH=new T.SphereGeometry(1,14,9),blob=(x,y,z,s,c,ry=0,rz=0)=>put('plain',SPH,at(x,y,z,ry,0,rz,s),c);
// pools, channel and ornaments of the garden zones: outlines from aerial pictures, looks from photographs
function gardens(){
  if(!W.D.haiqing){
    // 海晴居: lagoon on one side of the entrance, stepped channel on the other
    pond([[-754,101.5],[-742,103.5],[-730,104.5],[-722.5,107],[-723,114],[-730,120],[-735,129],[-741,126],[-739,116],[-748,112]]);
    pond([[-690,102.5],[-678,102],[-668,103],[-667,110],[-672,117],[-678,124],[-685,122],[-689,113]]);
    for(let i=0;i<7;i++){const a=-665.5+i*21.6,b=a+21.2,y=Math.max(ground(a,103),ground(b,103),ground(a,109),ground(b,109))+.12;pond([[a,102.6],[b,102.6],[b,108.6],[a,108.6]],{sharp:1,y});if(i%2)for(let k=0;k<5;k++)blob(a+3+k*1.1,y+.12,108.1-(k%2)*.5,[.75,.45,.6],[.42,.38,.31],k)}
    patch(-710,176,-681,197,14,(g,w,h)=>{g.beginPath();g.moveTo(3,1);g.bezierCurveTo(12,3,18,-2,w-1,5);g.bezierCurveTo(w-3,12,w-1,16,w-6,h-1);g.bezierCurveTo(18,h-4,12,h+1,5,h-3);g.bezierCurveTo(7,14,1,9,3,1);g.fillStyle='#a9c8d2';g.fill();g.clip();g.lineWidth=.55;for(let i=-3;i<16;i++){g.strokeStyle=i%2?'#eef4f3':'#6fa9bd';g.beginPath();for(let x=0;x<=w;x+=.5)g.lineTo(x,i*1.7+Math.sin(x*.42+i*.5)*1.5);g.stroke()}speck(g,w,h,4000,.06)});
    // the shell with the name of the zone
    {const x=-721.5,z=100,y=ground(x,z);for(const s of[-1,1])sign('',x,y+1.65,z+s*.05,s>0?0:PI,4.4,3.3,{glow:.35,draw:(g,w,h)=>{const cx=w*.5,cy=h*.93,n=8,P=[];for(let i=0;i<=n;i++){const a=PI*(1.04+.92*i/n);P.push([cx+Math.cos(a)*w*.46,cy+Math.sin(a)*h*.86])}g.beginPath();g.moveTo(cx-w*.08,cy);g.lineTo(...P[0]);for(let i=0;i<n;i++){const a=P[i],b=P[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;g.quadraticCurveTo(cx+(mx-cx)*1.13,cy+(my-cy)*1.13,...b)}g.lineTo(cx+w*.08,cy);g.closePath();g.fillStyle='#a9c0b4';g.fill();g.strokeStyle='#f6f6f1';g.lineWidth=w*.022;g.stroke();for(const p of P.slice(1,-1)){g.beginPath();g.moveTo(cx,cy);g.lineTo(...p);g.stroke()}g.fillStyle='#1f78ad';g.font=`700 ${h*.15}px ${FONT}`;g.textAlign='center';[...'海晴居'].forEach((t,i)=>g.fillText(t,w*.3,h*(.36+i*.17)));g.font=`italic 700 ${h*.13}px Georgia,serif`;g.fillText('Watermark',w*.67,h*.72)}});box('pave',x,y-.3,z,3.2,.42,.7,'#d9c3a0');solid(x,z,3.6,.8)}
  }
  kangyiPool({ground,patch,speck,pond,box,solid,blob,buf,lin,walls});
  diewuPools({ground,pond,box,cyl,put,at,solid});
}
// round fountain: rim, water, stacked bowls and spray
let spray;function fountain(x,z,R,tiers=3){const y=ground(x,z)+.1;put('plain',new T.TorusGeometry(R,.32,8,40).rotateX(PI/2),at(x,y+.38,z),'#ddd6c8');put('plain',new T.CylinderGeometry(R,R,.7,40,1,true),at(x,y+.1,z),'#cfc7b7');const g=new T.CircleGeometry(R-.1,40).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*R/4,u.getY(i)*R/4);water(g,x,y+.32,z);for(let i=0;i<16;i++){const a=i/16*2*PI,b=(i+1)/16*2*PI;walls.push([x+Math.cos(a)*R,z+Math.sin(a)*R,x+Math.cos(b)*R,z+Math.sin(b)*R])}
  let h=y+.3;for(let i=0;i<tiers;i++){const r=R*(.42-.12*i);cyl('plain',x,h,z,.32-.06*i,1.05,'#e3dccd',12);h+=1;cyl('plain',x,h,z,r*.45,.32,'#e9e2d4',24,r)}
  spray??=new T.MeshBasicMaterial({color:0xeaf6fb,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,fog:true});
  const arc=new T.TorusGeometry(R*.24,.035,4,14,PI),jet=new T.ConeGeometry(.22,1.6,8,1,true);
  const pos=[],idx=[];
  const addPart=(geo,ox,oy,oz,ry)=>{const p=geo.attributes.position,c=Math.cos(ry),s=Math.sin(ry),base=pos.length/3;for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);pos.push(ox+px*c+pz*s,oy+py,oz-px*s+pz*c)}const ix=geo.index.array;for(let i=0;i<ix.length;i++)idx.push(base+ix[i])};
  for(let i=0;i<12;i++){const a=i/12*2*PI;addPart(arc,Math.cos(a)*R*.62,y+.35,Math.sin(a)*R*.62,-a)}
  addPart(jet,0,h+1,0,0);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(pos,3).onUpload(dropUploadedArray));sg.setIndex(idx);sg.computeBoundingBox();sg.computeBoundingSphere();sg.index.onUpload(dropUploadedArray);
  const sm=new T.Mesh(sg,spray);sm.position.set(x,0,z);staticMeshes.push(sm);S.add(sm)}
const hip=(x,y,z,w,d,h,ry=0,c='#ffffff')=>{const g=new T.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(PI/4),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(w+d)/2.2,u.getY(i)*Math.hypot(w/2,h)/2.2);put('tile',g,at(x,y+h/2,z,ry,0,0,[w,h,d]),c)};
// arched pavilion with a tiled roof
function pavilion(x,z,w,d,h,ry=0,rise=2.2,y=ground(x,z)){const c=Math.cos(ry),s=Math.sin(ry);for(const i of[-1,1])for(const j of[-1,1]){const u=i*(w/2-.4),v=j*(d/2-.4),X=x+u*c+v*s,Z=z-u*s+v*c;box('plain',X,y-.4,Z,.6,h+.4,.6,'#f1e4cc',ry);solid(X,Z,.6,.6,ry)}box('plain',x,y+h-.5,z,w,.6,d,'#f1e4cc',ry);box('plain',x,y+.02,z,w+.6,.14,d+.6,'#cdbfa6',ry);hip(x,y+h+.08,z,w+1.4,d+1.4,rise,ry)}
// ---------- the main gate
function gate(print=sign){
  const z=-529,y=ground(-139,z),b=5.1,h=2.3;
  const masonry=litGateBox({mats,night,box},y);
  for(const [x0,x1] of [[-168,-158],[-158,-141],[-137,-120.6],[-120.6,-110]]){
    const x=(x0+x1)/2,w=x1-x0;
    masonry('plain',x,y+b,z,w,h,2.4,WH);
    masonry('plain',x,y+b+h,z,w+.3,.28,3,[.86,.86,.83]);
    masonry('plain',x,y+b-.16,z,w,.18,2.7,[.8,.8,.77]);
    gateGrille({box,buf,lin},x,y,z,w);
    for(const s of [-1,1]){
      const inner=w>12,text=inner?'祈　福　新　邨':'CLIFFORD ESTATES';
      print(text,x,y+b+h*.5,z+s*1.23,s>0?0:PI,
        inner?9:w*.86,inner?1.5:.95,gateLetters(text,!inner));
    }
  }
  for(const x of [-168,-158,-120.6,-110])gatePier({box:masonry,cyl,solid},x,y,z);
  gateTower({box:masonry,buf,lin,beam,V,cyl,pyr,sign:print,solid},-139,y,z);
  for(const x of [-145.2,-131.3])gateFlag({buf,lin,cyl},x,y,z);
  gateApproach({ground,box,beam,V,cyl,sign:print,buf,lin,walls,plants:PLANTS});
  {const r=rng(5);
    gateFlowers((x,z,outer,lift=0)=>{
      const color=outer?[.95,1.2,.85]:r()<.85?[4.8+r()*1.6,.35,.65]:[5,3.1,.4];
      PLANTS.push([x,z,ground(x,z)-.05+lift,outer?.62:.52,color]);
    });
  }
  // flower bed in front, tall double lamps with purple banners
  gateRoundabout({ground,buf,mats,lin,rng,cyl,box,walls,sign:print},PLANTS);
  // Opposite faces and successive lamp posts carry the same artwork.
  // Share one plane, emissive material and night control across the route.
  let banner;
  function postBanner(x,y,z,angle){
    if(!banner){
      banner=print([...'祈福倚湖湾'],x,y,z,angle,.95,3.4,{bg:'#54307c',fg:'#f3e9ff',glow:.25,fill:.8});
      return;
    }
    const copy=banner.clone();
    copy.position.set(x,y,z);copy.rotation.y=angle;S.add(copy);
  }
  for(let q=-500;q<=850;q+=45){
    if(q===85&&W.D.avenueApproach)continue; // centre of the roundabout pool
    const X=bannerPostX(q),Y=ground(X,q);if(roadGap(X,q)<.8)continue;
    cyl('metal',X,Y-.2,q,.13,10.2,'#8f9798',8,.08);for(const s of[-1,1]){beam('metal',V(X,Y+9.9,q),V(X+s*2.6,Y+10.4,q),.09,.09,'#8f9798');box('white',X+s*2.8,Y+10.3,q,.9,.14,.3,[.9,.9,.86])}if(q<200){for(const s of[-1,1])postBanner(X+.75,Y+6.6,q+s*.02,s>0?0:PI);box('metal',X+.6,Y+8.3,q,1.2,.05,.05,'#777777')}walls.push([X-.15,q,X+.15,q])}}
// ---------- the big lawn roundabout and the fountains
function rounds(){
  if(!W.D.haiqing)fountain(-706,148.3,8.5);
  if(W.D.kangyi)pearlFountain({ground,put,at,ball,cyl,water,walls,rng});
  else fountain(-593.3,511,11);
  fountain(-247.4,483.8,8.5)}
// ---------- sports grounds
const RED='#a8432f';
function track(x0,z0,x1,z1,worn){const w=x1-x0,d=z1-z0,k=w>110?1:0,raised=x0===259&&z0===-578;const field=patch(x0,z0,x1,z1,8,g=>{const lane=8.4,oval=(i,f)=>{g.beginPath();g.roundRect(i,i,w-2*i,d-2*i,(Math.min(w,d)-2*i)/2);f?(g.fillStyle=f,g.fill()):g.stroke()};oval(0,RED);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.07;for(let i=0;i<=7;i++)oval(.5+i*1.12);oval(lane+.4,worn?'#7d8648':'#8f3a2a');g.save();g.beginPath();g.roundRect(lane+.4,lane+.4,w-2*lane-.8,d-2*lane-.8,(Math.min(w,d)-2*lane)/2);g.clip();
    const a=raised?12.5:lane+1,b=raised?32:(worn||k?lane+10:lane+16),W2=w-2*a,H=raised?d-2*b:d-b-(k?lane+10:lane+7);g.fillStyle=worn?'#66713a':'#3c6a2c';g.fillRect(a,b,W2,H);if(!worn)for(let i=0;i<16;i++){g.fillStyle=i%2?'rgba(255,255,220,.09)':'rgba(0,20,0,.1)';k?g.fillRect(a+W2*i/16,b,W2/16,H):g.fillRect(a,b+H*i/16,W2,H/16)}else{const r=rng(5);for(let i=0;i<60;i++){const X=a+r()*W2,Y=b+r()*H,R=3+r()*9,q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'rgba(170,150,100,.4)');q.addColorStop(1,'rgba(170,150,100,0)');g.fillStyle=q;g.fillRect(X-R,Y-R,2*R,2*R)}}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.14;g.strokeRect(a+2,b+2,W2-4,H-4);if(!k){g.beginPath();g.moveTo(a+2,b+H/2);g.lineTo(a+W2-2,b+H/2);g.stroke();g.beginPath();g.arc(w/2,b+H/2,9.15,0,7);g.stroke();for(const s of[0,1]){const y=s?b+H-2-16.5:b+2,y5=s?b+H-2-5.5:b+2;g.strokeRect(w/2-20,y,40,16.5);g.strokeRect(w/2-9,y5,18,5.5)}}g.restore();speck(g,w,d,9000,.07)},.06,.9,!raised);
  const deck=raised?schoolDeckHeight(ground):null;
  if(raised){
    const positions=field.geometry.attributes.position;
    for(let i=0;i<positions.count;i++)positions.setY(i,deck);
    positions.needsUpdate=true;
    field.geometry.computeBoundingSphere();
  }
  if(raised){
    // Main 64 × 105 m pitch and four smaller training goals along the sidelines.
    for(const side of [-1,1]){
      schoolGoal(305.5,deck,-491.5+side*52.5,0,side,7.32,2.44);
      for(const z of [-520,-463])schoolGoal(305.5+side*32,deck,z,side,0,4.8,2);
    }
    return;
  }
  if(!k&&w>60)for(const z of[z0+(worn?20.4:26.4),z1-(worn?17:17.4)])for(const s of[-1,1]){const x=(x0+x1)/2+s*3.66,y=deck??ground(x,z);cyl('white',x,y,z,.06,2.44,WH,8);if(s>0)box('white',(x0+x1)/2,y+2.4,z,7.4,.12,.12,WH);walls.push([x-.1,z,x+.1,z])}}
function schoolGoal(x,y,z,dx,dz,w,h){
  const point=(u,v,d)=>V(x+dz*u+dx*d,y+v,z-dx*u+dz*d);
  const bar=(a,b,r=.085)=>beam('white',point(...a),point(...b),r,r,WH);
  const a=w/2;
  for(const side of [-a,a]){
    bar([side,0,0],[side,h,0]);
    bar([side,0,0],[side,0,1.7]);
    bar([side,0,1.7],[side,h,.83],.05);
    bar([side,h,.83],[side,h,0],.05);
  }
  bar([-a,h,0],[a,h,0]);
  bar([-a,h,.83],[a,h,.83],.049);
  bar([-a,0,1.7],[a,0,1.7],.049);
  const count=Math.round(w/.27);
  for(let i=1;i<count;i++){
    const u=i*w/count-a;
    bar([u,0,1.7],[u,h,.83],.012);
  }
  for(let i=1;i<9;i++){
    const v=i*h/9,d=1.7-.87*i/9;
    bar([-a,v,d],[a,v,d],.012);
  }
}
function hoop(x,z,ry){const y=ground(x,z),s=Math.sin(ry),c=Math.cos(ry);cyl('metal',x,y,z,.09,3.1,'#2d5a8c',8);beam('metal',V(x,y+3,z),V(x+s*1.1,y+3.2,z+c*1.1),.1,.1,'#2d5a8c');box('white',x+s*1.2,y+2.9,z+c*1.2,1.8,1.05,.06,WH,ry);put('metal',new T.TorusGeometry(.23,.02,6,14).rotateX(PI/2),at(x+s*1.5,y+3.05,z+c*1.5),'#d8552b');walls.push([x-.1,z,x+.1,z])}
function courts(x0,z0,x1,z1,blue,kind){const w=x1-x0,d=z1-z0,base=blue?'#2f5f92':kind==='dark'?'#2c5a4c':'#2f7a5c',tennis=blue;const long=d>=w,nx=Math.max(1,Math.round(w/17)),nz=Math.max(1,Math.round(d/(long&&!blue?28:tennis?31:17)));patch(x0,z0,x1,z1,12,g=>{g.fillStyle=kind==='tennis'?'#64786a':blue?'#3d7a63':'#b5574a';g.fillRect(0,0,w,d);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const cw=w/nx,cd=d/nz,p=1.3,X=i*cw+p,Y=j*cd+p,A=cw-2*p,B=cd-2*p;g.fillStyle=kind==='tennis'?'#6f8a80':blue?'#34559a':base;g.fillRect(X,Y,A,B);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=.08;g.strokeRect(X,Y,A,B);if(tennis){g.beginPath();g.moveTo(X,Y+B/2);g.lineTo(X+A,Y+B/2);g.moveTo(X+A*.14,Y);g.lineTo(X+A*.14,Y+B);g.moveTo(X+A*.86,Y);g.lineTo(X+A*.86,Y+B);g.moveTo(X+A*.14,Y+B*.27);g.lineTo(X+A*.86,Y+B*.27);g.moveTo(X+A*.14,Y+B*.73);g.lineTo(X+A*.86,Y+B*.73);g.moveTo(X+A/2,Y+B*.27);g.lineTo(X+A/2,Y+B*.73);g.stroke()}
    else{g.fillStyle='#c98274';for(const q of[Y,Y+B-5.2])g.fillRect(X+A/2-2.45,q,4.9,5.2);for(const q of[Y,Y+B-5.2])g.strokeRect(X+A/2-2.45,q,4.9,5.2);g.beginPath();g.arc(X+A/2,Y+B/2,1.8,0,7);g.fillStyle='#c98274';g.fill();g.stroke();g.beginPath();g.moveTo(X,Y+B/2);g.lineTo(X+A,Y+B/2);g.stroke();g.beginPath();g.arc(X+A/2,Y+1.2,6.4,0,PI);g.stroke();g.beginPath();g.arc(X+A/2,Y+B-1.2,6.4,PI,2*PI);g.stroke()}}speck(g,w,d,5000,.05)});
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+w*(i+.5)/nx,a=z0+d*j/nz+1,b=z0+d*(j+1)/nz-1;if(tennis){const z=(a+b)/2,y=ground(x,z);box('metal',x,y,z,w/nx-3,.95,.05,'#e6e6e0');walls.push([x-w/nx/2+1.5,z,x+w/nx/2-1.5,z])}else if(w/nx>9){hoop(x,a,0);hoop(x,b,PI)}}}
// ---------- schools
function colonnade(P,y=3.4,w=2.8){for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/4)),ya=ground(...a),yb=ground(...b);beam('white',V(a[0],ya+y+.15,a[1]),V(b[0],yb+y+.15,b[1]),w,.3,WH);beam('white',V(a[0],ya+y+.36,a[1]),V(b[0],yb+y+.36,b[1]),w+.5,.12,[.88,.88,.86]);const nx=-(b[1]-a[1])/L*(w/2-.3),nz=(b[0]-a[0])/L*(w/2-.3);for(let i=0;i<=n;i++)for(const s of[-1,1]){const x=a[0]+(b[0]-a[0])*i/n+nx*s,z=a[1]+(b[1]-a[1])*i/n+nz*s,g=ground(x,z);cyl('white',x,g-.2,z,.17,y+.25+(ya+(yb-ya)*i/n-g),WH,10);if(i<n)walls.push([x-.12,z,x+.12,z])}}}
// Estimated gatehouse positions. The two arms of the service loop are
// asymmetric about the school gate. Keep the booths outside both lanes.
export const schoolGatehouses={x:252.5,north:-187,south:-122,width:4.4,depth:5};
// Move conflicting plants toward the fence ends. Keep their order and
// count, so the seeded colours, traffic and street scenes remain stable.
export function clearSchoolRoofs(items){
  const {x,north,south}=schoolGatehouses;
  for(const t of items){
    if(t.k>2 || Math.abs(t.x-x)>3)continue;
    if(Math.abs(t.z-north)<=3.3)t.z-=7;
    else if(Math.abs(t.z-south)<=3.3)t.z+=7;
  }
}

// The gym's track-facing elevation. Keep the original hall, vault and wings.
// The piers stand proud of the inherited floor ledges and shade the glazing.
function gymFront(){
  const f=face(300,-398,0,-1,30);
  if(!f||Math.abs(f.L-69.6)>.1||Math.abs(f.z+397.52)>.1)return;
  const {x,lo,top}=f,z=f.z+.12,left=x-f.L/2;
  const ivory='#f3f0e7',limestone='#d9cdb6',shade='#bdb39e',frame='#425959';
  const step=(f.L-1.24)/9,low=Math.min(lo-1,ground(x,z)-.48);
  const block=(u,y,d,w,h,depth,c,m='plain')=>box(m,u,y,z-d,w,h,depth,c);
  block(x,low,.22,f.L,top-low-.54,.58,limestone);
  block(x,low,.38,f.L,lo-low+.16,.52,shade);
  for(let i=0;i<=9;i++){
    const u=left+.62+step*i;
    block(u,low,.84,1.24,top-low-.42,1.5,limestone);
    block(u,low,1.59,.95,top-low-.52,.18,ivory);
    block(u,low,1.03,1.36,lo-low+.31,1.48,'#cac3b3');
    block(u,top-1.12,.99,1.5,.38,1.64,ivory);
    if(i===9)continue;
    const cx=u+step/2,w=step-1.58,glass=buf('foyer',cx,z);
    for(let j=0;j<4;j++){
      const y=lo+j*3.6;
      block(cx,y+.15,.57,w+.13,3.42,.18,frame,'metal');
      block(cx,y+.05,.79,w+.34,.23,.6,ivory);
      block(cx,y+3.07,.7,w+.3,.54,.25,'#9daba3','metal');
      block(cx,y+3.47,.89,w+.34,.092,.51,limestone);
      for(let k=0;k<4;k++){
        const a=cx-w/2+k*w/4,b=a+w/4;
        const tint=(i+j*2+k)%5===0?[.63,.81,.82]:[.86,.98,1];
        glass.quad([b,y+.32,z-.68],[a,y+.32,z-.68],[a,y+3.04,z-.68],[b,y+3.04,z-.68],
          [0,0,-1],[[0,0],[1,0],[1,1],[0,1]],tint);
        if(k)block(a,y+.28,.72,.075,2.79,.14,frame,'metal');
      }
      block(cx,y+2.49,.72,w,.072,.14,frame,'metal');
    }
  }
  // Stepped fascia and a thin projecting lip over a continuous shadow line.
  block(x,top-1,.83,f.L+.27,.42,1.75,shade);
  block(x,top-.67,1.05,f.L+.72,.55,2.25,ivory);
  block(x,top-.17,1.19,f.L+1.05,.16,2.52,limestone);
  block(x,top-.02,1.24,f.L+1.42,.41,2.68,ivory);
  block(x,top-2.91,1.23,step+.3,2.03,1.02,ivory);
  sign(['体育馆','GYMNASIUM'],x,top-1.91,z-1.77,f.ry,step-.32,1.89,{fg:'#1d3f8f',glow:.3});
  // The twin ducts emerge on the narrow service strip in front of the vault.
  for(const u of [x-3.1,x+3.1]){
    box('plain',u,top-.97,-395.34,2.14,1.44,2.08,limestone);
    box('white',u,top+.45,-395.34,1.5,3.31,1.46,ivory);
    box('metal',u,top+3.76,-395.34,1.48,.86,1.44,'#45504d');
    for(let j=0;j<4;j++)box('metal',u,top+3.84+.19*j,-395.34,1.61,.065,1.57,'#acb2a9');
    box('plain',u,top+4.62,-395.34,1.89,.19,1.82,ivory);
  }
  solid(x,z-.88,f.L,1.76);
}

// Both profiles use the same theatre outline and the same three-step
// entrances to the oval. Dormitory bays reference numbered survey edges.
// Restore that winding after checking the exported ring in compact mode.
function schoolGarden(site){
  const block=i=>tops.find(t=>t.academy===i);
  const theatre=block(5777);
  if(theatre)makeAcademyTheatre(site,theatre);
  for(const i of [765,766]){
    let t=block(i);
    if(!t)continue;
    if(site.compact){
      if(!academyBlock(t,W.D))continue;
      t={...t,p:W.pts(W.D.buildings[i][4])};
    }
    if(!site.compact||site.mats.tile)makeDormRoofs(site,t);
    makeDormFacades(site,t);
  }
}

function cliffordSchool(site,sports){
  site={...site,canopyLamps};
  academyEntrance(site,schoolGatehouses);
  const {north,south,depth}=schoolGatehouses;
  // The concertina gate and two short returns join these runs.
  if(gardenGates(W.roads)){
    if(schoolVerge(W.roads)){
      fence([[250.5,-402],[250.5,-393]]);
      fence([[250.5,-325],[250.5,-321]]);
      fence([[250.5,north-depth/2],[250.5,-197]]);
      fence([[250.5,-265],[250.5,-296]]);
    }else{
      fence([[250.5,-402],[250.5,-321]]);
      fence([[250.5,north-depth/2],[250.5,-296]]);
    }
  }else fence([[250.5,-402],[250.5,north-depth/2]]);
  if(schoolVerge(W.roads)){
    fence([[250.5,south+depth/2],[250.5,-107]]);
    fence([[250.5,68],[250.5,56]]);
    fence([[250.5,-43],[250.5,-50]]);
  }else fence([[250.5,south+depth/2],[250.5,68]]);
  let northEnd=-592;
  for(const [a,b] of garageOpenings){
    fence([[250.5,northEnd],[250.5,a]],2.4);
    northEnd=b;
  }
  fence([[250.5,northEnd],[250.5,-402]],2.4);
  const academy=W.D.academy;
  // The return stops at the north wall of the shop. The south wall,
  // gate and railings are shared with compact in dorm-gate.js.
  if(academy){
    // Return behind the court gatehouse. The ironwork between the two returns is in courtEdge.
    fence([[398.08,-563.5],[398.5,-400],[398.5,-388],[405,-388]],2.2);
    const tail=dormFront(W.roads)?[[398.5,42.8]]:[[398.5,70],[252,70]];
    fence([[405,-325.6],[398.5,-325.6],...tail],2.2);
  }else fence([[398.08,-563.5],[398.5,-400],[398.5,70],[252,70]],2.2);
  if(academy){
    const block=i=>tops.find(t=>t.academy===i);
    makeAcademyHall(site);
    makeInternationalWing(site,block(5774));
    makeTeachingWing(site,block(5775));
    upperCourt(site,block(5776));
    makeLowerCourt(site,block(767));
    lakeItems.push(...makeRearWalk(site,block(767)));
    makeKindergarten(site);
    schoolGarden(site);
    lakeItems.push(...makeAcademyPlaza(site),...makeSchoolPool(site),...makeDormCourt(site));
    academyWest(site);
  }else{
  // cross plaza, drop-off, curved colonnades
  patch(254,-181,331,-127,10,(g,w,d)=>{const X=53,Y=27;g.fillStyle='#c9b99c';g.beginPath();g.arc(X,Y,23.5,0,7);g.fill();g.fillRect(24,Y-4,30,8);g.fillStyle='#7f8a8c';g.beginPath();g.ellipse(13,Y,14,24,0,0,7);g.fill();g.fillStyle='#4e7434';g.beginPath();g.ellipse(15,Y,3.4,12,0,0,7);g.fill();g.fillStyle='#58803a';for(let i=0;i<4;i++){g.beginPath();g.moveTo(X,Y);g.arc(X,Y,19,i*PI/2+.16,(i+1)*PI/2-.16);g.fill()}g.fillStyle='#d8c9ab';g.beginPath();g.arc(X,Y,5.2,0,7);g.fill();g.fillStyle='#5d8a35';g.beginPath();g.arc(X,Y,3,0,7);g.fill();g.strokeStyle='rgba(90,75,55,.25)';g.lineWidth=.05;for(let i=0;i<w;i+=1.2){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}g.globalCompositeOperation='source-atop';speck(g,w,d,7000,.05)});
  const arc=(a0,a1,R=24.6)=>Array.from({length:9},(_,i)=>{const a=a0+(a1-a0)*i/8;return[307+Math.cos(a)*R,-154+Math.sin(a)*R]});colonnade(arc(-2.5,-.62));colonnade(arc(.62,2.5));fountain(307,-154,2.8,2);
  }
  // roofs seen from the air: cream hall roof, white tent, blue play deck, pool
  const top=(X,Z)=>Math.max(...tops.filter(t=>t.p.length&&inside(t.p,X,Z)).map(t=>t.top),ground(X,Z)+9);
  if(!academy){
  // sports hall: low cream vault between brown corner towers, terrace, curved glass canopy over the entrance
  {const h=top(300,-375);const g=new T.CylinderGeometry(70,70,50,20,1,true,-.262,.524).rotateX(PI/2).rotateY(PI/2);g.translate(0,-70*Math.cos(.262),0);put('white',g,at(300,h+.15,-376,PI/2),'#efe4c8');for(const x of[275,325])box('white',x,h-.3,-376,.3,2.6,36,'#e6dbc0');for(let i=1;i<10;i++)box('white',275+i*5,h-.2,-376,.12,2.45,30,'#d9cfb4');
    for(const[x,z,w,d]of[[270.8,-391.5,11.6,11.8],[328.4,-391.5,12.4,11.8],[270.8,-356.5,11.6,11.8]]){box('plain',x,h-.6,z,w,3.4,d,'#8c8378');box('plain',x,h+2.7,z,w+.8,.3,d+.8,'#a1978a')}box('white',294.3,h-.2,-354,6,1.6,5,WH);
    for(const x of[279,328]){const t=top(300,-333);box('plain',x,t-.6,-333.5,11,3.2,11,'#8f867a');box('plain',x,t+2.6,-333.5,11.8,.3,11.8,'#a1978a')}
    const y=ground(304,-318)+.05,n=16;let p=null;for(let i=0;i<=n;i++){const t=i/n,x=282+t*48,z=-326.6+13.6*Math.sin(PI*t)**.6;if(p){beam('white',V(p[0],y+5.2,p[1]),V(x,y+5.2,z),.5,.7,WH);const Q=buf('glass',x,z),c=[[p[0],y+5.4,-326.6],[x,y+5.4,-326.6],[x,y+5.4,z],[p[0],y+5.4,p[1]]];if(z>-326)Q.quad(...c,[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.75,.9,.95])}if(i%2===0&&z>-324){cyl('white',x,y-.3,z-.3,.24,5.5,WH,12);solid(x,z-.3,.5,.5)}p=[x,z]}}
  }
  if(!academy){
  // teaching block: rooftop drum, stair heads along both wings, green court in the yard
  {const h=top(293,-215);cyl('plain',307.3,h-.5,-272.5,6.2,3.6,'#8b857b',28);cyl('white',307.3,h+3.1,-272.5,6.6,.35,WH,28);for(const x of[291.8,321.5])for(let i=0;i<5;i++){box('plain',x,h-.5,-260+i*10,8,2.9,7.6,'#a39d92');box('plain',x,h+2.4,-260+i*10,8.6,.22,8.2,'#b0a99c')}box('plain',307.2,h-.5,-209,9.5,1.6,34,'#99938a');
    patch(296.9,-253.7,317.3,-227.3,12,(g,w,d)=>{g.fillStyle='#b9ada0';g.fillRect(0,0,w,d);g.fillStyle='#b8574a';g.fillRect(.4,.4,15,21);g.fillStyle='#2f6b55';g.fillRect(1.6,4,6,14);g.fillRect(8.6,4,6,14);g.strokeStyle='#eee';g.lineWidth=.08;g.strokeRect(1.6,4,6,14);g.strokeRect(8.6,4,6,14);speck(g,w,d,1500,.05)})}
  }
  // library and hall block round its open yard
  {const h=top(345,-300);if(!academy)for(const x of[344.5,390.5])for(const z of[-330,-286]){box('plain',x,h-.5,z,11.6,1.9,11.4,'#8d4f3d');box('plain',x,h+1.4,z,12.2,.2,12,'#a8604b')}patch(353.3,-321.7,378.7,-293.3,10,(g,w,d)=>{g.fillStyle='#cbbf9f';g.fillRect(0,0,w,d);g.strokeStyle='rgba(90,75,55,.3)';g.lineWidth=.06;for(let i=0;i<w;i+=1.5){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.moveTo(0,i*1.2);g.lineTo(w,i*1.2);g.stroke()}speck(g,w,d,2500,.05)})}
  // The centre of the surveyed roof follows the CA skyline in academy-plaza.
  {const h=top(350,-157);if(!academy){box('white',362,h-.4,-189.6,33,.5,8.6,'#f1ece0');box('white',354,h-.1,-156,13,1.5,14,'#d8cfbe');box('white',334.5,ground(334,-157)+4.2,-157,9.5,.5,15,WH);for(const z of[-163.5,-150.5]){cyl('white',330.6,ground(331,z)-.3,z,.26,4.6,WH,12);solid(330.6,z,.6,.6)}}for(const[x,z]of[[350,-175],[351,-138],[374,-160]]){if(academy&&x===374)continue;box('plain',x,h-.5,z,9,2.6,6,'#9b958b');box('plain',x,h+2.1,z,9.6,.2,6.6,'#aaa498')}}
  // forecourt, pool deck, dark covered court, coach shelter
  const slab=(x0,z0,x1,z1,c,k=.05)=>patch(x0,z0,x1,z1,8,(g,w,d)=>{g.fillStyle=c;g.fillRect(0,0,w,d);g.strokeStyle='rgba(80,65,45,.22)';g.lineWidth=.05;for(let i=0;i<w;i+=1.5){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}for(let i=0;i<d;i+=1.5){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}speck(g,w,d,w*d*3|0,k)},.045);
  if(!academy){
    slab(281,-326,331,-309,'#d3c5a6');
    slab(341.5,-268.5,389,-200.5,'#dccfae');
  }
  slab(271,-405,398,-398.5,'#cbbd9d');
  // School footage shows open sky here. The mapped approach and bay
  // markings beside the volleyball courts are in academy-hall.js.
  if(!academy){
    slab(358,-402.5,400,-388.6,'#2c3834');{const y=ground(379,-395.5);for(let i=0;i<=6;i++)for(const z of[-402,-389]){cyl('metal',358.5+i*6.8,y-.2,z,.11,6.4,'#8f9a9c',8);solid(358.5+i*6.8,z,.3,.3)}box('white',379,y+6.1,-395.5,43,.16,14.6,'#3b4743');box('white',379,y+6,-402.7,43.4,.4,.2,WH);box('white',379,y+6,-388.3,43.4,.4,.2,WH)}
  }
  {const y=ground(256.6,-157),z=-157.5;for(const o of[-16,-8,0,8,16]){if(Math.abs(z+o+157)<8.5)continue;cyl('white',258.4,y-.2,z+o,.14,2.95,WH,10);solid(258.4,z+o,.3,.3)}for(const s of[-1,1])box('white',257.6,y+2.7,z+s*13.2,4.6,.16,9.4,[.95,.95,.92])}
  {const h=top(285,-45);pyr('white',307.5,h+1.2,-43,31,6.5,[.97,.97,.97],0,27);for(const a of[-1,1])for(const b of[-1,1])cyl('white',307.5+a*14,h-.4,-43+b*12,.2,2,WH,8)}
  if(!academy){const h=top(352,-60);box('white',352.5,h-.6,-44.5,21,.7,25,'#243f9a');for(let i=0;i<7;i++)box('white',345+i*2.4,h+.1,-47+(i%3)*2.6,1.4,.5+i%3*.5,1.4,['#e07a24','#e9c02f','#d8432b'][i%3])}
  if(!academy){
  pool(346,-262,370.5,-210,8);for(const[x,z]of[[374,-264],[343.4,-205],[373.4,-205]]){const y=ground(x,z);cyl('white',x,y,z,.07,2.4,WH,8);put('white',new T.ConeGeometry(1.7,.7,8,1,true),at(x,y+2.6,z),'#2f6fb0')}
  gymFront();
  }
  if(sports.size)return;
  // Elevated pitch and its fixtures share a level surface over the garage.
  const deck=schoolDeckHeight(ground),charcoal='#22262b';
  for(let i=0;i<5;i++)box('plain',256.85-i*.75,deck-.05,-490,.78,.44+i*.37,118,i%2?'#d9d5cb':'#c9c4b8');
  for(const z of [-560,-420])for(const X of [256.5,354.5]){
    cyl('metal',X,deck-.04,z,.2,18,charcoal,10,.105);
    box('metal',X,deck+16.75,z,.28,1.54,3.46,charcoal);
    for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
      const face=X<300?1:-1;
      box('metal',X+face*.145,deck+16.89+j*.68,z+i*.66,.19,.55,.54,charcoal);
      box('white',X+face*.25,deck+16.93+j*.68,z+i*.66,.045,.47,.46,'#d9d9cd');
    }
  }
  // The dark scoreboard faces east over the running lanes.
  for(const z of [-495.7,-487.3])box('metal',252.8,deck-.05,z,.33,5.2,.41,charcoal);
  box('metal',252.91,deck+4.76,-491.5,.64,6.4,12.4,charcoal);
  box('white',253.25,deck+4.96,-491.5,.065,6,12,'#111417');
  for(let j=0;j<7;j++)box('metal',252.55,deck+4.79,-497.35+j*1.95,.12,6.3,.086,'#394147');
}
function estateSchool(){let f=face(-628,-78,0,1,40);f&&sign('祈福新村学校',f.x,f.top-1.7,f.z,f.ry,16,2.2,{fg:'#b3202c',glow:.6});f=face(-646,-20,1,0,40);f&&sign('祈福新村学校',f.x,f.top-1.4,f.z,f.ry,12,1.7,{fg:'#b3202c',glow:.6});f=face(-688,0,0,-1,20);f&&sign('博学 笃行 明德 尚美'.slice(0,0)||'CLIFFORD ESTATES SCHOOL',f.x,f.top-1.6,f.z,f.ry,20,1.5,{fg:'#1d3f8f',serif:true});
  patch(-702,-56,-674,-26,10,(g,w,d)=>{const X=w/2,Y=d/2;g.fillStyle='#c9b99c';g.beginPath();g.ellipse(X,Y,13.6,14.6,0,0,7);g.fill();g.fillStyle='#557b36';for(let i=0;i<6;i++){g.beginPath();g.moveTo(X,Y);g.ellipse(X,Y,11,12,0,i*PI/3+.12,(i+1)*PI/3-.12);g.fill()}g.fillStyle='#b98a7a';g.beginPath();g.arc(X,Y,4,0,7);g.fill();g.globalCompositeOperation='source-atop';speck(g,w,d,2500,.06)});
  {const T1=(x,z)=>tops.filter(t=>inside(t.p,x,z)).map(t=>t.top)[0]??ground(x,z)+12;let h=T1(-640,-95);box('white',-635,h-.7,-95.5,39,1.1,30,'#f4ecd6');for(let i=0;i<8;i++)box('white',-652+i*4.9,h+.4,-95.5,.14,.12,30,'#d8ceb2');h=T1(-608,-95);box('glass',-608.5,h-.4,-95,9,.9,19,[.8,.9,.95]);h=T1(-664,-40);for(const[x,z,w,d]of[[-630.5,-43,6,4],[-662,-57,8,8],[-631,-57,8,8]]){box('plain',x,h-.5,z,w,2.6,d,'#8f887d');box('plain',x,h+2.1,z,w+.5,.2,d+.5,'#a1998d')}box('white',-645,h-.6,-18.4,34,.9,5,'#efe6cf');
    patch(-658.8,-52.8,-634.2,-31.2,10,(g,w,d)=>{g.fillStyle='#b77a66';g.fillRect(0,0,w,d);g.fillStyle='#d8c8b0';g.fillRect(0,d*.4,8,d*.3);g.strokeStyle='rgba(60,40,30,.25)';g.lineWidth=.05;for(let i=0;i<w;i+=1.2){g.beginPath();g.moveTo(i,0);g.lineTo(i,d);g.stroke()}speck(g,w,d,2000,.05)});
    h=T1(-700,0);for(const[x,z,w,d]of[[-662,-7,7,11],[-694,-10,18,5]]){box('plain',x,h-.5,z,w,2.8,d,'#98918a')}for(const z of[13,-12.6])box('white',-688,h-.6,z,60,1,2.2,'#efe6cf');h=T1(-690,50);for(const[x,z,w,d]of[[-692,33,8,9],[-690,50,9,8]]){box('plain',x,h-.5,z,w,2.6,d,'#98918a')}box('white',-688,h-.6,55.6,78,1,2.4,'#efe6cf')}
  patch(-600,-117,-577,-103,10,(g,w,d)=>{g.fillStyle='#3f7fa0';g.beginPath();g.roundRect(0,0,w,d,5);g.fill();g.fillStyle='#3c9a7c';g.beginPath();g.arc(9,6,4,0,7);g.fill();g.fillStyle='#d9b84a';g.beginPath();g.arc(15,9,2.2,0,7);g.fill();g.globalCompositeOperation='source-atop';speck(g,w,d,900,.05)});
  colonnade([[-655,-64],[-655,-90]]);colonnade([[-690,15],[-690,28]]);fence([[-500,-118],[-500,68]],2.2);fence([[-762,-121],[-502,-121]],2.2);fence([[-762,68],[-502,68]],2.2)}
// ---------- hospital
// The long north face and its two recessed wings. The 2017 plan gives
// the levels, the spacing of piers and lights follows the 2023 photograph.
function hospitalFront(tower,site){
  const {buf,box,sign}=site;
  const {p,top,lo,floors,podium}=tower,step=(top-lo-1)/floors;
  const white=lin('#fffdf5'),red=lin('#aa291c'),shadow=lin('#344750');
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z);
    if(L<10||u>x||Math.abs(z-v)>1||z>-710)continue;
    const centre=L>50,dx=(u-x)/L,dz=(v-z)/L,angle=Math.atan2(-dz,dx);
    const point=(s,y,d)=>[x+dx*s-dz*d,y,z+dz*s+dx*d];
    // Local y denotes a centre. The shared landmark box takes a bottom.
    const block=(s,y,d,w,h,depth,c)=>box('plain',...point(s,y-h/2,d),w,h,depth,c,angle);
    const glass=buf('hosp',x,z);
    function light(s,y,width,height,seed){
      // Sample a single framed opening in the hospital atlas, retaining
      // its night lighting and the parallax view through the glazing.
      const a=s-width/2,b=s+width/2,h=y+height;
      glass.quad(point(a,y,.34),point(b,y,.34),point(b,h,.34),point(a,h,.34),
        [-dz,0,dx],[[18,846],[114,846],[114,970],[18,970]].map(([a,b])=>[a/1024,b/1024]),
        [.82,.89,.95],seed);
    }
    const belt=lo+podium*step;
    block(L/2,(top+lo)/2,.12,L,top-lo,.36,white);
    // Alternating pairs of high openings on the podium frame the entry.
    const bays=centre?13:3,span=L/bays;
    for(let q=0;q<bays;q++){
      const s=(q+.5)*span,r=span*.35;
      if(centre&&Math.abs(s-L/2)<11)continue;
      for(let j=0;j<2;j++){
        const y=lo+step*3*j+.6,h=step*3-r-1.5;
        if(mats.clinicHall){
          const doors=buf('clinicHall',x,z);
          for(let floor=0;floor<2;floor++){
            const a=y+floor*h/2,b=a+h/2;
            doors.quad(point(s-r,a,.446),point(s+r,a,.446),point(s+r,b,.446),point(s-r,b,.446),
              [-dz,0,dx],[[0,0],[1,0],[1,1],[0,1]],[.61,.84,.91]);
          }
        }else block(s,y+h/2,.38,2*r,h,.13,shadow);
        if(!hospitalFanlight(site,point,s,y+h,r,x,z,[-dz,0,dx]))
          put('white',new T.CircleGeometry(r,20,0,PI),at(...point(s,y+h,.45),angle),shadow);
        for(const offset of [-.35,.35])block(s+offset*r,y+h/2,.47,.1,h,.08,white);
        for(const dy of [step,step*2])block(s,y+dy,.46,2*r,.23,.09,white);
      }
    }
    block(L/2,belt,.5,L+.6,.64,1.4,white);
    block(L/2,belt+.48,.44,L+.7,.36,1.6,red);
    if(centre){
      if(W.D.hospitalNorth)makeHospitalEast(site,tower);
      else{
        // A recessed glazed lobby with a fanlight over the entrance canopy.
        const mid=L/2,spring=lo+9;
        block(mid,lo+4.5,.38,15,9,.14,shadow);
        put('white',new T.CircleGeometry(7.5,28,0,PI),at(...point(mid,spring,.45),angle),shadow);
        for(let q=-5;q<=5;q++){
          const dx=q*1.3,h=9+Math.sqrt(7.5**2-dx**2);
          block(mid+dx,lo+h/2,.5,.13,h,.16,white);
        }
        for(const dy of [3.4,8.9,12.3])block(mid,lo+dy,.5,dy>9?13.4:15,.2,.18,white);
        for(const side of [-1,1])block(mid+side*8.4,lo+step*3,.44,1.15,step*6,.7,white);
        sign('祈 福 医 院',...point(mid,belt-3.2,.56),angle,14,3.4,{fg:'#14647b',glow:.36});
      }
      const columns=14,w=L/columns;
      for(let q=0;q<columns;q++)for(let f=podium;f<floors-1;f++){
        const s=w*(q+.5),y=lo+step*f+.68;
        light(s,y,w-.68,step-1.04,wallSeed(919,q,f));
      }
      for(const q of [0,3,11,14]){
        const s=Math.max(.6,Math.min(L-.6,q*w));
        block(s,(top+belt)/2,.52,1.14,top-belt,.76,white);
        block(s,top-1,.66,1.65,.65,1,white);
      }
      const cap=8*w;
      block(L/2,top-1.66,.68,cap,5.3,1.2,white);
      block(L/2,top+.91,-.42,cap+1,.78,4.2,red);
      block(L/2,top-4.2,.74,cap+.6,.35,1.48,white);
      sign('祈 福      医 院',...point(L/2,top-1.61,1.32),angle,cap,5.1,{
        fg:'#172d37',glow:.48,fill:.86,draw:(g,w,h)=>{
          const s=h*.38;
          g.translate(w/2,h/2);
          g.fillStyle='#079acf';g.beginPath();g.roundRect(-s,-s,2*s,2*s,s*.22);g.fill();
          g.fillStyle='#fff';g.fillRect(-s*.24,-s*.82,s*.48,s*1.64);
          g.fillRect(-s*.82,-s*.24,s*1.64,s*.48);
        }});
      for(const side of [-1,1])sign(side<0?'CLIFFORD':'HOSPITAL',
        ...point(L/2+side*w*5.5,top-2.65,.48),angle,w*2.55,2.42,{fg:'#22333a',glow:.35});
    }else{
      for(const s of [L*.27,L*.72]){
        block(s,(top+belt)/2,.32,1.85,top-belt-2,.13,shadow);
        for(let f=podium+1;f<floors;f++)block(s,lo+f*step,.45,2,.2,.16,white);
      }
    }
    for(const y of [belt+step*2,top-step*3]){
      block(L/2,y,.44,L+.6,.52,1.5,white);
    }
    block(L/2,top-.65,.38,L+.5,.45,1.52,white);
  }
}
function hospital(site){
  const {sign}=site;
  const north=W.D.hospitalNorth;
  if(north){
    lakeItems.push(...makeHospitalCourts(site));
    if(site.compact){
      const [hall,g]=site.cv(192,384);
      g.scale(.75,.75);
      lobbyLight(g);
      mats.clinicHall=mats.foyer.clone();
      mats.clinicHall.emissive.set(0xffefd6);
      mats.clinicHall.emissiveMap=tx(hall);
      mats.clinicHall.emissiveIntensity=0;
      night.push([mats.clinicHall,.64]);
    }else mats.clinicHall=mats.lobbyGlass;
    lakeItems.push(...makeHospitalSouth(site));
    site=litHospital(site);
    makeHospitalWest(site);
  }
  const tower=tops.find(t=>t.podium===6&&t.name==='二号楼');
  if(tower)hospitalFront(tower,site);
  if(north&&tower){hospitalAvenue(site,tower);hospitalConnection(site,tower);lakeItems.push(...hospitalEntries(site),...hospitalRound(site))}
  const teal='#0b8a86',cross=(g,w,h)=>{g.fillStyle='#0b8a86';const s=h*.3,x=w*.5,y=h*.5;g.fillRect(x-s*.36,y-s,s*.72,s*2);g.fillRect(x-s,y-s*.36,s*2,s*.72)};
  for(const[x,z,dx,dz,w]of[...(north?[]:[[-376,-734,0,-1,26]]),...(tower?[]:[[-240,-725,0,-1,24],[-240,-641,0,1,24]]),...(north?[]:[[-376,-700,0,1,24]])]){const f=face(x,z,dx,dz,26);if(!f)continue;const y=f.top-4;sign('祈福    医院',f.x+f.nx*.7,y,f.z+f.nz*.7,f.ry,w*1.25,5.4,{fg:teal,glow:1.6,draw:cross})}
  if(!north)for(const[x,z,dx]of[[-292,-690,-1],[-191,-690,1]]){const f=face(x,z,dx,0,40);f&&sign([...'祈福医院'],f.x+f.nx*.6,f.top-14,f.z+f.nz*.6,f.ry,3.6,15,{fg:teal,glow:1.4})}
  if(!north)for(const[x,z]of[[-376,-761],[-240,-725]]){const f=face(x,z,0,-1,45);if(!f)continue;const y=ground(f.x,f.z-7),X=f.x,Z=f.z-4.5;if(roadGap(X,Z)<4)continue;box('white',X,y+5,Z,22,.8,9,WH);box('white',X,y+5.8,Z,23,.3,10,lin('#b55a38'));for(const i of[-9.6,-3.4,3.4,9.6]){cyl('white',X+i,y-.3,Z-3.6,.42,5.4,WH,16);solid(X+i,Z-3.6,.8,.8)}sign('CLIFFORD HOSPITAL',X,y+5.42,Z-4.52,PI,15,.75,{fg:teal,serif:true,glow:1});if(tower&&x===-240)continue;for(let i=0;i<9;i++){const q=(i-4)*4.6;if(Math.abs(q)<3)continue;put('glass',new T.CircleGeometry(1.4,16,0,PI),at(X+q,y+10.6,f.z-.1,PI),[.8,.95,1]);box('glass',X+q,y+7.3,f.z-.06,2.8,3.3,.06,[.8,.95,1])}}
  if(!north){const fz=-776;if(roadGap(-376,fz)>7)fountain(-376,fz,6,2);if(roadGap(-240,-760)>9){hedge(-240,-760,7,0,2*PI,.7,.9);cyl('plain',-240,ground(-240,-760)-.2,-760,1,1.8,'#d9d3c6',16);cyl('plain',-240,ground(-240,-760)+1.6,-760,.42,2.4,'#f2f0ea',12,.24);ball('plain',-240,ground(-240,-760)+4.3,-760,.34,'#f2f0ea')}
  }
  if(north)makeHospitalJunction(site);
  else for(const[x,z]of[[-176,-833],[-113,-848]]){const y=ground(x,z);cyl('white',x,y,z,.22,7,WH,10);put('white',new T.ConeGeometry(8,2.6,24,1,true),at(x,y+6.4,z),[.97,.97,.95]);if(roadGap(x,z)>.5)solid(x,z,.5,.5)}}
// ---------- hotel, offices, Clifford Wonderland, traffic centre
const RB=['#d8322b','#ee8a1e','#f2cf2b','#3aa648','#2b7fc9','#6b3fa0'];
export const SHOPS=[];/* zebra crossings: x, z */export const CROSS=[];/* bushes that belong to beds, hedges and pots: x, z, y, size, tint */export const PLANTS=[];
// the big building site west of the workshops: hoardings all along the road
function hoarding(P){for(let k=1;k<P.length;k++){const[a,b]=P[k-1],[c,d]=P[k],L=Math.hypot(c-a,d-b),n=Math.round(L/3),ry=Math.atan2(b-d,c-a);for(let i=0;i<n;i++){const t=(i+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;if(roadGap(x,z)<.8)continue;const y=ground(x,z);box('plain',x,y-.4,z,L/n-.03,2.7,.05,i%6<4?'#e9ecea':'#2f7d6b',ry);box('plain',x,y+2.3,z,L/n,.1,.09,'#2f7d6b',ry);box('plain',x,y-.3,z,L/n,.55,.2,'#b7b3a8',ry)}walls.push([a,b,c,d])}}
function northernApproaches(site){
  if(W.D.mingjia)lakeItems.push(...makeYaofu(site));
  if(W.D.aqu&&W.D.bqu)lakeItems.push(...fulinRoad(site));
  if(W.D.aqu&&W.D.bqu)lakeItems.push(...nineteenthGarden({...site,water}));
  if(W.D.aqu&&W.D.bqu)lakeItems.push(...fuhuaPool({...site,water}));
  if(W.D.aqu&&W.D.bqu)eastPortals(site);
  if(W.D.cqu)lakeItems.push(...cquAvenue(site),...cquLinks({...site,put,at,canopyLamps}));
  if(W.D.cqu)lakeItems.push(...fuyinRoad(site));
  if(W.D.cqu&&W.D.bqu)fuhuaFronts(site);
  lakeItems.push(...wonderlandLetters({...site,put}));
  if(W.fuhuaJunction){
    fuhuaPaving(site,true);
    crossingPaving(site);
    junctionSignals(site,W.fuhuaJunction);
    lakeItems.push(...fuhuaVerge({...site,canopyLamps}),...junctionEdges(site));
  }
  if(W.D.waterClub)lakeItems.push(...clubNorthPlanting(ground));
  const hotel=tops.find(t=>t.name==='祈福酒店');
  if(hotel && W.D.buildings.some(isCliffordHotel)){
    hotelFront(hotel,site.compact?{...site,buf:(name,x,z)=>buf(name==='hi'?'foyer':name,x,z)}:site);
    // Meet the east lobby and the raised sidewalk without crossing the kerb.
    const apron=site.patch(742.6,-954.6,752,-944.4,28,(g,w,d)=>{
      g.fillStyle='#beb7a8';g.fillRect(0,0,w,d);
      g.strokeStyle='#918d83';g.lineWidth=.032;
      for(let x=0;x<w;x+=.95)for(let z=0;z<d;z+=.6)g.strokeRect(x,z,.95,.6);
      g.fillStyle='#5c6866';
      for(const z of [.32,d-.53])g.fillRect(0,z,w,.21);
      speck(g,w,d,1800,.065);
    },.065);
    const positions=apron.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      const t=(positions.getX(i)-742.6)/9.4;
      positions.setY(i,positions.getY(i)+t*(W.roadY(6)+.11-.065));
    }
    apron.geometry.computeVertexNormals();
  }

  if(W.D.oldYard){
    makeYardApron(site);
    lakeItems.push(...makeYardPlatforms(site));
    makeYardLink(site);
  }
  const office=tops.find(t=>site.compact?isOffice(t,W.D):t.office);
  if(office){
    const greenery=[...makeOfficeTower(site,office),...makeOfficeGardens(site,office)];
    lakeItems.push(...(site.compact?greenery.filter((t,i)=>t.k!==2||i%2===0):greenery));
    conventionKerb(site);
    officeBank(site,office.lo);
    makeOfficeLink(site,office.lo);
    makeOfficeFountain(site,698,-969,ground(698,-969)+.08,Math.PI/2);
  }else if(!site.compact)for(const[x,z,d]of[[660,-934,1],[660,-988,-1]]){const f=face(x,z,0,d,24);f&&sign('祈福集团 CLIFFORD',f.x+f.nx*.3,f.top-3,f.z+f.nz*.3,f.ry,Math.min(26,f.L*.9),3,{fg:'#ffffff',glow:2})}
  const terminal=tops.find(t=>t.terminal);
  if(terminal){
    mats.stationGlass??=stationGlass(night);
    makeTransportSouth(site,terminal);
    if(!site.compact||isTerminal(terminal,W.D)){
      makeTransportNorth(site,terminal);
      makeTransportSides(site,terminal);
      makeTransportRoof(site);
    }
    if(W.roads[439]?.w===7.6)terminalApproach(site,lakeItems);
    if(W.roads[722]?.one===1&&W.roads[724]?.one===1){
      transportMedian(site,terminal);
      boardingPaint(site,terminal);
    }
  }
}
function northEast(site){hoarding([[925,-668],[1036,-624],[1052,-640],[1156,-832]]);
  if(W.D.mingwang){
    makeMingwangPodium(site);
    lakeItems.push(...mingwangBend(site));
  }
  if(W.D.eastWorks){makeEastWorks(site);worksCorner(site)}
  northernApproaches(site);
  // Fallback for data without the two fitted retail buildings on 福怡路.
  if(!W.D.fuyi)for(const[t,x,z,c]of[['钟福广场',-505.1,-690,'#b3201c'],['祈福名都',-508.4,-515,'#8a5a1e']]){if(W.D.mingdu&&t==='祈福名都')continue;const b=tops.find(q=>inside(q.p,x-3,z));if(b)sign(t,x+.5,b.top-1.1,z,PI/2,13,2.3,{fg:c,glow:1.8});
    // and a standing sign by the kerb, made up, where the trees do not hide it
    let X=x+9;while(X>x+2&&roadGap(X,z)<.75)X-=.25;const y=ground(X,z);box('metal',X,y-.3,z,1.02,4.5,.3,c);box('white',X,y-.2,z,1.3,.42,.6,'#b9b4aa');for(const s of[1,-1])sign([...t],X,y+2.35,z+s*.165,s>0?0:PI,.86,3.3,{bg:c,fg:'#fff',glow:1.5,fill:.8});solid(X,z,1.3,.6)}
  const centre=tops.find(t=>t.mall);
  if(centre){
    // The illuminated lattice sits in deep shade under the north towers.
    goldScreen();
    const retail={...site,canopyLamps,SHOPS,plants:PLANTS};
    lakeItems.push(...wonderlandFront(centre,retail));
    wonderlandWest(centre,retail);
    lakeItems.push(...wonderlandSouth(centre,retail));
    hongfuRoad(site);
    lakeItems.push(...hongfuGardens(site));
    if(!W.fuhuaJunction){
      fuhuaPaving(site);
      lakeItems.push(...fuhuaVerge({...site,canopyLamps}));
    }
    buildDeck(centre,tops.filter(t=>t.deck!=null),
      {box,buf,cyl,patchCanvas:cv,texture:tx,mats,plants:PLANTS,rng});
  }
  const suites=tops.find(t=>t.suites);
  if(suites&&W.D.suitesSite)lakeItems.push(...suitesShops(suites,site));
  if(suites)northPlaza(suites,{box,sign,buf,ground,patch,mats,night,solid,cyl,RB,cv,tx,plants:PLANTS});
  buildWonderlandBridges(tops,{ground,box,beam,V,solid,sign,blob,buf,lin});
}
// ---------- Shiguanglu, Guangzhou Metro Line 22. Exterior only.
// Contrast bands on the outside of the five glass bays. The colours and
// diamond motif are illustrative. Keep each piece between the steel posts.
export function metroGlassBands(batch,{point,angle,length},side){
  const u=side*3.64,base=ground(...point(0,0)),step=length/5;
  const normal=[side*Math.cos(angle),0,-side*Math.sin(angle)];
  const uv=[[0,0],[1,0],[1,1],[0,1]],red=lin('#db2537');
  const vertex=(v,h)=>{
    const [x,z]=point(u,v);
    return [x,h,z];
  };
  for(let i=0;i<5;i++){
    const a=-step*(i+1)+.12,b=-step*i-.12;
    // Step up with the slope behind A without covering the next crossbar.
    const h=Math.min(base+2.48,Math.max(base,ground(...point(u,(a+b)/2)))+1.57);
    const bar=(l,r,y,t,col)=>batch.quad(vertex(l,y),vertex(r,y),vertex(r,y+t),vertex(l,y+t),normal,uv,col);
    bar(a,b,h-.105,.035,WH);
    bar(a,b,h+.07,.035,WH);
    const pitch=(b-a)/5;
    let start=a;
    for(let j=0;j<5;j++){
      const v=a+pitch*(j+.5);
      bar(start,v-.09,h-.055,.11,red);
      start=v+.09;
      batch.quad(vertex(v-.068,h),vertex(v,h-.055),vertex(v+.068,h),vertex(v,h+.055),normal,uv,WH);
    }
    bar(start,b,h-.055,.11,red);
  }
}

function metro(compact=false){
  ensureClubGlass(mats);
  const glassBands=(portal,side)=>metroGlassBands(
    buf('metal',...portal.point(side*3.58,-portal.length/2)),portal,side);
  const env={box,beam,V,cyl,solid,sign,font:FONT,ground,mats,glassBands,compact,night};
  for(const portal of W.metroSite.portals){
    if(portal.ref==='B'){
      metroBeds({...W,box},portal,lakeItems);
      metroApproach({...env,lin,buf,terminal:tops.find(t=>t.terminal)},portal,lakeItems);
    }
    metroEntrance(env,portal);
    if(portal.ref==='A')metroAApproach({...env,lin,buf},portal);
    if(portal.ref==='C')metroCApproach({...env,lin,buf},portal);
  }
}
// ---------- the lake
function lake(wl=W.waters.find(w=>inside(w.o,300,600)),compact=false){
  if(!wl)return;
  const lv=wl.y;
  const site={ground,box,beam,V,buf,cyl,solid,mats,night,items:lakeItems};
  lakePromenade(site,lv);
  lakeRecreation({...site,hoop,compact,sign,rng,lin,put,at,inBld,roadGap,water,pool,walls,pavilion,hip,speck,patch},lv);
  if(yihuCorner(W.roads))yihuJunction({...site,sign,rng,lin});
  // a low stone edge all round the water, with a rail on the promenade side
  const E=wl.o;
  for(let i=0;i<E.length;i++){
    const a=E[i],b=E[(i+1)%E.length];
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)continue;
    beam('plain',V(a[0],lv+.12,a[1]),V(b[0],lv+.12,b[1]),.7,.7,'#a79f8c');
    if(a[0]>536&&a[1]>700&&a[1]<790)promenadeRail({...site,lin,roads:W.roads},a,b,lv,E);
  }
}
// small shapes used thousands of times: made once, then copied into the shared buffers
const GLOBE=new T.SphereGeometry(1,10,7),POT=new T.CylinderGeometry(1.3,1,1.85,8);
const stamp=(mat,o,x,y,z,s,c)=>{c=C(c);const b=W.details&&mat==='plain'?W.details.batch(mat,x,z,W.Buf):buf(mat,x,z),p=o.attributes.position.array,n=o.attributes.normal.array,u=o.attributes.uv.array,k=b.nv,I=o.index.array;for(let i=0;i<p.length/3;i++)b.v(x+p[i*3]*s,y+p[i*3+1]*s,z+p[i*3+2]*s,n[i*3],n[i*3+1],n[i*3+2],u[i*2]*s*2,u[i*2+1]*s*2,c[0],c[1],c[2]);for(let i=0;i<I.length;i+=3)b.tri(k+I[i],k+I[i+1],k+I[i+2])};
// front gardens of the terraces, as the streets really look: a white tiled wall between square piers, frosted glass or
// black railings on top, a gate with a small tiled roof, and a clipped hedge along the kerb
const HN=new Map();// house numbers run along each row
/* where neighbours stand and chat: x, z, way to face, kind, seed */export const GATES=[];
function yards(){W.D.yards.forEach(([a,b,f,s],i)=>{if(W.D.equ&&i>=2936&&i<3254||W.D.aqu&&i>=948&&i<1533||W.D.bqu&&i>=2313&&i<2887||W.D.cqu&&i>=1533&&i<2313||W.D.hujing&&i<948||replacedGardenYard(a,f))return;const r=rng(i*13+5),r2=rng(i*29+3),hk=Math.round(f/50)+','+s+','+(a>1400?1:0),no=(HN.get(hk)||0)+1;HN.set(hk,no);const ft=r2(),x0=a/10,x1=b/10,z0=f/10,z=z0+s*2.15,g=(x,q)=>ground(x,q),w=x1-x0,gw=1.5,gx=terraceGateX(x0,x1,r())-gw/2,old=x0>140,c=lin(['#efede6','#e6e3da','#f3f1ec','#dfdcd2'][r()*4|0]),cap=c.map(v=>v*.92);
  r(); // Preserve the seeded sequence for the remaining yard details.
  const B=buf('pave',x0,z0),V4=(X,Z)=>[X,g(X,Z)+.07,Z];for(const[p,q]of[[x0,(x0+x1)/2],[(x0+x1)/2,x1]])B.quad(V4(p,z0),V4(q,z0),V4(q,z),V4(p,z),[0,1,0],[[p*.4,z0*.4],[q*.4,z0*.4],[q*.4,z*.4],[p*.4,z*.4]],[.9,.9,.88]);
  const R=buf('rail',x0,z0),bk=[.018,.024,.026],rail=(xa,xb,y,h)=>{const u=(xb-xa)/1.04;R.quad([xa,y,z],[xb,y,z],[xb,y+h,z],[xa,y+h,z],[0,0,s],[[0,0],[u,0],[u,1],[0,1]],bk)};
  const pier=(X,h)=>{const y=g(X,z);box('plain',X,y-.3,z,.36,h+.3,.36,c);box('plain',X,y+h,z,.46,.09,.46,cap);return y+h+.09};
  // a flat picture facing the street (e=s) or the house (e=-s), from one of the two sheets
  const pic=(mat,xa,xb,y0,y1,Z,e,u0,u1,v0,v1,t=[1,1,1])=>{const A=e>0?xa:xb,C2=e>0?xb:xa;buf(mat,x0,z0).quad([A,y0,Z],[C2,y0,Z],[C2,y1,Z],[A,y1,Z],[0,0,e],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],t)},
    strip=(xa,xb,y,h,row,o)=>{const u=xa/4,U=u+(xb-xa)/4,v=(3-row)/4+.003,V=v+Math.min(1,h)/4-.006;for(const e of[s,-s])pic('fence',xa,xb,y,y+h,z+e*o,e,u,U,v,V)};
  const seg=(xa,xb)=>{const l=xb-xa;if(l<.5)return;const m=(xa+xb)/2,y=Math.min(g(xa,z),g(xb,z)),h=.82;box('plain',m,y-.3,z,l,h+.3,.18,c);box('plain',m,y+h,z,l,.06,.26,cap);
    if(ft<.2){strip(xa+.18,xb-.18,y+h+.06,.68,3,.02);box('metal',m,y+h+.74,z,l-.36,.035,.05,'#c4c9c9')}
    else if(ft<.34){strip(xa+.18,xb-.18,y+h+.06,.62,1,.06);box('plain',m,y+h+.68,z,l-.3,.07,.22,cap)}
    else if(ft<.48){strip(xa+.18,xb-.18,y,.84,0,.105);strip(xa+.18,xb-.18,y+.84,.62,0,.105);box('plain',m,y+1.44,z,l-.3,.08,.3,cap)}
    else if(ft<.6){strip(xa+.18,xb-.18,y+h+.08,.74,2,.025)}
    else{rail(xa+.18,xb-.18,y+h+.06,.8);if(ft>.84)for(let X=xa+.6;X<xb-.5;X+=.7+r2()*.5)PLANTS.push([X,z+(r2()-.5)*.3,y+h-.1+r2()*.35,.5+r2()*.4,ft>.9?[4.6,.55,4.2]:r2()<.5?[1,1.3,.7]:[4.6,.55,4.2]])}
    for(let X=xa+.5+r();X<xb-.4;X+=.9+r()*1.6)if(r()<.3){stamp('plain',POT,X,y+h+.18,z-s*.32,.13,'#a5583a');PLANTS.push([X,z-s*.32,y+h+.24,.36+r()*.16,r()<.25?[4.6,.4,2.9]:[.9+r()*.3,1.1+r()*.3,.8]])}};
  seg(x0,gx);seg(gx+gw,x1);const gy=pier(gx,old?1.75:2.15);pier(gx+gw,old?1.75:2.15);pier(x0+.05,1.55);
  if(old){if(r()<.45)for(const X of[gx,gx+gw]){box('metal',X,gy,z,.08,.08,.08,'#33383a');stamp('plain',GLOBE,X,gy+.17,z,.12,'#f7f5ee')}}
  else{box('plain',gx+gw/2,gy-.02,z,gw+.7,.34,.62,c);box('plain',gx+gw/2,gy+.32,z,gw+.95,.1,.85,cap)}
  const y=Math.max(g(gx,z),g(gx+gw,z));if(r()<.8){const t=r2(),G=.186;if(t<.5)rail(gx+.18,gx+gw-.18,y+.06,1.5);else for(const e of[s,-s]){const u=t<.78?.5:.75;pic('plate',gx+.18,gx+gw-.18,y+.05,y+1.62,z+e*.02,e,u+.002,u+.248,.002,.248)}
    if(t>.5&&r2()<.45){const X=gx+gw/2,Y=y+1.02,q=.27,Z=z+s*.03,P=[[X,Y-q],[X+s*q,Y],[X,Y+q],[X-s*q,Y]].map(([X,Y])=>[X,Y,Z]);buf('plate',x0,z0).quad(...P,[0,0,s],[[.252,.127],[.373,.127],[.373,.248],[.252,.248]],[1,1,1])}
    if(r2()<.2){const p=r2()<.5?0:2;for(const[X,j]of[[gx,s>0?1:0],[gx+gw,s>0?0:1]])pic('plate',X-.13,X+.13,g(X,z)+.22,g(X,z)+1.24,z+s*G,s,(p+j)/16,(p+j+1)/16,.001,.249)}
    if(r2()<.4){const X=gx+gw+.02,Y=g(X,z)+(1.3);box('metal',X,Y,z+s*.23,.27,.27,.1,'#3f6f58');pic('plate',X-.135,X+.135,Y,Y+.27,z+s*.283,s,.376,.499,.127,.249)}
    if(!old&&r2()<.4)for(const X of[gx,gx+gw]){const Y=g(X,z)+1.72;box('metal',X,Y,z+s*.24,.1,.2,.1,'#f6ecd2');box('metal',X,Y+.2,z+s*.24,.15,.03,.15,'#1f2426');box('metal',X,Y-.03,z+s*.22,.12,.03,.12,'#1f2426')}}
  // someone at the gate: two people talking, or one on the phone or just looking out
  {const q=rng(i*41+17),m=gx+gw/2,Z=z+s*.62;if(q()<.13&&!inBld(m,Z)){if(q()<.6)GATES.push([m-.4,Z,PI/2,'talk',i],[m+.4,Z,-PI/2,'talk',i+1]);else GATES.push([m,Z,(s>0?0:PI)+(q()-.5),q()<.5?'phone':'idle',i])}}
  // what stands in the garden: a glass canopy, washing, a parasol, something tall in a pot
  {const t=r2(),zc=z0+s*1.15,L=Math.min(3.4,w*.42),X=x0+.5+L/2,Y=g(X,zc);
    if(t<.16){const zo=z-s*.18,y1=Y+2.62,y2=Y+2.3,c=[[.34,.5,.45],[.2,.36,.5],[.6,.62,.6]][r2()*3|0],P=[[X-L/2,y2,zo],[X+L/2,y2,zo],[X+L/2,y1,z0+s*.05],[X-L/2,y1,z0+s*.05]];if(s<0)P.reverse();buf('metal',x0,z0).quad(...P,[0,.98,s*.18],[[0,0],[1,0],[1,1],[0,1]],c);for(const e of[-1,1])box('metal',X+e*(L/2-.05),Y,zo,.06,2.3,.06,'#d5d9d8');box('metal',X,Y+2.2,zo,L+.1,.16,.07,c);for(let j=1;j<4;j++)box('metal',X-L/2+j*L/4,Y+2.45,(zo+z0)/2,.035,.03,1.95,'#d5d9d8',0,s*.165)}
    else if(t<.34){for(const e of[-1,1])box('metal',X+e*L/2,Y,zc,.04,1.95,.04,'#b9bfc1');box('metal',X,Y+1.93,zc,L,.03,.03,'#d0d5d6');const Cb=buf('cloth',x0,z0);for(let j=0,m=3+r2()*4|0;j<m;j++){const X1=X-L/2+(j+.6)*L/(m+.3),hw=.24+r2()*.08,h=.6+r2()*.4,q=r2()*4|0,cl=lin(['#eceae4','#33425c','#b8544a','#d9c27a','#7fa0b8','#2a2c30','#d79aa8','#8fae90'][r2()*8|0]),A=s>0?X1-hw:X1+hw,B1=s>0?X1+hw:X1-hw;Cb.quad([A,Y+1.92-h,zc],[B1,Y+1.92-h,zc],[B1,Y+1.92,zc],[A,Y+1.92,zc],[0,0,s],[[q/4+.004,0],[q/4+.246,0],[q/4+.246,1],[q/4+.004,1]],cl)}}
    else if(t<.42){const k=['#c8452f','#2f6f8f','#e8e2d0','#3f7a4c'][r2()*4|0];cyl('metal',X,Y,zc,.025,2.35,'#c9ced0',8);cyl('white',X,Y+2.02,zc,1.15,.42,k,8,.05);cyl('white',X,Y+.68,zc,.42,.04,'#efeee8',16);cyl('metal',X,Y,zc,.22,.06,'#7f8688',12)}
    else if(t<.68){const e=.26+r2()*.1;stamp('plain',POT,X,Y+e*.9,zc,e,['#a5583a','#8c4a32','#3f5f6a','#d9d5ca'][r2()*4|0]);PLANTS.push([X,zc,Y+e*1.5,1.25+r2()*.6,r2()<.35?[4.6,1.4,2.2]:[.9+r2()*.4,1.1+r2()*.3,.8]])}}
  
  {const n=(no-1)%48,u=n%8/8,v=1-((n>>3)+1)/8,Y=g(gx,z)+1.36;pic('plate',gx-.12,gx+.12,Y,Y+.2,z+s*.19,s,u,u+.125,v,v+.125)}
  walls.push([x0,z,gx,z],[gx+gw,z,x1,z]);box('plain',x0,g(x0,z0+s)-.3,z0+s*1.08,.14,1.5,2.15,c);
  // clipped hedge, open at the gate, never over the road
  const ht=r2(),HT=ht>.85?.86:.52,H=(xa,xb)=>{const st=Math.max(1.2,(xb-xa)/2);for(let X=xa;X<xb-.2;X+=st){const e=Math.min(xb,X+st),m=(X+e)/2,zc=z+s*.5;if(roadGap(m,z+s*.8)<.12)continue;const h=HT+r()*.08,l=.5+r()*.16;if(ht<.14){box('plain',m,g(m,zc)-.1,zc,e-X+.02,.42,.5,cap);box('hedge',m,g(m,zc)+.32,zc,e-X-.08,.05,.4,[.35,.28,.2]);for(let q=X+.3;q<e-.1;q+=.75)PLANTS.push([q,zc,g(q,zc)+.32,.42+r2()*.2,[[4.6,.55,3.4],[4.9,2.6,.4],[1,1.3,.8],[4.4,4,3.4]][r2()*4|0]])}else box('hedge',m,g(m,zc)-.1,zc,e-X+.02,h+.1,.52,ht<.3?[l*1.7,l*1.35,l*.5]:ht<.4?[l*2,l*.62,l*.6]:[l,l,l*.9])}};const pt=r()<.5,q0=pt?1.15:.1,q1=pt&&r()<.6?1.15:.1;H(x0,gx-q0);H(gx+gw+q1,x1);
  // pots on either side of the gate
  if(pt)for(const[o,q]of[[-1,q0],[1,q1]])if(q>1)for(let j=0,n=1+r()*3|0;j<n;j++){const X=(o<0?gx:gx+gw)+o*(.3+j*.34),Z=z+s*(.38+(j%2)*.2),e=.17+r()*.12,Y=g(X,Z);if(roadGap(X,Z)<.35)continue;stamp('plain',POT,X,Y+e*.7,Z,e,['#a5583a','#8c4a32','#d9d5ca','#3f5f6a'][r()*4|0]);PLANTS.push([X,Z,Y+e*1.1,e*(2.2+r()*1.4),r()<.3?[4.8,.5,1.6]:r()<.2?[4.6,2.6,.4]:[.9+r()*.4,1.1+r()*.4,.8]])}})}
// railings between white piers, with a hedge outside, round the ground floor gardens of the later blocks
function fronts(){const car=new Set();for(const[X,Z,k]of W.D.items)if(k===4)car.add((X/10>>2)+','+(Z/10>>2));const cars=(x,z)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(car.has(((x>>2)+i)+','+((z>>2)+j)))return true;return false};
  for(const[x0,z0,x1,z1,nx,nz,walkup,leftGate,rightGate,thirdStreet]of W.fronts){
    if(W.D.luyiNine&&nineGarden(x0,z0,x1,z1))continue;
    if(fifteenGarden(x0,z0,x1,z1)||W.D.cuiyiSouth&&cuiyiSouthGarden(x0,z0,x1,z1))continue;
    if(sixthFront(W.D,x0,z0,x1,z1)||rearGarden(W.D,x0,z0,x1,z1))continue;
    if(W.D.qiBays&&firstGarden(x0,z0,x1,z1))continue;
    if(sixteenGarden(x0,z0,x1,z1)||seventeenGarden(x0,z0,x1,z1))continue;
    const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,ry=Math.atan2(-uz,ux),n=Math.max(1,Math.round(L/2.6)),r=rng(Math.round(x0*7+z0*13));let open=true;
    for(let i=0;i<n;i++){const l=L/n,P=(t,o)=>[x0+ux*t+nx*o,z0+uz*t+nz*o],a=P(i*l,1.7),b=P((i+1)*l,1.7),m=P((i+.5)*l,1.7),h=P((i+.5)*l,2.15);
      const G=roadGap(m[0],m[1]);if(hedgeBlocked({x:m[0],z:m[1],k:2})||G<1||(i===0&&roadGap(a[0],a[1])<1)||(i===n-1&&roadGap(b[0],b[1])<1)||inBld(m[0]+nx*.7,m[1]+nz*.7)||cars(m[0],m[1])){open=true;continue}
      const ya=ground(a[0],a[1]),yb=ground(b[0],b[1]);if(Math.abs(ya-yb)>.8){open=true;continue}
      const column=([x,z],y,gate)=>{
        const h=gate?2.02:walkup?1.63:1.15,w=gate?.42:.3;
        box('plain',x,y-.2,z,w,h+.2,w,[.86,.85,.81],ry);
        if(walkup){
          box('plain',x,y+h,z,w+.12,.095,w+.12,[.77,.74,.69],ry);
          if(gate){
            pyr('plain',x,y+h+.095,z,w+.14,.16,'#e6decd',ry);
            box('plain',x,y+.2,z,.49,.26,.49,'#d3cbbf',ry);
          }
        }
      };
      if(open)column(a,ya,leftGate&&i===0);
      column(b,yb,rightGate&&i===n-1);
      open=false;
      const y=(ya+yb)/2,railHeight=walkup?1.54:1.1;
      box('plain',m[0],y-.3,m[1],l,.55,.16,[.82,.81,.77],ry);
      buf(walkup?'walkupIron':'rail',m[0],m[1]).quad([a[0],ya+.25,a[1]],[b[0],yb+.25,b[1]],
        [b[0],yb+railHeight,b[1]],[a[0],ya+railHeight,a[1]],[nx,0,nz],
        [[0,0],[l/1.04,0],[l/1.04,1],[0,1]],[.018,.024,.026]);
      walls.push([...a,...b]);
      if(G>1.35&&thirdStreet)kangyiStreetHedge({buf,ground,rng},a,b,nx,nz);
      else if(G>1.35){const k=.5+r()*.16;box('hedge',h[0],ground(h[0],h[1])-.12,h[1],l+.02,.7+r()*.08,.5,[k,k,k*.9],ry)}}}}
// zebra crossings, manhole covers, benches and bins
function occupiesHujingVerge(road,x,z){
  if(!W.D.hujing||z<96||z>846)return false;
  if(road===17&&x> -118)
    return hujingBays().some(([X,Z])=>Math.abs(X/10-x)<3.5&&Math.abs(Z/10-z)<2.6);
  if(road===622&&x<114)
    return hujingTrees().some(t=>t.k<2&&Math.hypot(t.x-x,t.z-z)<1.26);
  return false;
}
function streets(compact=false){
  const RD=W.roads,crossings=zebraCrossings(RD);
  const verges={ground,box,buf,lin,sign,cyl,solid};
  if(atTianhu(RD[687])){
    const x=1357.9,z=29.6,y=ground(x,z),a=Math.PI/4;
    cyl('metal',x,y-.14,z,.045,2.84,'#27634f',10);
    solid(x,z,.09,.09);
    for(const [h,d,draw] of [[2.39,.74,straightAhead],[1.664,.67,speed20]]){
      sign('',x+.045,y+h,z+.045,a,d,d,{draw,streetPlate:true,pixelsPerMetre:190,glow:.15,day:.05});
      sign('',x+.037,y+h,z+.037,a+Math.PI,d,d,{draw(g,w,h){
        g.beginPath();g.arc(w/2,h/2,w/2,0,Math.PI*2);g.fillStyle='#9ca5a3';g.fill();
      }});
    }
  }
  if(W.D.shan){
    forkSigns({...verges,walls});
    ninthStops({...verges,walls},RD[22]);
    spinePosts({...verges,walls},RD[13]);
    climbVerge({...verges,walls},RD[13]);
    if(W.D.shan.sites[17]?.source===5445)starConifer({...verges,walls,compact,rng});
    bendCabinet({...verges,walls});
  }
  if(W.D.funingMart)funingHatch(verges,RD[4],W.roadY(RD[4].c));
  if(W.D.fireStation)stationVerge(verges);
  if(W.D.fireStation&&RD[648]?.p[0]?.join()==='-495.9,849.8')fuyiIsland({...verges,walls});
  if(W.D.hujing)lakeviewVerge(verges);
  if(xueyuanSite(RD[192])){
    const corner={ground,buf,lin,box,walls,mats,cv,tx,rng,sign,at:W.at};
    xueyuanCrossing(corner,RD[192],W.roadY(RD[192].c),compact);
    xueyuanPlanter(corner);
  }
  hospitalCrossing({roads:RD,at:W.at,box,buf,ground,lin,cyl,sign,walls,roadY:W.roadY,cv,tx,mats},compact);
  const paint=zebraPaint(crossings);
  if(paint){mats.zebra=paint.material;S.add(paint)}
  const tiles=!compact&&crossingTiles(crossings,W.D,(x,z)=>W.fuhuaJunction&&inJunction(x,z,.6)||inBld(x,z));
  if(tiles){mats.tactile=tiles.material;S.add(tiles)}
  const RYY=c=>W.roadY(c),slab=(mat,x,z,tx,tz,l,w,dy,uv,c)=>{const P=(i,j)=>{const X=x+tx*l*i-tz*w*j,Z=z+tz*l*i+tx*w*j;return[X,ground(X,Z)+dy,Z]};buf(mat,x,z).quad(P(-.5,-.5),P(-.5,.5),P(.5,.5),P(.5,-.5),[0,1,0],uv,c)},UV=[[0,0],[1,0],[1,1],[0,1]];
  for(const q of RD){const r=rng(q.i*31+7),near=Math.hypot(q.p[0][0],q.p[0][1])<1700;if(!near||q.c>7||q.ramp)continue;const y=RYY(q.c);
    for(const d of crossings.get(q)||[]){const a=W.at(q,d);CROSS.push([a[0],a[1],q.w/2])}
    // Covers on either side of the Sixth Street mouth.
    const fork=W.D.innerFuning&&q.i===48;
    if(fork)for(const [d,t] of [[84.6,3.53],[93.1,1.76]]){
      const [x,z,u,v]=W.at(q,d);
      slab('iron',x-v*t,z+u*t,u,v,.88,.88,y+.012,UV,[.93,.93,.91]);
    }
    const bend=!!W.D.cuiyiEast&&eastRows(q);
    if(bend)for(const [d,o] of [[536.2,1.16],[543.38,1.92],
      // Three utility covers between the yellow table and gate islands.
      [661.1,-1.29],[659.94,-2.88],[660.96,-3.29]]){
      const [x,z,u,v]=W.at(q,d);
      slab('laneIron',x+v*o,z-u*o,u,v,.88,.88,y+.012,UV,[.92,.92,.9]);
    }
    for(let d=12+r()*25;d<q.len-8;d+=30+r()*40){
      // The circular cover in the 绿怡南路 photograph is just east of the triangles.
      const station=W.D.hujing&&q.i===4&&Math.abs(d-190.36)<.04?195.4:d;
      const a=W.at(q,station),o=(r()<.5?-1:1)*q.w*.24;
      // Consume both draws but replace the covers within the surveyed
      // groups at the forks and on the southern approach to 九街.
      if(W.D.shan&&(q.i===12&&d<30||q.i===13&&d>97&&d<98||q.i===22&&(d>240||d>61&&d<126)))continue;
      // The northbound walk places the first 青怡路 lid on the right.
      if(W.D.qiNorth&&q.i===77&&d<45)continue;
      if(fork&&d>80&&d<100)continue;
      if(bend&&(d>525&&d<550||d>655&&d<670))continue;
      slab('iron',a[0]-a[3]*o,a[1]+a[2]*o,a[2],a[3],.78,.78,y+.012,UV,[.8,.8,.8]);
    }
    // cracks, sealed repairs, tar patches and oil spots
    for(let d=5+r()*9;d<q.len-5;d+=7+r()*(q.c===7?13:10)){
      // Keep the long bitumen seam off the centre of the 3rd Street approach.
      const station=q.i===490&&Math.abs(d-221)<2?d+4.5:d;
      const a=W.at(q,station),k=r()<.42?0:r()<.5?1:r()<.6?3:2,s=[3.4,3.6,1.5+r()*1.6,1.2][k],o=(r()-.5)*Math.max(0,q.w-s-.5),t=k===2?0:r()*6.28,c=Math.cos(t),e=Math.sin(t),tx=a[2]*c-a[3]*e,tz=a[3]*c+a[2]*e,u=(k&1)*.5,v=(1-(k>>1))*.5;
      // No. 2 has its own slab repairs. Still consume the random width
      // so removing the spot beneath the hump cannot alter later streets.
      const width=s*(k===2?1.4+r():1);
      if(q.i===628&&q.n==='绿怡花园十八街'&&station>=69)continue;
      slab('crack',a[0]-a[3]*o,a[1]+a[2]*o,tx,tz,width,s,y+.008,[[u+.01,v+.01],[u+.49,v+.01],[u+.49,v+.49],[u+.01,v+.49]],[1,1,1])}
    if(!compact&&q.s&&q.len>60&&q.c<7)for(let d=22+r()*20;d<q.len-15;d+=48+r()*30){const a=W.at(q,d),s=r()<.5?-1:1,o=s*(q.w/2+1.85),x=a[0]-a[3]*o,z=a[1]+a[2]*o;if(inBld(x,z)||roadGap(x,z)<1.4)continue;const g=ground(x,z)+W.roadY(q.c)+.1,ry=Math.atan2(a[3]*s,-a[2]*s),L=(u,v)=>[x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v];
      const bench=r()<.55;
      if(occupiedVerge(x,z)||q.i===568&&foodLane(x,z))continue;
      // Keep the gate opposite 331 open, including the through pavement.
      if(q.i===5&&q.n==='环湖南路'&&x>379&&x<389&&z>863&&z<865)continue;
      // The bins by the parking sign at path 714 replace this pair.
      if(q.i===5&&q.n==='环湖南路'&&x>284&&x<288&&z>862&&z<865)continue;
      if(W.D.hujing&&southBayCut(q.i,x,z))continue;
      if(W.D.dquCourts&&q.i===4&&tianhuBayLift(x,z))continue;
      if(W.D.mingjia&&q.i===567&&mingjiaBayLift(x,z))continue;
      if(q.i===119&&W.D.avenueApproach&&Math.hypot(x+138.6,z-87)<38)continue;
      if(W.D.avenueApproach&&(avenueCut(x,z,q.i)||circleCut(q.i,x,z))||W.D.qifuTurn&&crossingCut(x,z,q.i))continue;
      if(W.D.cuiyiEast&&cuiyiEastCut(x,z,q.i))continue;
      // The west bench on 457 crosses the walk from the south porch.
      if(q.i===457&&W.D.haiqingAnnex&&x< -793&&z>292&&z<298)continue;
      // A generated pair of bins lands on the perpendicular row at 171.4.
      if(q.i===458&&W.D.channelBays&&x> -620&&z>229&&z<(W.D.eastLane?311:300))continue;
      if(q.i===458&&W.D.eastGardenBays&&x> -620&&z>157&&z<218)continue;
      if(q.i===459&&W.D.haiqing&&southEntryApron(x,z,W.D.haiqing.sites))continue;
      if(W.D.springLane&&springCut(x,z,q.i))continue;
      if(W.D.breeze&&fireApron(x,z,q.i))continue;
      if(W.D.breezeKerb&&kerbCut(x,z,q.i))continue;
      if(W.D.innerFuning&&innerCut(x,z,q.i))continue;
      if(W.D.funingGarden&&funingGardenCut(x,z,q.i))continue;
      if(W.D.clubKerb&&clubCut(x,z,q.i))continue;
      if(W.D.yiyunCourt&&yiyunCut(x,z,q.i)||W.D.xiaofengCourt&&benchCut(x,z,q.i))continue;
      if(W.D.luyiNine&&q.i===4&&nineCut(x,z,q.i))continue;
      if(W.D.cuiyiWalk&&cuiyiWalkCut(x,z,q.i))continue;
      // Keep the walkable verge and the grass-block bays free of generated seats.
      if(q.i===621&&(westBayCut(q,x,z)||W.D.lakeviewPassage&&x<237&&z>vergeSpan[0]&&z<vergeSpan[1]))continue;
      if(W.tunnel&&q.i===188&&d>=28&&d<479)continue;
      if(W.tunnel?.clear(x,z)||onGateApron(x,z)||W.fuhuaJunction&&inJunction(x,z,1.2)||fuhuaKerb(q,z)||occupiesHujingVerge(q.i,x,z))continue;
      if(q.i===288&&x>286&&x<327)continue;
      if(W.D.mingwang&&x>694&&x<785&&z> -606.5&&z< -595.9)continue;
      if(q.i===332&&x<222&&z> -792&&z< -781&&tops.some(t=>t.huoliAnnex))continue;
      if((q.i===722||q.i===724)&&terminalForecourt({x,z,k:2}))continue;
      if(q.i===439&&x>761&&z< -936)continue;
      // Keep the west wicket and the bays at the sports grounds clear.
      if(q.i===192&&W.D.equ&&z>99&&z<282)continue; // paired bins at the actual entrances
      if(q.i===6&&W.D.qiBays&&qiBay(x,z))continue;
      if(W.D.eastArm&&eastArmLift(x,z))continue;
      if(W.D.qiTenth&&qiTenthLift(x,z))continue;
      if(W.D.qiTurn&&qiTurnLift(x,z))continue;
      if(W.D.qiNorth&&qiNorthLift(x,z))continue;
      if(W.D.qiRim&&rimLift(x,z))continue;
      if(W.D.qiWest&&qiWestLift(x,z))continue;
      // The signed opening and hooded bin replace a random bench
      // on the median and a generic bin pair at the corner.
      if(W.D.fuyiCourt&&(x> -488&&x< -480&&z>341&&z<363||
        x> -502&&x< -494&&z>357&&z<366))continue;
      if(W.D.qiSecond&&secondLift(x,z))continue;
      if(W.D.qiCircle&&qiCircleBay(x,z))continue;
      if(W.D.qiVerge&&vergeBay(x,z))continue;
      if(W.D.qiJunction&&junctionLift(x,z))continue;
      if(W.D.qiEntry&&(entryApron(x,z)||entryBay(x,z)))continue;
      // The shop has its own four bins. Leave the tiled approach open.
      if(q.i===4&&W.D.funingMart&&funingPave(x,z))continue;
      if(q.i===4&&W.D.equ&&southRow(RD)&&shadeApron(x,z))continue;
      if(q.i===4&&W.D.academy&&dormFront(RD)&&dormApron(x,z))continue;
      // Keep the reversing space behind the western row clear of generated bins.
      // The through walk and its bench are behind the diagonal bays.
      if(W.D.avenuePalms&&q.i===7&&x< -156&&z>=-517&&z< -278.2)continue;
      if(W.D.avenueApproach&&q.i===17&&x< -126&&z>=149&&z<=837)continue;
      if(W.D.avenueApproach&&q.i===18&&x< -157&&Math.abs(z-707.707)<.1)continue;
      if(q.i===192&&schoolVerge(RD)&&(schoolParking(x,z)||x<234&&z> -130&&z< -126))continue;
      if(bench){for(const v of[-.17,-.02,.13]){const p=L(0,v);box('plain',p[0],g+.42,p[1],1.6,.045,.125,'#8d6a45',ry)}for(const h of[.62,.78]){const p=L(0,-.27);box('plain',p[0],g+h,p[1],1.6,.11,.035,'#8d6a45',ry,-.15)}for(const u of[-.62,.62]){const p=L(u,-.02),b=L(u,-.25);box('metal',p[0],g,p[1],.06,.42,.42,'#2b3033',ry);box('metal',b[0],g+.4,b[1],.05,.5,.05,'#2b3033',ry,-.15)}walls.push([...L(-.8,.2),...L(.8,.2)])}
      else{[['#2f6e9e',-.27],['#3f4346',.27]].forEach(([c,u])=>{const p=L(u,0);box('metal',p[0],g+.12,p[1],.46,.78,.4,c,ry);box('metal',p[0],g+.9,p[1],.5,.06,.44,'#25292b',ry);const f=L(u,.205);box('metal',f[0],g+.7,f[1],.3,.1,.02,'#0c0e0f',ry)});for(const u of[-.5,.5]){const p=L(u,0);box('metal',p[0],g,p[1],.05,1.1,.05,'#6f7679',ry)}walls.push([...L(-.5,.2),...L(.5,.2)])}}}}
export function makeDquDoors(homes,segments=walls){
  dquDoors(homes,{ground,box,buf,walls:segments,mats,night,cv,tx});
}

export function makeGarden(compact=false){
  walkFurniture({roads:W.roads,ground,box,cyl,ball,solid,mats,buf});
  gardenLane({compact,ground,roadGap:W.roadGap,box,buf,lin,night,mats,cv,tx,walls,tops,rng,fits:W.fits});
}

export const canopyLamps=[];
export let lakeItems=[],westItems=[],estatesPlants=[],clubPlants=[];
export let mingjiaTrees=[],yuxiuTrees=[],hilltopTrees=[];
export let equGround=null,shoreGround=null,breezeTrees=[],huoliTrees=[],mingduTrees=[],banshanTrees=[];
export let hupanPlants=[],kangyiPlants=[],haiqingPlants=[],yuePlants=[],shanPlants=[],hujingPlants=[],cquPlants=[],bquPlants=[],aquPlants=[];
export let blocksDquPath=()=>false;
export let blocksQingyiPath=()=>false;
function goldScreen(){
  mats.goldScreen=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffa414,
    roughness:.45,metalness:.22,emissiveIntensity:.3});
  night.push([mats.goldScreen,.56,.3]);
}

// Reuse the retail drawings in metres at half linear texture resolution.
// All 39 Fuyi signs still share one sheet and both streets share the same
// dining-room texture. Only the mall's street-facing arcade is rebuilt.
function compactRetail(site){
  const smallCanvas=(w,h)=>{
    const [c,g]=cv(w/2,h/2);
    g.scale(.5,.5);
    return [c,g];
  };
  const retail={...W,...site,canopyLamps,night,cv:smallCanvas,tx,SHOPS,plants:PLANTS};
  const centre=tops.find(t=>t.mall);
  if(W.D.fuyi)lakeItems.push(...makeFuyi(retail));
  if(!centre)return;
  compactWonderlandDeck(centre,tops,retail);
  goldScreen();
  mats.lobbyGlass=mats.foyer;
  lakeItems.push(...wonderlandSouth(centre,retail));
  hongfuRoad(retail);
  lakeItems.push(...hongfuGardens(retail));
  buildWonderlandBridges(tops,{...site,beam,V,blob});
  const suites=tops.find(t=>t.suites);
  if(suites&&W.D.suitesSite)lakeItems.push(...suitesShops(suites,{...retail,compact:true}));
  if(suites)northPlaza(suites,{...retail,RB,
    patch:(a,b,c,d,px,...rest)=>patch(a,b,c,d,Math.min(px,4),...rest)});
}

export function compactSite(scene){
  S=scene;
  return {...W,canopyLamps,box,cyl,ball,beam,V,solid,patch,schoolGoal,speck,hoop,fence,sign,cv,tx,put,at,water};
}

// Share the gate, crossing locations, street furniture and the photographed
// courtyard with the lighter renderer. Other roofs come from compact.json.
export function compactLandmarks(scene,entryFor){
  S=scene;
  kangyiPool({ground,patch,speck,pond,box,solid,put,at,buf,lin,walls},true);
  diewuPools({ground,pond,box,cyl,put,at,solid},true);
  const smallSign=(text,x,y,z,ry,w,h,o)=>sign(text,x,y,z,ry,w,h,
    {...o,pixelsPerMetre:(o?.gateNotice||o?.streetPlate)?155:Math.min(44,800/w)});
  makeGarden(true);
  gate(smallSign);
  streets(true);
  const site={ground,box,buf,lin,sign:smallSign,solid,cyl,walls,mats,rng,canopyLamps};
  ({hupanPlants,equGround}=compactStreets({...site,roads:W.roads,D:W.D}));
  if(W.D.yue)compactYueCentre(site,W.D.yue.sites);
  cquStreetDetails({...site,roads:W.roads},W.D.cqu?.sites);
  bquPlants=W.D.bqu?compactFulinGardens({...site,roads:W.roads,cv,tx,night},W.D.bqu.sites):[];
  compactRetail(site);
  const mainLake=W.waters.find(w=>inside(w.o,300,600));
  if(mainLake){
    lake(mainLake,true);
    compactCrowns({tops,box,buildings:W.D.buildings});
  }
  if(W.D.hospitalNorth){
    const clinic=compactHospitalSite(compactSite(scene));
    if(clinic.tops.length)hospital(clinic);
    else makeHospitalJunction(site);
  }
  if(W.D.waterClub){
    compactClubClock(site,W.pts(W.D.waterClub[4]));
    clubNorth(site);
    clubVeranda({...site,night,compact:true});
    lakeItems.push(...clubPool({...compactSite(scene),compact:true,sign:smallSign}));
  }
  shoreGround=compactShore({...compactSite(scene),entryFor});
  blocksQingyiPath=qingyiCircle(compactSite(scene),lakeItems);
  const north=northernSite({...compactSite(scene),SHOPS,plants:PLANTS});
  mats.lobbyGlass??=mats.foyer;
  if(W.D.mingwang){
    makeMingwangPodium(north);
    lakeItems.push(...mingwangBend({...north,patch}));
    mingwangLobby(north,{x:665.1,z:-632.7,name:'5座'});
  }
  northernApproaches(north);
  metro(true);
  if(W.D.vehicleYard)lakeItems.push(...makeVehicleYard({...north,canopyLamps}));
  const centre=tops.find(t=>t.mall);
  if(centre){
    lakeItems.push(...wonderlandFront(centre,north));
    wonderlandWest(centre,north);
  }
  // Preserve the layered view from the balcony through to the track.
  const school={ground,box,buf,lin,walls,cv,tx,mats,night,speck,cyl,beam,ball,rng,
    patch:(a,b,c,d,px,...rest)=>patch(a,b,c,d,Math.min(px,4),...rest)};
  schoolGarage({...school,items:lakeItems});
  schoolCanopy(school);
  makeSchoolSports(school,W.D);
  if(W.D.academy){
    const campus={...compactSite(scene),compact:true,sign:smallSign};
    const lower=tops.find(t=>t.academy===767);
    if(lower){
      makeLowerCourt(campus,lower);
      lakeItems.push(...makeRearWalk(campus,lower));
      makeKindergarten(campus);
    }
    academyEntrance(campus,schoolGatehouses);
    schoolGarden(campus);
    lakeItems.push(...makeAcademyPlaza(campus),...makeDormCourt({...campus,patch:school.patch}));
    academyWest(campus);
  }
  laundryFront({tops,ground,box,buf,cyl,beam,V,lin,mats,items:lakeItems});
  freezeStatic();
}
export function makeLandmarks(scene){
  S=scene;
  diewuEnds(compactSite(scene));
  qingyiLows(compactSite(scene));
  makeGarden();
  hupanPlants=W.D.hupan?makeHupan({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    roads:W.roads,roadGap,waterMat:W.waterMat},W.D.hupan.sites):[];
  kangyiPlants=W.D.kangyi?makeKangyi({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    ball:villaLamps(put,at),roads:W.roads},W.D.kangyi.sites):[];
  haiqingPlants=W.D.haiqing?makeHaiqing({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.haiqing.sites):[];
  yuePlants=W.D.yue?makeYue({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.yue.sites):[];
  shanPlants=W.D.shan?makeShan({ground,sign,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads,roadGap,waterMat:W.waterMat},W.D.shan.sites):[];
  hujingPlants=W.D.hujing?makeHujing({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,roomLight:W.roomLight,
    fits:W.fits,roads:W.roads},W.D.hujing.sites):[];
  cquPlants=W.D.cqu?makeCqu({weather:W.weather,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    fits:W.fits,roads:W.roads},W.D.cqu.sites):[];
  bquPlants=W.D.bqu?makeBqu({weather:W.weather,canopyLamps,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.bqu.sites):[];
  aquPlants=W.D.aqu?makeAqu({weather:W.weather,canopyLamps,ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.aqu.sites):[];
  equGround=W.D.equ?makeEqu({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,sign,fits:W.fits,roads:W.roads},W.D.equ.sites):null;
  shoreGround=W.D.shore?makeShore({ground,box,buf,lin,night,mats,cv,tx,walls,tops,rng,
    cyl,ball,sign,fits:W.fits,roads:W.roads,waterMat:W.waterMat},W.D.shore):null;
  // Keep physical walls, planner outlines and local site heights together.
  for(const [b,draw,meta] of [
    ...(W.D.kangyiInfill??[]).map(b=>[b,kangyiInfill,{kangyiInfill:true,st:1,name:''}]),
    [W.D.waterClub,waterClub,{waterClub:true,st:5,name:''}],
    [W.D.fireStation,fireStation,{fireStation:true,st:5,name:W.D.fireStation?.[3]}],
    [W.D.serviceHall,serviceHall,{serviceHall:true,st:5,name:''}],
    [W.D.luyi25,luyi25,{luyi25:true,st:0,name:'绿怡十五街25号',floors:4}],
    [W.D.hongfu,hongfuSite,{construction:true,st:5,name:'',floors:0}]
  ]){
    if(!b)continue;
    const p=W.pts(b[4]);
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    const levels=draw({ground,box,buf,lin,cyl,sign,solid,walls,ball,mats,night},p,b);
    tops.push({p,...meta,...levels});
  }
  const campus={ground,box,buf,lin,cyl,sign,solid,walls,tops,ball,mats,night,patch,schoolGoal,speck,hoop,beam,fence};
  const site={...W,...campus,cv,tx};
  lakeItems=[];
  const annex=tops.find(t=>t.huoliAnnex);
  if(annex)lakeItems.push(...buildHuoliAnnex(site,annex));
  if(W.D.fuyi)lakeItems.push(...makeFuyi(site));
  if(W.D.waterClub)lakeItems.push(...clubPool(site));
  if(W.D.vehicleYard)lakeItems.push(...makeVehicleYard({...site,canopyLamps}));
  if(W.D.lakeStreet)lakeItems.push(...makeLakeStreet(site));
  if(W.D.xiaofeng){
    makeXiaofengTowers(site);
    lakeItems.push(...makeXiaofengGrounds(site));
  }
  if(W.D.lakeside)lakeItems.push(...makeLakeside(site));
  if(W.D.eastCourt)lakeItems.push(...makeEastCourt(site));
  if(W.D.crescent)lakeItems.push(...makeCrescent(site));
  westItems=W.D.west?makeWest(site):[];
  estatesPlants=W.D.estatesSchool?makeEstatesSchool(campus,W.D.estatesSchool):[];
  clubPlants=W.D.cultureClub?makeCultureClub(campus,W.D.cultureClub):[];
  mingjiaTrees=W.D.mingjia?makeMingjia(campus,W.D.mingjia):[];
  hilltopTrees=W.D.hilltop?makeHilltop(campus,W.D.hilltop):[];
  yuxiuTrees=W.D.yuxiu?makeYuxiu(campus,W.D.yuxiu):[];
  banshanTrees=W.D.banshan?makeBanshanGarden({box,cyl,ground,buf,lin,walls,solid,sign}):[];
  if(W.D.huoli2)eastGate({ground,box,buf,lin,walls,cyl,solid,sign});
  mingduTrees=W.D.mingdu?makeMingduCourt({ground,box,buf,lin,walls,cyl}):[];
  if(W.D.mingdu)makeMingduGate({ground,box,buf,lin,walls,cyl,solid,sign,canopyLamps,mats,night,cv});
  huoliTrees=W.D.huoli?makeHuoliLake({ground,box,buf,lin,mats,walls,cyl,tops,night}):[];
  if(W.D.huoli)huoliGate({ground,box,buf,lin,walls,cyl,sign,solid,mats,night});
  breezeTrees=W.D.breeze?makeBreezePools({ground,box,buf,lin,mats,walls,cyl,waterMat:W.waterMat}):[];
  if(W.D.breeze){
    breezeSigns({ground,box,buf,lin,walls,sign});
    breezeFire({ground,box,buf,lin,cyl,solid});
    breezeTrees.push(...makeBreezeJunction({ground,box,buf,lin,cyl,solid,sign,canopyLamps}));
  }
  if(W.D.yuxian)lakeItems.push(...makeYuxian({...site,canopyLamps,fits:W.fits},W.D.areas.slice(144,148)));
  blocksDquPath=dquWalks(tops,{ground,roadGap,roads:W.roads,buf,items:W.D.items,bays:W.D.bays});
  blocksQingyiPath=qingyiPaths(tops,{ground,roadGap,roads:W.roads,buf,items:W.D.items});
  blocksQingyiPath=qingyiCircle(site,lakeItems,blocksQingyiPath);
  const M=n=>performance.mark('L-'+n);gate();M('gate');yards();fronts();kangyiLanding(W);M('yards');streets();M('streets');rounds();gardens();M('gardens');
  if(W.D.jinfu)makeJinfu(site);
  if(W.D.yuzheng){
    makeYuzhengSchool(site,westCampus);
    makeYuzhengGate(site,westCampus);
    makeYuzhengYard(site,westCampus);
    makeYuzhengResidence(site,westCampus);
    makeYuzhengForecourt(site,westCampus);
    lakeItems.push(...makeYuzhengWalk(site,westCampus),...makeYuzhengVerge(site));
    makeYuzhengSports(site);
  }
  const sports=makeSchoolSports(site,W.D);
  for(const record of W.D.sport){
    if(sports.has(record)||W.D.academy?.west?.has(record))continue;
    const [k,a,b,c,d]=record;
    if(W.D.estatesSchool&&((k==='track'&&a===-597&&b===-110&&c===-505&&d===60)||
      (k==='dark'&&a===-643&&b===2&&c===-597&&d===62)))continue;
    if(W.D.cultureClub&&((k==='blue'&&a===673&&b===-425&&c===700&&d===-393)||
      (k==='courts'&&a===703&&b===-424&&c===745&&d===-393)))continue;
    if(W.D.waterClub&&k==='blue'&&a===641&&b===-850&&c===671&&d===-783)continue;
    if(W.D.yuxiu&&k==='courts'&&a===-1095&&b===132&&c===-1022&&d===160)continue;
    if(W.D.yuxiu&&k==='track'&&a===-1097&&b===164&&c===-1013&&d===212)continue;
    if(k==='track')track(a,b,c,d,a<0);
    else courts(a,b,c,d,k==='blue'||k==='tennis',k);
  }
  for(const[a,b,c,d]of W.D.pools){if(a===346||W.D.academy&&a===345.8)continue;pool(a,b,c,d,c-a>18?9:0)}
  const entries=tops.filter(t=>t.lobby);
  if(entries.length||tops.some(t=>t.walkup||t.luyi||t.dqu)){
    const [c,g]=cv(1024,2048),uv=lobbyPlates(entries.map(t=>t.name),g),map=tx(c);
    mats.blockNumber=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
      emissiveIntensity:0,side:T.DoubleSide,roughness:.54});
    night.push([mats.blockNumber,.82]);
    const [hall,ctx]=cv(256,512);
    lobbyLight(ctx);
    mats.lobbyGlass=mats.foyer.clone();
    mats.lobbyGlass.emissive.set(0xfff2de);
    mats.lobbyGlass.emissiveMap=tx(hall);
    mats.lobbyGlass.emissiveIntensity=0;
    night.push([mats.lobbyGlass,.68]);
    diewuDoors(tops,{ground,box,buf,walls:W.walls,numberPlate:gardenPlates({...W,cv,tx})});
    makeDquDoors(tops);
    luyiDoors(tops,{ground,box,buf});
    const qingyi=tops.filter(t=>t.qingyi);
    const [sheet,pen]=cv(2048,2048),plates=qingyiPlates(qingyi,pen);
    const paint=tx(sheet);
    mats.qingyiNumber=new T.MeshStandardMaterial({map:paint,emissiveMap:paint,
      emissive:0xffffff,emissiveIntensity:.13,side:T.DoubleSide,roughness:.47});
    night.push([mats.qingyiNumber,.65,.13]);
    qingluDoors(tops,{ground,box,buf,plates});
    for(const {lobby} of entries){
      if(lobby.mingwang)mingwangLobby(site,lobby,uv);
      else buildLobby(lobby,box,buf,uv,ground);
    }
  }
  for(const t of tops)if(t.lake==='yihu')lakeCanopy(t,box);
  M('sport');schoolGarage({box,buf,ground,lin,walls,cv,tx,mats,night,items:lakeItems});
  schoolCanopy({ground,box,walls});cliffordSchool(site,sports);M('school');if(!W.D.estatesSchool)estateSchool();hospital(site);M('hospital');northEast(site);M('ne');metro();lake();M('lake');
  laundryFront({tops,ground,box,buf,cyl,beam,V,lin,mats,items:lakeItems});
  if(!W.D.cultureClub){const f=face(665,-460,0,1,30);f&&sign('阳光会所 SUNSHINE CLUB',f.x,f.top-1.6,f.z,f.ry,20,2,{fg:'#c8501a',glow:1.2})}
  freezeStatic();
}
