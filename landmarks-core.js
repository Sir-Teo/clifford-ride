import {schoolGatehouses} from './academy-entrance-plan.js';
import {tianhuBayLift} from './tianhu-parking.js';
import {mingjiaBayLift} from './mingjia-parking.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {atTianhu} from './tianhu-footway.js';
import {funingHatch} from './funing-mart-court.js';
import {funingPave} from './funing-mart-plan.js';
import {onHupanPaving} from './hupan-road.js';
import {southBayCut} from './lakeview-south.js';
import {circleCut} from './avenue-circle-bays.js';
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
import {lakeCircuit,lakeLip} from './lake-circuit.js';
import {lakeRecreation,promenadeRail} from './lake-recreation.js';
import {lakePromenade,compactCrowns} from './lake-view.js';
import {vergeSpan} from './lakeview-verge.js';
import {westBayCut} from './lake-grid.js';
import {trimBox,trimRod} from './detail.js';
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
import {fieldGallery} from './field-gallery.js';
import {rearLawn} from './rear-lawn.js';
import {makeAcademyPlaza} from './academy-plaza.js';
import {makeDormFacades} from './academy-dorms.js';
import {makeDormCourt} from './dorm-court.js';
import {makeRearWalk} from './school-rear-walk.js';
import {makeKindergarten} from './school-kindergarten.js';
import {makeDormRoofs} from './dorm-roofs.js';
import {makeLowerCourt} from './lower-court.js';
import {makeSchoolSports} from './school-sports.js';
// Hand-built places: gates, schools, hospital, hotel, Clifford Wonderland, metro exits, the lake.
// Positions come from the map and from aerial pictures; looks come from photographs. x east, z south, metres.
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {hujingBays,hujingTrees} from './hujing-parking.js';
import {clubVeranda} from './club-veranda.js';
import {clubPool} from './club-pool.js';
import {clubNorth,clubNorthPlanting} from './club-hall.js';
import {waterClub,compactClubClock} from './water-club.js';
import {makeYaofu} from './yaofu-tunnel.js';
import {fulinRoad} from './fulin-road.js';
import {nineteenthGarden} from './nineteenth-garden.js';
import {fuhuaPool} from './fuhua-pool.js';
import {eastPortals} from './east-portals.js';
import {cquLinks} from './cqu-links.js';
import {cquCorners} from './cqu-corners.js';
import {fuhuaCourtGates} from './fuhua-25.js';
import {cquLawn} from './cqu-lawn.js';
import {hedgeTops} from './xueyuan-ride.js';
import {bikeRows,coverCollar,gutterSlabs} from './street-kit.js';
import {cornerBikes} from './cqu-growth.js';
import {hallCycles} from './culture-hall.js';
import {cquAvenue} from './cqu-avenue.js';
import {fuyinRoad} from './fuyin-road.js';
import {fuhuaFronts} from './fuhua-courts.js';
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
import {terminalForecourt} from './transport-site.js';
import {ensureClubGlass} from './club-walk.js';
import {metroCApproach} from './metro-c-approach.js';
import {metroAApproach} from './metro-a-approach.js';
import {metroEntrance} from './metro-entrance.js';
import {makeTransportNorth,stationGlass} from './transport-north.js';
import {makeTransportSides,transportMedian,boardingPaint,metroBeds,terminalApproach} from './transport-sides.js';
import {makeTransportSouth} from './transport-south.js';
import {makeTransportRoof} from './transport-roof.js';
import {stationVerge,lakeviewVerge} from './lakeview-verges.js';
import {fuyiIsland} from './fuyi-island.js';
import {fireStation} from './fire-station.js';
import {breezeFire,fireApron} from './breeze-fire.js';
import {compactShore} from './shore-compact.js';
import {cquStreetDetails} from './cqu-gardens.js';
import {compactFulinGardens} from './bqu-gardens.js';
import {compactYueCentre} from './yue-centre.js';
import {southEntryApron} from './haiqing-service.js';
import {gardenLane,replacedGardenYard} from './garden-lane.js';
import {garageOpenings,schoolDeckHeight,schoolGarage,schoolCanopy} from './school-garage.js';
import {nineGarden,nineCut} from './luyi-nine.js';
import {dquDoors} from './dqu-doors.js';
import {qingyiCircle} from './qingyi-circle.js';
import {compactWonderlandDeck} from './compact-wonderland-deck.js';
import {foodLane,wonderlandSouth} from './wonderland-south.js';
import {crossingPaving,junctionEdges} from './fuhua-crossing.js';
import {junctionSignals} from './fuhua-signals.js';
import {inJunction} from './fuhua-junction.js';
import {fuhuaVerge} from './fuhua-verge.js';
import {fuhuaKerb,fuhuaPaving} from './fuhua-paving.js';
import {covers as schoolCovers} from './xueyuan-edges.js';
import {frontCovers,onFront} from './college-front-plan.js';
import {collegeJunction,collegeStripe,schoolVerge,schoolParking,gardenGates,dormFront,dormApron} from './college-road.js';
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
import {isCliffordHotel,hotelFront} from './hotel.js';
import {wallSeed} from './architecture.js';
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
const _pv=new T.Vector3(),_pn=new T.Vector3(),_atM=new T.Matrix4(),_atP=new T.Vector3(),_atQ=new T.Quaternion(),_atE=new T.Euler(),_atS=new T.Vector3();
const UNIT_PYR=new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(PI/4);
const SPH18=new T.SphereGeometry(1,18,12);
const _cylTrig=new Map();
function cylTrig(n){
  let t=_cylTrig.get(n);
  if(!t){
    const cs=new Float32Array(n+1),sn=new Float32Array(n+1);
    for(let i=0;i<=n;i++){const a=2*PI*i/n;sn[i]=Math.sin(a);cs[i]=Math.cos(a)}
    t={cs,sn};_cylTrig.set(n,t);
  }
  return t;
}
function put(mat,g,m,c,small=false,uvx=1,uvy=1){
  const color=C(c),{position,normal,uv}=g.attributes;
  const me=m.elements;
  const trim=small&&W.details&&(mat==='plain'||mat==='metal'||mat==='white');
  const b=trim?W.details.batch(mat,me[12],me[14],W.Buf,mat==='plain'):buf(mat,me[12],me[14]),base=b.nv;
  nm.getNormalMatrix(m);
  const count=position.count;
  b.room(count);
  const {P,N,U,C:col}=b;
  const cr=Math.min(65535,color[0]*32768),cg=Math.min(65535,color[1]*32768),cb=Math.min(65535,color[2]*32768);
  const posArr=position.array,nrmArr=normal.array,uvArr=uv?.array;
  const ne=nm.elements;
  for(let i=0;i<count;i++){
    const pi=i*3,px=posArr[pi],py=posArr[pi+1],pz=posArr[pi+2];
    const k=base+i,bi=k*3,bj=k*4;
    P[bi]=me[0]*px+me[4]*py+me[8]*pz+me[12];
    P[bi+1]=me[1]*px+me[5]*py+me[9]*pz+me[13];
    P[bi+2]=me[2]*px+me[6]*py+me[10]*pz+me[14];
    const nx0=nrmArr[pi],ny0=nrmArr[pi+1],nz0=nrmArr[pi+2];
    let nx=ne[0]*nx0+ne[3]*ny0+ne[6]*nz0;
    let ny=ne[1]*nx0+ne[4]*ny0+ne[7]*nz0;
    let nz=ne[2]*nx0+ne[5]*ny0+ne[8]*nz0;
    const nl=Math.hypot(nx,ny,nz)||1;
    N[bj]=Math.round((nx/nl)*127);N[bj+1]=Math.round((ny/nl)*127);N[bj+2]=Math.round((nz/nl)*127);
    if(U){
      if(uvArr){U[k*2]=uvArr[i*2]*uvx;U[k*2+1]=uvArr[i*2+1]*uvy}
      else{U[k*2]=0;U[k*2+1]=0}
    }
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
  }
  b.nv=base+count;
  const indices=g.index?.array;
  const nIdx=indices?indices.length:count;
  const wide=(base+count-1)>=65535;
  if((wide&&b.I.BYTES_PER_ELEMENT===2)||b.ni+nIdx>b.ci)b.indexRoom(nIdx,wide);
  const I=b.I;
  let q=b.ni;
  if(indices){
    for(let i=0;i<nIdx;i++)I[q+i]=base+indices[i];
  }else{
    for(let i=0;i<nIdx;i++)I[q+i]=base+i;
  }
  b.ni=q+nIdx;
}
const at=(x,y,z,ry=0,rx=0,rz=0,s)=>{
  _atP.set(x,y,z);
  _atQ.setFromEuler(_atE.set(rx,ry,rz,'YXZ'));
  if(s)_atS.set(s[0],s[1],s[2]);else _atS.set(1,1,1);
  return _atM.compose(_atP,_atQ,_atS);
};
const UB=new T.BoxGeometry(1,1,1),UP=UB.attributes.position.array,UN=UB.attributes.normal.array,UU=UB.attributes.uv.array,UI=Uint16Array.from(UB.index.array),RM=new T.Matrix4(),EU=new T.Euler();
const box=(mat,x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>{
  c=C(c);
  const trim=W.details&&w>0&&h>0&&d>0&&trimBox(w,h,d);
  // Untextured rails and frames all use the same unit cube and RGB tint.
  if(trim&&(mat==='metal'||mat==='white')){
    W.details.box(mat,x,y,z,w,h,d,c,ry,rx,rz);
    return;
  }
  const b=trim&&mat==='plain'?W.details.batch(mat,x,z,W.Buf):buf(mat,x,z);
  const k=b.nv,Y=y+h/2;
  b.room(24);
  const {P,N,U,C:col}=b;
  const cr=Math.min(65535,c[0]*32768),cg=Math.min(65535,c[1]*32768),cb=Math.min(65535,c[2]*32768);
  if(!rx&&!rz){// upright boxes need no matrix, and nearly all are upright
    const q=ry?Math.cos(ry):1,t=ry?Math.sin(ry):0;
    for(let i=0;i<24;i++){
      const f=i>>2,X=UP[i*3]*w,Z=UP[i*3+2]*d,a=UN[i*3],n=UN[i*3+2],vi=k+i,bi=vi*3,bj=vi*4;
      P[bi]=x+q*X+t*Z;P[bi+1]=Y+UP[i*3+1]*h;P[bi+2]=z-t*X+q*Z;
      N[bj]=Math.round((q*a+t*n)*127);N[bj+1]=Math.round(UN[i*3+1]*127);N[bj+2]=Math.round((q*n-t*a)*127);
      if(U){U[vi*2]=UU[i*2]*(f<2?d:w)/3;U[vi*2+1]=UU[i*2+1]*(f===2||f===3?d:h)/3}
      col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    }
  }else{
    const e=RM.makeRotationFromEuler(EU.set(rx,ry,rz,'YXZ')).elements;
    for(let i=0;i<24;i++){
      const f=i>>2,X=UP[i*3]*w,H=UP[i*3+1]*h,Z=UP[i*3+2]*d,a=UN[i*3],m=UN[i*3+1],n=UN[i*3+2],vi=k+i,bi=vi*3,bj=vi*4;
      P[bi]=x+e[0]*X+e[4]*H+e[8]*Z;P[bi+1]=Y+e[1]*X+e[5]*H+e[9]*Z;P[bi+2]=z+e[2]*X+e[6]*H+e[10]*Z;
      N[bj]=Math.round((e[0]*a+e[4]*m+e[8]*n)*127);N[bj+1]=Math.round((e[1]*a+e[5]*m+e[9]*n)*127);N[bj+2]=Math.round((e[2]*a+e[6]*m+e[10]*n)*127);
      if(U){U[vi*2]=UU[i*2]*(f<2?d:w)/3;U[vi*2+1]=UU[i*2+1]*(f===2||f===3?d:h)/3}
      col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    }
  }
  b.nv=k+24;
  const wide=(k+23)>=65535;
  if((wide&&b.I.BYTES_PER_ELEMENT===2)||b.ni+36>b.ci)b.indexRoom(36,wide);
  const I=b.I,ni=b.ni;
  for(let i=0;i<36;i++)I[ni+i]=k+UI[i];
  b.ni=ni+36;
};
const cyl=(mat,x,y,z,r,h,c,n=14,r1=r)=>{
  const color=C(c);
  const small=trimRod(2*Math.max(r,r1),h);
  const trim=small&&W.details&&(mat==='plain'||mat==='metal'||mat==='white');
  const b=trim?W.details.batch(mat,x,z,W.Buf,mat==='plain'):buf(mat,x,z);
  const {cs,sn}=cylTrig(n);
  const slope=h?(r-r1)/h:0,inv=1/Math.hypot(1,slope),nyS=Math.round(slope*inv*127);
  const cr=Math.min(65535,color[0]*32768),cg=Math.min(65535,color[1]*32768),cb=Math.min(65535,color[2]*32768);
  const hasTop=r1>0,hasBot=r>0;
  const nVerts=(n+1)*2+(hasTop?n+2:0)+(hasBot?n+2:0);
  const nIdx=n*6+(hasTop?n*3:0)+(hasBot?n*3:0);
  const base=b.nv;
  b.room(nVerts);
  const {P,N,U,C:col}=b;
  let vi=base;
  const y0=y,y1=y+h;
  // Side ring (matching Three.js CylinderGeometry UVs & normals)
  for(let i=0;i<=n;i++){
    const sx=sn[i],cz=cs[i],u=i/n;
    const nx=Math.round(sx*inv*127),nz=Math.round(cz*inv*127);
    let bi=vi*3,bj=vi*4;
    P[bi]=x+r1*sx;P[bi+1]=y1;P[bi+2]=z+r1*cz;
    N[bj]=nx;N[bj+1]=nyS;N[bj+2]=nz;
    if(U){U[vi*2]=u;U[vi*2+1]=1}
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    vi++;
    bi=vi*3;bj=vi*4;
    P[bi]=x+r*sx;P[bi+1]=y0;P[bi+2]=z+r*cz;
    N[bj]=nx;N[bj+1]=nyS;N[bj+2]=nz;
    if(U){U[vi*2]=u;U[vi*2+1]=0}
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    vi++;
  }
  const topCenter=vi;
  if(hasTop){
    let bi=vi*3,bj=vi*4;
    P[bi]=x;P[bi+1]=y1;P[bi+2]=z;N[bj]=0;N[bj+1]=127;N[bj+2]=0;
    if(U){U[vi*2]=.5;U[vi*2+1]=.5}
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    vi++;
    for(let i=0;i<=n;i++){
      const sx=sn[i],cz=cs[i];
      bi=vi*3;bj=vi*4;
      P[bi]=x+r1*sx;P[bi+1]=y1;P[bi+2]=z+r1*cz;N[bj]=0;N[bj+1]=127;N[bj+2]=0;
      if(U){U[vi*2]=sx*.5+.5;U[vi*2+1]=cz*.5+.5}
      col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
      vi++;
    }
  }
  const botCenter=vi;
  if(hasBot){
    let bi=vi*3,bj=vi*4;
    P[bi]=x;P[bi+1]=y0;P[bi+2]=z;N[bj]=0;N[bj+1]=-127;N[bj+2]=0;
    if(U){U[vi*2]=.5;U[vi*2+1]=.5}
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
    vi++;
    for(let i=0;i<=n;i++){
      const sx=sn[i],cz=cs[i];
      bi=vi*3;bj=vi*4;
      P[bi]=x+r*sx;P[bi+1]=y0;P[bi+2]=z+r*cz;N[bj]=0;N[bj+1]=-127;N[bj+2]=0;
      if(U){U[vi*2]=sx*.5+.5;U[vi*2+1]=-cz*.5+.5}
      col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
      vi++;
    }
  }
  b.nv=vi;
  const wide=(vi-1)>=65535;
  if((wide&&b.I.BYTES_PER_ELEMENT===2)||b.ni+nIdx>b.ci)b.indexRoom(nIdx,wide);
  const I=b.I;
  let q=b.ni;
  for(let i=0;i<n;i++){
    const a=base+i*2,c0=a+2;
    I[q++]=a;I[q++]=a+1;I[q++]=c0+1;
    I[q++]=a;I[q++]=c0+1;I[q++]=c0;
  }
  if(hasTop)for(let i=0;i<n;i++){I[q++]=topCenter;I[q++]=topCenter+1+i;I[q++]=topCenter+2+i}
  if(hasBot)for(let i=0;i<n;i++){I[q++]=botCenter;I[q++]=botCenter+2+i;I[q++]=botCenter+1+i}
  b.ni=q;
};
const pyr=(mat,x,y,z,w,h,c,ry=0,d=w)=>put(mat,UNIT_PYR,at(x,y+h/2,z,ry,0,0,[w,h,d]),c);
const ball=(mat,x,y,z,r,c,sy=1)=>put(mat,SPH18,at(x,y,z,0,0,0,[r,r*sy,r]),c,2*r*Math.max(1,Math.abs(sy))<.45);
const beam=(mat,a,b0,w,h,c)=>{
  const dx=b0.x-a.x,dy=b0.y-a.y,dz=b0.z-a.z,l=Math.hypot(dx,dy,dz);
  if(!l)return;
  const mx=(a.x+b0.x)*.5,my=(a.y+b0.y)*.5,mz=(a.z+b0.z)*.5;
  const ry=Math.atan2(dx,dz),rx=-Math.asin(Math.max(-1,Math.min(1,dy/l)));
  const color=C(c);
  const small=trimRod(Math.max(w,h),l);
  const trim=small&&W.details&&(mat==='plain'||mat==='metal'||mat==='white');
  const b=trim?W.details.batch(mat,mx,mz,W.Buf,mat==='plain'):buf(mat,mx,mz);
  const k=b.nv;
  b.room(24);
  const {P,N,U,C:col}=b;
  const cr=Math.min(65535,color[0]*32768),cg=Math.min(65535,color[1]*32768),cb=Math.min(65535,color[2]*32768);
  const e=RM.makeRotationFromEuler(EU.set(rx,ry,0,'YXZ')).elements;
  for(let i=0;i<24;i++){
    const X=UP[i*3]*w,H=UP[i*3+1]*h,Z=UP[i*3+2]*l,na=UN[i*3],nm0=UN[i*3+1],nn=UN[i*3+2],vi=k+i,bi=vi*3,bj=vi*4;
    P[bi]=mx+e[0]*X+e[4]*H+e[8]*Z;P[bi+1]=my+e[1]*X+e[5]*H+e[9]*Z;P[bi+2]=mz+e[2]*X+e[6]*H+e[10]*Z;
    N[bj]=Math.round((e[0]*na+e[4]*nm0+e[8]*nn)*127);N[bj+1]=Math.round((e[1]*na+e[5]*nm0+e[9]*nn)*127);N[bj+2]=Math.round((e[2]*na+e[6]*nm0+e[10]*nn)*127);
    if(U){U[vi*2]=UU[i*2];U[vi*2+1]=UU[i*2+1]}
    col[bj]=cr;col[bj+1]=cg;col[bj+2]=cb;col[bj+3]=65535;
  }
  b.nv=k+24;
  const wide=(k+23)>=65535;
  if((wide&&b.I.BYTES_PER_ELEMENT===2)||b.ni+36>b.ci)b.indexRoom(36,wide);
  const I=b.I,ni=b.ni;
  for(let i=0;i<36;i++)I[ni+i]=k+UI[i];
  b.ni=ni+36;
};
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
  if(o.materialOnly)return entry.m;
  const q=new T.Mesh(SIGN_GEO,entry.m);
  q.position.set(x,y,z);q.rotation.y=ry;q.scale.set(w,h,1);
  staticMeshes.push(q);
  const r=Math.max(180,120*Math.min(w,h)+60*Math.max(w,h));
  smallSigns.push({m:q,r2:r*r});
  S.add(q);return q}
// nearest outside wall of a building near (x,z), looking toward (dx,dz)
function face(x,z,dx,dz,far=60){let b=null;for(const t of tops)for(let i=0;i<t.p.length;i++){const a=t.p[i],e=t.p[(i+1)%t.p.length],mxx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,d=Math.hypot(mxx-x,mz-z);if(d>far)continue;const L=Math.hypot(e[0]-a[0],e[1]-a[1]);if(L<3)continue;let nx=-(e[1]-a[1])/L,nz=(e[0]-a[0])/L;const f=nx*dx+nz*dz;if(f<.7)continue;const sc=d-L*.35;if((!b||sc<b.sc)&&!inBld(mxx+nx*1.2,mz+nz*1.2))b={sc,x:mxx+nx*.12,z:mz+nz*.12,nx,nz,L,top:t.top,lo:t.shop?ground(mxx,mz)+.15:t.lo,ry:Math.atan2(nx,nz)}}return b}
export const roadGap=W.roadGap;
let BG=null,BN=0;export const inBld=(x,z)=>{if(!BG||BN!==tops.length){BG=new Map();BN=tops.length;for(const t of tops){const X=t.p.map(q=>q[0]),Z=t.p.map(q=>q[1]);for(let i=Math.floor(Math.min(...X)/32);i<=Math.floor(Math.max(...X)/32);i++)for(let j=Math.floor(Math.min(...Z)/32);j<=Math.floor(Math.max(...Z)/32);j++){const k=i*8192+j;BG.has(k)?BG.get(k).push(t.p):BG.set(k,[t.p])}}}
  return(BG.get(Math.floor(x/32)*8192+Math.floor(z/32))||[]).some(p=>inside(p,x,z))};
// iron railings between white piers, left open where a street passes
let FM;function fence(P,h=1.9,step=6){if(!FM){const[c,g]=cv(256,256);g.fillStyle='#15191a';for(let i=0;i<16;i++)g.fillRect(i*16+5,10,5,246);for(const y of[24,120,236])g.fillRect(0,y,256,8);const t=tx(c);t.wrapS=T.RepeatWrapping;FM=new T.MeshStandardMaterial({map:t,alphaTest:.4,alphaToCoverage:true,side:T.DoubleSide,roughness:.5,metalness:.4});
    // Past about fourteen metres the bars blend into less than the cut-off
    // and used to vanish. Let their share of a pixel decide instead. Without
    // multisampling every third column of pixels stands for the bars.
    FM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',
      '#ifdef ALPHA_TO_COVERAGE\nif(diffuseColor.a<.08)discard;\n#else\nfloat spread=fwidth(vMapUv.x)*64.;\nif(diffuseColor.a<(spread<1.?.4:mod(gl_FragCoord.x,3.)<1.?.15:.5))discard;\n#endif')};
    FM.customProgramCacheKey=()=>'estate-fence'}
  mats.estateFence??=FM;
  for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/step)),q=i=>[a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m];const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,l=L/m/1.6;for(let i=0;i<m;i++){const s=q(i),e=q(i+1),c=[(s[0]+e[0])/2,(s[1]+e[1])/2];if(Math.min(roadGap(...s),roadGap(...e),roadGap(...c))<.6||inBld(...c))continue;const y=ground(...s),y1=ground(...e);buf('estateFence',c[0],c[1]).quad([s[0],y,s[1]],[e[0],y1,e[1]],[e[0],y1+h,e[1]],[s[0],y+h,s[1]],[nx,0,nz],[[0,0],[l,0],[l,1],[0,1]],[1,1,1]);walls.push([...s,...e]);box('white',s[0],y-.3,s[1],.42,h+.55,.42,WH);box('white',s[0],y+h+.25,s[1],.56,.12,.56,WH)}}}
// a painted patch of ground: px pixels per metre
// where painted ground is hard underfoot, so that no grass comes up through it; a small copy of each picture is kept
let maskPen=null;
const PAVED=[],PAVED_GRID=new Map();
function addPaved(p){
  PAVED.push(p);
  const x0=Math.floor(p.x0/64),x1=Math.floor(p.x1/64),z0=Math.floor(p.z0/64),z1=Math.floor(p.z1/64);
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){
    const k=gx*8192+gz;
    let bucket=PAVED_GRID.get(k);
    if(!bucket){bucket=[];PAVED_GRID.set(k,bucket)}
    bucket.push(p);
  }
}
export const paved=(x,z)=>{
  const list=PAVED_GRID.get(Math.floor(x/64)*8192+Math.floor(z/64));
  if(!list)return false;
  for(let n=0;n<list.length;n++){
    const p=list[n];
    if(x<p.x0||x>p.x1||z<p.z0||z>p.z1)continue;
    if(p.hard[Math.min(p.w-1,(x-p.x0)*2|0)+Math.min(p.h-1,(z-p.z0)*2|0)*p.w])return true;
  }
  return false;
};
// Fitted paving puts its vertices on the 2 m lines of the terrain grid,
// so that a change of grade between them can't come through the surface.
const gradeLines=(a,b)=>{
  const lines=[a];
  for(let v=2*Math.floor(a/2)+2;v<b;v+=2)lines.push(v);
  return [...lines,b];
};
// Level terraces have their own absolute height. Avoid sampling terrain
// beneath them and keep the bounds and UVs tied to the finished surface.
export function patchGeometry(x0,z0,x1,z1,yo,level,fitted){
  const w=x1-x0,d=z1-z0,flat=level!==undefined;
  if(fitted){
    const X=gradeLines(x0,x1),Z=gradeLines(z0,z1);
    const G=new T.PlaneGeometry(w,d,X.length-1,Z.length-1).rotateX(-PI/2),{position:p,uv}=G.attributes;
    for(let i=0;i<p.count;i++){
      const x=X[i%X.length],z=Z[i/X.length|0];
      p.setXYZ(i,x,ground(x,z)+yo,z);
      uv.setXY(i,(x-x0)/w,(z1-z)/d);
    }
    G.computeBoundingBox();G.computeBoundingSphere();
    return G;
  }
  const G=new T.PlaneGeometry(w,d,flat?1:Math.ceil(w/3),flat?1:Math.ceil(d/3)).rotateX(-PI/2);
  const p=G.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+(x0+x1)/2,z=p.getZ(i)+(z0+z1)/2;
    p.setXYZ(i,x,flat?level:ground(x,z)+yo,z);
  }
  G.computeBoundingBox();G.computeBoundingSphere();
  return G;
}
function patch(x0,z0,x1,z1,px,draw,yo=.06,rough=.9,cutGrass=true,level,fitted){
  const w=x1-x0,d=z1-z0,[c,g]=cv(Math.round(w*px),Math.round(d*px));
  g.scale(px,px);
  draw(g,w,d);
  {
    // Read the small copy back a tile at a time through one shared canvas,
    // and keep a byte a sample: hard underfoot or not.
    const W1=Math.ceil(w*2),H1=Math.ceil(d*2),n=256,hard=new Uint8Array(W1*H1);
    const q=(maskPen??=cv(n,n))[1];
    for(let v=0;v<H1;v+=n)for(let u=0;u<W1;u+=n){
      const nx=Math.min(n,W1-u),nz=Math.min(n,H1-v);
      q.setTransform(1,0,0,1,-u,-v);
      q.globalCompositeOperation='copy';
      q.drawImage(c,0,0,W1,H1);
      const rgba=q.getImageData(0,0,nx,nz).data;
      for(let j=0,o=0;j<nz;j++)for(let i=0;i<nx;i++,o+=4){
        const r=rgba[o],l=rgba[o+1],b=rgba[o+2];
        hard[(v+j)*W1+u+i]=rgba[o+3]>100&&!(l>r*1.1&&b<l*.66)?1:0;
      }
    }
    addPaved({x0,z0,x1,z1,w:W1,h:H1,hard});
  }
  const G=patchGeometry(x0,z0,x1,z1,yo,level,fitted);
  for(const attr of Object.values(G.attributes))attr.onUpload(dropUploadedArray);
  if(G.index)G.index.onUpload(dropUploadedArray);
  const m=new T.Mesh(G,new T.MeshStandardMaterial({map:tx(c),roughness:rough,transparent:true,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  // The small paving mask above is all the ride needs after upload.
  m.material.userData.ground=[w,d];                // size in metres, for the scanned grain
  m.material.map.onUpdate=releasePaint;
  if(cutGrass)lawn(m.material);m.receiveShadow=true;staticMeshes.push(m);S.add(m);return m}

// painted lawns give way to the real grass below them
const lawn=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=1.-smoothstep(1.12,1.3,diffuseColor.g/max(diffuseColor.r,1e-3))*(1.-smoothstep(.36,.46,diffuseColor.b/max(diffuseColor.g,1e-3)));')};m.customProgramCacheKey=()=>'patch'};
const speck=(g,w,d,n,a)=>{const r=rng(w*31+d);for(let i=0;i<n;i++){g.fillStyle=r()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`;g.fillRect(r()*w,r()*d,.15+r()*.5,.15+r()*.5)}};
const hedge=(x,z,R,a0,a1,h=.8,w=.9,c='#2f4a20')=>{const n=Math.ceil((a1-a0)*R/1.1),r=rng(R*7|0);for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R,k=C(c).map(v=>v*(.75+r()*.6));PLANTS.push([X,Z,ground(X,Z)-.06,w*.62,[k[0]*22+.35,k[1]*17+.3,k[2]*24+.25]])}};
let WM;const water=(g,x,y,z,tint)=>{WM??=new T.MeshStandardMaterial({color:0x2f9fc4,roughness:.06,metalness:.1,normalMap:W.waterMat.normalMap,normalScale:new T.Vector2(.25,.25),envMapIntensity:1.2});mats.poolWater??=WM;if(tint)mats.dimWater??=Object.assign(WM.clone(),{color:new T.Color(tint),envMapIntensity:.5});const pos=g.attributes.position,uv=g.attributes.uv,cx=x+(pos.count?pos.getX(0):0),cz=z+(pos.count?pos.getZ(0):0),b=buf(tint?'dimWater':'poolWater',cx,cz),base=b.nv;b.room(pos.count);for(let i=0;i<pos.count;i++)b.v(pos.getX(i)+x,pos.getY(i)+y,pos.getZ(i)+z,0,1,0,uv?uv.getX(i):0,uv?uv.getY(i):0,1,1,1);const idx=g.index?.array;if(idx)for(let i=0;i<idx.length;i+=3)b.tri(base+idx[i],base+idx[i+1],base+idx[i+2]);else for(let i=0;i<pos.count;i+=3)b.tri(base+i,base+i+1,base+i+2)};
function pool(x0,z0,x1,z1,lanes){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2,y=ground(x,z)+.1;for(const[a,b,c,e]of[[x,z0-.9,w+3.6,1.8],[x,z1+.9,w+3.6,1.8],[x0-.9,z,1.8,d],[x1+.9,z,1.8,d]])box('pave',a,y-.5,b,c,.62,e,'#e6dcc6');const g=new T.PlaneGeometry(w,d).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/7,u.getY(i)*d/7);water(g,x,y+.02,z);solid(x,z,w+1,d+1);if(lanes)for(let i=1;i<lanes;i++)box('white',x0+w*i/lanes,y+.03,z,.1,.05,d,i%2?'#d8432b':'#f3f3ee')}
// a pool of any outline: smooth closed line through P, level water, stone rim that reaches down on the low side
function pond(P,o={}){const c=o.sharp?null:new T.CatmullRomCurve3(P.map(p=>V(p[0],0,p[1])),true),R=c?c.getPoints(o.n||40).slice(0,-1).map(p=>[p.x,p.z]):P,ys=R.map(p=>ground(...p)),y=o.y??Math.max(...ys)+.12,lo=Math.min(...ys)-.5,g=new T.ShapeGeometry(new T.Shape(R.map(p=>new T.Vector2(p[0],-p[1])))).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/7,u.getY(i)/7);water(g,0,y,0);
  R.forEach((a,i)=>{const b=R[(i+1)%R.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);box('plain',(a[0]+b[0])/2,lo,(a[1]+b[1])/2,l+.35,y+.2-lo,.7,o.c||'#d3bf9c',Math.atan2(-(b[1]-a[1]),b[0]-a[0]));walls.push([...a,...b])});return y}
const SPH=new T.SphereGeometry(1,14,9),blob=(x,y,z,s,c,ry=0,rz=0)=>put('plain',SPH,at(x,y,z,ry,0,rz,s),c);
const hip=(x,y,z,w,d,h,ry=0,c='#ffffff')=>put('tile',UNIT_PYR,at(x,y+h/2,z,ry,0,0,[w,h,d]),c,false,(w+d)/2.2,Math.hypot(w/2,h)/2.2);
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
  // Batch all banners along the route into one instanced mesh.
  let banner;
  const bannerPos=[];
  function postBanner(x,y,z,angle){
    if(print===sign){bannerPos.push([x,y,z,angle]);return}
    if(!banner){
      banner=print([...'祈福倚湖湾'],x,y,z,angle,.95,3.4,{bg:'#54307c',fg:'#f3e9ff',glow:.25,fill:.8});
      return;
    }
    const copy=banner.clone();
    copy.position.set(x,y,z);copy.rotation.y=angle;staticMeshes.push(copy);S.add(copy);
  }
  for(let q=-500;q<=850;q+=45){
    if(q===85&&W.D.avenueApproach)continue; // centre of the roundabout pool
    const X=bannerPostX(q),Y=ground(X,q);if(roadGap(X,q)<.8)continue;
    cyl('metal',X,Y-.2,q,.13,10.2,'#8f9798',8,.08);for(const s of[-1,1]){beam('metal',V(X,Y+9.9,q),V(X+s*2.6,Y+10.4,q),.09,.09,'#8f9798');box('white',X+s*2.8,Y+10.3,q,.9,.14,.3,[.9,.9,.86])}if(q<200){for(const s of[-1,1])postBanner(X+.75,Y+6.6,q+s*.02,s>0?0:PI);box('metal',X+.6,Y+8.3,q,1.2,.05,.05,'#777777')}walls.push([X-.15,q,X+.15,q])}
  if(bannerPos.length){
    const [bx,by,bz]=bannerPos[0];
    const mat=sign([...'祈福倚湖湾'],bx,by,bz,0,.95,3.4,{bg:'#54307c',fg:'#f3e9ff',glow:.25,fill:.8,materialOnly:true});
    const inst=new T.InstancedMesh(SIGN_GEO,mat,bannerPos.length);
    const box3=new T.Box3();
    for(let i=0;i<bannerPos.length;i++){
      const [px,py,pz,ang]=bannerPos[i];
      inst.setMatrixAt(i,at(px,py,pz,ang,0,0,[.95,3.4,1]));
      box3.expandByPoint(_pv.set(px-.6,py-1.8,pz-.6));
      box3.expandByPoint(_pv.set(px+.6,py+1.8,pz+.6));
    }
    inst.boundingBox=box3;
    inst.boundingSphere=box3.getBoundingSphere(new T.Sphere());
    inst.instanceMatrix.onUpload(dropUploadedArray);
    staticMeshes.push(inst);
    S.add(inst);
  }
}
// ---------- the big lawn roundabout and the fountains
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
// Estimated gatehouse positions. The two arms of the service loop are
// asymmetric about the school gate. Keep the booths outside both lanes.
export {schoolGatehouses};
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
function hospital(site,items=lakeItems){
  const {sign}=site;
  const north=W.D.hospitalNorth;
  if(north){
    items.push(...makeHospitalCourts(site));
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
    items.push(...makeHospitalSouth(site));
    site=litHospital(site);
    makeHospitalWest(site);
  }
  const tower=tops.find(t=>t.podium===6&&t.name==='二号楼');
  if(tower)hospitalFront(tower,site);
  if(north&&tower){hospitalAvenue(site,tower);hospitalConnection(site,tower);items.push(...hospitalEntries(site),...hospitalRound(site))}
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
function northernApproaches(site,items=lakeItems){
  if(W.D.mingjia)items.push(...makeYaofu(site));
  if(W.D.aqu&&W.D.bqu)items.push(...fulinRoad(site));
  if(W.D.aqu&&W.D.bqu)items.push(...nineteenthGarden({...site,water}));
  if(W.D.aqu&&W.D.bqu)items.push(...fuhuaPool({...site,water}));
  if(W.D.aqu&&W.D.bqu)eastPortals(site);
  if(W.D.cqu)items.push(...cquAvenue(site),...cquLinks({...site,put,at,canopyLamps}));
  if(W.D.cqu){
    const corner={...site,compact:!!site.compact,D:W.D,roads:W.roads,put,at,cyl,beam,V,pyr,canopyLamps,night,mats,cv,tx,solid,lin,rng,walls,fits:W.fits};
    items.push(...cquCorners(corner),...fuhuaCourtGates(corner),...cquLawn(corner));
    if(!schoolVerge(W.roads))hedgeTops({...site,mats,cv,tx,rng,compact:!!site.compact});
    bikeRows(corner,cornerBikes);
    if(W.D.cultureClub&&!corner.compact)hallCycles(corner);
  }
  if(W.D.cqu)items.push(...fuyinRoad(site));
  if(W.D.cqu&&W.D.bqu)fuhuaFronts(site);
  items.push(...wonderlandLetters({...site,put}));
  if(W.fuhuaJunction){
    fuhuaPaving(site,true);
    crossingPaving(site);
    junctionSignals(site,W.fuhuaJunction);
    items.push(...fuhuaVerge({...site,canopyLamps}),...junctionEdges(site));
  }
  if(W.D.waterClub)items.push(...clubNorthPlanting(ground));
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
    items.push(...makeYardPlatforms(site));
    makeYardLink(site);
  }
  const office=tops.find(t=>site.compact?isOffice(t,W.D):t.office);
  if(office){
    const greenery=[...makeOfficeTower(site,office),...makeOfficeGardens(site,office)];
    items.push(...(site.compact?greenery.filter((t,i)=>t.k!==2||i%2===0):greenery));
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
    if(W.roads[439]?.w===7.6)terminalApproach(site,items);
    if(W.roads[722]?.one===1&&W.roads[724]?.one===1){
      transportMedian(site,terminal);
      boardingPaint(site,terminal);
    }
  }
}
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

function metro(compact=false,items=lakeItems){
  ensureClubGlass(mats);
  const glassBands=(portal,side)=>metroGlassBands(
    buf('metal',...portal.point(side*3.58,-portal.length/2)),portal,side);
  const env={box,beam,V,cyl,solid,sign,font:FONT,ground,mats,glassBands,compact,night};
  for(const portal of W.metroSite.portals){
    if(portal.ref==='B'){
      metroBeds({...W,box},portal,items);
      metroApproach({...env,lin,buf,terminal:tops.find(t=>t.terminal)},portal,items);
    }
    metroEntrance(env,portal);
    if(portal.ref==='A')metroAApproach({...env,lin,buf},portal);
    if(portal.ref==='C')metroCApproach({...env,lin,buf},portal);
  }
}
// ---------- the lake
function lake(wl=W.waters.find(w=>inside(w.o,300,600)),compact=false,items=lakeItems){
  if(!wl)return;
  const lv=wl.y;
  const site={ground,box,beam,V,buf,cyl,solid,mats,night,items,compact,details:W.details,Buf:W.Buf};
  lakePromenade(site,lv);
  lakeRecreation({...site,compact,sign,rng,lin,put,at,inBld,roadGap,water,pool,walls,pavilion,hip,speck,patch},lv);
  lakeCircuit({...site,canopyLamps,sign,rng,lin,put,at,walls},wl,lv);
  if(yihuCorner(W.roads))yihuJunction({...site,sign,rng,lin});
  // a low stone edge all round the water, with a rail on the promenade side
  const E=wl.o;
  lakeLip(site,E,lv);
  for(let i=0;i<E.length;i++){
    const a=E[i],b=E[(i+1)%E.length];
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)continue;
    if(a[0]>536&&a[1]>700&&a[1]<790)promenadeRail({...site,lin,roads:W.roads},a,b,lv,E);
  }
}
/* where neighbours stand and chat: x, z, way to face, kind, seed */export const GATES=[];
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
  if(W.D.cqu)
  // Loose covers over the drains at the verge kerbs of 三街 and 五街. Stops
  // 09004800121705021612182049B and 09004800121705021616127749B.
  for(const [road,name] of [[695,'三街'],[696,'五街']])
    gutterSlabs({roads:RD,at:W.at,roadY:W.roadY,ground,buf,lin,compact},{road,name,inset:11.5,out:1.8});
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
    // Both mouths of every C区 street have two or three covers in pale rings,
    // for example 09004800121705021615097049B.
    if(W.D.cqu&&/^福华.+街$/.test(q.n))for(const [X,o] of [[420.8,.3],[428.2,-.5],[593.4,.55],[596.6,-.35],[600,-1]]){
      const [x,z,u,v]=W.at(q,Math.abs(X-q.p[0][0])),b=x-v*o,c=z+u*o;
      slab('iron',b,c,u,v,.78,.78,y+.012,UV,[.8,.8,.8]);
      coverCollar({ground,buf,lin},b,c,y+.013,.39);
    }
    const bend=!!W.D.cuiyiEast&&eastRows(q);
    if(bend)for(const [d,o] of [[536.2,1.16],[543.38,1.92],
      // Three utility covers between the yellow table and gate islands.
      [661.1,-1.29],[659.94,-2.88],[660.96,-3.29]]){
      const [x,z,u,v]=W.at(q,d);
      slab('laneIron',x+v*o,z-u*o,u,v,.88,.88,y+.012,UV,[.92,.92,.9]);
    }
    const school=q.i===192&&schoolVerge(RD);
    if(school)for(const [x,z] of schoolCovers)slab('iron',x,z,0,1,.78,.78,y+.014,UV,[.8,.8,.8]);
    const front=q.i===4&&W.D.academy&&W.D.equ&&collegeJunction(RD);
    if(front)for(let i=0;i<frontCovers.length;i+=2){
      const x=frontCovers[i],z=frontCovers[i+1];
      slab('iron',x,z,0,1,.78,.78,(z<84.1||z>94.1?.157:y)+.014,UV,[.8,.8,.8]);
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
      // The paired covers beside the zebra are placed by collegeCorner.
      if(q.i===4&&Math.abs(d-collegeStripe)<2&&collegeJunction(RD))continue;
      if(fork&&d>80&&d<100)continue;
      if(school&&d<680||front&&onFront(a[0]))continue;
      if(bend&&(d>525&&d<550||d>655&&d<670))continue;
      const X=a[0]-a[3]*o,Z=a[1]+a[2]*o;
      slab('iron',X,Z,a[2],a[3],.78,.78,y+.012,UV,[.8,.8,.8]);
      if(W.D.cqu&&X>392&&X<625&&Z>-470&&Z<325)coverCollar({ground,buf,lin},X,Z,y+.013,.39);
    }
    // cracks, sealed repairs, tar patches and oil spots
    for(let d=5+r()*9;d<q.len-5;d+=7+r()*(q.c===7?13:10)){
      // Keep the long bitumen seam off the centre of the 3rd Street approach.
      const station=q.i===490&&Math.abs(d-221)<2?d+4.5:d;
      const a=W.at(q,station),k=r()<.42?0:r()<.5?1:r()<.6?3:2,s=[3.4,3.6,1.5+r()*1.6,1.2][k],o=(r()-.5)*Math.max(0,q.w-s-.5),t=k===2?0:r()*6.28,c=Math.cos(t),e=Math.sin(t),tx=a[2]*c-a[3]*e,tz=a[3]*c+a[2]*e,u=(k&1)*.5,v=(1-(k>>1))*.5;
      // No. 2 has its own slab repairs. Still consume the random width
      // so removing the spot beneath the hump cannot alter later streets.
      const width=s*(k===2?1.4+r():1);
      // The villa discs wear through to concrete along the wheel tracks.
      // Keep fine cracks and stains but omit rectangular asphalt repairs.
      if(k===2&&W.D.hupan&&onHupanPaving(q,station))continue;
      if(q.i===628&&q.n==='绿怡花园十八街'&&station>=69)continue;
      slab('crack',a[0]-a[3]*o,a[1]+a[2]*o,tx,tz,width,s,y+.008,[[u+.01,v+.01],[u+.49,v+.01],[u+.49,v+.49],[u+.01,v+.49]],[1,1,1])}
    if(!compact&&q.s&&q.len>60&&q.c<7)for(let d=22+r()*20;d<q.len-15;d+=48+r()*30){const a=W.at(q,d),s=r()<.5?-1:1,o=s*(q.w/2+1.85),x=a[0]-a[3]*o,z=a[1]+a[2]*o;if(inBld(x,z)||roadGap(x,z)<1.4)continue;const g=ground(x,z)+W.roadY(q.c)+.1,ry=Math.atan2(a[3]*s,-a[2]*s),L=(u,v)=>[x+Math.cos(ry)*u+Math.sin(ry)*v,z-Math.sin(ry)*u+Math.cos(ry)*v];
      const bench=r()<.55;
      if(occupiedVerge(x,z)||q.i===568&&foodLane(x,z))continue;
      // The north landing of the office bridge opens onto the through walk.
      if(bench&&q.i===333&&W.D.office&&Math.abs(x-679.75)<3.25&&z< -911)continue;
      // The west lamp at 656 m would leave only a handspan to this generated bench.
      if(q.i===9&&W.D.equ&&d>654&&d<657)continue;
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
      if(q.i===4&&W.D.academy&&dormFront(RD)&&(dormApron(x,z)||onFront(x)))continue;
      // Keep the reversing space behind the western row clear of generated bins.
      // The through walk and its bench are behind the diagonal bays.
      if(W.D.avenuePalms&&q.i===7&&x< -156&&z>=-517&&z< -278.2)continue;
      if(W.D.avenueApproach&&q.i===17&&x< -126&&z>=149&&z<=837)continue;
      if(W.D.avenueApproach&&q.i===18&&x< -157&&Math.abs(z-707.707)<.1)continue;
      // 福华路 has hooded bins at its corners and no benches: fuhua-edge.js.
      if(W.D.cqu&&(q.i===230&&z<-235||q.i===698&&x<627))continue;
      // No bin stands by the villa kerb in any circle of 2017. The ones on
      // the school side were placed one by one.
      if(q.i===192&&schoolVerge(RD)&&z> -576&&z<84)continue;
      if(q.i===192&&schoolVerge(RD)&&(schoolParking(x,z)||x<234&&z> -130&&z< -126))continue;
      // Nor along 环湖北路, which has its own blue bins.
      if(q.lakeDrive&&z>333&&z<531.5&&x>243&&x<575)continue;
      // None of the street views of 鸿福路 shows these bins or benches.
      if((q.i===11||q.i===267||q.i===568||q.i===569)&&x<430)continue;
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
  schoolGarage({...school,items:lakeItems,canopyLamps});
  schoolCanopy(school);
  makeSchoolSports(school,W.D);
  if(W.D.academy){
    const campus={...compactSite(scene),compact:true,sign:smallSign};
    const lower=tops.find(t=>t.academy===767);
    if(lower){
      makeLowerCourt(campus,lower);
      lakeItems.push(...makeRearWalk(campus,lower));
      lakeItems.push(...makeKindergarten(campus));
    }
    academyEntrance(campus,schoolGatehouses);
    schoolGarden(campus);
    fieldGallery(campus);
    lakeItems.push(...makeAcademyPlaza(campus),...rearLawn(campus),...makeDormCourt({...campus,patch:school.patch}));
    academyWest(campus);
  }
  laundryFront({tops,ground,box,buf,cyl,beam,V,lin,mats,items:lakeItems});
  freezeStatic();
}

export function _setState(p){
  if('lakeItems' in p)lakeItems=p.lakeItems;
  if('westItems' in p)westItems=p.westItems;
  if('estatesPlants' in p)estatesPlants=p.estatesPlants;
  if('clubPlants' in p)clubPlants=p.clubPlants;
  if('mingjiaTrees' in p)mingjiaTrees=p.mingjiaTrees;
  if('yuxiuTrees' in p)yuxiuTrees=p.yuxiuTrees;
  if('hilltopTrees' in p)hilltopTrees=p.hilltopTrees;
  if('equGround' in p)equGround=p.equGround;
  if('shoreGround' in p)shoreGround=p.shoreGround;
  if('breezeTrees' in p)breezeTrees=p.breezeTrees;
  if('huoliTrees' in p)huoliTrees=p.huoliTrees;
  if('mingduTrees' in p)mingduTrees=p.mingduTrees;
  if('banshanTrees' in p)banshanTrees=p.banshanTrees;
  if('hupanPlants' in p)hupanPlants=p.hupanPlants;
  if('kangyiPlants' in p)kangyiPlants=p.kangyiPlants;
  if('haiqingPlants' in p)haiqingPlants=p.haiqingPlants;
  if('yuePlants' in p)yuePlants=p.yuePlants;
  if('shanPlants' in p)shanPlants=p.shanPlants;
  if('hujingPlants' in p)hujingPlants=p.hujingPlants;
  if('cquPlants' in p)cquPlants=p.cquPlants;
  if('bquPlants' in p)bquPlants=p.bquPlants;
  if('aquPlants' in p)aquPlants=p.aquPlants;
  if('blocksDquPath' in p)blocksDquPath=p.blocksDquPath;
  if('blocksQingyiPath' in p)blocksQingyiPath=p.blocksQingyiPath;
}
export function _setScene(scene){S=scene}
export function _addStatic(m){staticMeshes.push(m);S.add(m)}
export const _core={put,at,box,cyl,pyr,ball,beam,solid,cv,tx,FONT,sign,face,fence,patch,speck,hedge,water,pool,pond,blob,hip,pavilion,gate,schoolGoal,hoop,schoolGarden,hospital,northernApproaches,metro,lake,streets,goldScreen,RB,WH,V,C,PI};
