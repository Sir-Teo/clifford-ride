import {lakeviewStreet,thresholdDrop} from './lakeview-grade.js';
import {thresholdSamples,thresholdPaving,nearThreshold,inThreshold} from './lakeview-thresholds.js';
import {tianhuBayLift} from './tianhu-parking.js';
import {mingjiaBayLift} from './mingjia-parking.js';
import {onStationSlope,stationDrop,stationPaint,stationRoad,stationSamples} from './station-return.js';
import {islandRim} from './fuyi-island.js';
import {dropPavement} from './pavement-drops.js';
import {westBayCut} from './lake-grid.js';
import {southBayCut} from './lakeview-south.js';
import {approachCut} from './kangyi-approach.js';
import {kangyiArcLift} from './kangyi-arc.js';
import {circleCut} from './avenue-circle-bays.js';
import {ridgePlan} from './ridge-court-plan.js';
import {clubZebraRoad,clubZebraDrop,clubZebraStations} from './office-landing.js';
import {joinKangyiApproach} from './kangyi-apron.js';
import {Buf as MeshBuffer,lin} from './mesh-buffer.js';
import {villaVergePlan,villaMargins,villaOffset} from './fuyi-verge.js';
import {islandPlan,islandFloor,islandCut} from './kornville-island.js';
import {villaCourtPlan,villaCourtFloor} from './kornville-court.js';
import {fitKornvilleLane,laneWidth} from './kornville-lane.js';
import {terracePlan} from './kornville-terrace.js';
import {kornvillePlan} from './kangyi-stone.js';
import {courtPlan,courtCut,courtStep,courtPaving,stopKerbs} from './fuyi-court.js';
import {southApronPlan} from './hupan-south.js';
import {northGatePlan} from './qingyi-north-gate.js';
import {qiTenthPlan,qiTenthCut,qiTenthPaving} from './qingyi-tenth.js';
import {schoolCut,schoolPaving,schoolPlan} from './fuyi-school.js';
import {qingyiPassage} from './qingyi-lanes.js';
import {sixthGrade} from './haiqing-sixth-grade.js';
import {porchGrid} from './cuiyi-porch-plan.js';
import {qingyiGrade} from './qingyi-grade.js';
import {hasCourtFinish} from './qingyi-courts.js';
import {qiTurnPlan,qiTurnCut,qiTurnPaving} from './qingyi-turn.js';
import {eastArmPlan,eastArmDash,eastArmPaving,eastArmWear,sixthBends} from './qingyi-east.js';
import {qingyiLowRoof} from './qingyi-low.js';
import {qiNorthPlan,qiNorthCut,qiNorthPaving,qiNorthIron} from './qingyi-north.js';
import {rimPlan,rimCut,rimPaving} from './qingyi-rim.js';
import {turnParking,parkingStep,parallelPaving,turnPaving,turnStations,turnLevel,turnCut} from './fuyi-turn.js';
import {westPlan,westPaving} from './qingyi-west.js';
import {secondPaving,secondPlan,secondLift,shoulderCell} from './qingyi-second.js';
import {qiCirclePlan,qiCirclePaving,qiCircleBay} from './qingyi-ring.js';
import {vergeCut,vergePlan,vergePaving,vergeInlet,vergeRoots} from './qingyi-verge.js';
import {junctionPlan,junctionCut,junctionPaving} from './qingyi-junction.js';
import {entryPlan,entryLine,entryCut,onEntry,entryPaving,entryParking} from './qingyi-entry.js';
import {starCut,starParking} from './shan-star-parking.js';
import {qiRoad,qiParking,qiBay,qiPaving} from './qingyi-south.js';
import {sideCut as shanSideCut} from './shan-side-plan.js';
import {westPlates} from './haiqing-plates.js';
import {spineRoad} from './shan-spine.js';
import {thirdGrade,thirdOpening} from './shan-third-plan.js';
import {ninthGrade} from './shan-ninth-grade.js';
import {eighthGrade} from './shan-eighth-plan.js';
import {starGrade,starLanding} from './shan-star-plan.js';
import {stepCut} from './shan-steps-plan.js';
import {fifthPaving} from './shan-fifth.js';
import {fifthLine} from './shan-fifth-plan.js';
import {southOpening} from './shan-south-plan.js';
import {walkOpening} from './shan-walk-kit.js';
import {bendPaving,bendCut as shanBendCut} from './shan-bend.js';
import {ninthRoad} from './shan-ninth-road.js';
import {forkLids,southHatches} from './shan-forks.js';
import {springLane,springCut} from './spring-lane.js';
import {funingMartPlan,funingMartCut} from './funing-mart-plan.js';
import {upperCut} from './east-approach.js';
import {northCut as shanNorthCut} from './shan-north.js';
import {breezeKerb,kerbCut} from './breeze-kerb.js';
import {bayFloors} from './parking-floor.js';
import {academyDriveGrade} from './academy-drive-grade.js';
import {clubPlan,clubCut} from './club-parking.js';
import {linkPlan,linkGrade,linkCut} from './yihu-link-plan.js';
import {firstStopCut} from './luyi-first-stop.js';
import {yiyunPlan,yiyunCut,yiyunRoad} from './yiyun-parking.js';
import {northPlan,northCut} from './yihu-north-plan.js';
import {benchPlan,benchCut} from './xiaofeng-parking.js';
import {utilityPlan,utilityCut} from './yihu-utility-plan.js';
import {eastLine} from './luyi-east-axis.js';
import {luyiEastParking,southRow,shadeApron} from './luyi-east-parking.js';
import {frontCut,frontWide} from './college-front-plan.js';
import {shopPlan,shopCut} from './yihu-shops-plan.js';
import {releaseSurfaceCopies,releasePixels} from './texture-copies.js';
import {releasePaint} from './static-paint.js';
import {closeDetails,trimPanel} from './detail.js';
import {compactAttributes} from './static-storage.js';
import {compactTerrain,weldStatic} from './static-vertices.js';
import {jinfuModel,jinfuGround} from './jinfu-plan.js';
import {yuzhengModel} from './yuzheng-site.js';
import {kangyiLoggias} from './kangyi-loggias.js';
import {kangyiParapet} from './kangyi-parapet.js';
import {kangyiVerge} from './kangyi-verge.js';
import {castIron,streetConcrete} from './garden-corner.js';
import {beachBed,pierBed} from './lake-pier.js';
import {shoreCourtGrade} from './lake-court-plan.js';
import {lakeReflection} from './lake-reflection.js';
import {eastWorksModel,worksGround} from './east-works.js';
import {towerFace,towerWindows} from './mingwang-tower.js';
import {mingwangModel,crownHeights} from './mingwang-site.js';
import {cutMingwang} from './mingwang-terrace.js';
import {oldYardModel} from './oldyard-site.js';
import {showroomShell} from './showrooms.js';
import {warehouseSite,warehouseShell,warehouseKerb} from './warehouse-fronts.js';
import {warehouseGrade} from './warehouse-grade.js';
import {warehouseWestSite,warehouseWestShell} from './warehouse-west.js';
import {kangyiParkingCut} from './kangyi-streets.js';
import {gatePlan,gateOpening,firstOpening} from './kangyi-first-plan.js';
import {cornerPlan,cornerCut} from './haiqing-corner-plan.js';
import {annexPlan,annexCut} from './haiqing-annex-plan.js';
import {channelPlan,channelWalk} from './haiqing-channel-plan.js';
import {circlePlan,circleWalk} from './haiqing-circle-plan.js';
import {gardenOpening} from './haiqing-stepping.js';
import {gardenWalk,haiqingWalk,walkCut,walkLinks} from './haiqing-walk.js';
import {firstStreet,tenthLine,tenthCut} from './luyi-streets.js';
import {dquCourts,dquApron,threeStoreyD} from './dqu-courts.js';
import {cuiyiGrade} from './cuiyi-grade.js';
import {gardens,cuiyiWalkSite,cuiyiWalkCut} from './cuiyi-walk.js';
import {luyiNineSite,nineLine,nineCut} from './luyi-nine.js';
import {cuiyiSouthSite,cuiyiSouthLine,cuiyiSouthCut} from './cuiyi-south.js';
import {street597,fifteenCut,cuiyiFifteenSite} from './cuiyi-fifteen.js';
import {street598,sixteenCut,cuiyiSixteenSite} from './cuiyi-sixteen.js';
import {seventeenVerge} from './cuiyi-seventeen-east.js';
import {street599,seventeenCut,isSeventeenStreet} from './cuiyi-seventeen.js';
import {cuiyiEastSite,cuiyiEastCut,path576} from './cuiyi-east.js';
import {lakeviewPassagePlan,passageCut} from './lakeview-passage.js';
import {lakeviewParking} from './lakeview-parking.js';
import {eightCut} from './avenue-eight.js';
import {avenuePalms,palmRowCut} from './qifu-palm-row.js';
import {qifuCrossingPlan,crossingCut,crossingMarks} from './qifu-crossing.js';
import {avenueApproach,avenueCut} from './avenue-approach.js';
import {qingyiSixthPlan} from './qingyi-sixth-plan.js';
import {ninthJunction,ninthOpening,ninthSkirt} from './diewu-ninth.js';
import {ninthVerge,eighthVerge,eighthStreetParking,diewuOpening} from './diewu-verge.js';
import {southRowParking,tenthDeck,fittedCourt,walkupDeck} from './diewu-south.js';
import {tenthCourt,courtPath} from './diewu-court.js';
import {diewuParking} from './diewu-parking.js';
import {hallCut} from './haiqing-hall-plan.js';
import {clubhouseBands} from './haiqing-drive.js';
import {haiqingWestParking,haiqingWestPavers} from './haiqing-west-parking.js';
import {wavePaving} from './haiqing-wave-walk.js';
import {haiqingParking,wavePlan,haiqingAprons} from './haiqing-parking.js';
import {haiqingGrade} from './haiqing-grade.js';
import {kangyiSideParking} from './kangyi-side-parking.js';
import {kangyiParking} from './kangyi-parking.js';
import {logisticsSite,logisticsTop} from './logistics-shed.js';
import {freightRoad,freightMarks,freightKerb} from './freight-gate.js';
import {loadingSite,loadingTop} from './loading-fronts.js';
import {westYardMouth} from './west-yard-drive.js';
import {onWestGate} from './west-checkpoint-apron.js';
import {wenxingSource,wenxingRoof} from './wenxing.js';
import {isTerminal,terminalTop} from './transport-site.js';
import {officeModel} from './office-site.js';
import {roof as officeRoof} from './office-tower.js';
// Builds the static world: ground, roads, buildings, water. No scene logic here.
import {dquPlantMaterial} from './dqu-plants.js';
import {drawRooms,roomLayers} from './room-layers.js';
import {casement,sill,condenserFace,paneSeal,sealedGlass} from './facade-detail.js';
import {southDModel} from './dqu-south.js';
import {dquSiteIndex} from './dqu-site.js';
import {dquBuilding,drawDquTrim} from './dqu-elevation.js';
import {qingyiSite,qingyiLowId} from './qingyi-site.js';
import {cuiyiRoof} from './cuiyi-roofs.js';
import {cuiyiIndex} from './cuiyi-site.js';
import {lvyiRoof,levelLvyiRoofs} from './lvyi-roofs.js';
import {luyiSiteIndex} from './luyi-site.js';
import {qingluPlan,qingluTrim,ironPattern} from './qinglu-elevation.js';
import {diewuSite,kangyiGardenId,louvredEnd} from './diewu-site.js';
import {upperVerge,upperOpening} from './kangyi-upper.js';
import {rowOpening,rowVerge} from './kangyi-rows.js';
import {slotVerge,slotOpening} from './kangyi-slots.js';
import {northVerge,northOpening} from './kangyi-north.js';
import {kangyiOpening} from './kangyi-third.js';
import {endVerge,endOpening,westernLane,westernMouth} from './kangyi-ends.js';
import {endRoof,endPlanting} from './diewu-ends.js';
import {planDiewuDoors} from './diewu-doors.js';
import {walkupPlan,walkupTrim,balconyKey,walkupPanels,walkupIron,dryingRack} from './diewu-elevation.js';
import {staticRange,fineBins} from './static-range.js';
import * as T from './lib/three.module.min.js';
import {facesSchoolRoad,terraceArch} from './fittings.js';
import {junctions} from './data/junctions.js';
import {entranceSpan} from './garden-frontages.js';
import {gardenRowGateX,gardenRowGateHalf} from './garden-row-frontage.js';
import {rowGardens,gardenRoad,gardenCuts,streetCars,gardenScooters,replacedGardenBuilding,villas as gardenFootprints} from './garden-lane.js';
import {terraceDoorIndex} from './terrace-doors.js';
import {huoliModel} from './huoli-layout.js';
import {campusLayout} from './campus-layout.js';
import {campusModel,isWonderland,shoppingCentre,buildingProfile,hasEntrance,facadeRow,facadeBands,wallSeed,roofSupport} from './architecture.js';
import {lobbyIndex} from './tower-entry.js';
import {individualSites} from './hongfu-site.js';
import {huoliProfile,huoliEnd} from './huoli-fronts.js';
import {dynamicGarden} from './huoli-site.js';
import {banshanProfile,banshanEnd} from './banshan-fronts.js';
import {hospitalCourtPart} from './hospital-court.js';
import {zhongfuSite} from './zhongfu-site.js';
import {zhongfuWall} from './zhongfu-market.js';
import {fuyiPart} from './fuyi.js';
import {schoolDivider} from './school-divider.js';
import {schoolApproach,xueyuanSite} from './school-approach.js';
import {xueyuanSouth} from './xueyuan-south.js';
import {xueyuanGrade} from './xueyuan-grade.js';
import {isHuoliAnnex} from './huoli-annex.js';
import {huoli2Profile,huoli2End} from './huoli2-fronts.js';
import {kangyiInfillModel} from './kangyi-infill.js';
import {mingjiaModel} from './mingjia.js';
import {waterClubModel} from './water-club.js';
import {edgeMesh} from './terrain-edge.js';
import {plantShade,marginMask,turfMaterial} from './turf.js';
import {hillsideBase} from './hillside-base.js';
import {academyModel,academyWall,joinPlazaWalk} from './academy-site.js';
import {internationalDoorWall} from './international-plan.js';
import {gymDoorWall} from './school-apron.js';
import {upperDoorWall} from './upper-entry.js';
import {doorsByBlock,southWall} from './school-south-plan.js';
import {lowerSchoolWall} from './school-kindergarten-link.js';
import {roundDriveKerb} from './hospital-round.js';
import {hospitalLane} from './hospital-link.js';
import {hospitalSite} from './hospital-courts.js';
import {vehicleYardModel} from './vehicle-yard.js';
import {lakeStreetModel} from './lake-street.js';
import {xiaofengModel,xiaofengTerraces} from './xiaofeng-site.js';
import {risePlan,riseCut} from './yihu-rise-plan.js';
import {eastTowerPlan,eastCut} from './yihu-east-plan.js';
import {serviceCut,servicePlan} from './yihu-service-plan.js';
import {bendCut} from './yihu-bend-plan.js';
import {yihuOnePlan,yihuOneCut,yihuOneWall} from './yihu-one-plan.js';
import {sideCut,yihuBend} from './lakeside-verge.js';
import {lakesideModel,lakeTerraces} from './lakeside-site.js';
import {eastCourtModel} from './east-court.js';
import {crescentModel,crescentCuts} from './crescent-club.js';
import {westModel} from './west.js';
import {estatesSchoolModel} from './estates-school.js';
import {cultureClubModel} from './culture-club.js';
import {hilltopModel} from './hilltop.js';
import {schoolTerrain} from './yuxiu-grade.js';
import {yuxiuModel} from './yuxiu.js';
import {fireStationModel} from './fire-station.js';
import {serviceHallModel} from './service-hall.js';
import {mingduModel} from './mingdu-site.js';
import {mingduProfile,mingduEnd} from './mingdu-fronts.js';
import {breezeProfile,breezeEnd} from './breeze-fronts.js';
import {towerStackIndex} from './tower-stacks.js';
import {lakesideProfile,glassPanel,yihuPlan,yihuElevation} from './lake-towers.js';
import {onGateApron} from './gate-approach.js';
import {junctionController,inJunction} from './fuhua-junction.js';
import {fuhuaKerb} from './fuhua-paving.js';
import {wonderlandWestCuts} from './wonderland-west.js';
import {schoolFace,wonderlandSkyline} from './wonderland-skyline.js';
import {terraced,onTerrace,drop} from './wonderland-terrace.js';
import {streetElevation} from './wonderland-front.js';
import {isSuites,suitesModel} from './wonderland-plaza.js';
import {funingCut} from './funing-verge.js';
import {yuxianModel} from './yuxian-site.js';
import {breezeCut,breezeCastings} from './breeze-junction.js';
import {breezeMap,poolLevel,breezeLevel} from './breeze-pools.js';
import {basinGrid,basinMesh,breezeGrid,refine} from './yiyun-basin.js';
import {breezeModel} from './breeze-site.js';
import {horizonGrade,bendMesh} from './horizon-grade.js';
import {gardenReturn} from './horizon-returns.js';
import {southParking,parkCut,parkSurface,southCuts} from './horizon-parking.js';
import {shoreModel} from './shore-site.js';
import {equModel} from './equ-site.js';
import {aquModel,aquStreet} from './aqu-site.js';
import {bquModel} from './bqu-site.js';
import {cquModel,vergeCut as bedCut,vergeReach} from './cqu-site.js';
import {coverCut,slipCut} from './fuhua-fork.js';
import {mouthCut,yardCut} from './cqu-mouths.js';
import {hujingModel} from './hujing-site.js';
import {springGrade} from './spring-grade.js';
import {shanModel,shanBasin} from './shan-site.js';
import {yueModel,yueTerraces} from './yue-site.js';
import {palmPlan} from './haiqing-palm-plan.js';
import {bridgePlan,bridgeWalk} from './haiqing-bridge-plan.js';
import {eastLanePlan,eastLane} from './haiqing-lane-plan.js';
import {poolPlan} from './haiqing-pool-plan.js';
import {poolPaving} from './haiqing-pool-walk.js';
import {bendLine,bendPlan} from './haiqing-bend-plan.js';
import {twinLine,twinPlan} from './haiqing-twin-plan.js';
import {orchardLine,orchardPlan} from './haiqing-orchard-plan.js';
import {orchardPaving} from './haiqing-orchard.js';
import {upperLine,upperPlan} from './haiqing-upper-plan.js';
import {upperPaving} from './haiqing-upper.js';
import {sixthPaving} from './haiqing-sixth.js';
import {sixthPlan,sixthLine,sixthWidth,sixthName} from './haiqing-sixth-plan.js';
import {haiqingModel,approach as haiqingApproach} from './haiqing-site.js';
import {kangyiModel} from './kangyi-site.js';
import {hupanModel,sceneBuildings,siteBuildings} from './hupan-site.js';
import {isCliffordHotel} from './hotel.js';
import {stationSite} from './metro.js';
import {gardenGates,serviceLane,collegeApron,schoolParking,schoolSlab,schoolVerge,dormFront,dormApron} from './college-road.js';
import {gatePlaza,garageBay,inGateMouth,edges as schoolEdges,wide as wideSlab,slabEdge,westCut,west as westSide,wideFrom,wideTo,centre as schoolAxis,westGrates,eastGrates} from './xueyuan-edges.js';
import {zebraCrossings} from './tactile.js';
import {cornerLaneCut} from './hongfu-corner-plan.js';
import {planHongfu,ownEdge,funnels} from './hongfu-plan.js';
import {planDrive,driveEdge} from './lake-drive-plan.js';
import {paintLanes,yihuMarks,eastYihuMarks,riseMarks} from './road-markings.js';
import {paveShanBay} from './shan-pavers.js';
import {parkingGrade,parkingRow,paveBay} from './parking-grade.js';
import {bendGrade} from './lake-bend-plan.js';
import {setbackParking} from './parking-setback.js';
import {approachGrade} from './approach-grade.js';
import {innerFuningPlan,innerCut} from './funing-inner-plan.js';
import {funingGardenPlan,funingGardenCut} from './funing-garden-grade.js';
import {funingGrade} from './funing-grade.js';
import {prepareInnerParking} from './yue-inner-parking.js';
import {yueLoop,yueHatch,yueParking,yueThroat} from './yue-stop.js';
import {yueGrade} from './yue-grade.js';
import {westernGrade} from './western-grade.js';
import {xiaofengGrade} from './xiaofeng-grade.js';
import {northGrade} from './yihu-north-grade.js';
import {yiyunGrade} from './yiyun-grade.js';
import {bquAprons} from './bqu-gardens.js';
import {cquAprons} from './cqu-gardens.js';
import {hujingAprons} from './hujing-gardens.js';
import {sealedRepair,asphaltPatch,streetFinish,streetTints,walkU,walkWear,roadProfile,roadWear,wornPaint,kerbWear,kerbstone,inlet,stormLid} from './road-wear.js';
import {lakeWall,isLakeClimb,landingWalk} from './lake-climb.js';
import {pathBends} from './path-bends.js';
import {clearCrests} from './road-relief.js';
import {waterIndex} from './navigation.js';
import {causewayBanks} from './causeway-banks.js';
import {setSurface,cause,clamp,ground,grid,pts,at} from './road-surface.js';
export {clamp,ground,pts,at};
import {jinshanBank} from './jinshan-bank.js';
import {mergeGrade,reservoirShelf} from './jinshan-cut.js';
import {hongfuRoute} from './hongfu-route.js';
import {northCuts} from './horizon-north.js';
import {driveCut} from './horizon-drive.js';
import {southCut} from './horizon-south-drive.js';
import {fuyinGrade} from './fuyin-grade.js';
import {garageRing} from './yihu-garage-plan.js';
import {cutRamps,overCut} from './hongfu-cut.js';
export let D, box, terr, metroSite, tunnel;
let gradedBays;
export function setData(d){metroSite=stationSite(d.buildings);const campus=academyModel(campusLayout(campusModel(d)));
  const north=huoliModel(suitesModel(officeModel(campus)));
  const east=warehouseWestSite(loadingSite(warehouseSite(logisticsSite(southDModel(north)))));
  D=shanModel(yueModel(haiqingModel(kangyiModel(hupanModel(east)))));
  box=d.box;
  terr={...d.terrain,H:Float32Array.from(d.terrain.h,v=>v/20)};
  setSurface(terr,box,d.cause,pts(d.roads?.[713]?.[5]||[]));
  D=ridgePlan(D,terr,box);
  approachGrade(D,terr,box);
  if(D.yue)yueTerraces(terr,box,grid,D.yue.sites,D.roads[20]);
  if(springGrade(D,terr,box))D={...D,springApproach:true};
  if(D.shan)shanBasin(terr,box,grid);
  fuyinGrade(D,terr,box);
  D=hujingModel(D,grid);
  D=cquModel(D,grid);
  D=bquModel(D,grid);
  funingGrade(D,terr,box);
  D=aquModel(D,grid);
  D=equModel(D,grid);
  D=shoreModel(D,terr,box,grid);
  if(D.shore?.north)terr.bend=horizonGrade(grid,pts(D.roads[241][5]));
  D=breezeModel(D,terr,box);
  D=yuxianModel(D,terr,box);
  D=dynamicGarden(D);
  D=mingduModel(D);
  D=fireStationModel(serviceHallModel(D));
  D=yuxiuModel(mingjiaModel(waterClubModel(kangyiInfillModel(D))),terr,box);
  D=hilltopModel(D);
  D=westModel(estatesSchoolModel(cultureClubModel(D)));
  D=lakesideModel(eastCourtModel(crescentModel(D)));
  lakeTerraces(D,terr,box);
  D=xiaofengModel(vehicleYardModel(lakeStreetModel(D)));
  if(hospitalSite(D))D={...D,hospitalNorth:true};
  xiaofengTerraces(D,terr,box);
  D=yuzhengModel(D,terr,box);
  D=jinfuModel(D);
  if(D.cultureClub&&D.pois?.[9]?.[0]==='阳光会所'){
    const pois=D.pois.slice();
    pois[9]=['祈福文化会所网球场','Cultural Club tennis courts',699.5,-388,'place'];
    D={...D,pois};
  }
  const hash=i=>D.roads?.[i]?.[5]?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
  if(hash(705)===1000086064&&hash(241)===-2089870213&&
      [1138,1139,1140].every(i=>banshanProfile(i,D.buildings[i],D.zones[19]?.[0])))D={...D,banshan:true};
  if(hash(569)===-38922380&&[5787,5788].every(i=>huoli2Profile(i,D.buildings[i],D.zones[37]?.[0])))
    D={...D,huoli2:true};
  D=eastWorksModel(mingwangModel(oldYardModel(individualSites(D,terr,box,pts))));
  if([1710,1713].every(i=>fuyiPart(i,D.buildings[i]))){
    D={...D,fuyi:true};
    D.zhongfu=zhongfuSite(D);
  }
  xueyuanGrade(D,terr,box);
  bendGrade(terr,box);
  gradedBays=parkingGrade(D,terr,box);
  haiqingGrade(D,terr,box);
  D=setbackParking(D,terr,box,gradedBays);
  D=funingGardenPlan(D,terr,box);
  D=innerFuningPlan(D);
  D=diewuParking(D,gradedBays);
  D=tenthCourt(D,gradedBays);
  D=southRowParking(D,gradedBays);
  D=ninthVerge(D,gradedBays);
  D=ninthJunction(D,gradedBays);
  D=endPlanting(D);
  D=eighthVerge(D,gradedBays);
  D=eighthStreetParking(D,gradedBays);
  D=northVerge(endVerge(D));
  D=qingyiSixthPlan(D,gradedBays);
  D=cuiyiEastSite(D);
  D=cuiyiWalkSite(D);
  D=luyiNineSite(D);
  D=luyiEastParking(D);
  D=secondPlan(qiCirclePlan(vergePlan(junctionPlan(entryPlan(qiParking(D))))));
  D=qiNorthPlan(rimPlan(turnParking(westPlan(D))));
  D=southApronPlan(D);
  D=northGatePlan(qiTenthPlan(qiTurnPlan(D)));
  D=eastArmPlan(D,gradedBays);
  D=courtPlan(schoolPlan(D));
  D=kornvillePlan(D,gradedBays);
  D=cuiyiSouthSite(D);
  D=cuiyiFifteenSite(D);
  D=cuiyiSixteenSite(D);
  D=seventeenVerge(D);
  cuiyiGrade(D,terr,box);
  D=lakeviewPassagePlan(D);
  D=qifuCrossingPlan(D,gradedBays);
  D=avenuePalms(D);
  D=avenueApproach(D);
  D=kangyiParking(D,gradedBays);
  D=kangyiSideParking(D,gradedBays);
  D=haiqingParking(D,gradedBays);
  D=haiqingWestParking(D,gradedBays);
  D=dquCourts(D);
  D=funingMartPlan(D);
  D=haiqingWalk(D,gradedBays);
  D=circlePlan(D,gradedBays);
  D=channelPlan(D,gradedBays);
  D=annexPlan(D);
  D=cornerPlan(D);
  D=upperVerge(rowVerge(slotVerge(gatePlan(D))));
  D=sixthPlan(D,haiqingApproach);
  D=upperPlan(D,haiqingApproach,gradedBays);
  D=orchardPlan(D,haiqingApproach,gradedBays);
  D=twinPlan(D,haiqingApproach,gradedBays);
  D=eastLanePlan(D,haiqingApproach,gradedBays);
  D=bridgePlan(D,haiqingApproach,gradedBays);
  D=palmPlan(D,haiqingApproach,gradedBays);
  D=poolPlan(D,haiqingApproach,gradedBays);
  D=wavePlan(D,haiqingApproach);
  D=bendPlan(D,haiqingApproach,gradedBays);
  D=yihuBend(D,gradedBays);
  D=yihuOnePlan(D);
  D=eastTowerPlan(servicePlan(D));
  D=risePlan(D);
  D=shopPlan(D);
  D=utilityPlan(D);
  D=northPlan(D);
  D=linkPlan(D);
  D=benchPlan(D);
  D=southParking(D);
  D=springLane(breezeKerb(clubPlan(yiyunPlan(D))));
  D=villaCourtPlan(D);
  D=islandPlan(D);
  D=terracePlan(D,gradedBays);
  D=villaVergePlan(D);
  xueyuanSouth(D,terr,box);
  academyDriveGrade(D,terr,box);
  westernGrade(D,terr,box);
  yueGrade(D,terr,box);
  xiaofengGrade(D,terr,box);
  northGrade(D,terr,box);
  linkGrade(D,terr,box);
  yiyunGrade(D,terr,box);
  mergeGrade(D,terr,box);
  reservoirShelf(D,terr,box);
  pierBed(D,terr,box);
  beachBed(D,terr,box);
  warehouseGrade(D,terr,box);
  D.shoreCourt=shoreCourtGrade(D,terr,box);
  terr.qingyi=qingyiGrade(grid,D);
  terr.porches=porchGrid(grid,D);
  terr.sixth=sixthGrade(grid,D);
  // Cut the bus yard of Upper Elementary into the bank above 学院路.
  if(D.academy?.west&&terr.step===12&&box[0]===-2350&&box[2]===-1900)
    terr.coach=coachGrade(grid);
  if(D.shan){
    starLanding(terr,box);
    terr.star=starGrade(grid);
    terr.eighth=eighthGrade(grid);
    terr.ninth=ninthGrade(grid);
    terr.third=thirdGrade(grid);
  }
  if(D.yuxiu?.school)schoolTerrain(terr,grid);
  else if(D.springApproach){
    // Uncover the school pavement beside the raised athletic field.
    terr.campus=refine(grid,-1114,128,9,65,(x,z,h)=>{
      const y=grid(-1114,z)+.014*(x+1114);
      return y+(h-y)*Math.min(1,Math.max(0,(x+1108)/6,(z-218)/6));
    });
  }
  if(D.breeze){
    terr.garden=basinGrid(grid,breezeMap,poolLevel,pts(D.roads[20][5]).slice(16,27));
    const towers=D.buildings.slice(1110,1118).map(b=>pts(b[4]));
    terr.breeze=breezeGrid(grid,breezeMap,breezeLevel,towers);
  }
  tunnel=hongfuRoute(D,ground);
}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export function inside(p,x,z){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// Drawings which only leave a mask or relief behind hand on their canvas.
const spare=[];
const cv=(w,h=w)=>{const i=spare.findIndex(c=>c.width===w&&c.height===h),c=i<0?document.createElement('canvas'):spare.splice(i,1)[0];c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
let aniso=4;export const setAniso=v=>aniso=v;
function tex(c,srgb,rep=true){const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;return t}
// grain comes from one ready-made strip of random numbers, read from a new place on every row
const GRAIN=(()=>{const r=rng(5),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r()-.5;return a})();
function noise(g,w,h,amt,r,step=1){const d=g.getImageData(0,0,w,h),a=d.data,W4=w*4;for(let y=0;y<h;y+=step){const o=r()*65536|0,Y=Math.min(h,y+step);for(let yy=y;yy<Y;yy++){let i=yy*W4;for(let x=0;x<w;x++,i+=4){const n=GRAIN[(o+(step===1?x:x/step|0))&65535]*amt;a[i]+=n;a[i+1]+=n;a[i+2]+=n}}}g.putImageData(d,0,0)}
// photographed surfaces (CC0, Poly Haven), to be evened out and given relief
// The browser can drop the decoded picture of an image between draws.
export const IM={};
import {tileUV,splitWide} from './pack-geometry.js';
import {measureArt} from './art-density.js';
import {loadImage} from './loading.js';
import {coachGrade} from './school-yard-plan.js';
import {gateLoop} from './academy-entrance-plan.js';
// The scans in real-surfaces.js replace these. Their copies then only serve
// the grit in the road wear and can stay small.
export async function loadTextures(small,compact=false,scans=false) {
  const n=compact||scans?256:small?512:1024;
  const defaults={road:'#808080',worn:'#85837c',tile:'#afa89c',pave:'#bab7ae',
    bark:'#79583e',grass:'#719350',plaster:'#dad9d1'};
  await Promise.all(Object.entries(defaults).map(async ([name, color]) => {
    try {
      IM[name]={n,image:await loadImage('./tex/'+(compact||scans?'compact-':'')+name+'.jpg')};
    } catch (error) {
      console.warn('Using a plain surface',error);
      const [image,ctx]=cv(1);
      ctx.fillStyle=color;
      ctx.fillRect(0,0,1,1);
      IM[name]={n,image};
    }
  }));
}
// k = target brightness, mix = how much of the photo's own colour to keep
function photo(name,k,mix=1,con=1,[c,g]=cv(IM[name].n)){const {n,image}=IM[name];g.drawImage(image,0,0,n,n);const d=g.getImageData(0,0,n,n),a=d.data;let m=[0,0,0];for(let i=0;i<a.length;i+=64)for(let j=0;j<3;j++)m[j]+=a[i+j];m=m.map(v=>v/(a.length/64));const L=(m[0]+m[1]+m[2])/3;
  for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3;for(let j=0;j<3;j++){const v=l+(a[i+j]-l)*mix;a[i+j]=((v-L)*con+L)/L*k}}g.putImageData(d,0,0);return c}
// The compact ride has finished all surface, tree bark and turf draws.
// The separate full-resolution building viewer can still request photos.
export function releaseTextureCopies(scene){
  releaseSurfaceCopies(mats,scene);
  for(const key of Object.keys(IM))delete IM[key];
  if(scratch)scratch[0].width=scratch[0].height=1;
  scratch=null;
  for(const c of spare)c.width=c.height=1;
  spare.length=0;
}
// Some façades and gate sheets are drawn before we know whether any building
// in this map wears them. Only `flush` uses these. Free the others once the
// estate stands.
export function releaseUnworn(scene){
  const worn=new Set();
  scene.traverse(o=>{for(const m of [o.material].flat())worn.add(m)});
  for(const k of ['old','old2','old3','mid','mid2','hi','bay','city','apt','village','fence','plate']){
    const m=mats[k];
    if(!m||worn.has(m))continue;
    for(const t of [m.map,m.normalMap,m.roughnessMap,m.emissiveMap]){
      if(t?.isDataTexture)t.image.data=null;
      else if(t?.image?.getContext)t.image.width=t.image.height=1;
    }
  }
}
export const photoTex=(...a)=>tex(photo(...a),true);
// One canvas for drawings which only leave their height field behind.
let scratch=null;
function sketch(w,h=w){
  scratch??=cv(w,h);
  const [c,g]=scratch;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  else g.clearRect(0,0,w,h);
  return scratch;
}
// A tangent normal is a unit vector facing out, so x and y fix z. Store
// those two bytes and let the shader recover the third. Two-channel maps
// read back z=-1 there, which no height field can produce.
const chunk=T.ShaderChunk,sampled='vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;';
chunk.normal_fragment_maps=chunk.normal_fragment_maps.replace(sampled,sampled+
  '\n\tif( mapN.z < -.99 ) mapN.z = sqrt( max( 0., 1. - dot( mapN.xy, mapN.xy ) ) );');
// Only the facades have a metal mask. It shares a two-channel sheet with the
// roughness, metal in red and roughness in Three's usual green.
chunk.metalnessmap_fragment=chunk.metalnessmap_fragment.replace('texelMetalness.b','texelMetalness.r');
function finishMap(c){
  const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,b=new Uint8Array(2*w*h);
  spare.push(c);
  for(let y=0,k=0;y<h;y++)for(let i=(h-1-y)*w*4,e=i+4*w;i<e;i+=4){b[k++]=a[i+2];b[k++]=a[i+1]}
  return pairTexture(b,w,h);
}
// The height field occupies one channel. Set `spent` to free a drawing
// which has no other use than its relief.
function normalFrom(c,k,spent=false){
  const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,L=new Uint8Array(w*h),K=k/255;
  if(spent&&c!==scratch?.[0])spare.push(c);
  for(let i=0;i<L.length;i++)L[i]=a[i*4];
  // Canvas rows run down the page. Store them the way GL reads them.
  const b=new Uint8ClampedArray(2*w*h);
  for(let y=0;y<h;y++){const r=y*w,u=(y?y-1:h-1)*w,d=(y<h-1?y+1:0)*w;for(let x=0;x<w;x++){const dx=(L[r+(x?x-1:w-1)]-L[r+(x<w-1?x+1:0)])*K,dy=(L[d+x]-L[u+x])*K,l=127.5/Math.sqrt(dx*dx+dy*dy+1),i=((h-1-y)*w+x)*2;b[i]=dx*l+127.5;b[i+1]=dy*l+127.5}}
  return pairTexture(b,w,h);
}
// The lit panes are a grey mask. Keep one byte in linear light, as the
// GPU would filter the colours of a picture.
const linearByte=Uint8Array.from({length:256},(_,v)=>Math.round(v<11?v/12.92:255*((v/255+.055)/1.055)**2.4));
function paneMask(c){
  const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,b=new Uint8Array(w*h);
  spare.push(c);
  for(let y=0,k=0;y<h;y++)for(let i=(h-1-y)*w*4,e=i+4*w;i<e;i+=4)b[k++]=linearByte[a[i]];
  return pairTexture(b,w,h,T.RedFormat);
}
// One or two bytes a texel for masks and normals, released once uploaded.
function pairTexture(b,w,h,format=T.RGFormat){
  const t=new T.DataTexture(new Uint8Array(b.buffer),w,h,format);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=aniso;
  t.onUpdate=releasePixels;
  t.needsUpdate=true;
  return t;
}
function fixedMap(canvas,srgb){
  const t=tex(canvas,srgb);
  t.onUpdate=releasePaint;
  return t;
}
// The estate's current profile controls new buffers, including building batches.
export class Buf extends MeshBuffer{
  constructor(useUV=true){super(useUV,tightStorage)}
}
const CH=500,cells=new Map();
export let details=null;
const trimMaterials=new Set(['plain','white','metal']);
class BuildingBatch extends Buf{
  quad(a,b,c,d,n,uv,col,seed,shade){
    const batch=trimPanel(a,b,c,d)?details.batch(this.m,a[0],a[2],Buf,!!this.U):this;
    Buf.prototype.quad.call(batch,a,b,c,d,n,uv,col,seed,shade);
  }
}
export function buf(m,x,z){
  const cx=Math.floor(x/CH),cz=Math.floor(z/CH);
  const k=m+'|'+cx+'|'+cz;
  let b=cells.get(k);
  if(!b){
    // Only these two built-in materials are guaranteed to be solid
    // during construction. Other batches may acquire a shader or map.
    const useUV=!(m==='white'||m==='metal'||m==='shopProduce')||!solidColour(mats[m]);
    b=details&&trimMaterials.has(m)?new BuildingBatch(useUV):new Buf(useUV);
    b.m=m;b.cx=cx;b.cz=cz;
    cells.set(k,b);
  }
  return b;
}
export {lin};
export const mats={};export const night=[];
// ---------- facades: 4 bays x 4 floors per texture
function blotch(g,S,r,n,a,sz=1){for(let i=0;i<n;i++){const x=r()*S,y=r()*S,R=(40+r()*170)*sz,c=r()<.6?'60,52,40':'255,252,240';for(const ox of[-S,0,S])for(const oy of[-S,0,S]){if(x+ox<-R||x+ox>S+R||y+oy<-R||y+oy>S+R)continue;const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,R);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x+ox-R,y+oy-R,R*2,R*2)}}}
// breaks up repeats and adds grime: large soft stains, rain streaks and dirt, all placed by world position
// wall 1 = rain streaks and patches; wall 2 = those over small glazed tiles, 47 mm apart, that melt into an even tone far off
const MOSAIC=`{vec2 h=normalize(vec2(-vNo.z,vNo.x)+1e-5),q=vec2(dot(vP.xz,h),vP.y)/.047,w=fwidth(q);float far=max(w.x,w.y),on=(1.-smoothstep(.22,.62,far))*smoothstep(.75,.9,length(vNo.xz))*(1.-smoothstep(.12,.45,metalnessFactor*float(WALLMETAL)))*smoothstep(.16,.3,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))*(1.-smoothstep(.25,.45,1.-min(vColor.r,vColor.b)/max(vColor.r,1e-4)));
  vec2 f=abs(fract(q)-.5),e=smoothstep(vec2(.5)-.045-w*.6,vec2(.5)-.045+w*.6,f);float g=max(e.x,e.y),c=wh(floor(q)*.0137+.7),d=wn(q*.045);float t=mix(1.03+(c-.5)*.1-step(.985,c)*.12,.76-.2*d,g);diffuseColor.rgb*=mix(1.,t,on);roughnessFactor=mix(roughnessFactor,mix(.36+.2*c,.95,g),on);}`;
export function weather(m,wall){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vP;varying vec3 vNo;float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>','#include <map_fragment>\n'+(wall?`{vec2 a=vec2(vP.x+vP.z*.83,vP.y);float st=(wn(a*vec2(2.6,.16))*.6+wn(a*vec2(7.,.3))*.4)*(1.-smoothstep(.5,.8,abs(vNo.y)));if(abs(vNo.y)>.7)a=vP.xz;float bl=wn(a*.23)*.6+wn(a*.9)*.4;diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.67,.6),smoothstep(.45,.95,st)*${wall===2?'.42':'.55'})*(${wall===2?'.92+.15':'.84+.26'}*bl);}`
  :`{float a=wn(vP.xz*.11)*.55+wn(vP.xz*.47)*.3+wn(vP.xz*2.1)*.15;float o=smoothstep(.62,.8,wn(vP.xz*.31+40.)*.7+wn(vP.xz*1.7)*.3);diffuseColor.rgb*=(.7+.52*a)*(1.-.26*o);diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,1.,.9),wn(vP.xz*.06+9.));}`)).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(wall?'':'roughnessFactor*=.82+.3*wn(vP.xz*.5);')).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(wall===2?MOSAIC.replace('WALLMETAL',m.metalnessMap?1:0):''))};
  const wk='weather-'+(wall||0)+(wall===2&&m.metalnessMap?'-m':'');
  const prev=m.customProgramCacheKey;
  m.customProgramCacheKey=prev===T.Material.prototype.customProgramCacheKey?()=>wk:()=>prev.call(m)+'-'+wk;
  return m}
// a room behind every pane: the view ray is followed into a box the size of one bay and one storey
export const roomLight={value:1};
let roomAtlas;
function rooms(m,home,bay){const f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.uniforms.roomL=roomLight;if(home)s.uniforms.roomAtlas={value:roomAtlas};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float roomL;'+(home?'uniform sampler2D roomAtlas;':'')).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a=opacity;').replace('#include <emissivemap_fragment>',`${m.emissiveMap?.format===T.RedFormat?'totalEmissiveRadiance*=texture2D(emissiveMap,vEmissiveMapUv).r;':'#include <emissivemap_fragment>'}
  // The canvas only masks the panes. Pick occupancy and colour from the wall,
  // unwrapped floor and bay so the atlas repetition is invisible at night.
  vec2 roomCell=floor(vMapUv*4.);
  ${bay?'roomCell.x=0.;':''}
  float wallID=floor(vColor.a*65535.+.5);
  vec2 roomID=roomCell+vec2(mod(wallID,256.),floor(wallID/256.))*vec2(.739,.853);
  float lamp=wh(roomID*.137+.23),hue=wh(roomID*.271+.87);
  vec3 bulb=hue<.22?vec3(.72,.86,1.):mix(vec3(1.,.49,.21),vec3(1.,.88,.67),hue);
  float power=step(${home?'.51':'.64'},lamp)*(.14+.73*wh(roomID*.341+1.43));
  totalEmissiveRadiance*=bulb*power;
  {vec3 P=-vViewPosition,p1=dFdx(P),p2=dFdy(P);vec2 u1=dFdx(vMapUv)*4.,u2=dFdy(vMapUv)*4.;float far=length(P);float k=smoothstep(.4,.55,metalnessFactor)*(1.-smoothstep(90.,150.,far))*(1.-smoothstep(.05,.2,dot(diffuseColor.rgb,vec3(.3,.6,.1))));
  if(k>.01){vec3 n=normalize(cross(p1,p2)),d=normalize(P);if(dot(n,d)>0.)n=-n;vec3 a=cross(p2,n),b=cross(n,p1);float det=dot(p1,a);vec2 g=vec2(dot(d,a*u1.x+b*u2.x),dot(d,a*u1.y+b*u2.y))/(abs(det)<1e-9?1e-9:det);
    vec2 id=roomID,f=fract(vMapUv*4.);float bs=.173;float h=wh(id*.137+bs+.31),h2=wh(id*.219+bs+3.7),deep=3.+h*2.;float tz=deep/max(-dot(d,n),.02),tx=(g.x>0.?1.-f.x:f.x)/max(abs(g.x),1e-5),ty=(g.y>0.?1.-f.y:f.y)/max(abs(g.y),1e-5),t=min(tz,min(tx,ty));
    vec2 w=f+g*t;float z=t*-dot(d,n)/deep;vec3 wall=mix(vec3(.62,.56,.46),h<.33?vec3(.5,.58,.55):h<.66?vec3(.66,.5,.4):vec3(.6,.6,.62),.6),c=wall;
    if(t==ty)c=g.y>0.?vec3(.72,.7,.66)+vec3(1.4,1.2,.9)*(1.-smoothstep(.1,.16,length(vec2(w.x,z)-.5))):mix(vec3(.3,.19,.11),vec3(.42,.4,.37),step(.5,h2));
    else if(t==tz){float lo=step(w.y,.34)*step(abs(w.x-.35-h2*.3),.26),pic=step(abs(w.y-.62),.1)*step(abs(w.x-.3-h*.4),.13),door=step(w.y,.72)*step(abs(w.x-.9+h2*.8),.09);c=mix(c,vec3(.2,.13,.09),door);c=mix(c,h2<.5?vec3(.2,.26,.3):vec3(.34,.2,.14),lo);c=mix(c,vec3(.12,.2,.24)+h*.25,pic);}
    else{float cab=step(w.y,.68)*step(abs(z-.6),.2);c=mix(c*.85,vec3(.3,.2,.13),cab*step(.45,h2));}
    ${home?roomLayers:''}
    ${home?`{float tc=.2/max(-dot(d,n),.06);vec2 wc=f+g*tc;float h3=wh(id*.311+bs+7.1),h4=wh(id*.173+bs+1.9),cw=mix(.24,.44,h3),on=0.;if(h4<.72)on=step(.5-cw,abs(wc.x-.5));else if(h4<.9)on=step(mix(.35,.62,h3),wc.y);
      // Nearly black glass marks a dim flat with few curtains.
      float dim=smoothstep(.014,.026,vColor.g);if(tc<t&&on*step(h3,.3+dim)>.5){vec3 cc=h2<.3?vec3(.86,.8,.68):h2<.55?vec3(.62,.68,.72):h2<.75?vec3(.74,.55,.5):h2<.9?vec3(.9,.89,.85):vec3(.42,.5,.42);float pl=h4<.72?.74+.26*sin(wc.x*95.+sin(wc.y*3.+h*9.)*1.2):.8+.2*step(.35,fract(wc.y*22.));c=cc*pl*1.25;z=.08;}c*=mix(.34,1.,dim);}`:''}
    c*=mix(1.,.28,z)*(.75+.5*h);totalEmissiveRadiance=mix(totalEmissiveRadiance,totalEmissiveRadiance*c*c*3.4+c*roomL*(.5+.5*(1.-smoothstep(0.,1.,z))),k);}}`)};
  const rk='rooms-'+(home?'h':'n')+(bay?'b':'')+(m.emissiveMap?.format===T.RedFormat?'r':'');
  const prev=m.customProgramCacheKey;
  m.customProgramCacheKey=prev===T.Material.prototype.customProgramCacheKey?()=>rk:()=>prev.call(m)+'-'+rk;
  return m}
// further window layouts for the same zones, so that neighbouring rows differ; phones keep one layout each to save memory
const LITE=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,ALSO=LITE?{}:{old:['old','old2','old3'],mid:['mid','mid2']};
const PLASTER={};
function facade(kind){
  const home=['old2','old3','mid2','villa','apt','tower','village','old','mid','hi','bay','city'].includes(kind);
  // Keep the 256-unit drawing grid and build each channel at the size
  // it will have in WebGL. In particular, avoid retaining a separate
  // 2048² height field and extra full-size lighting masks for each facade.
  const S=1024,B=256,Q=1024,r=rng(kind.length*97+kind.charCodeAt(0)*31);
  const [c,g]=cv(Q),[hc,hg]=cv(S/2),[rc,rg]=cv(S/2),[ec,eg]=cv(S/2);
  g.scale(Q/S,Q/S);
  hg.scale(.5,.5);
  rg.scale(.5,.5);
  eg.scale(.5,.5);
  const gc=kind==='glass'?'#5f7f93':kind==='school'||kind==='hosp'?'#f8f7f3':'#f1ede4';
  if(!PLASTER[gc]){
    const [b,h]=cv(Q);
    h.scale(Q/S,Q/S);
    h.fillStyle=gc;
    h.fillRect(0,0,S,S);
    blotch(h,S,r,60,.05);
    noise(h,Q,Q,15,r);
    noise(h,Q,Q,8,r,5);
    // The drawing seed also positions windows and their 3D fittings.
    // Keep the two original noise passes' advance of one draw per row.
    for(let i=Q+Math.ceil(Q/5);i<2048+Math.ceil(2048/5);i++)r();
    PLASTER[gc]=b;
  }
  g.drawImage(PLASTER[gc],0,0,S,S);
  hg.fillStyle='#909090';hg.fillRect(0,0,S,S);rg.fillStyle='rgb(0,225,0)';rg.fillRect(0,0,S,S);eg.fillStyle='#000';eg.fillRect(0,0,S,S);
  if(!['villa','indus','school','hosp','glass','mid','mid2','bay'].includes(kind)){g.strokeStyle='rgba(70,60,50,.10)';g.lineWidth=1;for(let i=0;i<S;i+=16){g.beginPath();g.moveTo(0,i+.5);g.lineTo(S,i+.5);g.stroke()}for(let i=0;i<S;i+=32){g.beginPath();g.moveTo(i+.5,0);g.lineTo(i+.5,S);g.stroke()}}
  for(let i=0;i<26;i++){const x=r()*S,y=r()*S,h=60+r()*200,q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'rgba(80,72,58,.13)');q.addColorStop(1,'rgba(80,72,58,0)');g.fillStyle=q;g.fillRect(x,y,4+r()*14,h)}
  let GL=['#5d6f77','#333f45','#1c2428'];WINS[kind]={};ACS[kind]={};const cellOf=(x,y)=>Math.floor(x/B)+4*(3-Math.floor(y/B)),win=(x,y,w,h,n=2,frame='#f7f7f4',bars=false)=>{(WINS[kind][cellOf(x+w/2,y+h/2)]||=[]).push([x%B,y%B,w,h]);
    g.fillStyle='rgba(40,34,28,.28)';g.fillRect(x-5,y-3,w+12,h+12);g.fillStyle=frame;g.fillRect(x-6,y-6,w+12,h+12);
    const q=g.createLinearGradient(x,y,x+w*.4,y+h);q.addColorStop(0,GL[0]);q.addColorStop(.45,GL[1]);q.addColorStop(1,GL[2]);g.fillStyle=q;g.fillRect(x,y,w,h);
    if(r()<.6){g.fillStyle=['rgba(236,226,204,.6)','rgba(196,206,214,.5)','rgba(214,178,150,.5)'][r()*3|0];const cw=w*(.15+r()*.25);g.fillRect(x,y,cw,h);g.fillRect(x+w-cw,y,cw,h)}
    const sash=cellOf(x+w/2,y+h/2);
    if(home)casement(g,x,y,w,h,n,sash,2);
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y,w,6);
    g.fillStyle=frame;for(let i=1;i<n;i++)g.fillRect(x+w*i/n-3,y,6,h);g.fillRect(x,y+h*.28,w,4);
    if(bars){g.strokeStyle='rgba(225,228,228,.85)';g.lineWidth=2.5;for(let i=x;i<=x+w;i+=13){g.beginPath();g.moveTo(i,y);g.lineTo(i,y+h);g.stroke()}g.strokeRect(x,y+h*.5,w,1)}
    hg.fillStyle='#d0d0d0';hg.fillRect(x-6,y-6,w+12,h+12);hg.fillStyle='#303030';hg.fillRect(x,y,w,h);
    rg.fillStyle='rgb(0,22,150)';rg.fillRect(x,y,w,h);
    // Preserve the seeded appearance of the existing plaster, curtains and fittings.
    if(r()<.55){r();r()}
    eg.fillStyle='#fff';eg.fillRect(x,y,w,h);
    eg.fillStyle='#000';for(let i=1;i<n;i++)eg.fillRect(x+w*i/n-3,y,6,h);
    eg.fillRect(x,y+h*.28,w,4);
    if(bars)for(let i=x;i<=x+w;i+=13)eg.fillRect(i-1,y,2,h);
    g.fillStyle='#cfc9bd';g.fillRect(x-10,y+h+6,w+20,8);hg.fillStyle='#fff';hg.fillRect(x-10,y+h+6,w+20,8);const sh=g.createLinearGradient(0,y+h+14,0,y+h+30);sh.addColorStop(0,'rgba(40,32,24,.5)');sh.addColorStop(1,'rgba(40,32,24,0)');g.fillStyle=sh;g.fillRect(x-10,y+h+14,w+20,16);
    if(home)sill(g,x-8,y+h+11,w+16,(Math.floor(y/B)+1)*B,sash,2);
    for(let i=0;i<5;i++){const X=x-8+r()*(w+14),l=20+r()*46,q=g.createLinearGradient(0,y+h+14,0,y+h+14+l);q.addColorStop(0,'rgba(66,58,46,.32)');q.addColorStop(1,'rgba(66,58,46,0)');g.fillStyle=q;g.fillRect(X,y+h+14,1.5+r()*4,l)}
    const in2=g.createLinearGradient(x,0,x+12,0);in2.addColorStop(0,'rgba(0,0,0,.5)');in2.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=in2;g.fillRect(x,y,12,h);const in3=g.createLinearGradient(0,y,0,y+20);in3.addColorStop(0,'rgba(0,0,0,.6)');in3.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=in3;g.fillRect(x,y,w,20)};
  const ac=(x,y)=>{
    ACS[kind][cellOf(x+31,y+21)]=[x%B,y%B];
    g.fillStyle='rgba(40,34,28,.35)';g.fillRect(x+4,y+6,62,44);
    condenserFace(g,x,y,62,42);
    hg.fillStyle='#f0f0f0';hg.fillRect(x,y,62,42);
  };
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*B,y=j*B,bot=j===3;
    if(kind==='old'){
      // the first zones, A to E: white mosaic, arches on the upper floors, deep loggias, silver windows
      const f=3-j,arch=(i===0&&f===2)||(i===2&&f===3),dark=(X,Y,w,h,ar)=>{const d=(k,c)=>{k.fillStyle=c;k.beginPath();if(ar){k.moveTo(X,Y+h);k.lineTo(X,Y+w/2);k.arc(X+w/2,Y+w/2,w/2,Math.PI,0);k.lineTo(X+w,Y+h)}else k.rect(X,Y,w,h);k.closePath();k.fill()};const q=g.createLinearGradient(0,Y,0,Y+h);q.addColorStop(0,'#23211e');q.addColorStop(1,'#6b665d');d(g,q);d(hg,'#101010');g.save();g.clip();g.fillStyle='#39444a';g.fillRect(X+w*.12,Y+h*.3,w*.5,h*.7);g.fillStyle='#b9bcba';for(const t of[.12,.36,.61])g.fillRect(X+w*t,Y+h*.3,5,h*.7);g.restore()};
      if(arch)dark(x+30,y+16,196,176,1);
      else if(bot&&i===1){g.fillStyle='#d8d4c9';g.fillRect(x+48,y+40,160,216);g.fillStyle='#2b2d2e';g.fillRect(x+62,y+54,132,202);g.fillStyle='#a9aeae';for(let k=0;k<11;k++)g.fillRect(x+66+k*12,y+58,3,198);g.fillRect(x+62,y+120,132,6);g.fillRect(x+124,y+54,8,202);hg.fillStyle='#404040';hg.fillRect(x+62,y+54,132,202)}
      else if(i%2===0)bot||f===1&&i===2?win(x+26,y+58,204,150,4,'#b4b9b8',bot):dark(x+20,y+30,216,166,0);
      else{win(x+(i===1?84:60),y+66,84,112,2,'#a9aeae');if(j%2||i===3)ac(x+(i===1?176:168),y+150)}
      for(let k=0;k<3;k++){const X=x+r()*B,l=70+r()*150,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(58,56,50,.26)');q.addColorStop(1,'rgba(58,56,50,0)');g.fillStyle=q;g.fillRect(X,y,5+r()*16,l)}
    }else if(kind==='old2'||kind==='old3'){
      // the same zones with other fronts. old2: mosaic, wide sliding windows, glass blocks up the stairs, a steel double gate.
      // old3: refitted, dark frames, full height doors on to the balcony, slim paired windows, a panelled steel door
      const n2=kind==='old2',fr=n2?'#c3c8c7':'#33383a',slot=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(X,Y,w,h);hg.fillStyle='#787878';hg.fillRect(X,Y,w,h)};GL=n2?['#6d8f86','#36544c','#1a2d29']:['#62717a','#2e393f','#171d21'];
      if(n2){g.strokeStyle='rgba(90,84,72,.13)';g.lineWidth=.6;g.beginPath();for(let k=0;k<B;k+=8){g.moveTo(x,y+k);g.lineTo(x+B,y+k);g.moveTo(x+k,y);g.lineTo(x+k,y+B)}g.stroke()}
      if(bot&&i===1){g.fillStyle=n2?'#dcdad2':'#cdbfa8';g.fillRect(x+30,y+34,196,222);
        if(n2){g.fillStyle='#1d2021';g.fillRect(x+44,y+50,168,206);g.fillStyle='#c6cbcb';for(const X of[44,124,130,206])g.fillRect(x+X,y+50,6,206);for(let k=0;k<6;k++)g.fillRect(x+44,y+50+k*40,168,4);for(let k=1;k<14;k++)g.fillRect(x+44+k*12,y+56,2,200);for(const X of[64,148]){g.lineWidth=4;g.strokeStyle='#d6dbdb';g.strokeRect(x+X,y+100,44,96)}}
        else{g.fillStyle='#4b3024';g.fillRect(x+58,y+50,140,206);for(const X of[70,134])for(const[Y,h]of[[64,56],[130,44],[184,60]]){g.fillStyle='#5f4030';g.fillRect(x+X,y+Y,52,h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+X,y+Y,52,4)}g.fillStyle='#c9b27a';g.fillRect(x+124,y+146,8,26)}
        hg.fillStyle='#404040';hg.fillRect(x+44,y+50,168,206)}
      else if(i===1){if(n2){slot(x+88,y+14,80,228,'#a9b6b3');g.strokeStyle='rgba(240,246,244,.7)';g.lineWidth=2;for(let a=0;a<12;a++)for(let b=0;b<4;b++)g.strokeRect(x+89+b*20,y+15+a*19,18,17)}else{win(x+58,y+48,52,158,1,fr);win(x+146,y+48,52,158,1,fr)}}
      else if(i%2===0){if(n2)win(x+(i?52:18),y+(bot?70:62),i?152:220,bot?136:130,i?3:5,fr,bot||(i===2&&j===1));else if(bot)win(x+34,y+52,188,150,2,fr);else win(x+(i?70:26),y+24,i?160:204,220,i?2:3,fr)}
      else{win(x+(n2?34:78),y+(n2?58:74),n2?76:104,n2?134:104,n2?1:2,fr);if(n2){win(x+146,y+58,76,60,1,fr);ac(x+152,y+150)}else if(j%2)ac(x+104,y+206)}
      if(!n2&&!bot){g.fillStyle='rgba(150,128,104,.35)';g.fillRect(x,y+246,B,10)}
      for(let k=0;k<2;k++){const X=x+r()*B,l=60+r()*130,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(58,56,50,.2)');q.addColorStop(1,'rgba(58,56,50,0)');g.fillStyle=q;g.fillRect(X,y,5+r()*14,l)}
    }else if(kind==='mid2'){
      GL=['#7b9aa6','#38505c','#1a282f'];
      if(bot&&i===1){g.fillStyle='#d9cdb8';g.fillRect(x+36,y+20,184,236);g.fillStyle='#3a2a20';g.fillRect(x+58,y+44,140,212);g.fillStyle='#8ea5a6';g.fillRect(x+74,y+60,46,120);g.fillRect(x+136,y+60,46,120);g.fillStyle='#c9b27a';g.fillRect(x+125,y+150,6,30);hg.fillStyle='#404040';hg.fillRect(x+58,y+44,140,212)}
      else if(i===0)win(x+22,y+30,212,bot?184:216,3,'#e4e6e2');
      else if(i===2){win(x+30,y+30,112,bot?184:216,2,'#e4e6e2');win(x+176,y+60,50,130,1,'#e4e6e2')}
      else{win(x+(i===1?30:66),y+56,64,138,1,'#e4e6e2');win(x+(i===1?112:148),y+56,64,138,1,'#e4e6e2');ac(x+(i===1?186:2),y+204)}
      if(!bot){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x,y+2,B,8);hg.fillStyle='#dddddd';hg.fillRect(x,y+2,B,8)}
    }else if(kind==='mid'){
      // the later zones: smooth white, green glass in dark frames, doors on to the balconies
      GL=['#6f9a8c','#2f5a4e','#17332d'];
      if(bot&&i===1){g.fillStyle='#e6e2d8';g.fillRect(x+44,y+26,168,230);g.fillStyle='#24282a';g.fillRect(x+62,y+50,132,206);g.fillStyle='#4a5254';for(let k=0;k<9;k++)g.fillRect(x+68+k*14,y+56,3,200);g.fillRect(x+125,y+50,6,206);hg.fillStyle='#404040';hg.fillRect(x+62,y+50,132,206)}
      else if(i%2===0)win(x+30,y+34,196,bot?180:210,4,'#2c3335');
      else{win(x+44,y+58,130,130,2,'#2c3335');ac(x+184,y+138);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x+34,y+204,150,9);hg.fillStyle='#e8e8e8';hg.fillRect(x+34,y+204,150,9)}
    }else if(kind==='bay'){
      // one side of a bay window per cell: a white band, then green glass from sill to head
      GL=['#83b3a4','#376a5b','#1b3d34'];g.fillStyle='#fdfcf8';g.fillRect(x,y,B,B);win(x+8,y+46,240,150,2,'#3c5a50');g.fillStyle='rgba(60,56,48,.3)';g.fillRect(x,y+206,B,6);hg.fillStyle='#d8d8d8';hg.fillRect(x,y+212,B,44)
    }else if(kind==='city'){
      // dark window bands between white floors, grey piers
      GL=['#56666c','#2b363b','#141b1e'];g.fillStyle='#8f9392';g.fillRect(x,y,i===3?56:14,B);
      if(i===3){win(x+92,y+76,110,112,2,'#23292b');ac(x+66,y+200)}else{win(x+22,y+58,226,132,i===1?4:3,'#23292b');g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x+14,y+206,242,14);hg.fillStyle='#eeeeee';hg.fillRect(x+14,y+206,242,14)}
    }else if(kind==='hi'){
      GL=['#7aa697','#33604f','#18382f'];
      if(i===0)win(x+24,y+40,208,212,4,'#3a4a45');
      else if(i===2)win(x+70,y+74,112,104,2,'#3a4a45');
      else{win(x+(i===1?92:40),y+66,124,120,2,'#3a4a45');ac(x+(i===1?16:184),y+150)}
      if(i!==0){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x+34,y+198,188,9);hg.fillStyle='#e8e8e8';hg.fillRect(x+34,y+198,188,9)}
    }else if(kind==='villa'){
      if(bot&&i===1){g.fillStyle='#e9e2d2';g.fillRect(x+58,y+38,140,218);g.fillStyle='#6b3f26';g.fillRect(x+72,y+54,112,202);g.fillStyle='#855234';for(const[a,b,w,h]of[[84,68,38,74],[134,68,38,74],[84,158,38,82],[134,158,38,82]])g.fillRect(x+a,y+b,w,h);g.fillStyle='#d8b465';g.fillRect(x+122,y+150,6,24);hg.fillStyle='#404040';hg.fillRect(x+72,y+54,112,202)}
      else if(bot&&i===3)win(x+28,y+62,200,188,4);
      else if(i%2===0){win(x+58,y+62,140,128,2);if(j%2)ac(x+186,y+202)}else win(x+42,y+(bot?72:52),172,bot?120:186,3);
      if(!bot){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x,y+246,B,10);hg.fillStyle='#c8c8c8';hg.fillRect(x,y+246,B,10)}
    }else if(kind==='apt'||kind==='village'){
      const b=kind==='village';if(i%2){win(x+34,y+40,188,202,3,b?'#9fa8a8':'#f3f3ef',b&&r()<.7)}else{win(x+62,y+62,122,122,2,b?'#9fa8a8':'#f3f3ef',b);ac(x+(r()<.5?20:176),y+200)}
    }else if(kind==='tower'){if(i%2)win(x+18,y+34,220,212,4,'#5b666b');else{win(x+44,y+58,150,142,2,'#5b666b');ac(x+198,y+206)}
      g.fillStyle='rgba(120,88,62,.22)';if(i===2)g.fillRect(x,y,B,B)
    }else if(kind==='civic'){win(x+16,y+66,224,122,4,'#f8f8f8');g.fillStyle='rgba(170,74,48,.55)';g.fillRect(x,y+216,B,24)
    }else if(kind==='school'){win(x+(i%2?4:14),y+48,i%2?238:228,132,3,'#fbfbf8');g.fillStyle=i%2?'#2f9c90':'#e9ebe6';g.fillRect(x,y+190,B,34);g.fillStyle='rgba(20,60,56,.35)';g.fillRect(x,y+224,B,5);g.fillStyle='#fdfdfb';g.fillRect(x,y+229,B,27)
    }else if(kind==='hosp'){win(x+22,y+58,88,116,1,'#ffffff');win(x+146,y+58,88,116,1,'#ffffff');g.fillStyle='rgba(120,125,120,.18)';g.fillRect(x,y+238,B,8);if(i===0){g.fillStyle='rgba(120,160,150,.18)';g.fillRect(x,y,8,B)}
    }else if(kind==='glass'){const q=g.createLinearGradient(x,y,x+60,y+B);q.addColorStop(0,'#7fa3b8');q.addColorStop(.5,'#3f6078');q.addColorStop(1,'#2b4458');g.fillStyle=q;g.fillRect(x,y,B,B);g.fillStyle='rgba(16,30,42,.55)';g.fillRect(x,y+196,B,60);for(let k=0;k<4;k++){g.fillStyle='#b9c6cd';g.fillRect(x+k*64,y,4,B);if(r()<.4)r();eg.fillStyle='#fff';eg.fillRect(x+k*64+4,y+6,60,186)}g.fillStyle='#93a5af';g.fillRect(x,y+192,B,5);rg.fillStyle='rgb(0,18,190)';rg.fillRect(x,y,B,B)
    }else if(kind==='retail'){win(x+8,y+30,240,196,3,'#7c8588')
    }else{g.fillStyle='rgba(90,110,125,.16)';for(let k=0;k<B;k+=16)g.fillRect(x+k,y,7,B);if(j%2===0)win(x+24,y+70,208,80,4,'#9aa4a8')}
  }
  const RM=finishMap(rc);
  const m=new T.MeshStandardMaterial({map:fixedMap(c,true),normalMap:normalFrom(hc,3.2,true),
    roughnessMap:RM,metalnessMap:RM,metalness:1,emissiveMap:paneMask(ec),emissive:0xffffff,
    emissiveIntensity:0,vertexColors:true,roughness:1,envMapIntensity:1});
  night.push([m,kind==='bay'?.75:1.5]);
  const ms=/^(old|apt|village)/.test(kind)?2:1;
  m.shareKey='fac'+(kind==='bay'?2:home?1:0)+ms;
  return rooms(weather(m,ms),home,kind==='bay');
}
// tenants named in a 2017 trade listing and later restaurant pages for the mall by the traffic centre; which unit each one has is made up
const MALL=[[['肯德基','#b8141c',4],['汉堡王','#7a3418',4],['乐凯撒','#1f1f1f',4],['九龙冰室','#0f6b5a',4],['湘阁里辣','#a8261e',4],['越茗苑','#3f6b45',5],['表妹靓点','#c8561c',4],['德庄火锅','#8f1c18',4],['太二酸菜鱼','#202020',4],['大龙燚火锅','#a81f1c',4],['凤小馆','#2f5f52',5],['一龙拉面','#b3401c',4],['北方家宴','#7a4a2a',4],['客家班','#5f4632',5],['哈佬超市','#1f8a4a',0],['喜茶','#3a3a38',7]],
 [['本宫的茶','#8a3a5a',7],['猫屎咖啡','#4a3426',7],['水果捞','#d8702b',1],['芭克闪冰','#3a8fb8',5],['面包好礼','#a8703a',5],['名创优品','#c8202c',0],['华为','#b8202a',6],['三星','#1f3f8f',6],['VIVO','#2f5fc8',6],['乐高','#c8221c',0],['六福珠宝','#8f1f2a',6],['美特斯邦威','#2a3f6f',3],['哥弟','#3f3a38',3],['国医馆','#6a4a2a',2],['果C益佰','#4f9a3a',1],['力果','#5a5f62',0]],
 // the row on 福怡路 opposite the hospital: first shops listed at 钟福广场 or nearby, then shops listed on 福怡路 or at 祈福名都. Pages from 2013 on; which unit each has is made up
 [['包道','#a8261e',4],['越和成','#6a3a1f',4],['壹号土猪','#c23a22',1],['渔鼎鼎','#1f5f7a',4],['信和超市','#1f8a4a',0],['咿呀','#d86a9a',0],['国药','#1d6fb8',2],['浦发银行','#1f3f7f',7],['钟福肉菜市场','#3f8a3a',1],['新亚视眼镜','#23405e',2],['潮味狮头鹅','#8f1c18',4],['小肉面','#c8561c',4],['交通银行','#24366f',7],['大利文具','#d8902a',0],['悟空眼镜','#3f3a78',2],['美的空调','#2f7fc8',6]],
 [['肯德基','#b8141c',4],['百果园','#2f8a3a',1],['一壶好茶','#5a4a2a',7],['醉佳食品','#c8322a',0],['粤饺皇','#a8261e',4],['亮仔小笼包','#c8762c',4],['欧派','#8f1f2a',6],['利智文具','#2f5fa8',0],['花语鲜花','#a8577f',1],['启航游泳','#1f8fb8',7],['纤蝶美容','#8a3a6a',3],['淑均食材','#4f7a3a',0],['祈福超市','#c8261c',0],['大药房','#1d6fb8',2],['房产中介','#1f8a57',7],['发型屋','#222222',3]]];
// the painted inside stands 1.3 m behind the glass: the view ray is followed to the back, or to a side wall, floor or ceiling on the way
const shopRoom=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec2 sU=vMapUv;float sK=1.,sG=0.;
  {vec2 q=vec2(vMapUv.x*16.,vMapUv.y),f=vec2(fract(q.x),q.y);vec3 P=-vViewPosition,p1=dFdx(P),p2=dFdy(P);vec2 u1=dFdx(vMapUv)*vec2(16.,1.),u2=dFdy(vMapUv)*vec2(16.,1.);
  float bar=max(1.-step(.012,abs(f.x-.496)),1.-step(.03,f.y));
  if(f.x>.039&&f.x<.961&&f.y<.695){if(bar>.5){sK=-1.;}else{sG=1.;vec3 n=normalize(cross(p1,p2)),d=normalize(P);if(dot(n,d)>0.)n=-n;vec3 a=cross(p2,n),b=cross(n,p1);float det=dot(p1,a);det=abs(det)<1e-9?1e-9:det;vec2 g=vec2(dot(d,a*u1.x+b*u2.x),dot(d,a*u1.y+b*u2.y))/det;
    float c=max(-dot(d,n),.03),tz=1.3/c,tx=((g.x>0.?.961:.039)-f.x)/(abs(g.x)<1e-5?1e-5:g.x),ty=((g.y>0.?.695:.0)-f.y)/(abs(g.y)<1e-5?1e-5:g.y),t=min(tz,min(tx,ty));vec2 w=clamp(f+g*t,vec2(.045,.004),vec2(.955,.69));float z=t*c/1.3;
    sU=vec2((floor(q.x)+w.x)/16.,w.y);if(t<tz){if(ty<tx){sU.y=g.y>0.?.655:.03;sK=g.y>0.?1.1:.55+.3*z;}else{sU.y=mix(w.y,.6,.75);sK=.5+.3*z;}}else sK=.95;}}}
  vec4 sC=textureGrad(map,sU,dFdx(vMapUv),dFdy(vMapUv));if(sK<0.)sC=vec4(.62,.63,.63,1.);else sC.rgb*=sK;diffuseColor*=sC;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.07,sG);')
  // The sign and the room behind the glass give off their own colours, the
  // room under a warm wash. Everything else in the sheet stays dark. Soften
  // the two edges by the reach of the texture filter, and take the colour
  // from far enough inside that the pale frame never lights up.
  .replace('#include <emissivemap_fragment>',`vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);
  if(sK<0.)totalEmissiveRadiance*=.05;
  else if(emissive.r>0.){
    vec2 at=vec2(fract(sU.x*16.),1.-sU.y)*256.,q=(abs(gx)+abs(gy))*vec2(4096.,256.);
    float reach=max(.5,max(min(q.x,q.y),max(q.x,q.y)*.125));
    bool board=at.y<75.;
    vec2 lo=board?vec2(4.,8.):vec2(10.,78.),hi=board?vec2(252.,72.):vec2(246.,256.),e=.4*q+.7*reach,c=min(vec2(reach+.5),.5*(hi-lo));
    vec2 lit=smoothstep(-e,e,at-lo)*smoothstep(-e,e,hi-at),to=clamp(at,lo+c,hi-c);
    vec3 glow=textureGrad(map,vec2((floor(sU.x*16.)+to.x/256.)/16.,1.-to.y/256.),gx,gy).rgb;
    if(!board)glow=sRGBTransferEOTF(vec4(mix(sRGBTransferOETF(vec4(glow,1.)).rgb,vec3(1.,.788,.514),.3),1.)).rgb;
    totalEmissiveRadiance*=glow*lit.x*lit.y*sK*mix(vec3(1.),vec3(1.75,1.5,1.15),sG);
  }`)};
// which shops of each sheet sell fruit and set crates out
const FRUIT={shop:[1,11],mall2:[2,8],mall3:[1,8]};
function shopTrim(mt,s,w,l,gl,fh,cx,cz,P,n,ex,ez){const S=buf(mt,cx,cz),W=buf('white',cx,cz),M=buf('metal',cx,cz),cw=l/w,y0=gl+fh*.695,y1=gl+fh*.985,D=.3,u4=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],dn=[0,-1,0],E=[ex,0,ez],e=[-ex,0,-ez],lt=[.78,.77,.73],dk=[.3,.3,.3],
    box=(B,a,b,d0,d1,y,Y,c)=>{B.quad(P(a,d1,y),P(b,d1,y),P(b,d1,Y),P(a,d1,Y),n,u4,c);B.quad(P(a,d0,y),P(a,d1,y),P(a,d1,Y),P(a,d0,Y),e,u4,c);B.quad(P(b,d1,y),P(b,d0,y),P(b,d0,Y),P(b,d1,Y),E,u4,c);B.quad(P(a,d1,Y),P(b,d1,Y),P(b,d0,Y),P(a,d0,Y),up,u4,c)};
  S.quad(P(0,D,y0),P(l,D,y0),P(l,D,y1),P(0,D,y1),n,[[s/16,.7],[(s+w)/16,.7],[(s+w)/16,.985],[s/16,.985]],[1,1,1]);W.quad(P(0,0,y0),P(l,0,y0),P(l,D,y0),P(0,D,y0),dn,u4,dk);W.quad(P(0,0,y0),P(0,D,y0),P(0,D,y1),P(0,0,y1),e,u4,lt);W.quad(P(l,D,y0),P(l,0,y0),P(l,0,y1),P(l,D,y1),E,u4,lt);W.quad(P(0,D,y1),P(l,D,y1),P(l,0,y1),P(0,0,y1),up,u4,lt);
  for(let k=0;k<=w;k++){const x=Math.min(l-.1,Math.max(.1,k*cw));box(W,x-.1,x+.1,.05,.2,gl-.3,y0,lt)}
  for(let k=0;k<w;k++){const j=(s+k)%16,h=Math.abs(Math.sin(j*12.9+s*3.1+cx*.7+cz*.3+k)*43758.5)%1,a=k*cw+.12,b=(k+1)*cw-.12;
    if(h<.36){const c=lin(['#b23a2e','#2f6f52','#d8cfb8','#2f5f8f','#c98a2e'][h*13.8|0]),A=P(a,D+.02,y0+.1),B=P(b,D+.02,y0+.1),C=P(b,1.45,y0-.42),F=P(a,1.45,y0-.42),v=q=>[q[0],q[1]-.2,q[2]];W.quad(F,C,B,A,[n[0]*.4,.91,n[2]*.4],u4,c);W.quad(v(F),v(C),C,F,n,u4,c.map(q=>q*.8));for(const x of[a+.03,b-.03])M.quad(P(x-.015,1.42,y0-.44),P(x+.015,1.42,y0-.44),P(x+.015,D,y0-.3),P(x-.015,D,y0-.3),up,u4,[.6,.6,.6])}
    else if(h>.62){const x=(a+b)/2,Y=y1+.1,o0=.12,o1=1.5,H=.36,U=[(j*256+6)/4096,(j*256+250)/4096],V=[1-70/256,1-10/256],q=.05;S.quad(P(x+q,o1,Y),P(x+q,o0,Y),P(x+q,o0,Y+H),P(x+q,o1,Y+H),E,[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]],[1,1,1]);S.quad(P(x-q,o0,Y),P(x-q,o1,Y),P(x-q,o1,Y+H),P(x-q,o0,Y+H),e,[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]],[1,1,1]);box(W,x-q,x+q,o0,o1+.02,Y-.03,Y,lt);W.quad(P(x-q,o1+.02,Y),P(x+q,o1+.02,Y),P(x+q,o1+.02,Y+H),P(x-q,o1+.02,Y+H),n,u4,lt)}
    if(!(FRUIT[mt]||[]).includes(j))continue;
    // Keep crates in the shopfront. The individual fruit used to force
    // 2,016 extra triangles per stall to follow the entire building.
    const fruit=buf('shopProduce',cx,cz);
    for(let i=0;i<4;i++){
      const x=a+.15+i*(b-a-.75)/3;
      const c=[[.85,.38,.05],[.32,.5,.1],[.72,.07,.05],[.85,.68,.1]][(i+j)%4];
      for(const [d,y] of [[.35,.42],[.85,.16]]){
        box(W,x,x+.52,d,d+.44,gl+y-.4,gl+y+.18,[.2,.115,.05]);
        for(let f=0;f<14;f++){
          const X=x+.07+(f%5)*.095+(f>9?.05:0),Q=d+.09+(f/5|0)*.12;
          const o=P(X,Q,gl+y+.19+(f*7%3)*.015+(f>9?.03:0));
          const q=c.map(v=>v*(.55+(f*5%4)*.08)),R=.06;
          const ring=(k,h,m)=>[0,1,2,3,4,5].map(i=>{
            const a=i*1.0472+f,X=Math.cos(a),Z=Math.sin(a);
            return fruit.v(o[0]+X*R*k,o[1]+h*R,o[2]+Z*R*k,X*m,Math.sqrt(1-m*m),Z*m,0,0,...q);
          });
          const V=ring(1,.1,.99),V2=ring(.72,.75,.7);
          const t=fruit.v(o[0],o[1]+R*1.02,o[2],0,1,0,0,0,...q);
          for(let i=0;i<6;i++){
            const j=(i+1)%6;
            fruit.tri(V[i],V[j],V2[j]);
            fruit.tri(V[i],V2[j],V2[i]);
            fruit.tri(V2[i],V2[j],t);
          }
        }
      }
    }
  }
}
function shopfront(list){
  const W=4096,H=256,r=rng(5),[c,g]=cv(W,H);g.fillStyle='#8a8a86';g.fillRect(0,0,W,H);
  (list||[['便利店','#0b8a4b'],['新鲜水果','#d8432b'],['大药房','#1d6fb8'],['发型屋','#222'],['肠粉','#c8261c'],['糖水铺','#e08a1e'],['五金','#33557a'],['奶茶','#7a4b2c'],['茶餐厅','#0f6b5a',4],['文具店','#d8902a',0],['房产中介','#1f8a57',7],['水果捞','#c23b6b',1],['眼镜店','#23405e',2],['美甲','#a8577f',3],['烘焙坊','#8a5a2f',5],['电器维修','#c23a22',6]]).forEach(([n,k,like],j)=>{const x=j*256,i=like??j;
    g.fillStyle='#d9d5ca';g.fillRect(x,0,256,H);const q=g.createLinearGradient(0,80,0,256);q.addColorStop(0,'#66757a');q.addColorStop(1,'#20282b');g.fillStyle=q;g.fillRect(x+10,78,236,178);
    // each trade has its own inside: 0 convenience, 1 fruit, 2 pharmacy, 3 hair, 4 rice rolls, 5 sweet soups, 6 hardware, 7 milk tea
    g.save();g.beginPath();g.rect(x+10,78,236,178);g.clip();const R=(X,Y,w,h,c)=>{g.fillStyle=c;g.fillRect(x+X,Y,w,h)},O=(X,Y,q,c)=>{g.fillStyle=c;g.beginPath();g.arc(x+X,Y,q,0,7);g.fill()},hs=(h,s,l)=>`hsl(${h},${s}%,${l}%)`,wall=['#56605e','#5d6350','#8f9c9b','#6a5f63','#75614c','#6d5a50','#4c4f50','#7a6a58'][i];
    const q2=g.createLinearGradient(0,78,0,256);q2.addColorStop(0,wall);q2.addColorStop(1,'#1f2324');g.fillStyle=q2;g.fillRect(x+10,78,236,178);R(10,232,236,24,i===2?'#7d8584':'#4a443c');for(const X of[36,146])R(X,86,70,4,'#fff3d8');
    const people=(X,c)=>{O(X,178,7,'#4a3427');R(X-9,185,18,34,c);R(X-7,219,14,22,'#22262b')};
    if(i===0){for(let a=0;a<5;a++){R(16,122+a*22,130,2,'#9aa09d');for(let X=18;X<142;){const w=4+r()*8,h=8+r()*9;R(X,122+a*22-h,w,h,hs([8,45,120,205,350,28][r()*6|0],45,38+r()*22));X+=w+1}}R(156,104,82,122,'#c9d6da');for(let a=0;a<5;a++)for(let k=0;k<9;k++)R(161+k*8.4,110+a*23,5,15,hs([200,30,350,95,45][(a+k)%5],55,48));R(196,104,3,122,'#7f8a8d')}
    else if(i===1){for(let a=0;a<3;a++){const Y=172+a*24;R(14,Y+8,228,16,'#8a6a42');for(let k=0;k<5;k++){const h=[[22,85,48],[4,72,42],[52,85,52],[95,50,38],[285,30,32]][(k+a*2)%5];for(let j=0;j<22;j++)O(20+k*45+r()*38,Y+r()*9,3.6+r()*1.6,hs(h[0],h[1],h[2]+r()*10-5))}}for(let k=0;k<7;k++){R(30+k*30,104,1,20,'#ccc');for(let j=0;j<5;j++)O(27+k*30+j*1.6,124+j*3,3,hs(50,85,50))}}
    else if(i===2){for(let a=0;a<4;a++){R(14,118+a*21,228,2,'#dfe6e4');for(let k=0;k<30;k++)if(r()<.92)R(16+k*7.5,118+a*21-12,6,11,hs([150,205,0,30,190][r()*5|0],r()<.5?8:45,62+r()*24))}R(30,204,196,34,'#e6ecea');R(30,204,196,4,'#2d9a6c');R(118,96,20,6,'#19a35b');R(125,89,6,20,'#19a35b');people(96,'#f2f4f3')}
    else if(i===3){for(let k=0;k<3;k++){const X=26+k*74;R(X,110,48,76,'#d8c7a8');R(X+3,113,42,70,'#a9b8bd');R(X+8,118,12,60,'#c3cfd3');R(X+10,204,28,8,'#17191b');R(X+12,186,24,20,'#23262a');R(X+22,212,4,20,'#8e9396')}people(124,'#1b1d22');for(let y=100;y<220;y+=9)R(238,y,7,5,y%18?'#c8202c':'#2a55a8')}
    else if(i===4||i===5){const sh=list?(j*37)%23-11:0,wd=list?['#b98a55','#6b4a30','#d9d2c4','#8f3f2c'][j%4]:'#b98a55',st2=list?['#7a2f22','#2f5a4f','#2a2c30','#c98f3a'][(j*3)%4]:'#7a2f22';if(list){R(10,78,236,154,['#5d4636','#3f4a48','#7a6a55','#4a3a3a','#8a8478'][j%5]);R(36,86,70,4,'#fff3d8');R(146,86,70,4,'#fff3d8');for(let a=0;a<(j%3)*3+2;a++)O(30+a*26,98+(j%2)*36,5+(j%3)*2,['#ffcf7a','#d8432b','#ffe9c0'][j%3])}if(!list||j%3===0)R(18,98,220,30,list?k:i===4?'#a8291f':'#d98a24');if(!list||j%3===0)for(let k=0;k<9;k++){R(26+k*24,104,17,4,'#fff3d0');R(26+k*24,113,12,3,'#ffe08a')}R(24,140,208,2,'#c9b89a');for(let k=0;k<3;k++){const X=34+k*70+sh*.8;R(X,206,46,5,wd);R(X+20,211,5,26,'#5a4632');R(X-7,216,10,22,st2);R(X+45,216,10,22,st2);if(list&&(j+k)%2)people(X+(k%2?2:44),['#3a4f6b','#8f4a3a','#d9d4c8','#4f6a48'][(j+k)%4]);O(X+14,203,5,'#f1eee6');O(X+32,203,5,'#f1eee6')}R(150,150,80,40,'#aeb6b6');for(let k=0;k<4;k++)O(162+k*18,150,8,i===4?'#d4d8d8':['#7b3f2a','#e9d9b0','#5f7d45','#c9554a'][k]);people(96+sh,'#e8e6df');people(214-sh,'#dedbd2')}
    else if(i===6){for(let k=0;k<44;k++){const X=18+(k%11)*20.5,Y=104+(k/11|0)*30;k%3?R(X,Y,4,20,hs([10,45,210,0][k%4],k%2?60:5,45)):O(X+5,Y+9,8,'#8e9599');R(X-1,Y-3,14,1.5,'#777')}for(let k=0;k<6;k++){R(20+k*37,216,30,22,hs([210,0,45,120,25,205][k],50,40));R(20+k*37,214,30,3,'#ddd')}}
    else{R(16,96,224,38,'#f3ead8');for(let k=0;k<8;k++){R(26+k*26,102,14,18,hs([25,340,95,45][k%4],50,58));R(26+k*26,123,16,3,'#8a6b50')}R(20,192,216,46,'#efe4cf');R(20,188,216,6,'#8a5a36');for(let k=0;k<10;k++){R(34+k*20,172,10,16,hs([28,335,30,90][k%4],45,62));R(33+k*20,170,12,3,'#fff')}people(82,'#7a4b2c');people(170,'#7a4b2c')}
    g.restore();
    g.fillStyle=k;g.fillRect(x+4,8,248,64);g.fillStyle='#fff';g.font=`700 ${n.length>3?38:42}px "Noto Sans SC","PingFang SC",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,x+128,42);});
  const m=new T.MeshStandardMaterial({map:fixedMap(c,true),emissive:0xffffff,emissiveIntensity:0,roughness:.55});night.push([m,1.1]);m.onBeforeCompile=shopRoom;m.customProgramCacheKey=()=>'shop';return m}
// The single-building view needs the same materials without the full
// estate's high-resolution tower, shop and villa facade sheets.
export function makeMaterials({singleBuilding=false,compact=false,tight=false}={}){
  tightStorage=tight;
  lightStorage=compact;
  details=singleBuilding?null:closeDetails(tight);
  dquPlantMaterial({mats,tex,cv,rng});
  if(!compact){
    if(D?.mingwang)towerWindows({cv,tex,mats,night,rng});
    {
      const [canvas,g]=cv(1024);
      drawRooms(g,rng(1743));roomAtlas=tex(canvas,true,false);
      const [glass,pen]=cv(256);paneSeal(pen);
      const pane=new T.MeshStandardMaterial({map:tex(glass,true),vertexColors:true,roughness:.23,
        metalness:.60,emissive:0xffffff,emissiveIntensity:0});
      mats.dquPane=sealedGlass(rooms(weather(pane,1),true,false));
      night.push([pane,1.25]);
      const [trim,paint]=cv(1024,512);drawDquTrim(paint,rng(1986));
      mats.dquTrim=weather(new T.MeshStandardMaterial({map:tex(trim,true),vertexColors:true,
        roughness:.8,side:T.DoubleSide}),2);
    }
    if(!singleBuilding){
      for(const k of[...new Set(['old','mid',...Object.values(ALSO).flat()]),'hi','bay','city','villa','apt','tower','village','civic','retail','indus','school','hosp','glass'])mats[k]=facade(k);mats.shop=shopfront();mats.mall0=shopfront(MALL[0]);mats.mall1=shopfront(MALL[1]);mats.mall2=shopfront(MALL[2]);mats.mall3=shopfront(MALL[3]);for(const k in PLASTER){PLASTER[k].width=PLASTER[k].height=1;delete PLASTER[k]}
    }
  }else{
    mats.glass=mats.dquPane=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.42});
  }
  const r=rng(3);
  const PT=(k,b,mix,con,nk,o={},wall=0)=>{const c=photo(k,b,mix,con);return weather(new T.MeshStandardMaterial({map:fixedMap(c,true),normalMap:normalFrom(photo(k,128,0,1,sketch(IM[k].n)),nk,true),vertexColors:true,roughness:.92,...o}),wall)};
  if(D?.academy&&!singleBuilding)mats.academyTurf=PT('grass',156,.82,1.52,2.3);
  mats.plain=PT('plaster',240,.5,.4,.8,{side:T.DoubleSide},2);{const k=mats.plain;mats.kerb=weather(new T.MeshStandardMaterial({map:k.map,normalMap:k.normalMap,vertexColors:true,roughness:.92,color:'#e4e2dc',side:T.DoubleSide}),1)}
  mats.tile=PT('tile',116,1,1.05,2.6,{roughness:.82,side:T.DoubleSide});
  kerbWear(mats.kerb);
  mats.road=roadWear(PT('road',92,.6,1.25,1.5),false);
  mats.lane=roadWear(PT('worn',150,.35,.8,1.2),true);
  {const[c,g]=cv(256),q=rng(21);g.fillStyle='#1f3315';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const x=q()*256,y=q()*256,s=3+q()*5,t=i/5200;g.fillStyle=`hsl(${76+q()*25},${32+q()*16}%,${12+t*18+q()*9}%)`;g.beginPath();g.ellipse(x,y,s,s*.5,q()*3.2,0,7);g.fill()}mats.hedge=new T.MeshStandardMaterial({map:tex(c,true),normalMap:normalFrom(c,3),vertexColors:true,roughness:.85})};mats.pave=walkWear(PT('pave',150,.75,1.05,1.8));
  {const[c,g]=cv(256,128);g.fillStyle='#fff';for(let i=0;i<8;i++)g.fillRect(i*32+12,0,8,128);g.fillRect(0,0,256,9);g.fillRect(0,112,256,9);mats.rail=new T.MeshStandardMaterial({map:tex(c,true),vertexColors:true,alphaTest:.35,alphaToCoverage:true,side:T.DoubleSide,roughness:.45,metalness:.4})}
  {
    const [c,g]=cv(256);
    walkupIron(g);
    mats.walkupIron=mats.rail.clone();
    mats.walkupIron.map=tex(c,true);
    mats.walkupIron.alphaTest=.28;
    for(const name of ['flowerRail','crossRail']){
      const [sheet,ctx]=cv(256);
      ironPattern(ctx,name==='flowerRail');
      mats[name]=mats.walkupIron.clone();
      mats[name].map=tex(sheet,true);
      mats[name].color.set(0x342f29);
      mats[name].metalness=.21;
    }
  }
  {const[c,g]=cv(512,128);g.fillStyle='#fff';const P=[[[20,14],[48,8],[80,8],[108,14],[124,48],[104,56],[98,44],[98,120],[30,120],[30,44],[24,56],[4,48]],[[30,8],[98,8],[106,120],[72,120],[64,48],[56,120],[22,120]],[[14,8],[114,8],[114,118],[14,118]],[[44,8],[84,8],[86,40],[116,120],[12,120],[42,40]]];P.forEach((p,i)=>{g.beginPath();p.forEach(([x,y],k)=>g[k?'lineTo':'moveTo'](i*128+x,y));g.fill();g.fillStyle='rgba(0,0,0,.13)';for(let k=0;k<5;k++)g.fillRect(i*128+26+k*17,8,5,112);g.fillStyle='#fff'});g.globalCompositeOperation='destination-in';g.beginPath();P.forEach((p,i)=>p.forEach(([x,y],k)=>g[k?'lineTo':'moveTo'](i*128+x,y)));g.fill();
    mats.cloth=new T.MeshStandardMaterial({map:tex(c,true),vertexColors:true,alphaTest:.5,side:T.DoubleSide,roughness:.95})}
  {const [sheet,g]=cv(384);castIron(g);
    mats.laneIron=new T.MeshStandardMaterial({map:tex(sheet,true),normalMap:normalFrom(sheet,.84),vertexColors:true,alphaTest:.45,
      roughness:.56,metalness:.23,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})}
  {const[c,g]=cv(256);
    stormLid(g,rng(743));
    mats.iron=new T.MeshStandardMaterial({map:tex(c,true),normalMap:normalFrom(c,1.9),
      vertexColors:true,alphaTest:.5,roughness:.61,metalness:.28,
      polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
  // garden fences, four strips one metre high: stone facing, glazed vent blocks, timber slats, frosted panels
  if(!compact){const[c,g]=cv(1024),[hc,hg]=cv(1024),q=rng(31);hg.fillStyle='#808080';hg.fillRect(0,0,1024,1024);g.fillStyle='#8d8577';g.fillRect(0,0,1024,256);
    for(let j=0;j<6;j++){let x=-q()*60;while(x<1024){const w=50+q()*90,y=j*43,t=q();g.fillStyle=`hsl(${28+q()*16},${12+q()*14}%,${46+t*22}%)`;g.fillRect(x+2,y+2,w-4,39);hg.fillStyle=`hsl(0,0%,${55+t*35}%)`;hg.fillRect(x+3,y+3,w-6,37);x+=w}}
    g.fillStyle='#e9e6dc';g.fillRect(0,256,1024,256);for(let i=0;i<16;i++)for(let j=0;j<4;j++){const x=i*64,y=256+j*64,k=`hsl(${158+q()*10},${34+q()*10}%,${32+q()*9}%)`;g.fillStyle=k;g.fillRect(x+2,y+2,60,60);g.fillStyle='#121715';hg.fillStyle='#d0d0d0';hg.fillRect(x+2,y+2,60,60);hg.fillStyle='#101010';for(const[a,b]of[[32,17],[32,47],[17,32],[47,32]]){for(const[m,f]of[[g,'#121715'],[hg,'#101010']]){m.fillStyle=f;m.beginPath();m.ellipse(x+a,y+b,a===32?8:12,a===32?12:8,0,0,7);m.fill()}}g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.strokeRect(x+4,y+4,56,56)}
    g.fillStyle='#241a12';g.fillRect(0,512,1024,256);for(let j=0;j<8;j++){for(let i=0;i<4;i++){g.fillStyle=`hsl(${23+q()*6},${36+q()*10}%,${31+q()*10}%)`;g.fillRect(i*256+1,512+j*32+3,254,25)}hg.fillStyle='#c0c0c0';hg.fillRect(0,512+j*32+3,1024,25);for(let k=0;k<26;k++){g.fillStyle='rgba(30,16,8,.18)';g.fillRect(q()*1024,512+j*32+4+q()*22,40+q()*120,1.4)}}for(let i=0;i<4;i++){g.fillStyle='#2f2a26';g.fillRect(i*256,512,12,256);hg.fillStyle='#fff';hg.fillRect(i*256,512,12,256)}
    for(let i=0;i<4;i++){const l=g.createLinearGradient(i*256,768,i*256+256,1024);l.addColorStop(0,'#8fa8a1');l.addColorStop(.5,'#7f9a93');l.addColorStop(1,'#93aba4');g.fillStyle=l;g.fillRect(i*256,768,256,256);g.fillStyle='#d3d7d6';g.fillRect(i*256,768,14,256);hg.fillStyle='#e0e0e0';hg.fillRect(i*256,768,14,256);g.fillStyle='rgba(40,60,54,.35)';g.fillRect(i*256+14,768,5,256)}g.fillStyle='#d3d7d6';g.fillRect(0,768,1024,14);
    mats.fence=weather(new T.MeshStandardMaterial({map:tex(c,true),normalMap:normalFrom(hc,2.4,true),vertexColors:true,roughness:.7,side:T.DoubleSide}),0)}
  // small things on a gate: 48 number plates, couplets, the good-luck character, a letterbox, a steel and a timber gate leaf
  if(!compact){const[c,g]=cv(1024),F='"Noto Sans SC","PingFang SC",sans-serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<48;i++){const x=i%8*128,y=(i>>3)*128;g.fillStyle='#e9eef2';g.fillRect(x,y,128,128);g.fillStyle='#174f9e';g.fillRect(x+5,y+5,118,118);g.fillStyle='#fff';g.font='700 66px '+F;g.fillText(i+1,x+64,y+68)}
    ['出入平安','万事如意','四季安康','花开富贵'].forEach((t,i)=>{const x=i*64;g.fillStyle='#b3201b';g.fillRect(x,768,64,256);g.strokeStyle='#e0aa3c';g.lineWidth=3;g.strokeRect(x+5,773,54,246);g.fillStyle='#f0c24e';g.font='700 42px '+F;[...t].forEach((k,j)=>g.fillText(k,x+32,806+j*61))});
    g.fillStyle='#b8221c';g.fillRect(256,768,128,128);g.strokeStyle='#e0aa3c';g.lineWidth=4;g.strokeRect(264,776,112,112);g.save();g.translate(320,832);g.rotate(-Math.PI/4);g.fillStyle='#f0c24e';g.font='700 72px '+F;g.fillText('福',0,3);g.restore();
    g.fillStyle='#3f6f58';g.fillRect(384,768,128,128);g.fillStyle='#1c2a24';g.fillRect(402,790,92,12);g.fillStyle='#e8ece8';g.font='700 26px '+F;g.fillText('信报箱',448,836);g.fillStyle='#c9ced0';g.fillRect(440,864,16,16);
    g.fillStyle='#4a4f52';g.fillRect(512,768,256,256);for(let i=0;i<2;i++)for(let j=0;j<3;j++){g.fillStyle='#5f666a';g.fillRect(526+i*120,782+j*80,108,68);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(526+i*120,782+j*80,108,5);g.strokeStyle='#b89a55';g.lineWidth=3;g.strokeRect(540+i*120,794+j*80,80,44)}g.fillStyle='#d9c27a';g.fillRect(744,884,10,34);
    for(let i=0;i<8;i++){g.fillStyle=`hsl(${22+i%3*2},38%,${26+i*5%9}%)`;g.fillRect(768+i*32,768,31,256)}g.fillStyle='#3a2416';for(const y of[790,976])g.fillRect(768,y,256,22);g.fillStyle='#c9ced0';g.fillRect(992,880,10,36);
    mats.plate=new T.MeshStandardMaterial({map:tex(c,true),vertexColors:true,roughness:.5,side:T.DoubleSide})}
  // road wear, four pictures in one: web of cracks, long sealed crack, tar patch, oil spot
  {const[c,g]=cv(compact?256:1024);if(compact)g.scale(.25,.25);const line=(x,y,a,l,w,col)=>{g.strokeStyle=col;g.lineCap='round';let X=x,Y=y;for(let i=0;i<l;i++){a+=(r()-.5)*.9;const nx=X+Math.cos(a)*9,ny=Y+Math.sin(a)*9;g.lineWidth=w*(.5+r()*.8)*(1-i/l*.6);g.beginPath();g.moveTo(X,Y);g.lineTo(nx,ny);g.stroke();X=nx;Y=ny;if(r()<.13&&w>1.2)line(X,Y,a+(r()<.5?-1:1)*(.7+r()*.7),l*.35|0,w*.65,col)}},cell=(i,f)=>{g.save();g.beginPath();g.rect((i&1)*512,(i>>1)*512,512,512);g.clip();g.translate((i&1)*512,(i>>1)*512);f();g.restore()};
    cell(0,()=>{for(let i=0;i<4;i++)line(256+(r()-.5)*160,256+(r()-.5)*160,r()*6.3,22,3.2,'rgba(14,14,15,.8)')});
    cell(1,()=>{sealedRepair(g,r);line(200,256,1.2,14,2.4,'rgba(16,16,17,.57)')});
    cell(2,()=>asphaltPatch(g,r));
    cell(3,()=>{for(let i=0;i<7;i++){const x=256+(r()-.5)*170,y=256+(r()-.5)*170,R=40+r()*110,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(12,12,13,.42)');q.addColorStop(.6,'rgba(14,14,15,.2)');q.addColorStop(1,'rgba(14,14,15,0)');g.fillStyle=q;g.fillRect(0,0,512,512)}});
    mats.crack=new T.MeshStandardMaterial({map:tex(c,true),vertexColors:true,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})}
  mats.white=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide});mats.metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.55,side:T.DoubleSide});
  // Same shader as shop trim, independent batches for the 12 cm fruit.
  mats.shopProduce=mats.white;
  for(const k of ['foyer','solarium']){
    const [c,g]=cv(256);
    glassPanel(g,k==='solarium');
    mats[k]=new T.MeshStandardMaterial({map:tex(c,true),vertexColors:true,
      roughness:.22,metalness:.18,side:T.DoubleSide});
  }
  mats.paint=wornPaint(new T.MeshStandardMaterial({color:0xb8b5aa,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mats.road.map);
}
// ---------- terrain
let GM,GW,GH;function grassMask(c,x){GW=c.width>>1;GH=c.height>>1;GM=new Uint8Array(GW*GH);
  // Shrink the ground map a strip at a time instead of holding a second copy.
  const n=64,[o,g]=cv(GW,n);
  for(let y=0;y<GH;y+=n){
    g.setTransform(1,0,0,1,0,-y);
    g.globalCompositeOperation='copy';
    g.drawImage(c,0,0,GW,GH);
    const d=g.getImageData(0,0,GW,Math.min(n,GH-y)).data;
    for(let i=0;i<d.length;i+=4)GM[y*GW+i/4]=d[i+1]>d[i]*1.04&&d[i+1]>d[i+2]*1.35?1:0;
  }
}
export const grassy=(x,z)=>{const i=(x-box[0])/(box[1]-box[0])*GW|0,j=(z-box[2])/(box[3]-box[2])*GH|0;return i>=0&&j>=0&&i<GW&&j<GH&&GM[j*GW+i]===1};
// The DEM stops up to one grid interval short of the east and south
// boundaries. Continue the last samples to the same limits used by ground().
export function terrainGeometry({nx:cols,nz:rows,step,H,edge,garden,breeze,campus,forecourt,bend,star,eighth,ninth,third,qingyi,porches,sixth,fanBank,coach},bounds){
  const w=bounds[1]-bounds[0],h=bounds[3]-bounds[2];
  const nx=cols+Number((cols-1)*step<w),nz=rows+Number((rows-1)*step<h);
  const n=edge?.rows.length??0,patches=[star,eighth,ninth,third,...(star?.climb??[]),star?.parking,qingyi,...(porches??[]),sixth,fanBank,coach,bend&&bendMesh(bend,grid,bounds,nx),forecourt,campus,breeze,garden].filter(Boolean);
  let first=nx*nz+2*n,extra=(nx-1)*(nz-1)*6+12*n;
  const vertices=first+Number(!!(n||patches.length))+patches.reduce((sum,g)=>sum+g.vertices,0);
  const count=extra+patches.reduce((sum,g)=>sum+g.indices,0);
  const p=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),idx=new Uint32Array(count);
  let k=0;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const o=j*nx+i,x=Math.min(w,i*step),z=Math.min(h,j*step);
    p[o*3]=bounds[0]+x;
    p[o*3+1]=H[Math.min(j,rows-1)*cols+Math.min(i,cols-1)];
    p[o*3+2]=bounds[2]+z;
    uv[o*2]=x/w;uv[o*2+1]=1-z/h;
    if(i<nx-1&&j<nz-1){idx.set([o,o+nx,o+1,o+nx,o+nx+1,o+1],k);k+=6}
  }
  if(edge||patches.length)edgeMesh(edge||{rows:[]},nx,nz,p,uv,idx);
  for(const patch of patches){
    if(patch.mesh)patch.mesh(p,uv,idx,first,extra);
    else basinMesh(patch,bounds,nx,p,uv,idx,first,extra);
    first+=patch.vertices;
    extra+=patch.indices;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex(new T.BufferAttribute(idx,1));
  g.computeVertexNormals();
  return g;
}
export function shadeRoots(terrain,items){
  const {map}=terrain.material;
  plantShade(map.image,box,items);
  map.onUpdate=releasePaint;
  map.needsUpdate=true;
}
export function makeTerrain(compact=false){
  const g=terrainGeometry(terr,box);
  if(D.mingwang)cutMingwang(g,terr.step,box);
  if(tunnel||D.yihuLink||D.tianhuPark)cutRamps(g,tunnel,D.yihuLink&&garageRing,D.tianhuPark&&driveCut,D.tianhuPark&&southCut,...(D.tianhuPark?[...northCuts,...southCuts]:[]));
  compactTerrain(g);
  const w=box[1]-box[0],h=box[3]-box[2];
  const CW=compact?1536:4096,s=CW/w,[c,x]=cv(CW,Math.round(h*s)),r=rng(11);
  const path=a=>{x.beginPath();a.forEach((q,i)=>x[i?'lineTo':'moveTo']((q[0]-box[0])*s,(q[1]-box[2])*s));x.closePath()};
  x.fillStyle='#66703f';x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<5000;i++){x.fillStyle=['rgba(96,112,58,.13)','rgba(140,138,92,.12)','rgba(74,100,52,.13)'][r()*3|0];x.beginPath();x.ellipse(r()*c.width,r()*c.height,6+r()*32,4+r()*20,r()*3,0,7);x.fill()}
  for(const e of D.estate){path(pts(e));x.fillStyle='#5f7036';x.fill()}
  const col=['#46532c','#66763a','#4a6a36','#8a4434','#3f9db3','#8d897e','#a98f68'];
  for(const [i,[k,a,sp]]of D.areas.entries()){
    if(D.estatesSchool&&(i===9||i>=84&&i<=90))continue;
    if(D.cultureClub&&[38,39,40,65,66,148].includes(i))continue;
    path(pts(a));x.fillStyle=k===2&&/tennis|basket|badm/.test(sp)?'#39775f':col[k];x.fill();if(k===2){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.2;x.stroke()}}
  if(D.eastWorks)worksGround(x,s,box,rng);
  if(D.jinfu)jinfuGround(x,s,box,rng);
  x.lineJoin=x.lineCap='round';
  for(const w1 of D.water){
    // Water margins are metres wide. A fixed seven pixels painted most
    // of the western lawn sand-coloured on the smaller terrain atlas.
    const retained=w1[3]==='祈福湖';
    path(pts(w1[1]));
    x.strokeStyle=retained?'#576439':'#8a8a68';
    x.lineWidth=(retained?1.2:4)*s;
    x.stroke();
  }
  for(const rd of D.roads){if(rd[0]>7)continue;const a=rd[0]===7?gardenRoad(pts(rd[5])):pts(rd[5]);x.beginPath();a.forEach((q,i)=>x[i?'lineTo':'moveTo']((q[0]-box[0])*s,(q[1]-box[2])*s));x.strokeStyle='rgba(70,72,52,.45)';x.lineWidth=(rd[1]+(rd[2]?6:2.5))*s;x.stroke()}
  const sites=siteBuildings(D);
  x.strokeStyle='#8a857a';x.lineWidth=16*s;for(const b of sites)if(b!==D.shan?.notice&&b!==D.shan?.service&&b!==D.shan?.low&&b!==metroSite.underground && (b[0]===3||b[0]===6||b[0]===4)){path(pts(b[4]));x.stroke()}
  x.shadowColor='rgba(25,28,16,.9)';x.shadowBlur=7;for(const b of sites){if(b===metroSite.underground||replacedGardenBuilding(b))continue;path(pts(b[4]));x.fillStyle='#8d897c';x.fill()}for(const {p} of gardenFootprints){path(p);x.fill()}x.shadowBlur=0;
  grassMask(c,x);
  function* streets(){
    for(const [k,w,p,,,line] of D.roads){
      const points=pts(line);
      yield [k,w,p,k===7?gardenRoad(points):points];
    }
  }
  function* plots(){
    for(const b of sites)if(b!==metroSite.underground&&!replacedGardenBuilding(b))yield pts(b[4]);
    for(const {p} of gardenFootprints)yield p;
  }
  marginMask(x,s,box,streets(),plots());
  const map=tex(c,true,false);
  const m=new T.MeshStandardMaterial({map,roughness:.97,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:6});
  turfMaterial(m,fixedMap(photo('grass',128,.55,1),false),rng(7524));
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;return mesh}
// ---------- roads
export const roads=[];
export let fuhuaJunction;
// street pieces filed by 32 m squares; anything further than 14 m counts as far away
let RG=null;export const roadGap=(x,z)=>{if(!RG){RG=new Map();for(const r of roads)if(r.c<=8)for(let k=1;k<r.p.length;k++){const a=r.p[k-1],c=r.p[k],v=r.widths?[a,c,r.w/2,r.widths]:[a,c,r.w/2];for(let i=Math.floor((Math.min(a[0],c[0])-14)/32);i<=Math.floor((Math.max(a[0],c[0])+14)/32);i++)for(let j=Math.floor((Math.min(a[1],c[1])-14)/32);j<=Math.floor((Math.max(a[1],c[1])+14)/32);j++){const q=i*8192+j;RG.has(q)?RG.get(q).push(v):RG.set(q,[v])}}}
  let b=99;for(const[a,c,h,widths]of RG.get(Math.floor(x/32)*8192+Math.floor(z/32))||[]){if(Math.min(a[0],c[0])-14>x||Math.max(a[0],c[0])+14<x||Math.min(a[1],c[1])-14>z||Math.max(a[1],c[1])+14<z)continue;const dx=c[0]-a[0],dz=c[1]-a[1],l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l));b=Math.min(b,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-(widths?laneWidth(a[0]+dx*t)/2:h))}return b};

// Apply the verified OSM junctions to both street geometry and navigation.
// A fresh world export may reorder roads. Never apply only half a crossing.
export function prepRoads(overlay=junctions){
  RG=null;
  const compatible = [...overlay].every(([i, [before]]) => {
    const line = D.roads[i]?.[5];
    return line?.length === before.length && before.every((n, k) => line[k] === n);
  });
  if (!compatible) console.warn('Junction data needs rebuilding. Using original roads.');
  const originalEast=compatible&&D.luyiEastCars&&overlay.get(580)?.[1];
  const fittedEast=originalEast&&eastLine(originalEast),east=fittedEast!==originalEast;
  roads.length = 0;
  D.roads.forEach((r, i) => {
    const line=compatible ? overlay.get(i)?.[1] ?? r[5] : r[5];
    const raw=pts(i===580&&east?fittedEast:i===576&&D.cuiyiEast?path576(line):
      (i===586||i===587||i===588||i===589||i===590||i===591||i===592||i===594)&&D.luyiNine?nineLine(i,line,east):
      (i===595||i===596)&&D.cuiyiSouth?cuiyiSouthLine(i,line):i===597?street597(line):i===598?street598(line):i===599?street599(line):i===585?firstStreet(line):i===593?tenthLine(line,east):line);
    // 学院路 meets both mouths of the drop-off loop where the gates stand.
    if(i===192&&D.academy&&raw[3]?.join()==='239.5,-180.4'){raw[3]=gateLoop.at(-1).slice();raw[4]=gateLoop[0].slice()}
    // The lane behind the villas opens onto 绿怡南路 beside the booth, three
    // metres east of the mapped line.
    if(D.academy&&(i===4||i===635||i===636))for(const p of raw)if(p[0]===222.8&&(p[1]===89.1||p[1]===71.6))p[0]=225.8;
    if(i===78&&D.eastArm)raw.splice(1,0,...sixthBends.map(p=>p.slice()));
    if(i===12&&D.shan)raw.splice(1,raw.length-1,...fifthLine.map(p=>p.slice()));
    // The fence between 十三街 and 学院路 is continuous. End the
    // drive at the service road's existing node in both planner and game.
    if(i===632&&r[4]==='绿怡花园十三街'&&r[1]===5.5&&raw.join()==='138.8,-305.1,221.4,-305.4,239.8,-305.5'&&
       D.roads[635]?.[5].join()==='2228,891,2204,-5753'&&D.roads[192]?.[5].join()==='2404,-5903,2383,3699')
      raw.pop();
    // 福华三街 is mapped seven metres past 福荫路 and through the school
    // wall. End it at their junction.
    if(i===695&&D.academy&&raw.length===3&&raw[0].join()==='406.7,-492.5')raw.shift();
    // Extend the dead end only after the original intersections have
    // been matched. Every surveyed node keeps its original index.
    if(i===705&&D.yuxian&&raw.at(-1)[0]===1171.2&&raw.at(-1)[1]===210.3)
      raw.push(...D.yuxian.apron);
    if(i===498&&D.kangyiEnds)raw.splice(0,raw.length,...westernLane(raw));
    if(i===480&&D.tenthCourt)raw.splice(1,0,...courtPath.map(p=>p.slice()));
    const widths=i===474&&fitKornvilleLane(D,raw);
    const bend=i===470&&D.bendCourt;
    const sixth=i===460&&D.haiqingSixth,orchard=i===471&&D.orchard,twin=i===472&&D.twin;
    const promenade=i===468&&D.poolWalk||i===469&&D.waveCourt,walk=i===467&&D.haiqingWalk,court=D.cuiyiWalk&&gardens[i];
    const round=i===465&&D.eastGardenBays,channel=i===463&&D.channelBays;
    // Join the two directions on 青怡路 without moving the ends of the through road.
    if(i===6&&D.qiJunction&&raw[3]?.join()==='-476.9,90.2'&&raw[4]?.join()==='-185.6,88.7')
      raw.splice(4,0,[-335,89.47],[-313.3,89.5],[-300,89.29]);
    // Both mouths of the lane behind 蝶舞轩 and the end of 青怡路.
    if(D.kangyiEnds){
      if(i===6&&raw[3]?.join()==='-476.9,90.2'&&raw[4]?.join()==='-335,89.47')raw.splice(4,0,westernMouth.slice());
      if(i===647&&raw[2]?.join()==='-150.5,849.5'&&raw[3]?.join()==='-469.9,849.8')raw.splice(3,0,[-451.9,849.8]);
      // Project the side road onto the straight kerb so the north-side
      // landings still meet the pavement at their surveyed elevations.
      if((i===85||i===494)&&D.roads[85]?.[5][1]===8110&&D.roads[494]?.[5].join()==='-4521,8120,-1506,8097'){
        const joint=[-309.9,812-142.2*2.3/301.5];
        if(i===85)raw[0]=joint;
        else raw.splice(1,0,joint);
      }
    }
    // The north gate meets the through road between its existing nodes.
    // Use the same decimetre key as the end of 青怡路 in both networks.
    if(i===67&&D.qiTenth&&raw[5]?.join()==='-301.1,-591.5'&&raw[6]?.join()==='-374.7,-591.6')
      raw.splice(6,0,[-315.8,-591.5]);
    const p = i===479&&D.qiEntry?entryLine():
      i===464&&D.bridgeWalk?bridgeWalk:i===462&&D.eastLane?eastLane:
      promenade?raw:bend?bendLine:twin?twinLine:orchard?orchardLine:i===473&&D.haiqingUpper?upperLine:sixth?sixthLine:channel?channelWalk:round?circleWalk:court||(walk?gardenWalk:r[0]===7 ? gardenRoad(raw) : i===713 ? landingWalk(raw) : raw);
    const L = [0];
    for(let k=1;k<p.length;k++){
      L.push(L[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));
    }
    const n=sixth?sixthName:D.hujing&&i===622&&!r[4]&&r[5].join()==='1214,8701,1173,8493,1154,892'?'湖景路':r[4];
    roads.push({i,c:sixth||bend||twin||round||channel?8:walk||court||orchard||promenade?9:r[0],w:promenade?2.8:sixth||twin||bend?sixthWidth:channel?2.2:round||orchard?2.6:court?1.8:walk?2.4:r[1],s:r[2],one:r[3],n,p,L,len:L[L.length-1]});
    if(widths)roads[i].widths=widths;
  });
  prepareInnerParking(D);
  joinKangyiApproach(roads);
  if(D.academy)joinPlazaWalk(roads);
  // Both red discs face the pool at the northern fork. Beyond that
  // point the western side of the loop carries traffic in both directions.
  if(D.shan)roads[15].inboundEnd=roads[15].L[6];
  if(tunnel)for(const i of [267,291]){
    roads[i].ramp=true;
    roads[i].s=0;
  }
  planHongfu(roads);
  planDrive(roads);
  fuhuaJunction=D.office&&D.waterClub?junctionController(roads):undefined;
}

const RY=[.21,.2,.19,.18,.165,.15,.145,.13,.1,.09,.08,.08,.1];export const roadY=c=>RY[c];
// Keep the narrow outer cells at the terrace transitions and the short
// two-way entrance around the Yueming island in either graphics mode.
// The rises on Yaofu, Seventh Street and the eastern lake shore also
// need these narrower cells to keep soil below the carriageway.
const narrowStreets=new Set([20,567,174,620,717,191,12,13]);
export function broadRibbon(r,compact){
  return compact&&!parkingRow(r)&&!narrowStreets.has(r.i)&&!(D.yue&&[1,2,7].includes(r.i-D.yue.start));
}
function ribbonStations(r,a,b){
  const st=new Set([a,b]);
  for(const l of r.L)if(l>a&&l<b)st.add(l);
  for(let d=a;d<b;d+=3)st.add(d);
  if(r.slab)for(const d of [wideFrom,wideFrom+.06,wideFrom+4,wideTo-4,wideTo-.06,wideTo])if(d>a&&d<b)st.add(d);
  // The one-way court meets the southbound kerb here. Its logical
  // centre line carries on to the east branch across the median.
  if(D.fuyiCourt&&r.i===461)st.add(267.71);
  // Sample the two changes of slope beside the causeway and the
  // upper court where the 3 m interval would miss the crest.
  if(r.i===624||r.i===717){
    const crest=r.i===624?300:59;
    for(let d=crest-2;d<crest+3;d+=.5)if(d>a&&d<b)st.add(d);
  }
  // The outer edge of road 191 crosses a sharp drop to the
  // sculpture pool. Sample the shoulder and the bend more closely.
  if(D.shan&&(r.i===12||r.i===13)){
    // The final climb and the junction at 五街 use 1.5 m terrain cells.
    for(let d=r.len-(r.i===13?67:28);d<r.len;d+=.75)if(d>a&&d<b)st.add(d);
  }
  if(r.i===191)for(let d=147;d<163;d++)if(d>a&&d<b)st.add(d);
  if(r.i===20)for(let d=147;d<156;d+=.5)if(d>a&&d<b)st.add(d);
  // End the handrail at the lookout return, clear of the open bay.
  if(r.i===713&&isLakeClimb(r.p)){
    const lip=r.L[10]-.96;
    if(a<lip&&b>lip)st.add(lip);
  }
  return [...st].sort((p,q)=>p-q).filter((v,i,A)=>!i||v-A[i-1]>.05);
}
// On 鸿福路 the two inner edges face a retaining wall and planting beds.
// On road 120 gateRoundabout supplies the entire inside apron.
const medianEdge=(r,x,side,d)=>D.mingwang&&r.i===437&&side>0&&d>r.len-21||side<0&&(r.i===120||
  D.mingwang&&(r.i===11||r.i===568)&&x>=697&&x<=789||tunnel&&(
  (r.i===11||r.i===568)&&x>348&&x<580||
  r.i===188&&d>27.5&&d<376.5));
function outerStep(i,d){
  return (i===224&&D?.qiWest?.parallel?parkingStep(d):0)||(D?.fuyiCourt?courtStep(i,d):0);
}
function ribbon(m,r,cols,yo,uv,shut){
  const ramp=m==='pave'&&cols[0][0]>0&&clubZebraRoad(r);
  const villa=shut&&cols[0][0]>0&&lakeviewStreet(r);
  const mouth=shut&&cols[0][0]>0&&stationRoad(r);
  const h0=r.w/2;
  const all=ribbonStations(r,0,r.len),base=villa?thresholdSamples(r,all):ramp?clubZebraStations(r,all):mouth?stationSamples(r,all):all;
  const stations=shut&&D.qiWest?turnStations(r,base):base,surface=m==='road'||m==='lane';
  const batch=buf(m,...r.p[0]),first=batch.nv,start=batch.ni;
  const path=!surface&&r.c>=8;
  const bends=path&&pathBends(r,stations);
  const walk=path?walkU(Math.round(10*r.w)):shut?walkU(r.c===7?1:0):0;
  const drops=shut&&r.s&&[];
  for(const d of stations){
    const q=at(r,d),e0=at(r,Math.max(0,d-.3)),e1=at(r,Math.min(r.len,d+.3));
    let tx=e0[2]+e1[2],tz=e0[3]+e1[3];
    const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    const mi=Math.min(1.6,1/Math.max(.5,tx*e1[2]+tz*e1[3]));
    const east=surface&&D.eastArm&&r.i===78&&d<96?eastArmWear(d):null;
    const width=r.widths?laneWidth(q[0]):r.w,cut=(r.w-width)/2;
    const slab=surface&&r.slab&&d>wideFrom&&d<wideTo?westSide.slab-h0:0;
    const profile=surface?(east?east[0]:roadProfile(r,d,false,width+slab+(shut===undefined&&D.academy?frontWide(r.i,...q):0))):65535,row=batch.nv;
    // Compact pavements used to carry their tan tiles across side streets.
    // Lower both edges together ahead of each opening and through bay cuts.
    let y=yo;
    if(shut){
      const o=((cols[0][0]+cols.at(-1)[0])*.5-Math.sign(cols[0][0])*cut)*mi,x=q[0]-tz*o,z=q[1]+tx*o;
      if(onGateApron(x,z)||shut(x,z,r,.9)||shut(x-tx*1.55,z-tz*1.55,r,.9)||
        shut(x+tx*1.55,z+tz*1.55,r,.9))y=.056;
      if(D.qiWest)y=turnLevel(r.i,d,o)??y;
      if(mouth&&onStationSlope(x))y=yo;
      if(villa&&nearThreshold(q[1])){
        // The tiled apron replaces the two middle panels.
        y=inThreshold(q[1])?.056:yo;
      }
      const own=(r.finish||r.median)&&ownEdge(r,q[0],cols[0][0],q[1])||driveEdge(r,q[0],q[1],cols[0][0]);
      if(drops)drops.push(d,own?0:yo-y);
    }
    const verge=r.i===649&&m==='pave'&&cols[0][0]>0&&villaMargins(r,q[1]);
    const bend=bends&&bends.get(d),extra=shut?outerStep(r.i,d):0;
    for(const [o,c,drop=0] of cols){
      const fraction=.5+o/r.w;
      const offset=r.slab&&o>h0+1?slabEdge(d):verge?villaOffset(verge,o):cut?(surface?o*width/r.w:o-Math.sign(o)*cut):o>0?o+extra:o;
      const x=bend?bend[0][0]+fraction*(bend[1][0]-bend[0][0]):q[0]-tz*offset*mi;
      const z=bend?bend[0][1]+fraction*(bend[1][1]-bend[0][1]):q[1]+tx*offset*mi;
      const u=walk?walk+(path?o:Math.abs(o)-r.w/2-(r.c===7?.08:1.135)):surface?offset-slab/2:x*uv;
      const i=batch.v(x,ground(x,z)-(villa&&y===yo?thresholdDrop(q[1]):ramp?clubZebraDrop(x,z):mouth&&y===yo?stationDrop(x):0)+(y===yo?y-(verge&&drop===.15?.33:drop):y),z,0,1,0,east?u+east[1]:u,surface||walk?d:z*uv,c[0],c[1],c[2]);
      if(surface)batch.C[i*4+3]=profile;
    }
    // Both carriageways and the flat crossover already provide
    // the surface. Avoid drawing a second road through their paint.
    if(surface&&D.fuyiCourt&&r.i===461&&d>267.71)continue;
    // At the closed villa gate the poured apron replaces exactly three
    // compact pavement panels. Leave both adjoining slabs level.
    if(shut&&r.i===649&&cols[0][0]>0&&D.kornvilleEntry?.islandCars&&d>1599&&d<=1608)continue;
    if(row>first&&(surface||!medianEdge(r,q[0],cols[0][0],d)&&!ownEdge(r,q[0],cols[0][0],q[1])&&!driveEdge(r,q[0],q[1],cols[0][0])))for(let k=0;k<cols.length-1;k++){
      const a=row+k,b=a-cols.length;
      batch.tri(b,a,a+1,b,a+1,b+1);
    }
  }
  if(drops){r.drops??=[];r.drops[cols[0][0]>0?1:0]=r.drops[cols[0][0]>0?3:2]=drops}
  const field=(surface||path)&&!r.ramp?{grid,x0:box[0],z0:box[2],step:terr.step}:null;
  if(field&&r.i===241&&terr.bend)field.fine={grid,...terr.bend.field};
  if(field&&r.i===460&&terr.sixth)field.fine={
    grid:ground,x0:-886,z0:296,step:1.5,
    contains:(x,z)=>x> -886&&x< -790&&z>296&&z<320
  };
  if(field&&terr.star&&(r.i===13||r.i===12))field.fine={
    grid:ground,x0:-1330,z0:44,step:1.5,
    contains:(x,z)=>x< -1290&&x> -1324&&z>40&&z<118
  };
  if(field)clearCrests(batch,start,field);
  return {batch,first,stations,cols,field};
}
function disc(m,x,z,R,yo,uv,c){const b=buf(m,x,z),k=b.v(x,ground(x,z)+yo,z,0,1,0,x*uv,z*uv,...c);for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;b.v(X,ground(X,Z)+yo,Z,0,1,0,X*uv,Z*uv,...c);if(i)b.tri(k,k+i,k+i+1)}}
// raised kerbs, and the pavement behind them, left open where another street or a parking bay comes in
export function kerbCuts(bays){
  const M=new Map(),cell=(x,z)=>Math.floor(x/16)*8192+Math.floor(z/16),add=(x0,z0,x1,z1,v)=>{for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(z0/16);j<=Math.floor(z1/16);j++){const k=i*8192+j;M.has(k)?M.get(k).push(v):M.set(k,[v])}};
  for(const r of roads)if(r.c<=8)for(let k=1;k<r.p.length;k++){const a=r.p[k-1],b=r.p[k],m=r.w/2+1;add(Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m,[a,b,r.w/2,r])}
  for(const bay of bays){const [X,Z]=D?.parkingMouth?.get(bay)??bay,x=X/10,z=Z/10;add(x-4,z-4,x+4,z+4,[x,z])}
  const shade=D?.equ&&southRow(roads);
  const gates=gardenGates(roads),front=schoolVerge(roads),dorm=D?.academy&&dormFront(roads);
  const mall=isWonderland(D.buildings?.[925]);
  const byRoad=new Map(),anyRoad=[];
  const on=(ids,fn)=>{
    if(Array.isArray(ids)){for(let i=0;i<ids.length;i++){const id=ids[i];let a=byRoad.get(id);if(!a)byRoad.set(id,a=[]);a.push(fn)}}
    else{let a=byRoad.get(ids);if(!a)byRoad.set(ids,a=[]);a.push(fn)}
  };
  if(D.kangyiEnds){
    on(498,(x,z)=>z>843.4);
    on(490,(x,z)=>kangyiOpening(x,z));
    on([489,490],(x,z,r)=>endOpening(r.i,x,z));
  }
  if(mall){
    on(724,(x,z)=>z> -898&&x>478.3&&x<501.72);
    on(568,(x,z)=>z< -612&&x>318&&x<465.2);
  }
  if(D?.huoli2)on(332,(x,z)=>x<226&&z>=-766&&z<=-756);
  if(D?.ninthJunction)on([85,483],(x,z,r)=>ninthOpening(r.i,x,z));
  if(D?.northVerge)on([489,490],(x,z,r)=>northOpening(r.i,x,z));
  if(D?.eighthStreet)on([481,482,483,484,485,486],(x,z,r)=>diewuOpening(r.i,x,z));
  if(D?.shan){
    on(12,(x,z)=>x< -1192&&z<113||stepCut(x,z));
    on([13,22],(x,z)=>walkOpening(x,z));
    on(22,(x,z)=>southOpening(x,z)||shanBendCut(x,z));
    on(13,(x,z)=>starCut(x,z)||shanSideCut(x,z)||shanNorthCut(x,z)||thirdOpening(x,z));
  }
  if(gates)on(192,(x,z)=>collegeApron(x,z));
  if(shade)on(4,(x,z)=>shadeApron(x,z));
  if(dorm)on(4,(x,z)=>dormApron(x,z));
  if(dorm&&D?.equ)on([4,192,635],(x,z,r)=>frontCut(r.i,x,z));
  if(front)on(192,(x,z)=>schoolParking(x,z)||schoolSlab(x,z)||westCut(x,z)||garageBay(x,z)||gatePlaza(x,z)||cornerLaneCut(x,z));
  if(front)on([630,635],(x,z)=>inGateMouth(x,z,.4));
  if(D?.yue)on(20,(x,z)=>yueParking(x,z,.16)||yueThroat(x,z));
  if(D?.yihuBend)on([5,19,622],(x,z,r)=>bendCut(x,z,r.i));
  if(D?.yihuEast)on([19,623],(x,z,r)=>eastCut(x,z,r.i));
  if(D?.eastCourt)on(624,(x,z,r)=>upperCut(x,z,r.i));
  if(D?.springLane)on(20,(x,z,r)=>springCut(x,z,r.i));
  if(D?.kornvilleEntry?.islandCars)on([649,1099,1104],(x,z,r,g)=>islandCut(r.i,x,z,g));
  if(D?.fuyiCourt)on([224,461,476,477,649],(x,z,r)=>courtCut(r,x,z));
  if(D?.fuyiSchool)on(6,(x,z,r,g)=>schoolCut(r,x,z,g));
  if(D?.qiWest){
    on([6,224],(x,z,r,g)=>turnCut(r.i,x,z,g));
    on(6,(x,z,_r,g)=>(g<.8||z<84.8)&&z<89&&x> -462.65&&x< -456.9);
  }
  if(D?.eastArm){
    on(78,(x)=>x< -187);
    on(68,(x,z)=>x> -279&&z> -251&&z< -242);
  }
  if(D?.qiTenth)on(92,(_x,z)=>qiTenthCut(z));
  if(D?.qiTurn){
    on(574,(x,z)=>qingyiPassage(x,z));
    on(90,(x,z)=>qiTurnCut(x,z));
  }
  if(D?.qiNorth)on(77,(x,z)=>qiNorthCut(x,z));
  if(D?.qiRim)on(68,(x,z)=>rimCut(x,z));
  if(D?.qiSecond)on(573,(_x,z)=>z<2.6&&z> -201.45);
  if(D?.qiCircle)on(574,(x,z)=>qiCircleBay(x,z));
  if(D?.qiVerge)on(6,(x,z)=>vergeCut(x,z));
  if(D?.qiJunction)on([6,85],(x,z,r)=>junctionCut(r.i,x,z));
  if(D?.qiEntry)on([6,479],(x,z,r)=>entryCut(r.i,x,z));
  if(D?.qiBays)on(6,(x,z)=>qiBay(x,z));
  if(D?.tianhuPark)on(241,(x,z,r)=>parkCut(x,z,r.i));
  if(D?.breezeKerb)on(20,(x,z,r)=>kerbCut(x,z,r.i));
  if(D?.innerFuning)on(48,(x,z,r)=>innerCut(x,z,r.i));
  if(D?.funingGarden)on(48,(x,z,r)=>funingGardenCut(x,z,r.i));
  if(D?.funingMart)on([4,48,709],(x,z,r)=>funingMartCut(x,z,r.i));
  if(D?.clubKerb)on(20,(x,z,r)=>clubCut(x,z,r.i));
  if(D?.yiyunCourt)on(20,(x,z,r)=>yiyunCut(x,z,r.i));
  if(D?.xiaofengCourt)on(20,(x,z,r)=>benchCut(x,z,r.i));
  if(D?.yihuLink)on([5,19],(x,z,r)=>linkCut(x,z,r.i));
  if(D?.yihuNorth)on(19,(x,z,r)=>northCut(x,z,r.i));
  if(D?.yihuUtility)on(19,(x,z,r)=>utilityCut(x,z,r.i));
  if(D?.yihuShops)on(19,(x,z,r)=>shopCut(x,z,r.i));
  if(D?.yihuRise)on(19,(x,z,r)=>riseCut(x,z,r.i));
  if(D?.yihuService)on(19,(x,z,r)=>serviceCut(x,z,r.i));
  if(D?.yihuOne)anyRoad.push((x,z,r)=>yihuOneCut(x,z,r.i));
  if(D?.lakeside)on(19,(x,z,r)=>sideCut(x,z,r.i));
  if(D?.upperVerge)anyRoad.push((x,z,r)=>upperOpening(r.i,x,z));
  if(D?.rowVerge)on([491,492,493],(x,z,r)=>rowOpening(r.i,x,z));
  if(D?.slotVerge)on([492,494],(x,z,r)=>slotOpening(r.i,x,z));
  if(D?.kangyiFirst)on(494,(x,z)=>gateOpening(x,z)||firstOpening(x,z));
  if(D?.haiqingCorner)on([459,462,474],(x,z,r)=>cornerCut(x,z,r.i));
  if(D?.bendCourt)on(457,(x,z)=>x< -789&&x> -794&&z<154.7&&z>145);
  if(D?.waveCourt){
    on(457,(x,z)=>x> -788&&Math.abs(z-192.25)<1.74);
    on(458,(x,z)=>x< -625&&Math.abs(z-192)<1.74);
  }
  if(D?.poolWalk){
    on(457,(x,z)=>x> -788&&Math.abs(z-236.6)<1.58);
    on(458,(x,z)=>x< -625&&Math.abs(z-236.1)<1.58);
  }
  if(D?.twin)on(457,(x,z)=>x< -792&&Math.abs(z-231.5)<1.81);
  if(D?.orchard)on(457,(x,z)=>x< -792&&Math.abs(z-187.4)<1.66);
  if(D?.haiqingUpper)on(457,(x,z)=>x< -792&&Math.abs(z-271.9)<1.62);
  if(D?.haiqingAnnex)on([457,473],(x,z,r)=>annexCut(x,z,r.i));
  if(D?.channelBays)on(464,(x,z)=>z>228&&z<230&&Math.abs(Math.abs(x+605.5)-4.27)<1.17);
  if(D?.haiqingWalk)on([457,458,459,468],(x,z,r)=>walkCut(x,z,r.i));
  if(D?.haiqing)on(469,(x,z,r)=>hallCut(x,z,r.i));
  if(D?.cuiyiEast)on(580,(x,z,r)=>cuiyiEastCut(x,z,r.i));
  if(D?.luyiNine){
    on([119,585],(x,z,r)=>firstStopCut(x,z,r.i));
    anyRoad.push((x,z,r)=>nineCut(x,z,r.i));
  }
  if(D?.cuiyiSouth)anyRoad.push((x,z,r)=>cuiyiSouthCut(x,z,r.i));
  if(D?.cuiyiWalk)on([8,580],(x,z,r)=>cuiyiWalkCut(x,z,r.i));
  on(597,(x,z,r)=>fifteenCut(x,z,r.i));
  on(598,(x,z,r)=>sixteenCut(x,z,r.i));
  on(599,(x,z,r)=>seventeenCut(x,z,r.i));
  on(593,(x,z,r)=>tenthCut(x,z,r.i));
  if(D.dquCourts)anyRoad.push((x,z,r)=>dquApron(x,z,r.i));
  if(D?.lakeviewPassage)on(621,(x,z,r)=>passageCut(x,z,r.i));
  if(D?.avenuePalms){
    anyRoad.push((x,z,r)=>palmRowCut(r.i,x,z));
    on(7,(x,z)=>eightCut(x,z));
  }
  if(D?.qifuTurn)on([7,8,78],(x,z,r)=>crossingCut(x,z,r.i));
  if(D?.hujing)on(647,(x,z,r)=>southBayCut(r.i,x,z));
  on(621,(x,z,r)=>westBayCut(r,x,z));
  if(D?.kangyi){
    on([617,618],(x,z,r)=>approachCut(r.i,x,z));
    on(619,(x,z)=>x>=-173.75&&x<=-157.75&&z>490.5);
    on(447,(x,z)=>kangyiArcLift(x,z));
    on(18,(x,z)=>kangyiParkingCut(x,z));
  }
  if(D?.avenueApproach){
    on([7,8],(x,z,r)=>avenueCut(x,z,r.i));
    on(119,(x,z,r)=>circleCut(r.i,x,z));
    on(17,(x,z)=>x< -126&&z>=150&&z<=837);
    on(18,(x,z)=>x< -150&&z>=150&&z<=240);
  }
  if(D?.qingyiBays)on(78,(x,z)=>z< -245&&x> -193.5&&x<= -168);
  if(D?.warehouse)on(1064,(x,z)=>warehouseKerb(x,z)||freightKerb(x,z));
  // The two gated footways cross the eastern kerb of 湖景路.
  // Class 9 paths are outside the automatic road junction mask.
  if(D?.hupan)on(622,(x,z,r)=>r.n==='湖景路'&&x>119&&x<124&&(Math.abs(z-442.8)<1.32||Math.abs(z-697.9)<1.32));
  // The lakeside walk arrives at the south kerb of the causeway.
  on(717,(x,z)=>z>603&&z<606&&Math.abs(x-536)<1.8);
  // The two legs of the reservoir hairpin share the same road ID.
  on(163,(x,z)=>x>=-2020.5&&x<=-2013&&z>1477&&z<1485.8);
  // The west entrance crosses both edges of the access lane and
  // meets the east kerb of Xueyuan Road. Keep the far pavement intact.
  if(D?.hospitalNorth)anyRoad.push((x,z,r)=>roundDriveKerb(r.i,x,z));
  if(D?.west)on(20,(x,z)=>onWestGate(x,z)||westYardMouth(x,z));
  if(D?.breeze)on(20,(x,z)=>breezeCut(x,z));
  if(D?.yuxiu)on(20,(x,z)=>x>=-1115&&x<=-1111&&z>=98&&z<=108);
  if(D?.oldYard)on([286,538],(x,z)=>z>=-928&&z<=-917&&x>=239&&x<257);
  let lastId=-1,lastList=null;
  const shut=(x,z,r,g)=>{
    const id=r.i;
    if(id!==lastId){lastId=id;lastList=byRoad.get(id)||null}
    if(lastList)for(let i=0;i<lastList.length;i++)if(lastList[i](x,z,r,g))return true;
    for(let i=0;i<anyRoad.length;i++)if(anyRoad[i](x,z,r,g))return true;
    const bucket=M.get(cell(x,z));
    if(bucket)for(let i=0;i<bucket.length;i++){
      const v=bucket[i];
      if(v.length===2){if(Math.hypot(x-v[0],z-v[1])<3.7)return true;continue}
      if(v[3]===r)continue;
      const a=v[0],b=v[1],h=v[2],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
      if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<(v[3].widths?laneWidth(a[0]+dx*t)/2:h)+g)return true;
    }
    return false;
  };
  return shut;
}

// Draw one plane per inlet. The kerb shader resolves the slots and
// mortar without 33 separate strips or an extra draw call.
const grateUV=[[-.425,-.275],[-.425,.275],[.425,.275],[.425,-.275]];
export function drawDrain(batch,point){
  batch.quad(...grateUV.map(([u,v])=>point(u,.315+v)),[0,1,0],grateUV,[1,1,1],inlet);
}

export function streetDrains(r,shut,emit=drawDrain,compact=false){
  const residential=r.c===7&&r.w>=4.6&&r.w<=5.5&&r.n!=='绿怡花园十八街';
  // The surveyed kerbs from 倚云居 to 半山会所 are on an unnamed
  // section of the west loop, just beyond the radial detail limit.
  const hillside=D?.clubKerb&&yiyunRoad(r);
  const fork=D?.shan&&(r.i===12||r.i===15);
  const qingyi=D?.qiEntry&&qiRoad(r);
  const villa=D?.fuyiVerge&&r.i===649;
  if(!fork&&!hillside&&(!r.n||(!residential&&(!r.s||r.c<3||r.c>6||r.w<6.4))))return;
  const span=broadRibbon(r,compact)?r.w:r.w/Math.ceil(r.w/2.6);
  // Use the centre of a straight three-metre road ribbon segment. The
  // outside 59 cm of the inlet must lie on a single road triangle.
  if(span*1.075/3<=.59)return;
  function* locations(side){
    // Face the two open porch gaps on the long north shoulder.
    if(r.i===78&&D?.eastArm){
      if(side<0)yield* [25.5,76.5];
      else yield 106.5;
      return;
    }
    // 绿怡十七街 has angled parking on the south and a winding kerb.
    // Fit the visible open spans independently of the porch grates.
    if(r.i===599&&isSeventeenStreet(r)){
      if(side<0)yield* [22.5,67.5,145.5];
      else yield 58.5;
      return;
    }
    if(fork){
      if(r.i===12&&side>0)yield 37.5;
      if(r.i===15&&side>0)yield 118.5;
      return;
    }
    for(let d=residential&&side===1?28.5:19.5;d<r.len-16;d+=39){
      // Two double grates flank the side walk. The single inlet by
      // the exposed roots is farther west than the regular interval.
      // Keep both inlets west of the new approach cuts on 蝶舞八街
      // and 九街, preserving their spacing on the 3 m surface grid.
      if(D?.eighthStreet&&side>0&&(r.i===483||r.i===485)&&(d===184.5||d===223.5))yield d-3;
      // Keep the two eastern drains together, beyond the new garden opening.
      else if(D?.kangyiEnds&&r.i===490&&side>0&&d>=223.5)yield d+3;
      // Move both Fifth Street inlets two stations clear of the porch.
      else if(D?.upperVerge&&r.i===488&&side>0&&(d===184.5||d===223.5))yield d-6;
      // Shift two pairs a station west to clear the approaches to
      // numbers 15 and 5 on 康怡二街. Preserve the 39 m spacing.
      else if(D?.rowVerge&&r.i===492&&side>0&&(d<=67.5||d===184.5||d===223.5))yield d-3;
      // One station west to leave the first stair on 康怡一街 open.
      else if(D?.kangyiFirst&&r.i===494&&side>0&&d===28.5)yield d-3;
      // Two mouths immediately south of the second tree flare.
      else if(villa&&side>0&&d===1462.5)yield 1456.5;
      else if(qingyi&&side<0&&d===253.5)yield* [244.5,259.5];
      else if(qingyi&&side<0&&d===331.5)yield 316.5;
      else if(!hillside||d>=561.45&&d<=790)yield d;
    }
    // Short breaks between the perpendicular bays on the 山泉居 side.
    if(D?.breezeKerb&&r.i===20){
      if(side===-1)yield* [907.5,961.5];
      // Low end of the two shoulders before the junction with road 14.
      yield side===-1?1012.5:1015.5;
    }
  }
  // The surveyed grates of 学院路 lie in the slabs along its own kerb lines
  // and are smaller than the ones on the avenues.
  const school=r.i===192&&schoolEdges(roads);
  // Height on the two triangles of the road cell that carries the slab.
  const slabTop=(x,z)=>{
    const d=z+590.3,a=3*Math.floor(d/3),u=(d-a)/3,v=(schoolAxis(z)-x-5.5)/(westSide.slab-5.5);
    const p=(d,o)=>{const q=at(r,d);return ground(q[0]-q[3]*o,q[1]+q[2]*o)};
    const start=p(a,5.5),end=p(a+3,westSide.slab);
    if(v<=u){const near=p(a+3,5.5);return start+u*(near-start)+v*(end-near)}
    const far=p(a,westSide.slab);
    return start+v*(far-start)+u*(end-far);
  };
  if(school)for(const [side,row,offsets] of [[-1,eastGrates,[-.24,.24]],[1,westGrates,[0]]])for(const z of row)for(const o of offsets){
    const X=side<0?246.2:schoolAxis(z)-westSide.slab+.02,k=offsets.length>1?.5:.62;
    emit(buf('kerb',X,z),(u,v)=>{
      const a=X+side*v*k,b=z+o-side*u*k;
      return [a,(side<0?ground(a,b):slabTop(a,b))+RY[r.c]+.011,b];
    },z+590.3+o,side);
  }
  for(const side of [-1,1])for(const d of locations(side)){
    if(school&&d>62&&d<wideTo)continue;
    if(r.L.some(l=>Math.abs(l-d)<2))continue;
    const [x,z,tx,tz]=at(r,d),nx=tz*side,nz=-tx*side;
    if(!hillside&&!fork&&Math.hypot(x,z)>1200||onGateApron(x,z))continue;
    const apron=side>0?outerStep(r.i,d):0;
    // 福华 streets are wider than mapped. The slots lie at the verge kerb.
    const reach=D?.cqu&&!r.s?vergeReach(r.i,nz<0?-1:1):0;
    if(reach){
      emit(buf('kerb',x,z),(u,v)=>{const o=v-reach,a=x+tx*u+nx*o,b=z+tz*u+nz*o;return [a,ground(a,b)+.147,b]},d,side);
      continue;
    }
    const X=x-nx*(r.w/2+apron),Z=z-nz*(r.w/2+apron);
    if(qingyi&&D.qiVerge&&vergeInlet(ground,buf('kerb',x,z),emit,d,side))continue;
    // The kerb cut along 青怡路 opens the shoulder to the parking
    // row. Keep the west inlets on the new edge and match the two
    // triangles of the paving rather than projecting along the terrain.
    const second=D?.qiSecond&&r.i===573&&side<0&&secondLift(X-nx*.01,Z-nz*.01)===.13;
    const north=D?.qiNorth&&r.i===77&&side<0&&qiNorthCut(x,z);
    const east=D?.eastArm&&r.i===78&&side<0;
    const tenth=D?.qiTenth&&r.i===92&&side<0&&d===19.5;
    if(east||north||tenth||second&&secondLift(x-nx*3.81,z-nz*3.81)===.13){
      const point=(u,v)=>[x+tx*u+nx*v,z+tz*u+nz*v];
      const shoulder=east?7.25:3.82;
      const cell=shoulderCell({point,shoulder,r},ground,RY[r.c]);
      emit(buf('kerb',x,z),(u,v)=>cell(u,v-shoulder,.011),d,side);
      continue;
    }
    // The narrow taper can only seat a grate on the original ribbon.
    const rim=D?.qiRim&&r.i===68&&(side<0?d===136.5:d===28.5);
    const turn=D?.qiTurn&&r.i===90&&side===1&&d===67.5;
    // Keep the slots below the perpendicular bays in the road edge.
    const court=D?.fuyiCourt&&courtCut(r,X,Z);
    // The west grass bank replaces the high sidewalk, leaving the low
    // kerb and both grates sitting on the same road triangles.
    const bank=D?.lakeviewPassage&&r.i===621&&side>0&&(d===409.5||d===448.5);
    if(!bank&&!second&&!rim&&!turn&&!court&&[-1.5,0,1.5].some(u=>shut(X+tx*u+nx*.3,Z+tz*u+nz*.3,r,.9)))continue;
    // Reconstruct the outer triangle in ribbon() so even a sloping inlet
    // sits just above the tarmac where the terrain grid changes gradient.
    const height=(u,v)=>ground(X+tx*u+nx*v,Z+tz*u+nz*v);
    const a=height(-1.5,0),b=height(1.5,0);
    const width=apron?apron+.03:span;
    const slope=(height(-side*1.5,width)-(side>0?a:b))/width;
    const point=(u,v)=>[X+tx*u+nx*v,(a+b)/2+(b-a)*u/3+slope*v+(apron?.148:RY[r.c])+.011,Z+tz*u+nz*v];
    // The paired grates are under a metre apart. Bias them
    // towards the wide end of the outer triangle to keep both on it.
    const batch=buf('kerb',x,z);
    if(fork||villa&&side>0&&d===1456.5||qingyi&&(side<0?(d===244.5||d===259.5):d===370.5)){
      for(const offset of [-.45,.45]){
        const u=offset-.45*side;
        emit(batch,(a,b)=>point(u+a,b),d+u,side);
      }
    }else emit(batch,point,d,side);
  }
}

// Ease the kerb down at each actual driveway. The ramps at the street
// edge meet the road height, with a short bevel at each edge of the gate.
const gardenDrives=gardenFootprints.filter(v=>v.plan).map(v=>{
  const {gate,half}=entranceSpan(v,rng);
  return {gate,half,edge:v.edge};
}).concat(rowGardens.map(v=>({gate:gardenRowGateX(v),half:gardenRowGateHalf(v),edge:v.edge})));
export function drivewayKerb(x,z){
  for(const {gate,half,edge} of gardenDrives){
    if(Math.abs(z-edge)>2)continue;
    const side=Math.abs(x-gate)-half-.22;
    if(side<.4)return .12*clamp(side/.4,0,1);
  }
  return .12;
}
// Sample the four slope transitions of each driveway explicitly. Keep the
// usual spacing between them instead of tessellating a whole street at
// apron resolution. Side is relative to the order of the road nodes.
export function gardenKerbSamples(r,side,compact=false){
  const n=Math.round(r.len/(!compact&&r.n==='绿怡花园十八街'?.17:1.5));
  const samples=Array.from({length:n+1},(_,i)=>r.len*i/n);
  for(let i=1;i<r.p.length;i++){
    const [x,z]=r.p[i-1],[X,Z]=r.p[i],len=r.L[i]-r.L[i-1];
    if(Math.abs(X-x)<1)continue;
    const dx=(X-x)/len,dz=(Z-z)/len,offset=(r.w/2+.08)*side;
    for(const {gate,half,edge} of gardenDrives){
      const d=(gate-x+dz*offset)/dx;
      if(d<0||d>len||Math.abs(z+d*dz+dx*offset-edge)>2)continue;
      for(const sign of [-1,1])for(const extra of [.22,.62]){
        const t=d+sign*(half+extra)/dx;
        if(t>0&&t<len)samples.push(r.L[i-1]+t);
      }
    }
  }
  return samples.sort((a,b)=>a-b);
}
// Compact mode keeps the existing flat sidewalk. Four shared vertices
// per station describe a slim kerbstone with a pale crown and shaded feet.
// Duplicate a boundary section only when crossing a 500 m batch edge.
function compactKerb(B,K,d,nx,nz,previous,C,F){
  if(!K)return null;
  function section({K,d,nx,nz}){
    const start=B.nv;
    B.v(...K[0],nx,0,nz,d,0,...F);
    B.v(...K[1],.30*nx,.95,.30*nz,d,.15,...C);
    B.v(...K[2],-.30*nx,.95,-.30*nz,d,.33,...C);
    B.v(...K[3],-nx,0,-nz,d,.57,...F);
    for(let j=start;j<B.nv;j++)B.C[4*j+3]=kerbstone;
    return start;
  }
  const current={B,K,d,nx,nz};
  if(previous){
    // Inside the central residential blocks, many straight kerbs have an
    // extra section exactly midway on a flat grade. Slide the last row to
    // the new end while retaining the same UV interpolation and normals.
    const a0=previous.anchor;
    if(a0&&B===previous.B&&B.nv===previous.index+4&&d-a0.d<=6.001&&
      K[0][0]> -600&&K[0][0]< -110&&K[0][2]> -250&&K[0][2]<415&&
      Math.abs(nx-a0.nx)+Math.abs(nz-a0.nz)+Math.abs(nx-previous.nx)+Math.abs(nz-previous.nz)<1e-7){
      const t=(previous.d-a0.d)/(d-a0.d);
      if(K.every((p,i)=>p.every((v,j)=>Math.abs(v*t+(1-t)*a0.K[i][j]-previous.K[i][j])<.00008))){
        B.nv-=4;
        current.index=section(current);
        return current;
      }
    }
    const a=previous.B===B&&previous.index!==undefined?previous.index:section(previous),b=section(current);
    current.anchor=previous;
    for(let i=0;i<3;i++)B.tri(a+i,b+i,b+i+1,a+i,b+i+1,a+i+1);
    current.index=b;
  }
  return current;
}

// Close the hollow end of a kerbstone or slab where the pavement stops.
// The profile runs from the road towards the gardens at either end.
function capPavement(x,z,p,q,low,c,n,street){
  const a=[p[0],p[1]-low,p[2]],b=[q[0],q[1]-low,q[2]],w=Math.hypot(q[0]-p[0],q[2]-p[2]);
  const front=(q[0]-p[0])*n[2]-(q[2]-p[2])*n[0]>0;
  const P=[p,a,b,q],uv=[[0,.15],[0,0],[w,0],[w,.15]];
  if(!front){P.reverse();uv.reverse()}
  buf('kerb',x,z).quad(...P,n,uv,c,street);
}
function kerbs(bays,compact){
  const cuts=kerbCuts(bays);
  const shut=fuhuaJunction?(x,z,r,pad)=>inJunction(x,z,.65)||cuts(x,z,r,pad):cuts;
  const terminal=isTerminal(D.buildings?.[38]);
  const C=lin('#c9c6bd'),F=lin('#a9a69d'),pale=lin('#bfd6ed'),cementTone=lin('#a9adae'),wornTop=lin('#6d7072'),wornFace=lin('#565a5c');
  const walkCols=[-.965,.065,.965,1.255].map(o=>walkU(0)+o);
  for(const r of roads){
    if(r.drops)r.drops=undefined; // a rebuild starts from unbroken slabs
    // Keep the short raised strips over the two entry footpaths on phones.
    const entry=compact&&r.s&&(r.i===449||r.i===725);
    const y=RY[r.c];
    if(r.c>7||r.c<3||Math.hypot(...at(r,r.len/2).slice(0,2))>(compact&&!entry?1300:1900)){
      // The distant roads keep only the underlay, along their whole length.
      if(r.s&&!compact){
        const open=[];
        dropPavement(open,-1,r.len+1,y+.045);
        r.drops=[open,open,open,open];
      }
      continue;
    }
    const garden=/^绿怡花园[一二三五六七八九十]+街$/.test(r.n);
    if(r.ramp||r.i===239&&r.n==='金山大道西')continue;
    streetDrains(r,shut,drawDrain,compact);
    if(r.i===498&&D.kangyiEnds)drawDrain(buf('kerb',-450,845),(u,v)=>{
      const x=-450.42+u,z=844.85+v;
      return [x,ground(x,z)+y+.012,z];
    });
    // Road 7 is the unnamed southbound half of the main entrance.
    if(compact&&!entry&&r.n!=='绿怡花园十八街'&&!(r.s&&r.c<=5&&(r.w>=8.5&&r.n||r.i===7)))continue;
    const n=Math.max(1,Math.round(r.len/1.5)),cement=!!D.cqu&&r.i===230;
    const base=compact&&!entry&&!garden?ribbonStations(r,0,r.len):null;
    const stations=base&&D.qiWest?turnStations(r,base):base;
    for(const s of[-1,1]){
      if(s<0&&D.fireStation&&r.i===648)continue;
      const ramp=s>0&&clubZebraRoad(r);
      const mouth=s>0&&stationRoad(r);
      const villa=s>0&&lakeviewStreet(r);
      const samples=mouth||ramp||villa?(mouth&&stations)||Array.from({length:n+1},(_,i)=>r.len*i/n):null;
      const cuts=villa?thresholdSamples(r,samples):mouth?stationSamples(r,samples):ramp?clubZebraStations(r,samples):garden?gardenKerbSamples(r,s,compact):stations??
        (s>0&&D.fuyiCourt?stopKerbs(r,n):null);
      let p0=null,w0=null,previous=0;
      const drops=r.s&&[],stones=r.s&&[];
      for(let i=0;i<=(cuts?cuts.length-1:n);i++){
        const d=cuts?cuts[i]:r.len*i/n;
        if(entry&&(d<12.8||d>25.5))continue;
        const q=at(r,d);
        if((r.finish||r.median)&&ownEdge(r,q[0],s,q[1])||driveEdge(r,q[0],q[1],s)){p0=w0=null;previous=d;continue}
        const e=at(r,Math.max(0,d-.4)),f=at(r,Math.min(r.len,d+.4));let tx=e[2]+f[2],tz=e[3]+f[3];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
        const mitre=compact&&!entry?Math.min(1.6,1/Math.max(.5,tx*f[2]+tz*f[3])):1;
        const h=(r.widths?laneWidth(q[0]):r.w)/2,extra=s>0?outerStep(r.i,d):0;
        const P=(o,yy)=>{const x=q[0]-tz*(o+extra)*s*mitre,z=q[1]+tx*(o+extra)*s*mitre;return[x,ground(x,z)+yy-(ramp&&yy>y?clubZebraDrop(x,z):0),z]},k=P(h+.08,0);
        // The bus apron crosses the pavement at the boarding bays.
        const driveway=(D.dquCourts&&r.i===4&&tianhuBayLift(k[0],k[2]))||
          (D.mingjia&&r.i===567&&mingjiaBayLift(k[0],k[2]))||
          (terminal&&r.i===722&&s===1&&d>11.8&&d<58.9)||(D.equ&&!r.s&&(r.i===651||r.i>=673&&r.i<=682))||
          (D.aqu&&!r.s&&aquStreet(r.i,k[0]))||
          (D.bqu&&!r.s&&k[0]>605&&k[0]<856&&/^福华.+街$/.test(r.n))||
          (D.cqu&&!r.s&&k[0]>413&&k[0]<605&&/^福华.+街$/.test(r.n))||
          (D.hujing&&!r.s&&/^湖景.+街$/.test(r.n))||(D.kangyi&&r.i>=D.kangyi.start)||D.hupan&&r.n==='豪景西路'&&k[2]>352&&k[2]<857;
        const top=y+(driveway?.02:garden?drivewayKerb(k[0],k[2]):.12)-(villa?thresholdDrop(q[1]):mouth?stationDrop(k[0]):0);
        // Only the outside shoulders of the two 月明轩 drives return
        // around the grass banks. Their last stones are in yue-entrance.
        const gateReturn=D.yue&&s===1&&(r.i===D.yue.start+2&&d<13.7||r.i===D.yue.start+7&&d>15.4);
        const nx=tz*s,nz=-tx*s,K=gateReturn||!compact&&D.cqu&&r.s&&slipCut(r.i,s,k[0],k[2])||cement&&(s<0?!compact&&mouthCut(q[1]):yardCut(q[1]))||D.cqu&&!r.s&&bedCut(r,k[0],k[2])||(D.yuxian&&r.i===705&&funingCut(k[0],k[2]))||medianEdge(r,k[0],s,d)||onGateApron(k[0],k[2])||fuhuaKerb(r,k[2])||shut(k[0],k[2],r,-.05)?null:[P(h-.01,y-.05),P(h-.01,top),P(h+.17,top),P(h+.17,-.02)],B=buf('kerb',q[0],q[1]);
        const colour=mouth&&stationPaint(q[0]),paint=colour&&lin(colour),top1=paint||(cement?wornTop:C),face1=paint||(cement?wornFace:F);
        if(compact&&!entry){
          // Keep the short red and white stones separate to avoid
          // interpolating their colours across shared compact vertices.
          if(paint&&p0)p0.index=undefined;
          p0=compactKerb(B,K,d,nx,nz,p0,top1,face1);
          if(paint&&p0)p0.index=undefined;
          continue;
        }
        if(K&&p0){
          const h=[0,.15,.33,.57];
          for(let j=0;j<(r.s?2:3);j++){
            const uv=[[d,h[j]],[previous,h[j]],[previous,h[j+1]],[d,h[j+1]]];
            const n=j===1?[0,1,0]:j?[-nx,0,-nz]:[nx,0,nz];
            B.quad(K[j],p0[j],p0[j+1],K[j+1],n,uv,j===1?top1:face1,kerbstone);
          }
        }
        // The paved median by 名望天下 meets its two roads at lane level.
        const low=D.mingwang&&k[0]>600&&medianEdge(r,k[0],s,d)?.11:y+.045;
        if(r.s&&i){
          if(!(K&&p0))dropPavement(stones,previous,d,low);
          // Turn the last stone down to the underlay on either side.
          if(!K!==!p0){
            const [,l,m]=K||p0,f=K?-1:1;
            capPavement(q[0],q[1],l,m,top-.05,F,[f*tx,0,f*tz],kerbstone);
          }
        }
        p0=K;
        if(r.s){
          const verge=r.i===649&&s>0&&villaMargins(r,q[1]);
          const edge=verge?(o,y)=>P(villaOffset(verge,o),y):P;
          const a=edge(h+1.1,0),O=!K||!compact&&D.cqu&&coverCut(r.i,s,k[0],k[2])||cement&&s<0&&mouthCut(q[1])||shut(a[0],a[2],r,mouth&&onStationSlope(k[0])?-.05:.2)?null:
            [edge(h+.17,top-.01),edge(h+1.2,top-.01),edge(h+2.1,top-.01),edge(h+2.1,-.05)];
          if(O&&verge)O.push(edge(h+.17,-.05));
          if(O&&w0){
            const V=buf(cement&&s<0?'lane':'pave',q[0],q[1]),W1=cement&&s<0?cementTone:pale;
            const a=s>0?O:w0,b=s>0?w0:O,d0=s>0?d:previous,d1=s>0?previous:d;
            if(a[4]&&b[4])V.quad(a[4],b[4],b[0],a[0],[nx,0,nz],
              [[0,d0],[0,d1],[.3,d1],[.3,d0]],W1);
            for(let m=0;m<3;m++){
              const u=walkCols[m],v=walkCols[m+1],f=cement&&s<0?.31:1,uv=[[u*f,d0*f],[u*f,d1*f],[v*f,d1*f],[v*f,d0*f]];
              V.quad(a[m],b[m],b[m+1],a[m+1],m<2?[0,1,0]:[-nx,0,-nz],uv,W1);
            }
          }
          else if(i)dropPavement(drops,previous,d,low);
          if(i&&!O!==!w0){
            const e=O||w0,f=O?-1:1;
            capPavement(q[0],q[1],e[0],e[2],top-.06,F,[f*tx,0,f*tz],kerbstone);
          }
          w0=O;
        }
        previous=d;
      }
      if(r.s){r.drops??=[];r.drops[s>0?1:0]=drops;r.drops[s>0?3:2]=stones}
    }
  }
  return shut;
}
// Paved centre of 祈福大道, drawn between its two carriageways.
const medianBeds=[[-150.2,-134.6,-505,34],[-148.4,-133.2,142,848]],medianLevel=.075;
export const medianLift=(x,z)=>medianBeds.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)?medianLevel:0;
export let bayHeight=()=>-Infinity;
export function makeRoads(bays=D.bays||[],compact=false){
  const floors=bayFloors();bayHeight=floors.height;
  const shut=kerbs(bays.concat(gardenCuts,[[2424,7626],[2422,8260],[4136,3748],[3257,8656],[3293,8656],[3329,8656]],D.academy?[[3995,-5908],[4037,-5909]]:[],isWonderland(D.buildings[925])?wonderlandWestCuts:[],D.crescent?crescentCuts:[],D.xiaofeng?[[-6280,8520]]:[],
    D.vehicleYard?[[2211,-8916]]:[],D.hospitalNorth?[[-2470,-7675],[-2470,-7424],[-2423,-7361],[-3771,-7668],[-1840,-6781],[-1841,-6953]]:[]),compact);
  if(compact){
    const site={buf,ground,mats,rng,lin,roads};
    bquAprons(site,D.aqu?.sites);
    bquAprons(site,D.bqu?.sites);
    cquAprons(site,D.cqu?.sites);
    hujingAprons(site,D.hujing?.sites);
  }
  if(D.tianhuPark&&roads.some(r=>r.i===241))parkSurface({buf,ground});
  if(D.kornvilleEntry?.islandCars&&roads.some(r=>r.i===1099))islandFloor({buf,ground});
  if(D.kornvilleEntry?.innerCars&&roads.some(r=>r.i===1097))villaCourtFloor({buf,ground});
  const crossings=zebraCrossings(roads);
  const W=lin('#bfd6ed'),G=lin('#bec9d1'),stone=lin('#a6a9a9'),blocks=lin('#8a9199');
  const tints=Object.fromEntries(Object.entries(streetTints).map(([k,v])=>[k,lin(v)]));
  causewayBanks(cause,buf,grid);
  if(D.ninthJunction)ninthSkirt({ground,buf});
  // paved median of the avenue and the parking bays in front of the terraces
  for(const[x0,x1,z0,z1]of medianBeds)for(let z=z0;z<z1;z+=4)for(let i=0;i<4;i++){const a=x0+(x1-x0)*i/4,b=x0+(x1-x0)*(i+1)/4,e=Math.min(z1,z+4),q=(x,z)=>[x,ground(x,z)+medianLevel,z];buf('pave',a,z).quad(q(a,z),q(b,z),q(b,e),q(a,e),[0,1,0],[[a*.4,z*.4],[b*.4,z*.4],[b*.4,e*.4],[a*.4,e*.4]],[.86,.84,.8])}
  for(const bay of bays){
    if(D.eastArm&&D.qingyiBays.has(bay)&&bay[0]< -1900)continue;
    if(D.shan&&paveShanBay(bay,ground,buf,mats))continue;
    const parallel=D.palmWalk?.parallel.has(bay);
    const small=D.bendCourt?.narrow.has(bay)||D.haiqingBays?.has(bay)||D.poolWalk?.bays.has(bay)||D.twin?.narrow.has(bay)||D.orchard?.narrow.has(bay)||D.haiqingUpper?.bays.has(bay)||D.eastLane?.bays.has(bay)&&bay[1]>3000||D.bridgeWalk?.bays.has(bay)||
      !parallel&&D.palmWalk?.bays.has(bay);
    const plain=bay===D.kornvilleEntry?.gardenBay||D.ninthVerge?.has(bay)||D.ninthJunction?.has(bay)||D.eighthVerge?.has(bay)||D.eighthStreet?.has(bay);
    const half=D.gardenStalls?.widths.get(bay)??(plain?(bay[2]===-157?1.61:1.43):D.tenthSouth?.has(bay)?1.546:D.tenthCourt?.row.has(bay)?1.346:parallel?1.18:small?1.398:1.75);
    const corners=paveBay(bay,gradedBays.has(bay),ground,buf,half,!plain);
    floors.add(corners);
    if(D.haiqingBays?.has(bay))haiqingAprons(bay,corners,ground,buf);
    if(small||D.haiqingWestPavers?.has(bay)||D.eastGardenBays?.has(bay)||D.channelBays?.has(bay)||D.eastLane?.bays.has(bay))haiqingWestPavers(bay,corners,buf,mats);
  }
  if(D.haiqingWalk)for(const link of walkLinks()){
    const L=[0],p=link.p;
    for(let j=1;j<p.length;j++)L.push(L[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
    const h=link.w/2;
    ribbon('pave',{...link,L,len:L.at(-1)},[[-h,tints.foot],[h,tints.foot]],.084,.4);
  }
  for(const r of roads){
    const h=r.w/2,y=RY[r.c],main=r.c<8,[m,finish]=streetFinish(r);
    const c=tints[finish];
    if(lakeviewStreet(r))thresholdPaving({buf,ground,lin,roads},r);
    // The cross-slope transitions on these streets can hide the lane
    // surface under a terrain triangle if a single face spans its width.
    const cs=[];const n=broadRibbon(r,compact)?1:Math.max(1,Math.ceil(r.w/(r.i===191?1.3:2.6)));for(let k=0;k<=n;k++)cs.push([-h+r.w*k/n,c]);
    // The villa side of 学院路 is concrete up to a kerb two metres farther out.
    if(r.i===192&&schoolEdges(roads)){r.slab=true;cs.push([westSide.slab,c])}
    let surface;
    if(D.qiWest?.parallel&&r.i===224)parallelPaving({ground,buf,lin},(d,v)=>{
      const [x,z,tx,tz]=at(r,d);return [x-tz*v,z+tx*v];
    });
    if(D.eastArm&&r.i===78)eastArmPaving({ground,buf,lin},r);
    if(D.qiTenth&&r.i===92)qiTenthPaving({ground,buf,lin});
    if(D.qiTurn&&r.i===90)qiTurnPaving({ground,buf,lin});
    if(D.qiNorth&&r.i===77)qiNorthPaving({ground,buf,lin,mats});
    if(D.qiRim&&r.i===68)rimPaving({ground,buf,lin});
    if(D.qiSecond&&r.i===573)secondPaving({ground,buf,lin});
    if(D.qiCircle&&r.i===574)qiCirclePaving({ground,buf,lin});
    if(D.qiEntry&&onEntry(r)){entryPaving({ground,buf,lin});continue}
    if(finish==='corner')streetConcrete({buf,ground,at},r,y,c,[...streetCars,...gardenScooters]);
    else if(D.gardenStalls&&r.i===467)surface=ribbon(m,gardenOpening({ground,buf,mats,lin},r),cs,y,.4);
    else surface=serviceLane(r)?ribbon('pave',r,cs.map(([o])=>[o,blocks]),y+.012,.62):ribbon(m,r,cs,y,main?.21:.4);
    if(r.i===569&&r.finish)for(const f of funnels)ribbon(m,f,Array.from({length:9},(_,i)=>[f.w*(i/8-.5),c]),y-.006,.21);
    for(const d of[0,r.len]){
      if(d&&D.fuyiCourt&&r.i===461)continue;
      const q=at(r,d);disc(m,q[0],q[1],r.widths?laneWidth(q[0])/2:h,y-.002,main?.21:.4,c);
    }
    if(D.bendCourt&&r.i===470||D.twin&&r.i===472||D.palmWalk&&r.i===466||D.bridgeWalk&&r.i===464||D.eastLane&&r.i===462)sixthPaving(surface,{buf,mats,lin,ground},r.i);
    if(D.waveCourt&&r.i===469)wavePaving({buf,ground,lin,mats,rng},r);
    if(D.poolWalk&&r.i===468)poolPaving({buf,ground,lin});
    if(D.orchard&&r.i===471)orchardPaving({buf,ground,mats,rng,lin});
    if(D.haiqingUpper&&r.i===473)upperPaving({buf,ground,mats,rng,lin});
    if(D.haiqingSixth&&r.i===460)sixthPaving(surface,{buf,mats,lin,ground});
    if(r.i===713&&isLakeClimb(r.p))lakeWall({buf,grid,lin,walls},surface);
    if(r.i===239&&r.n==='金山大道西'&&jinshanBank({roads,buf,ground,lin,walls,at,roadY,mats,tunnel},r,surface))continue;
    const island=D.fireStation&&r.i===648;
    if(island)islandRim({buf,ground,lin,mats},r,y,kerbstone);
    if(r.s&&compact){
      // Turn down both sides of the pavement. This meets walking height
      // at lamp posts and keeps a visible riser on streets with no 3D kerb.
      for(const s of island?[1]:[-1,1])ribbon(D.cqu&&r.i===230&&s<0?'lane':'pave',r,[[s*(h-.04),stone,.15],[s*(h+.08),G],
        [s*(h+2.1),W],[s*(h+2.13),stone,.32]],y+.11,.45,shut);
    }
    else if(r.s){for(const s of island?[1]:[-1,1])ribbon('pave',r,[[s*(h-.4),G],[s*(h+.22),G],[s*(h+.24),W],[s*(h+2.1),W]],.065,.45)}
    if(r.c===7)for(const s of[-1,1]){
      // Sit below the 7 cm parking aprons at openings. The pale bevel
      // catches the light at a lane edge without obstructing the drives.
      if(compact&&r.i!==628)ribbon('pave',r,[[s*(h-.018),stone,.037],
        [s*(h+.15),G],[s*(h+.18),stone,.155]],y+.019,.45,D.cqu?(x,z,...q)=>bedCut(r,x,z)||shut(x,z,...q):shut);
      else ribbon('pave',r,[[s*(h-.2),stone],[s*(h+.2),stone]],.051,.45);
    }
    if(D.haiqing&&r.i===457)westPlates(r,surface,buf,lin);
    if(D.eastArm&&r.i===78)eastArmDash(r,surface,buf);
    if(D.qiNorth&&r.i===77)qiNorthIron(r,surface,buf);
    if(D.shan)forkLids(r,surface,buf);
    if(D.shan&&r.i===13){
      spineRoad(r,surface,buf,lin);
      starParking({ground,buf,lin});
    }
    if(D.shan&&r.i===22){
      southHatches(surface,buf,lin);
      ninthRoad(r,surface,buf,lin);
      bendPaving({ground,buf,mats});
    }
    if(D.shan&&r.i===12)fifthPaving({buf,lin,mats},r,surface);
    if(D.yihuRise&&r.i===19)riseMarks(surface,{buf,lin});
    if(D.yihuEast&&r.i===19)eastYihuMarks(surface,{buf,lin});
    if(D.yihuService&&r.i===19)yihuMarks(surface,{buf,lin});
    if(D.breeze&&r.i===20)breezeCastings(r,surface,buf,lin);
    if(D.yue&&yueLoop(r))yueHatch({buf,lin,mats},r,surface);
    if(D.hospitalNorth&&r.i===612)hospitalLane({buf,lin,ground},r,surface,y);
    if(D.qiBays&&qiRoad(r))qiPaving({ground,buf,lin});
    if(D.fuyiCourt&&(r.i===224||r.i===649))courtPaving({ground,buf,lin,mats},r,surface);
    if(D.fuyiSchool&&r.i===6)schoolPaving({ground,buf,lin,mats},r,surface);
    if(D.qiWest&&qiRoad(r))turnPaving({ground,buf,lin});
    if(D.qiWest&&qiRoad(r))westPaving({ground,buf,lin});
    if(D.qiVerge&&qiRoad(r)){
      vergePaving({ground,buf,lin});
      vergeRoots({ground,buf,lin,rng},D.qiVerge.roots);
    }
    if(D.qiJunction&&qiRoad(r))junctionPaving({ground,buf,lin});
    if(D.qiEntry&&qiRoad(r))entryParking({ground,buf,lin});
    if(D.qifuTurn&&(r.i===7||r.i===8))crossingMarks(r,surface,{buf,lin});
    if(D.haiqing&&r.i===455)clubhouseBands({buf,lin},surface);
    if(D.hujing&&r.i===622&&r.n==='湖景路')lakeviewParking(r,{buf,lin},surface);
    if(D.warehouse&&freightRoad(r))freightMarks({buf,lin},surface);
    if(surface&&!r.ramp&&r.c<7&&r.len>26&&r.w<16){
      const school=r.i===192&&xueyuanSite(r);
      if(school){
        schoolApproach({at,ground,lin,buf,walls},r,y,compact);
        schoolDivider({buf,lin,walls,mats},r,surface,compact);
      }
      paintLanes(buf,r,surface,crossings.get(r),school);
    }
  }
}
// ---------- buildings
const TINT={0:['#e2d3b4','#dcc09a','#d6b3a0','#d9d3c6','#d8bf88'],1:['#dccfb9','#d3b598','#cfc6b6','#d2ab95'],2:['#d2c6b2','#c9b194','#c6c5bf'],3:['#e8e4dc','#d9dde0'],4:['#cfd5d8','#dcdad2','#b9c6cf'],5:['#f6efe2','#f3dccb'],6:['#e6ddcf','#dcd6cc','#efe3d6','#cfd0cb','#e8cfc0'],7:['#ffffff'],8:['#fbf7ee'],9:['#cfe0ea','#bfd0de']};
const FM=['villa','apt','tower','retail','indus','civic','village','school','hosp','glass'];
/* windows and air conditioners on house walls: kind, x, y, z, angle, width, height, colour */export const fits=[];const WINS={},ACS={};
export const fronts=[];export const tops=[];export const walls=[];export const stands=[];
function obb(p){let best=null;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of p){const s=q[0]*ux+q[1]*uz,t=-q[0]*uz+q[1]*ux;a0=Math.min(a0,s);a1=Math.max(a1,s);b0=Math.min(b0,t);b1=Math.max(b1,t)}const A=(a1-a0)*(b1-b0);if(!best||A<best.A)best={A,ux,uz,a0,a1,b0,b1}}return best}
// how each part of the estate looks, from photographs of its streets
const LOOK=[[/[A-E]区/,'old',['#f3f1ea','#e9e6dd','#f6f4ef','#e2dfd6','#eeebe2']],[/湖景居|青怡居|绿怡居|康怡居|海晴居|山泉居|绿怡花园|康怡雅园|湖畔豪庭/,'mid',['#fbfaf6','#f6f4ee','#f9f6ec','#f3f2ee']],[/天湖居/,'hi',['#f8f7ee','#f7f7f3','#fcfaf4']],[/活力花园/,'hi',['#f5ead0','#f3e6cb','#f7efdc']],[/迎风阁/,'hi',['#f6f1e6','#f3ece0'],'#dcae93'],[/倚云居|倚湖湾|半山臻品/,'hi',['#f6f6f3','#f0f1ef'],'#cbb294'],[/名都|缤纷汇|名望/,'city',['#f4f3ef','#ebeae6']]];
const PI2=r=>Math.PI+(r()-.5)*.35;
function floorRange(p){
  let lo=1e9,hi=-1e9;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],steps=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let j=0;j<steps;j++){
      const g=ground(x+(u-x)*j/steps,z+(v-z)*j/steps);
      lo=Math.min(lo,g);hi=Math.max(hi,g);
    }
  }
  hi+=.25;lo-=.6;
  return {lo,hi};
}
export let blocksWalkup=()=>false;
// Share the chosen doorways with the offline map builder. This part
// needs just the prepared roads, building rings and ground heights.
export function walkupLayout(dHomes=dquSiteIndex(D,{ground,roadGap})){
  const plans=new Map(),outlines=[],pairs=cuiyiIndex(D.buildings,roads);
  for(const b of sceneBuildings(D)){
    if(b===metroSite.underground||dHomes.skipped.has(b))continue;
    const pair=pairs.get(b);
    if(pair&&pair.owner!==b)continue;
    const p=dHomes.get(b)?.p||pair?.p||pts(b[4]),diewu=diewuSite(b),qingyi=qingyiSite(b,roads),cuiyi=pair?.site;
    if(diewu||qingyi||cuiyi){
      const area=p.reduce((sum,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return sum+x*v-z*u},0);
      if(area>0)p.reverse();
      const outline={p,diewu,qingyi,cuiyi,lo:floorRange(p).hi};
      outlines.push(outline);
      plans.set(b,outline);
    }else outlines.push({p});
  }
  const blocked=planDiewuDoors(outlines,{ground,roadGap,items:D.items});
  return {blocked,plans,pairs,outlines,dHomes};
}
export function makeBuildings(){
  const schoolRoad=roads.find(r=>r.n==='学院路');
  const rows=luyiSiteIndex(D,{ground,roadGap});
  levelLvyiRoofs(rows,D.buildings);
  const {plans,blocked,pairs,outlines,dHomes}=walkupLayout();
  const IN=new Map();
  for(const {p} of outlines){
    const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);
    for(let i=Math.floor(Math.min(...X)/16);i<=Math.floor(Math.max(...X)/16);i++)
      for(let j=Math.floor(Math.min(...Z)/16);j<=Math.floor(Math.max(...Z)/16);j++){
        const k=i*8192+j;
        if(IN.has(k))IN.get(k).push(p);
        else IN.set(k,[p]);
      }
  }
  blocksWalkup=t=>blocked(t)||rows.blocksItem(t)||dHomes.blocksItem(t);
  const ZN=D.zones.filter(z=>z[4]).map(z=>{const o=pts(z[3]),L=LOOK.find(l=>l[0].test(z[0]));return L&&[o,L[1],L[2],Math.min(...o.map(q=>q[0])),Math.max(...o.map(q=>q[0])),Math.min(...o.map(q=>q[1])),Math.max(...o.map(q=>q[1])),z[0],L[3]]}).filter(Boolean),look=(x,z)=>ZN.find(q=>x>q[3]&&x<q[4]&&z>q[5]&&z<q[6]&&inside(q[0],x,z));
  const indoors=(x,z)=>(IN.get(Math.floor(x/16)*8192+Math.floor(z/16))||[]).some(p=>inside(p,x,z));
  const stacksFor=towerStackIndex(D.buildings,ground);
  const entryFor=lobbyIndex(D,roads,{pts,inside,ground});
  const matchDoor=terraceDoorIndex(D.yards,rng),bases=new Map();
  D.buildings.forEach(([st,,es,name,ring,rf],bi)=>{
    if(D.west?.old.includes(D.buildings[bi])||D.estatesSchool?.old.includes(D.buildings[bi])||D.cultureClub?.old===D.buildings[bi])return;
    if(D.waterClub===D.buildings[bi]||D.mingjia?.old===D.buildings[bi]||
      D.yuxiu?.school===D.buildings[bi]||D.yuxiu?.hall===D.buildings[bi])return;
    if(D.serviceHall===D.buildings[bi]||D.luyi25===D.buildings[bi]||D.hongfu===D.buildings[bi])return;
    if(D.yuxian?.old===D.buildings[bi]||D.shore?.old===D.buildings[bi]||metroSite.replaced.has(D.buildings[bi])||D.equ?.removed.has(D.buildings[bi])||D.aqu?.removed.has(D.buildings[bi])||D.bqu?.removed.has(D.buildings[bi])||D.cqu?.removed.has(D.buildings[bi])||D.hujing?.removed.has(D.buildings[bi])||D.shan?.removed.has(D.buildings[bi])||D.yue?.removed.has(D.buildings[bi])||D.haiqing?.removed.has(D.buildings[bi])||D.kangyi?.removed.has(D.buildings[bi])||D.hupan?.removed.has(D.buildings[bi])||replacedGardenBuilding(D.buildings[bi]))return;
    if(dHomes.skipped.has(D.buildings[bi]))return;
    const end=louvredEnd(D.buildings[bi]),low=qingyiLowId(D.buildings[bi]);
    if(end||low){
      const p=pts(ring);
      tops.push(low?qingyiLowRoof(low,p,ground):endRoof(end,p,ground));
      for(const [i,a] of p.entries())walls.push([...a,...p[(i+1)%p.length]]);
      return;
    }
    const dqu=dHomes.get(D.buildings[bi]);
    if(dqu){
      const {p,members,base}=dqu,three=threeStoreyD(dqu);
      tops.push({p,members,st,name,floors:three?3:4,lo:base,top:base+(three?10.03:13.13),dqu});
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      dquBuilding(dqu,{bi,lo:floorRange(p).lo,base,buf,fits,rng,lin});
      return;
    }
    const pair=pairs.get(D.buildings[bi]),luyi=rows.get(D.buildings[bi]);
    if(pair&&pair.owner!==D.buildings[bi])return;
    let p=pair?.p||pts(ring);let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}if(A>0)p=p.reverse();A=Math.abs(A/2);
    if(D.zhongfu?.old===D.buildings[bi])p=D.zhongfu.west;
    if(D.zhongfu?.garage===D.buildings[bi]){
      // The deck and courts sit above a drive-through car park. Only
      // the individually placed columns and stairs are solid below it.
      const lo=floorRange(p).hi;
      tops.push({p,lo,top:lo+9.4,st,name,shop:true,floors:2});
      return;
    }
    if(bi===36&&wenxingSource(D.buildings[bi])){
      tops.push(wenxingRoof(p,ground));
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    if(bi===38&&isTerminal(D.buildings[bi])){
      tops.push({p,lo:floorRange(p).hi,top:terminalTop,st,name,floors:4,terminal:true});
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    if(D.office?.block===D.buildings[bi]){
      const base=floorRange(pts(D.office.old[4])).hi;
      tops.push({p,lo:base,top:base+officeRoof,st,name,floors:23,office:true});
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    const {diewu,walkup,qingyi,cuiyi}=plans.get(D.buildings[bi])||{};
    const district=!!(qingyi||cuiyi||luyi);
    const elevations=diewu?walkupPlan(p,diewu,walkup):
      district?qingluPlan(p,{qingyi,cuiyi,luyi,walkup}):null;
    const r=rng(bi*7+1),cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length,lk=st<3&&look(cx,cz),sty=lk&&(st<2||lk[1]==='hi')?(lk[1]==='city'?'mid':lk[1]):'',t=lk?lk[2]:TINT[st],row=(bi*17%10<7?Math.abs(Math.floor(cx/64)*5+Math.floor(cz/38)*3):bi*7%11),kd=diewu||district?'mid':(ALSO[sty]&&!/康怡居/.test(lk[7])?ALSO[sty][row%ALSO[sty].length]:sty)||(st===2&&lk&&lk[1]==='city'?'city':FM[st]),
      // what owners have changed on their own house: paint, tiles below, awnings, glazed balconies, things on the roof
      rr=rng(bi*13+5),own=!district&&st===0&&(sty==='old'||sty==='mid'||sty==='villa'||es)?{paint:rr()<.2&&['#f3e3c0','#efd6c6','#dfe3e0','#f0dfae','#d9dfe4','#e9d2b4'][rr()*6|0],clad:rr()<.3&&['#c9a583','#b9b0a2','#d8bb98','#a9a39a','#c98f73','#ddd0b8'][rr()*6|0],awn:rr()<.3&&['#3f6fa0','#3d7a5c','#e6e8e6','#a8463c','#7fa7b8'][rr()*5|0],box:rr()<.32?.55:.06,roof:rr(),ped:sty==='mid'&&rr()<.3,bay:sty==='mid'&&rr()<.28}:null,
      tr=r(),tint=lin(own&&own.paint||t[tr*t.length|0]).map(v=>lk?v*1.17:v);
    const banshan=D.banshan&&st===2?banshanProfile(bi,D.buildings[bi],lk?.[7]):null;
    const huoli2=D.huoli2&&st===2?huoli2Profile(bi,D.buildings[bi],lk?.[7]):null;
    const mingdu=D.mingdu&&st===2?mingduProfile(bi,D.buildings[bi],lk?.[7]):null;
    const huoli=D.huoli&&st===2?huoliProfile(bi,D.buildings[bi],lk?.[7]):null;
    const breeze=D.breeze&&st===2?breezeProfile(bi,D.buildings[bi],lk?.[7]):null;
    const lake=lakesideProfile(D.buildings[bi],lk?.[7]),solarium=lake==='tianhu';
    const hotel=isCliffordHotel(D.buildings[bi]),suites=isSuites(D.buildings[bi]);
    const door=st===0&&!district&&matchDoor(p),entrance=hasEntrance(kd);
    const mall=isWonderland(D.buildings[bi]);
    const {floors:sourceFloors,podium,height,crown}=buildingProfile(D.buildings[bi],lk?.[7]);
    const levels=cuiyi?5:sourceFloors;
    let {lo,hi}=floorRange(p);
    const fuyi=D.fuyi&&fuyiPart(bi,D.buildings[bi]);
    if(fuyi){
      tops.push({p,st,name,lo:hi,top:hi+9.4,floors:2,fuyi});
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    if(isHuoliAnnex(D.buildings[bi])){
      tops.push({p,st,name,lo:hi,top:hi+16.5,floors:levels,huoliAnnex:true});
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    const part=D.buildings[bi][6];
    const hospitalCourt=D.hospitalNorth&&hospitalCourtPart(bi,part);
    if(part?.base!==undefined)hi=bases.get(part.base);
    else if(part)bases.set(bi,hi);
    const stacks=st===2&&stacksFor(bi,p,hi),deck=stacks?.podiumHeight??null;
    const F=stacks?stacks.floors:levels;
    const academy=D.academy?.old?.has(bi)?bi:undefined;
    // The seating tiers and side walls take the place of the rectangular
    // poolside shed. Keep the original ring on the planner.
    if(academy===5779){
      tops.push({p,st,lo:hi,top:hi+6.38,name,floors:1,academy});
      return;
    }
    const streetBase=hi;
    if(deck!==null){hi=stacks.base;lo=p.some(q=>onTerrace(...q))?stacks.podiumHeight-drop-1.5:hi-.32}
    const lobby=stacks&&entryFor(bi,p,hi,deck===null?null:hi-shoppingCentre.threshold);
    // The 5座 entrance spans two shop bays. Retain the map approach
    // and number, with a dedicated canopy and wider glazed lobby.
    if(lobby&&D.mingwang&&bi===924)Object.assign(lobby,{mingwang:true,x:665.1,half:6.45,depth:3.12});
    const regular=solarium?F-2:F;
    // The municipal schedule specifies five overall heights. Keep all
    // 54 storeys and the datum of each original footprint.
    const approved=crown&&D.mingwang&&crownHeights[bi];
    const fh=approved?(approved-11.6)/F:height?(height-1)/F:st===4?4.5:st===3||st===9?4.2:st===7?3.6:3.1,top=hi+F*fh,o=obb(p),hip=!cuiyi&&!luyi&&rf!==2&&(st===0||(st===1&&A<520))&&F<=7&&o&&A/o.A>.55&&A<900,par=hip?0:st===2?1.4:own?.72+bi*37%10*.075:(luyi?.par??1),
      put=mall?terraced({buf},top+par).buf:buf,B=put(kd,cx,cz),Q=put('plain',cx,cz),stone=lin(sty==='old'?'#cfccc1':sty?'#dad7ce':st===0?'#a8957c':'#8e877c'),trim=lin(sty==='old'?'#e9e6de':sty?'#fbfaf5':st===2?'#d9cdbd':'#efe8da'),shop=st===3||(st===6&&F>2&&r()<.4)||(st===2&&F>25&&r()<.4&&sty!=='hi'&&deck===null);
    tops.push({p,top:top+(approved?11.6:par),lo:streetBase,st,name,shop,academy,hospitalCourt,floors:levels,podium,crown,lobby,lake,breeze:!!breeze,huoli:!!huoli,mingdu:!!mingdu,banshan:!!banshan,huoli2:!!huoli2,mall,deck,suites,diewu,walkup,qingyi,cuiyi,luyi,members:pair?.members});let shopAt=r()*16|0;
    const hall=loadingTop(tops.at(-1),D,ground)||logisticsTop(tops.at(-1),D,ground);
    if(hall)Object.assign(tops.at(-1),hall);
    if(hall||showroomShell(tops.at(-1),D)||warehouseShell(tops.at(-1),D)||warehouseWestShell(tops.at(-1),D)){
      for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
      return;
    }
    const yihu=lake==='yihu'&&yihuPlan(p);
    if(yihu)yihuElevation(yihu,{Q,B,bay:buf('bay',cx,cz),glass:buf('foyer',cx,cz),rail:buf('rail',cx,cz),hi,fh,top,bi,tint,lin});
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.15)continue;walls.push([a[0],a[1],b[0],b[1]]);
      if(hospitalCourt)continue;
      if(solarium&&lobby?.horizon&&gardenReturn({buf,lin,ground},name,p,i,hi,top+par))continue;
      if(approved){
        towerFace({buf,lin,rng},bi,i,a,b,lo,hi,top,par);
        continue;
      }
      const seed=wallSeed(bi,i),n=[-dz/L,0,dx/L],W=(m,y0,y1,u0,u1,v0,v1,c)=>m.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],n,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],c,m===B?seed:undefined);
      const elevation=elevations?.[i];
      if((lobby?.yihuOne||lobby?.yihuDrive)&&yihuOneWall(i,bi))continue;
      // The hospital elevations and east service wing carry their own bands, arches and eaves.
      const hospitalFace=D.hospitalNorth&&((bi===921&&i!==14)||bi===920||
        (bi===919&&(i===0||i===4||i===8||i===9||i>=16)));
      // The two inner returns at the Mingdu gate are blank stone with
      // planted beds. Preserve the atlas cursor on all other sides.
      const noShop=mingdu?.[i].gateWall;
      const entry=lobby?.edge===i,retail=shop&&!entry&&!noShop;
      if(entry&&lobby.south)continue; // the entire balcony face is drawn with the portico
      const portico=entry&&lobby.horizon;
      const k=portico?2:entry||retail?1:0,y0=hi+fh*k;
      // The foundation here reaches above the classroom floor. Cut its
      // stone band as well as the plaster, after recording the bike wall.
      if(academy===5774&&internationalDoorWall(Q,a,b,n,hi,top+par,hi,lin('#efece2'),undefined,undefined,ground)){
        internationalDoorWall(Q,a,b,n,lo,hi,hi,stone,[[0,0],[L/3,0],[L/3,(hi-lo)/3],[0,(hi-lo)/3]],undefined,ground);
        continue;
      }
      const door=academy&&doorsByBlock[academy];
      if(door&&southWall(door,Q,a,b,n,lo,hi,ground,stone)){
        southWall(door,Q,a,b,n,hi,top+par,ground,lin('#efece2'));
        continue;
      }
      const split=academy===767?lowerSchoolWall:academy===5776?upperDoorWall:academy===5773?gymDoorWall:null;
      if(split&&split(Q,a,b,n,lo,hi,ground,stone)){
        split(Q,a,b,n,hi,top+par,ground,lin('#efece2'));
        continue;
      }
      // The recessed arcade supplies its own backing, including the
      // opening into the inner court. Keep the shop atlas order below.
      const courtWall=mall&&(i===2||i===4);
      // Edge 6 has uninterrupted masonry behind the stepped shop sheets.
      // Its top meets the upper floor. Keep the two open arcade edges cut.
      const backing=mall&&i===6?y0:hi;
      if(!portico&&!courtWall)W(Q,lo,backing,0,L/3,0,(backing-lo)/3,stone);
      if(academy&&academyWall(academy,a,b)){
        W(Q,hi,top+par,0,L/3,0,(top+par-hi)/3,lin('#efece2'));
        continue;
      }
      if((diewu||qingyi||cuiyi)&&hi-lo>1.85)hillsideBase({buf,lin,ground},{a,b,hi,elevation,stone});
      if(entry&&!portico&&!courtWall)W(Q,hi,y0,0,L/3,0,(y0-hi)/3,lin('#d6c6af'));
      if(yihu&&(yihu.edges[i].front||yihu.edges[i].end)){
        if(!entry)W(Q,hi,hi+fh,0,L/3,0,fh/3,stone);
        if(yihu.edges[i].end)W(Q,hi+fh,top,0,L/3,0,(top-hi-fh)/3,tint.map(k=>k*.51));
        W(Q,top,top+par,0,L/3,0,par/3,trim);
        continue;
      }
      if(L<2){W(Q,hi,top+par,0,L/3,0,(top-hi)/3,tint);continue}
      const end=banshan?.[i]??huoli2?.[i]??mingdu?.[i]??huoli?.[i]??breeze?.[i];
      const nb=end?.nb??elevation?.cells.length??Math.max(1,Math.round(L/3.4)),start=sty==='hi'?(L>13?0:L>6?3:i%2?2:1):st===0?(r()*2|0)*2:r()*4|0,v0=st===0?0:(r()*4|0);
      const u0=end?end.u0:lake==='yihu'&&L>3&&L<=6?(L>5.5?0:2):door&&entrance?(i===door.edge?door.u0:nb<=3?2:start):start;
      // shops stand at pavement level, whatever the slope
      // a long front on a hill steps down it in sections; tall bases without shops get windows
      const N=Math.ceil(L/10.5),at=t=>[a[0]+dx*t,a[1]+dz*t],sb=nb/N;
      if(deck!==null&&schoolFace(bi,i,a,b)){
        if(!entry)W(B,hi,hi+fh,u0/4,(u0+nb)/4,v0/4,(v0+1)/4,tint);
        // Towers over the low front start two floors further down.
        const more=onTerrace((a[0]+b[0])/2,(a[1]+b[1])/2)?2:0;
        wonderlandSkyline({buf,lin,rng},bi,i,a,b,hi-more*fh,fh,F+more,par);
        continue;
      }
      if(mall&&streetElevation(i)||st===3&&zhongfuWall(D,p,i)){
        // Back the recessed openings with shade. Advance the old atlas
        // cursor so the other elevations retain their original shop order.
        if(!courtWall)W(Q,hi,top+par,0,L/3,0,(top+par-hi)/3,lin('#332e2b'));
        shopAt=(shopAt+N*Math.max(1,Math.round(sb)))%16;
        continue;
      }
      if(noShop&&shop&&!entry)shopAt=(shopAt+N*Math.max(1,Math.round(sb)))%16;
      if(retail||(!noShop&&!entry&&!district&&!diewu&&!hospitalFace&&hi-lo>fh+.8))for(let e=0;e<N;e++){const A=at(e/N),C=at((e+1)/N),M=at((e+.5)/N),g0=Math.max(ground(...A),ground(...C),ground(...M)),l=L/N,o=.05,q=(m,y,Y,u0,u1,v0,v1,c)=>m.quad([A[0]+n[0]*o,y,A[1]+n[2]*o],[C[0]+n[0]*o,y,C[1]+n[2]*o],[C[0]+n[0]*o,Y,C[1]+n[2]*o],[A[0]+n[0]*o,Y,A[1]+n[2]*o],n,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],c);
        if(retail){const gl=Math.min(y0-fh,Math.max(lo+.5,g0+.12)),m=Math.max(1,Math.floor((y0-gl)/fh+.02)),w=Math.max(1,Math.round(sb));
          const s=shopAt;
          shopAt=(shopAt+w)%16;const mt=cx>250&&cx<620&&cz>-890&&cz<-615?'mall'+((s+i)%32>>4):cx<-500&&cx>-545&&cz>-780&&cz<-455?cz<-585?'mall2':'mall3':'shop';q(put(mt,cx,cz),gl,gl+fh,s/16,(s+w)/16,0,1,[1,1,1]);if(l/w>1.8&&!(mall&&(i===6&&e>=10&&e<=12||onTerrace(...M))))shopTrim(mt,s,w,l,gl,fh,cx,cz,(t,d,y)=>[A[0]+dx/L*t+n[0]*d,y,A[1]+dz/L*t+n[2]*d],n,dx/L,dz/L);if(m>1)q(buf('retail',cx,cz),gl+fh,gl+m*fh,0,w/4,0,(m-1)/4,tint);if(y0-gl-m*fh>.02)q(Q,gl+m*fh,y0+.02,0,l/3,0,(y0-gl-m*fh)/3,trim)}
        else{const m=Math.floor((hi-g0-.3)/fh);if(m>0&&!hotel&&!suites&&st!==0&&l>2)q(B,hi-m*fh,hi,(u0+e*sb)/4,(u0+(e+1)*sb)/4,(v0+4-m%4)/4,(v0+4-m%4+m)/4,tint)}}
      // outlines: stair towers that rise past the roof, rooms built out over the garden, or pilasters between the bays. Which house has which is made up
      const shape=own&&!own.bay&&F>1&&L>2.8?(/绿怡居/.test(lk&&lk[7]||'')&&bi%3?3:[1,2,3,2,1,0,2,3][(row+(bi*11%5<3?bi:0))%8]):0,pd=hip?.62:.85,
        PJ=q=>nb===1?(shape===1&&(bi+i)%3===0||shape===2&&(bi+i)%3!==0?pd:0):shape===1&&((u0+q)%4===1||(nb===2&&q===1&&bi%2))||shape===2&&((u0+q)%4===2||(nb===2&&!q&&bi%2))?pd:0,out=[];for(let q=0;q<nb;q++){const M=(q+.5)*L/nb;out.push(PJ(q)&&!indoors(a[0]+dx/L*M+n[0]*3.2,a[1]+dz/L*M+n[2]*3.2)?pd:0)}
      if(shape){const w=L/nb,ex=dx/L,ez=dz/L,P=(s,d,y)=>[a[0]+ex*s+n[0]*d,y,a[1]+ez*s+n[2]*d],bx=(s0,s1,d0,d1,Y0,Y1,c)=>{const l=(s1-s0)/3,h=(Y1-Y0)/3,u=[[0,0],[l,0],[l,h],[0,h]],e=[[0,0],[(d1-d0)/3,0],[(d1-d0)/3,h],[0,h]];Q.quad(P(s0,d1,Y0),P(s1,d1,Y0),P(s1,d1,Y1),P(s0,d1,Y1),n,u,c);Q.quad(P(s0,d0,Y0),P(s0,d1,Y0),P(s0,d1,Y1),P(s0,d0,Y1),[-ex,0,-ez],e,c);Q.quad(P(s1,d1,Y0),P(s1,d0,Y0),P(s1,d0,Y1),P(s1,d1,Y1),[ex,0,ez],e,c);Q.quad(P(s0,d1,Y1),P(s1,d1,Y1),P(s1,d0,Y1),P(s0,d0,Y1),[0,1,0],u,c);Q.quad(P(s0,d0,Y0),P(s1,d0,Y0),P(s1,d1,Y0),P(s0,d1,Y0),[0,-1,0],u,c.map(v=>v*.7))};
        for(let q=0;q<nb;q++)if(out[q]){const s0=q*w+(shape===1?w*.1:.06),s1=(q+1)*w-(shape===1?w*.1:.06),yb=hi+fh-.12,up=hip?top-.1:shape===1?top+par+1.25:top+par*.55,i0=(s0/w-q),i1=(s1/w-q);
          facadeBands(1,F,entrance,v0,(f,end,v,V)=>{
            const bottom=hi+f*fh,upper=hi+end*fh,left=(u0+q+i0)/4,right=(u0+q+i1)/4;
            B.quad(P(s0,pd,bottom),P(s1,pd,bottom),P(s1,pd,upper),P(s0,pd,upper),n,
              [[left,v/4],[right,v/4],[right,V/4],[left,V/4]],tint,seed);
          });
          for(const[s,e]of[[s0,-1],[s1,1]]){const A=P(s,e<0?0:pd,yb),C=P(s,e<0?pd:0,yb),h=(up-yb)/3;Q.quad(A,C,[C[0],up,C[2]],[A[0],up,A[2]],[ex*e,0,ez*e],[[0,0],[pd/3,0],[pd/3,h],[0,h]],tint)}
          bx(s0-.05,s1+.05,0,pd+.05,yb-.06,yb+.13,trim);if(up>top)bx(s0,s1,shape===1?-1.6:0,pd,top,up,tint);if(!hip)bx(s0-.1,s1+.1,shape===1?-1.7:0,pd+.1,up,up+.12,trim);else{const N=[n[0]*.4,.92,n[2]*.4],l=(s1-s0+.3)/2.2;buf('tile',cx,cz).quad(P(s0-.15,pd+.22,top-.14),P(s1+.15,pd+.22,top-.14),P(s1+.15,-.05,top+.3),P(s0-.15,-.05,top+.3),N,[[0,0],[l,0],[l,.5],[0,.5]],[1,.9,.84]);Q.quad(P(s0-.15,pd+.22,top-.32),P(s1+.15,pd+.22,top-.32),P(s1+.15,pd+.22,top-.14),P(s0-.15,pd+.22,top-.14),n,[[0,0],[1,0],[1,.1],[0,.1]],trim);Q.quad(P(s0-.15,-.05,top-.32),P(s1+.15,-.05,top-.32),P(s1+.15,pd+.22,top-.32),P(s0-.15,pd+.22,top-.32),[0,-1,0],[[0,0],[1,0],[1,.1],[0,.1]],trim.map(v=>v*.7))}}
        if(shape===3)for(let q=0;q<=nb;q++){const c=Math.max(.17,Math.min(L-.17,q*w));bx(c-.17,c+.17,0,.24,hi-.25,top-(hip?.12:-par*.6),trim)}}
      const streetArch=st===0 && sty==='old' && lk[7].endsWith('E区') && facesSchoolRoad(a,b,schoolRoad);
      const bays=stacks&&sty==='hi'?stacks.bays(i,nb,u0,Math.max(1,k)):null;
      // real sills, grilles and doorsteps over the painted ones
      const fk=kd;if(!end&&(st<3||st===6)&&F>k&&Math.hypot(cx,cz)<1700&&!indoors((a[0]+b[0])/2+n[0]*.8,(a[1]+b[1])/2+n[2]*.8)){const w=L/nb,ex=dx/L,ez=dz/L,an=Math.atan2(-ez,ex),put=(t,al,y,W,H,o,c)=>fits.push([t,a[0]+ex*al+n[0]*o,y,a[1]+ez*al+n[2]*o,an,W,H,c]);
        for(let q=0;q<nb;q++)for(let f=k;f<F&&f*fh<17;f++){const cell=elevation?elevation.cols[q]+4*(1+f%3):(u0+q)%4+4*(facadeRow(f,entrance,v0)%4),o1=f?out[q]:0,yt=hi+(f+1)*fh,X=(q+.5)*w,Z0=a[0]+ex*X+n[0]*.5,Z1=a[1]+ez*X+n[2]*.5;if((bays&&f>=bays[q])||(nb>2&&indoors(Z0,Z1)))continue;
          if(elevation){
            const type=elevation.cells[q];
            if(type!=='window'&&type!=='balcony')continue;
          }
          if(streetArch && kd==='old' && ((f===2 && cell===8)||(f===3 && cell===14))){
            // Match the old-style atlas's 196 x 176 px arched recess.
            const left=(q+30/256)*w-.17,offset=o1+.17;
            terraceArch(Q,a[0]+ex*left+n[0]*offset,yt-192/256*fh-1.085,
              a[1]+ez*left+n[2]*offset,ex,ez,196/256*w+.34,176/256*fh+1.225,trim,bi*31+q*7+f*3,true);
          }
          for(const[x,y,W0,H0]of WINS[fk][cell]||[]){const W1=W0/256*w,H1=H0/256*fh,al=(q+(x+W0/2)/256)*w,yc=yt-(y+H0/2)/256*fh;put(0,al,yc,W1,H1,.005+o1,trim);if(st!==2&&W1<2.1&&H1<1.9&&r()<(f<3?.26:.12))put(r()<.45?2:1,al,yc,W1,H1,.02+o1,r()<.7?[.78,.8,.8]:[.3,.32,.33])}
          if(own&&own.awn&&f<3)for(const[x,y,W0]of WINS[fk][cell]||[]){const W1=W0/256*w;if(W1<.8||rr()<.3)continue;const al=(q+(x+W0/2)/256)*w,yt2=yt-y/256*fh+.16,h=W1/2+.16,P=(s,d,y)=>[a[0]+ex*(al+s)+n[0]*(d+o1),y,a[1]+ez*(al+s)+n[2]*(d+o1)],a0=P(-h,.03,yt2+.22),a1=P(h,.03,yt2+.22),a2=P(h,.85,yt2-.12),a3=P(-h,.85,yt2-.12),c=lin(own.awn),uv=[[0,0],[1,0],[1,.4],[0,.4]];Q.quad(a3,a2,a1,a0,[n[0]*.38,.92,n[2]*.38],uv,c);Q.quad(a0,a1,a2,a3,[-n[0]*.38,-.92,-n[2]*.38],uv,c.map(v=>v*.6));Q.quad(P(-h,.85,yt2-.26),P(h,.85,yt2-.26),a2,a3,n,uv,c.map(v=>v*.9))}
          const A=ACS[fk][cell];if(A)put(3,(q+(A[0]+31)/256)*w,yt-(A[1]+21)/256*fh,1,1,.01+o1,r()<.8?[.86,.87,.84]:[.72,.7,.62]);
          if(st===0&&f===0&&cell===1){const al=(q+.5)*w,ox=a[0]+ex*al,oz=a[1]+ez*al,at=(s,d,y)=>[ox+ex*s+n[0]*d,y,oz+ez*s+n[2]*d],bx=(s0,s1,d0,d1,y0,y1,c)=>{const u=[[0,0],[.6,0],[.6,.2],[0,.2]];Q.quad(at(s0,d1,y0),at(s1,d1,y0),at(s1,d1,y1),at(s0,d1,y1),n,u,c);Q.quad(at(s0,d1,y1),at(s1,d1,y1),at(s1,d0,y1),at(s0,d0,y1),[0,1,0],u,c);Q.quad(at(s0,d0,y0),at(s0,d1,y0),at(s0,d1,y1),at(s0,d0,y1),[-ex,0,-ez],u,c);Q.quad(at(s1,d1,y0),at(s1,d0,y0),at(s1,d0,y1),at(s1,d1,y1),[ex,0,ez],u,c);Q.quad(at(s0,d0,y0),at(s1,d0,y0),at(s1,d1,y0),at(s0,d1,y0),[0,-1,0],u,c.map(v=>v*.7))};
            const g0=ground(ox+n[0]*1.4,oz+n[2]*1.4),H=hi-g0,m=Math.ceil((H-.06)/.17),sc=lin(['#b9b2a4','#a89c8a','#c4c0b6'][r()*3|0]);if(m>0&&m<=6)for(let e=0;e<m;e++)bx(-1.05,1.05,0,.72+(m-1-e)*.27,g0-.4,g0+.06+(e+1)*(H-.06)/m-.01,sc);
            const cy=hi+fh*.875,T0=buf('tile',cx,cz),p0=at(-1.25,0,cy+.42),p1=at(1.25,0,cy+.42),p2=at(1.25,1.05,cy+.06),p3=at(-1.25,1.05,cy+.06);T0.quad(p3,p2,p1,p0,[n[0]*.35,.94,n[2]*.35],[[0,0],[1.1,0],[1.1,.5],[0,.5]],[1,.88,.8]);Q.quad(at(-1.25,0,cy),at(1.25,0,cy),p2,p3,[0,-1,0],[[0,0],[1,0],[1,.5],[0,.5]],trim);bx(-1.27,1.27,1,1.09,cy,cy+.1,trim);for(const s of[-1.2,1.2])bx(s-.05,s+.05,0,.85,cy-.3,cy+.02,trim)}}}
      const lowF=sty==='hi'&&lk[8]&&F>12?4:own&&own.clad&&F>1&&!k?1:0;
      const panel=(first,end,color)=>facadeBands(first,end,entrance,v0,(f,g,v,V)=>
        W(B,hi+f*fh,hi+g*fh,u0/4,(u0+nb)/4,v/4,V/4,color));
      if(lowF&&!end)panel(k,lowF,lin(own?own.clad:lk[8]).map(v=>v*1.1));
      if(end?.banshan)banshanEnd({buf,lin,fits},end,{p,hi,k,bays,stacks});
      else if(end?.huoli2)huoli2End({buf,lin,fits},end,{p,hi,k,bays,stacks});
      else if(end?.mingdu)mingduEnd({buf,lin,mats,cv,tex,fits},end,{p,hi,k,bays,stacks});
      else if(end?.huoli)huoliEnd({buf,lin,mats,cv,tex},end,{p,hi,k,bays,stacks});
      else if(end)breezeEnd({buf,lin,mats,cv,tex},end,{p,hi,k,bays});
      else if(elevation){
        const detail={a,b,top,hi,par,trim,tint,Q,buf,cx,cz,bi,fits,rng};
        walkupPanels(elevation,detail,B,i);
        if(elevation.kangyiCentre)kangyiLoggias(elevation,detail,i);
        if(district)qingluTrim(elevation,detail);
        else walkupTrim(elevation,detail);
      }else if(hotel||suites)W(Q,hi,top,0,L/3,0,(top-hi)/3,trim);
      else panel(lowF||k,regular,tint);
      if(solarium)W(buf('solarium',cx,cz),top-2*fh,top,0,nb,0,1,[1,1,1]);
      // stacks of bay windows up the whole tower
      if(!end&&(elevation?.cells.includes('bay')||(sty==='hi'&&L>3)||(own&&own.bay&&L>6))){const w=L/nb,Y=buf('bay',cx,cz),dp=.85;for(let q=0;q<nb;q++){if(elevation?elevation.cells[q]!=='bay':bays?bays[q]>=regular:own?(u0+q)%4!==0:(u0+q)%4!==2&&(u0+q)%4!==(L>13||L<=6?-1:3))continue;const P=(s,o)=>[a[0]+dx/L*(q*w+s)+n[0]*o,a[1]+dz/L*(q*w+s)+n[2]*o],e=w*.08,c=w*.3,R=[P(e,0),P(c,dp),P(w-c,dp),P(w-e,0)],O=[P(e-.08,0),P(c-.05,dp+.13),P(w-c+.05,dp+.13),P(w-e+.08,0)],first=bays?bays[q]:k,b0=hi+first*fh+(first?0:.02),bayTop=hi+regular*fh,baySeed=wallSeed(bi,i,q);
        for(let i=0;i<3;i++){const A=R[i],C=R[i+1],l=Math.hypot(C[0]-A[0],C[1]-A[1]),N=[-(C[1]-A[1])/l,0,(C[0]-A[0])/l];Y.quad([A[0],b0,A[1]],[C[0],b0,C[1]],[C[0],bayTop,C[1]],[A[0],bayTop,A[1]],N,[[i/4,(v0+first)/4],[(i+1)/4,(v0+first)/4],[(i+1)/4,(v0+regular)/4],[i/4,(v0+regular)/4]],tint,baySeed)}
        const S=[[0,0],[1,0],[1,.1],[0,.1]];for(let f=first;f<=regular;f++){const y=hi+f*fh-.06;for(let i=0;i<3;i++){const A=O[i],C=O[i+1],l=Math.hypot(C[0]-A[0],C[1]-A[1]),N=[-(C[1]-A[1])/l,0,(C[0]-A[0])/l];Q.quad([A[0],y,A[1]],[C[0],y,C[1]],[C[0],y+.2,C[1]],[A[0],y+.2,A[1]],N,S,trim)}Q.quad([O[0][0],y,O[0][1]],[O[3][0],y,O[3][1]],[O[2][0],y,O[2][1]],[O[1][0],y,O[1][1]],[0,-1,0],S,[.62,.61,.58]);if(f===regular||f<3)Q.quad([O[0][0],y+.2,O[0][1]],[O[1][0],y+.2,O[1][1]],[O[2][0],y+.2,O[2][1]],[O[3][0],y+.2,O[3][1]],[0,1,0],S,trim)}}}
      if(par&&st!==9&&!elevation?.kangyiCentre)W(Q,top,top+par,0,L/3,0,par/3,trim);
      const ledge=(y,h,d,c)=>{const ex=dx/L*d*.98,ez=dz/L*d*.98,A0=[a[0]-ex*0,a[1]-ez*0],P0=[a[0]-ex+n[0]*d,a[1]-ez+n[2]*d],P1=[b[0]+ex+n[0]*d,b[1]+ez+n[2]*d],uv=[[0,0],[L/3,0],[L/3,.3],[0,.3]],V=(q,y)=>[q[0],y,q[1]];Q.quad(V(P0,y),V(P1,y),V(P1,y+h),V(P0,y+h),n,uv,c);Q.quad(V(A0,y+h),V(P0,y+h),V(P1,y+h),V(b,y+h),[0,1,0],uv,c);Q.quad(V(a,y),V(b,y),V(P1,y),V(P0,y),[0,-1,0],uv,c.map(v=>v*.8))};
      if(solarium){
        const P=(s,d,y)=>[a[0]+dx/L*s+n[0]*d,y,a[1]+dz/L*s+n[2]*d];
        const uv=[[0,0],[.14,0],[.14,2],[0,2]];
        for(let q=0;q<=nb;q++){
          if(q%3&&q!==nb)continue;
          const u=clamp(q*L/nb,.18,L-.18),l=u-.17,h=u+.17,foot=top-2*fh;
          Q.quad(P(l,.24,foot),P(h,.24,foot),P(h,.24,top+.4),P(l,.24,top+.4),n,uv,trim);
          for(const s of [-1,1]){
            const v=s<0?l:h;
            Q.quad(P(v,0,foot),P(v,.24,foot),P(v,.24,top+.4),P(v,0,top+.4),
              [s*dx/L,0,s*dz/L],uv,trim);
          }
        }
        ledge(top-2*fh-.18,.34,.51,trim);
        ledge(top+.35,.5,.68,trim);
        ledge(top+par-.27,.27,.97,trim);
      }
      if((crown||deck!==null)&&L>5){
        // Full-height projecting fins along the masonry between bays.
        const P=(s,d,y)=>[a[0]+dx/L*s+n[0]*d,y,a[1]+dz/L*s+n[2]*d];
        const uv=[[0,0],[.12,0],[.12,F],[0,F]];
        for(let q=0;q<=nb;q+=2){
          const s=clamp(q*L/nb,.17,L-.17),l=s-.16,h=s+.16,d=.4,y=top+par;
          Q.quad(P(l,d,y0),P(h,d,y0),P(h,d,y),P(l,d,y),n,uv,trim);
          for(const side of [-1,1]){
            const u=side<0?l:h;
            Q.quad(P(u,0,y0),P(u,d,y0),P(u,d,y),P(u,0,y),
              [side*dx/L,0,side*dz/L],uv,trim);
          }
          Q.quad(P(l,d,y),P(h,d,y),P(h,0,y),P(l,0,y),[0,1,0],
            [[0,0],[.12,0],[.12,.15],[0,.15]],trim);
        }
        ledge(top+par-.25,.25,.56,trim);
      }
      if(st===7&&L>2){ledge(top+par-.1,.34,1.15,[.95,.95,.93]);for(let f=1;f<F;f++)ledge(hi+f*fh-.12,.16,.42,[.93,.93,.9])}
      if(st===8&&!hotel&&!hospitalFace&&L>2){ledge(top+par-.45,.5,1,lin(part?'#a83621':'#b55a38'));ledge(top-fh*2,.45,.55,[.95,.94,.9]);if(F>8)ledge(hi+fh*(podium||4),.5,.7,[.95,.94,.9])}
      if(st===0&&F>1&&L>3&&sty!=='mid')ledge(hi+fh-.1,.14,.14,trim);
      if(!district&&!elevation?.kangyiCentre&&sty==='mid'&&L>3){ledge(hi+fh-.12,.3,.16,trim);ledge(top-.3,.16,.2,trim);ledge(top-.14,.2,.38,trim)}
      if(own&&own.ped&&L>7){// gable over the middle of the front, tiled behind
        const hw=Math.min(3,L*.3),ph=1.5,y=top+par-.05,P=(s,h,d)=>[a[0]+dx/L*(L/2+s)+n[0]*d,y+h,a[1]+dz/L*(L/2+s)+n[2]*d],T1=buf('tile',cx,cz),k=Q.nv;for(const[s,h]of[[-hw,0],[hw,0],[0,ph]]){const q=P(s,h,.12);Q.v(q[0],q[1],q[2],n[0],0,n[2],s/3,h/3,...tint)}Q.tri(k,k+1,k+2);
        for(const s of[-1,1]){const sl=Math.hypot(hw,ph),N=[dx/L*s*ph/sl,hw/sl,dz/L*s*ph/sl],uv=[[0,0],[1.6,0],[1.6,1],[0,1]],q=[P(s*(hw+.25),-.1,.32),P(0,ph+.08,.32),P(0,ph+.08,-1.6),P(s*(hw+.25),-.1,-1.6)];T1.quad(...q,N,uv,[1,.9,.84]);Q.quad(P(s*(hw+.25),-.32,.32),P(0,ph-.16,.32),P(0,ph+.08,.32),P(s*(hw+.25),-.1,.32),n,[[0,0],[1,0],[1,.1],[0,.1]],trim)}}
      // ground floor gardens of the later blocks, open at the doors
      if(elevation?.kangyiCentre||kangyiGardenId(diewu)&&walkup?.edge===i)kangyiVerge(walkup,{front:elevation?.kangyiCentre?null:p,ground,roadGap,indoors,items:D.items,blocked,buf,walls,rng});
      else if(!elevation?.fenced&&!(D.ninthVerge&&diewu&&fittedCourt(diewu.roadIndex,p)===bi)&&(!district||elevation.principal||elevation.wide)&&sty==='mid'&&F<9&&L>6&&/青怡居|绿怡居|康怡居|海晴居|山泉居|倚云居|迎风阁/.test(lk[7])){
        const w=L/nb;
        let s=0;
        const cut=(p0,p1)=>{
          if(p1-p0<=2)return;
          fronts.push([a[0]+dx/L*p0,a[1]+dz/L*p0,a[0]+dx/L*p1,a[1]+dz/L*p1,
            n[0],n[2],!!elevation,elevation&&p0>0,elevation&&p1<L,diewu?.roadIndex===490]);
        };
        for(let q=0;q<nb;q++)if(elevation?q===elevation.sideDoor:(u0+q)%4===1){
          const c=(q+.5)*w,gap=elevation?1.65:1.1;
          cut(s,c-gap);
          s=c+gap;
        }
        cut(s,L);
      }
      if(district||end?.huoli||end?.mingdu||end?.banshan||end?.huoli2)continue;
      // balconies
      if((st<3||st===6)&&L>5.5&&F>1){const w=L/nb,dep=st===2?1.5:1.2,every=st===0?3:2;for(let q=0;q<nb;q++){if((own&&own.bay&&(u0+q)%4===0)||out[q])continue;if(end?q!==1&&q!==2:elevation?elevation.cells[q]!=='balcony':sty==='hi'?(q+u0)%4!==0:sty?(q+u0)%2||r()<(sty==='mid'?.2:.1):(q+u0)%every!==1%every||r()<(st===6?.55:.12))continue;const s0=(q*w+.18)/L,s1=((q+1)*w-.18)/L;
        const x0=a[0]+dx*s0,z0=a[1]+dz*s0,x1=a[0]+dx*s1,z1=a[1]+dz*s1,X0=x0+n[0]*dep,Z0=z0+n[2]*dep,X1=x1+n[0]*dep,Z1=z1+n[2]*dep,sx=dx/L,sz=dz/L,uv=[[0,0],[1,0],[1,.4],[0,.4]];
        // Shared terrace walls and re-entrant corners cannot support a balcony
        // projecting into the next house. Test both the slab and its outer lip.
        const first=stacks?stacks.balcony(i,nb,q,sty==='hi'):1;
        if(stacks?!Number.isFinite(first):indoors((X0+X1)/2,(Z0+Z1)/2)||indoors((x0+X0+x1+X1)/4,(z0+Z0+z1+Z1)/4))continue;
        for(let f=Math.max(first,k);f<regular;f++){const y=hi+f*fh-.16,Y=y+(st===2?1.15:1.05),up=y+.16,ci=(q+u0)%4,fl=(v0+f)%4;if(kd==='old'&&((ci===0&&fl===2)||(ci===2&&fl===3)))continue;
          if(own&&rr()<own.box){// glazed in
            const Yb=buf('bay',cx,cz),d2=dep+.07,g=(A,C,N)=>{Yb.quad([A[0],y,A[1]],[C[0],y,C[1]],[C[0],y+fh-.02,C[1]],[A[0],y+fh-.02,A[1]],N,[[ci/4,fl/4],[(ci+1)/4,fl/4],[(ci+1)/4,(fl+1)/4],[ci/4,(fl+1)/4]],tint,wallSeed(bi,i,q+f*64))},O0=[x0+n[0]*d2,z0+n[2]*d2],O1=[x1+n[0]*d2,z1+n[2]*d2];g(O0,O1,n);g([x0,z0],O0,[-sx,0,-sz]);g(O1,[x1,z1],[sx,0,sz]);const T3=y+fh-.02;Q.quad([O0[0],T3,O0[1]],[O1[0],T3,O1[1]],[x1,T3,z1],[x0,T3,z0],[0,1,0],uv,trim);Q.quad([x0,y,z0],[x1,y,z1],[O1[0],y,O1[1]],[O0[0],y,O0[1]],[0,-1,0],uv,[trim[0]*.75,trim[1]*.75,trim[2]*.75]);continue}
          if(sty==='mid'||sty==='hi'){// bowed slab with railings, black on the low blocks and pale green glass on the towers
            const T2=sty==='hi',rc=T2?[1,1,1]:[.02,.022,.024],R=buf(T2?'foyer':elevation?'walkupIron':'rail',cx,cz),m=T2?3:5,pt=(k,g)=>{const t=k/m,o=(.42+.58*Math.sqrt(Math.max(0,1-(2*t-1)**2)))*(dep+g);return[x0+(x1-x0)*t+n[0]*o,z0+(z1-z0)*t+n[2]*o,t]};for(let k=0;k<m;k++){const A=pt(k,.06),B2=pt(k+1,.06),C=pt(k,0),D2=pt(k+1,0),l=Math.hypot(B2[0]-A[0],B2[1]-A[1]),N=[(B2[1]-A[1])/-l,0,(B2[0]-A[0])/l],w0=[x0+(x1-x0)*A[2],z0+(z1-z0)*A[2]],w1=[x0+(x1-x0)*B2[2],z0+(z1-z0)*B2[2]];Q.quad([A[0],y-.06,A[1]],[B2[0],y-.06,B2[1]],[B2[0],up+.1,B2[1]],[A[0],up+.1,A[1]],N,uv,trim);Q.quad([w0[0],y-.06,w0[1]],[w1[0],y-.06,w1[1]],[B2[0],y-.06,B2[1]],[A[0],y-.06,A[1]],[0,-1,0],uv,[trim[0]*.75,trim[1]*.75,trim[2]*.75]);Q.quad([w0[0],up+.09,w0[1]],[A[0],up+.1,A[1]],[B2[0],up+.1,B2[1]],[w1[0],up+.09,w1[1]],[0,1,0],uv,trim);if(elevation)balconyKey(Q,A,B2,y,N,trim,k===2);R.quad([C[0],up+.08,C[1]],[D2[0],up+.08,D2[1]],[D2[0],up+1.02,D2[1]],[C[0],up+1.02,C[1]],N,[[0,0],[l/1.04,0],[l/1.04,1],[0,1]],rc)}
            if(T2||elevation)for(const [a,b,s] of [[[x0,z0],pt(0,.06),-1],[[x1,z1],pt(m,.06),1]])
              Q.quad([a[0],y-.06,a[1]],[b[0],y-.06,b[1]],[b[0],up+.1,b[1]],[a[0],up+.1,a[1]],[sx*s,0,sz*s],uv,trim);
            for(const[a0,b0,s]of[[[x0,z0],pt(0,0),-1],[[x1,z1],pt(m,0),1]])R.quad([a0[0],up,a0[1]],[b0[0],up,b0[1]],[b0[0],up+1.02,b0[1]],[a0[0],up+1.02,a0[1]],[sx*s,0,sz*s],[[0,0],[.5,0],[.5,1],[0,1]],rc)
          }else{
            if(deck!==null){
              // Dark balcony guards with a separate pale slab edge.
              const G=buf('foyer',cx,cz);
              for(const [A,B,norm] of [[[X0,Z0],[X1,Z1],n],[[x0,z0],[X0,Z0],[-sx,0,-sz]],[[X1,Z1],[x1,z1],[sx,0,sz]]]){
                const panel=(m,h,H,tint)=>m.quad([A[0],h,A[1]],[B[0],h,B[1]],
                  [B[0],H,B[1]],[A[0],H,A[1]],norm,[[0,0],[2,0],[2,1],[0,1]],tint);
                panel(G,up,Y,[.33,.34,.4]);
                panel(Q,y,up,trim);
              }
              Q.quad([x0,y,z0],[x1,y,z1],[X1,y,Z1],[X0,y,Z0],[0,-1,0],uv,stone);
              Q.quad([x0,up,z0],[X0,up,Z0],[X1,up,Z1],[x1,up,z1],[0,1,0],uv,trim);
            }else{
            if(streetArch)terraceArch(Q,X0,y,Z0,sx,sz,w-.36,fh,trim,bi*31+q*7+f*3);
            Q.quad([X0,y,Z0],[X1,y,Z1],[X1,Y,Z1],[X0,Y,Z0],n,uv,trim);Q.quad([x0,y,z0],[X0,y,Z0],[X0,Y,Z0],[x0,Y,z0],[-sx,0,-sz],uv,trim);Q.quad([X1,y,Z1],[x1,y,z1],[x1,Y,z1],[X1,Y,Z1],[sx,0,sz],uv,trim);Q.quad([x0,y,z0],[x1,y,z1],[X1,y,Z1],[X0,y,Z0],[0,-1,0],uv,[trim[0]*.75,trim[1]*.75,trim[2]*.75]);Q.quad([x0,up,z0],[X0,up,Z0],[X1,up,Z1],[x1,up,z1],[0,1,0],uv,stone)}}
          if((st!==0||r()<.4)&&!(sty==='hi'&&f>12)){if(r()<.34){const Y2=up+2.25,m=2+r()*4|0,Cb=buf('cloth',cx,cz);
            if(elevation)dryingRack(buf('metal',cx,cz),x0,z0,x1,z1,Y2,n,dep*.82);
            for(let j=0;j<m;j++){const t=(j+.6+r()*.3)/(m+.6),c0=[x0+n[0]*dep*.82+(x1-x0)*t,z0+n[2]*dep*.82+(z1-z0)*t],hw=.24+r()*.1,h=.55+r()*.4,s=r()*4|0,cl=lin(['#eceae4','#33425c','#b8544a','#d9c27a','#7fa0b8','#2a2c30','#d79aa8','#8fae90'][r()*8|0]),A=k=>[c0[0]+sx*hw*k,c0[1]+sz*hw*k],p1=A(-1),p2=A(1);Cb.quad([p1[0],Y2-h,p1[1]],[p2[0],Y2-h,p2[1]],[p2[0],Y2,p2[1]],[p1[0],Y2,p1[1]],n,[[s/4+.004,0],[s/4+.246,0],[s/4+.246,1],[s/4+.004,1]],cl)}}}}}}
    }
    // scooters stand outside shops and by the doors of flats
    if(!district&&(shop||st===1||st===2)&&Math.hypot(cx,cz)<1500){let e=null;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!e||L>e[2])e=[a,b,L]}const[a,b,L]=e,ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.min(shop?9:5,L/2.4|0),s0=1+r()*(L-n*.85-2);if(L>8&&r()<(shop?.9:.4)&&!lobby&&!walkup)for(let i=0;i<n;i++)if(r()<.75)stands.push([a[0]+ux*(s0+i*.8)-uz*1.7,a[1]+uz*(s0+i*.8)+ux*1.7,Math.atan2(-uz,ux)+PI2(r)])}
    if(diewu&&fittedCourt(diewu.roadIndex,p)===bi&&walkupDeck(p,Q,top+par,bi))return;
    if(diewu?.roadIndex===481&&tenthDeck(bi,p,Q,top+par))return;
    if(diewu?.side==='south'&&kangyiParapet({p,top,hi,par,trim,tint,buf,cx,cz,bi,elevations}))return;
    if(cuiyi&&cuiyiRoof({bi,p,top,par,Q,buf,lin,cx,cz,site:cuiyi}))return;
    if(luyi&&lvyiRoof({bi,p,top,par,Q,buf,lin,cx,cz,site:luyi}))return;
    if(hip){const R=buf('tile',cx,cz),sn=Math.min(o.a1-o.a0,o.b1-o.b0)<8.6&&rf===1,ea=sn&&o.a1-o.a0<o.b1-o.b0?.06:.7,eb=sn&&ea===.7?.06:.7,a0=o.a0-ea,a1=o.a1+ea,b0=o.b0-eb,b1=o.b1+eb,X=(s,t,y)=>[s*o.ux-t*o.uz,y,s*o.uz+t*o.ux],wa=a1-a0,wb=b1-b0,long=wa>=wb,h=Math.min(wa,wb)/2,rise=Math.min(3.6,h*.52),y=top-.1,m=(a0+a1)/2,mb=(b0+b1)/2,
        R0=long?X(a0+h,mb,y+rise):X(m,b0+h,y+rise),R1=long?X(a1-h,mb,y+rise):X(m,b1-h,y+rise),c=[X(a0,b0,y),X(a1,b0,y),X(a1,b1,y),X(a0,b1,y)],tc=lin(['#ffffff','#f3d9cc','#e6c0b0','#ffe9dc'][r()*4|0]),sl=Math.hypot(h,rise)/2.2;
      const face=(q,len,sh)=>{const v1=new T.Vector3(...q[1]).sub(new T.Vector3(...q[0])),v2=new T.Vector3(...q[q.length-1]).sub(new T.Vector3(...q[0])),n=v1.cross(v2).normalize();if(n.y<0)n.negate();const k=R.nv,l=len/2.2,U=q.length===4?[[0,0],[l,0],[l-sh,sl],[sh,sl]]:[[0,0],[l,0],[l/2,sl]];q.forEach((w,i)=>R.v(w[0],w[1],w[2],n.x,n.y,n.z,U[i][0],U[i][1],...tc));R.tri(k,k+1,k+2);if(q.length===4)R.tri(k,k+2,k+3)};
      if(long){face([c[0],c[1],R1,R0],wa,h/2.2);face([c[2],c[3],R0,R1],wa,h/2.2);face([c[1],c[2],R1],wb);face([c[3],c[0],R0],wb)}else{face([c[1],c[2],R1,R0],wb,h/2.2);face([c[3],c[0],R0,R1],wb,h/2.2);face([c[0],c[1],R0],wa);face([c[2],c[3],R1],wa)}
      for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],l=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l;Q.quad([a[0],a[1]-.2,a[2]],[b[0],b[1]-.2,b[2]],[b[0],b[1]+.03,b[2]],[a[0],a[1]+.03,a[2]],[nx,0,nz],[[0,0],[1,0],[1,.1],[0,.1]],trim)}
      const k=Q.nv;for(const w of c)Q.v(w[0],w[1]-.18,w[2],0,-1,0,0,0,.7,.67,.6);Q.tri(k,k+1,k+2,k,k+2,k+3)
    }else if(!mall){const v=p.map(q=>new T.Vector2(q[0],q[1])),k=Q.nv,rc=lin(st===4?'#7f97a3':st===7&&rf===1?'#9a5a45':rf===3?'#efe3c6':rf===2?['#8f8d86','#7d7b75','#a39f95'][r()*3|0]:'#a7a297');for(const q of p)Q.v(q[0],top+.05,q[1],0,1,0,q[0]/4,q[1]/4,...rc);for(const f of T.ShapeUtils.triangulateShape(v,[]))Q.tri(k+f[0],k+f[1],k+f[2]);
      if(!banshan&&!huoli2&&!mingdu&&!huoli&&!breeze&&A>78&&A<3000&&st!==4&&st!==7&&!part&&!hotel&&!suites&&o){const fitsRoof=roofSupport(p,o);const bx=(s,t,w,d,h,c,lift=0)=>{const X=(i,j)=>[s*o.ux-t*o.uz+i*w*o.ux-j*d*o.uz,s*o.uz+t*o.ux+i*w*o.uz+j*d*o.ux],q=[X(-1,-1),X(-1,1),X(1,1),X(1,-1)],y=top+lift;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]);Q.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]],[-(b[1]-a[1])/l,0,(b[0]-a[0])/l],[[0,0],[1,0],[1,1],[0,1]],c)}Q.quad([q[0][0],y+h,q[0][1]],[q[1][0],y+h,q[1][1]],[q[2][0],y+h,q[2][1]],[q[3][0],y+h,q[3][1]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],c)};
        // Stepped equipment screens above the top slabs of 名望天下.
        if(crown){
          const s=(o.a0+o.a1)/2,t=(o.b0+o.b1)/2,light=lin('#eceae3'),glass=lin('#53646b');
          for(const [w,d,h,y] of [[9,6,4,0],[7,4.8,4,4],[4.5,3.5,3.6,8]]){
            bx(s,t,w,d,h,glass,y);
            bx(s,t,w+.22,d+.22,.42,light,y+h-.42);
            for(const side of [-1,1])for(const end of [-1,1])
              bx(s+side*(w-.24),t+end*(d-.1),.38,.32,h,light,y);
          }
          return;
        }
        // the open frame that crowns each tower
        if(!lake&&sty==='hi'&&F>12&&fitsRoof((o.a0+o.a1)/2,(o.b0+o.b1)/2,4.8,4)){const s=(o.a0+o.a1)/2,t=(o.b0+o.b1)/2,c=lin(lk[8]||'#fbf6ea');for(const i of[-1,1])for(const j of[-1,1])bx(s+i*4.4,t+j*3.6,.35,.35,6.6,trim);for(const j of[-1,1])bx(s,t+j*3.6,5.4,.3,.55,c,6.6);for(let i=-5;i<=5;i++)bx(s+i*.98,t,.12,4.4,.3,c,7.15)}
        if(own&&A<260&&own.roof<.62){const s=(o.a0+o.a1)/2,t=(o.b0+o.b1)/2,wa=o.a1-o.a0,wb=o.b1-o.b0,al=wa<wb,e=al?[s,t+(wb/2-2.6)]:[s+(wa/2-2.6),t],hw=Math.min(3.4,(al?wa:wb)/2-1);if(hw>1&&fitsRoof(...e,al?hw:1.7,al?1.7:hw)){const[u,v]=e,dx=al?hw:1.7,dz=al?1.7:hw;
          if(own.roof<.24){for(const i of[-1,1])for(const j of[-1,1])bx(u+i*(dx-.1),v+j*(dz-.1),.07,.07,2.3,trim);for(let i=0;i<7;i++)al?bx(u+(i/3-1)*dx,v,.05,dz+.3,.12,lin('#8d6a45'),2.3):bx(u,v+(i/3-1)*dz,dx+.3,.05,.12,lin('#8d6a45'),2.3);for(let i=0;i<4;i++)bx(u+(rr()-.5)*dx*1.7,v+(rr()-.5)*dz*1.7,.35+rr()*.3,.35+rr()*.3,.5+rr()*.5,lin(['#3f6a2c','#527a35','#a8386a'][rr()*3|0]))}
          else if(own.roof<.44){const c=lin('#9dbdb4');bx(u,v,dx,dz,.75,tint);bx(u,v,dx-.06,dz-.06,1.4,c,.75);bx(u,v,dx+.15,dz+.15,.12,lin(['#e9ebea','#4f7fae','#a8463c'][rr()*3|0]),2.15);for(const i of[-1,0,1])for(const j of[-1,0,1])if(i||j)bx(u+i*dx,v+j*dz,.05,.05,1.42,trim,.74)}
          else for(let i=0;i<(rr()<.4?2:1);i++){const U=al?u+(i?1.3:-1.1):u,V=al?v:v+(i?1.3:-1.1);bx(U,V-.7,.95,.22,.42,lin('#e4e6e6'),1.05);for(let j=0;j<5;j++)bx(U,V-.35+j*.33,.88,.17,.07,lin('#20283a'),.95-j*.2);for(const q of[-.8,.8])bx(U+q,V-.7,.03,.03,1.05,lin('#9aa0a2'))}}}
        const s=(o.a0+o.a1)/2,t2=(o.b0+o.b1)/2;
        // Omit the generic box on the five surveyed court roofs.
        if(qingyi&&D.qiNorth&&D.qiSecond&&hasCourtFinish(bi,p,qingyi,inside))return;
        if(A<120){
          const t=t2+(r()-.5)*4,w=1.6+r()*1.6,d=1.3+r()*1.2;
          if(fitsRoof(s,t,w,d))bx(s,t,w,d,2.5,tint);
          if(r()<.3&&fitsRoof(s,t2-3.6,2.9,2))
            bx(s,t2-3.6,2.9,2,2.3,lin(['#e9ebea','#dfe2e2','#4f7fae'][r()*2.3|0]));
        }else if(fitsRoof(s,t2,2.2,1.8))bx(s,t2,2.2,1.8,st===2?5:2.8,tint);
      }
    }
  })
}
let lightStorage=false,tightStorage=false;
// Only the basic opaque finishes have a three-channel compact tint.
// Repeated instances of these materials use a separate transform and
// real-valued colour. Their shared unit cube must stay untouched.
const tinted=['plain','metal','white','hedge','pave','bquTile','hujingTile','dquFoliage','gardenLeaf','gardenSpray','vergeSprays'];
const shortTint=m=>m.vertexColors&&tinted.some(k=>mats[k]===m);
// Finishes drawn with a repeating texture and no shader of their own that
// reads absolute coordinates. Paving reserves u>4092 for its walk profiles.
const tiled=['plain','pave','hedge','bquTile','hujingTile'];
const packBatch=(g,m,work)=>{
  weldStatic(g,m===mats.kerb||m===mats.pave,work);
  measureArt(g,m);
  // wornPaint reads position.xz for grain and the material for its
  // tint. The UV and colour streams have no consumers on this pass.
  if(m===mats.paint&&!m.vertexColors){
    g.deleteAttribute('color');
    g.deleteAttribute('uv');
    return;
  }
  compactAttributes(g,shortTint(m));
  if(tiled.some(k=>mats[k]===m))tileUV(g,work,m===mats.pave?4092:undefined);
};
function dbl(m){
  if(m.dbl||!m.vertexColors)return;
  m.dbl=1;
  const f=m.onBeforeCompile,short=shortTint(m);
  m.onBeforeCompile=s=>{
    f(s);
    s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
#ifdef USE_COLOR_ALPHA
  vColor.rgb*=65535./32768.;
${short?'#elif defined(USE_COLOR) && !defined(USE_INSTANCING)\n  vColor.rgb*=vColor.rgb*(65535./32768.);':''}
#endif`);
  };
  // Three already keys the base shader by maps, light counts, defines,
  // etc. Two stock materials with this same tint decoder can share a
  // program. Preserve opt-in family keys, existing shader keys, and isolate arbitrary closures.
  const hasKey=m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey;
  const prev=hasKey?m.customProgramCacheKey:null;
  const standard=f===T.Material.prototype.onBeforeCompile&&!hasKey;
  const k=m.shareKey||(standard?'packed-vc':null);
  const suffix=short?'-rgb8':'';
  m.customProgramCacheKey=k?()=>k+suffix:prev?()=>prev.call(m)+'-vc'+suffix:()=>m.uuid+suffix;
}
// Remember the original shader before the RGB scale wrapper is installed.
// The same material can span many static cells and smaller trim tiles.
const solids=new WeakMap();
function solidColour(material){
  return material?.isMeshStandardMaterial&&
    (material.onBeforeCompile===T.Material.prototype.onBeforeCompile||solids.get(material)===material.onBeforeCompile)&&
    !Object.values(material).some(v=>v?.isTexture);
}
function prepareBatch(material){
  const solid=solidColour(material);
  dbl(material);
  if(solid)solids.set(material,material.onBeforeCompile);
  return !solid;
}
export function flush(scene){
  const work=[];
  const pack=(g,m)=>packBatch(g,m,work);
  const unshadowed=new Set(['gardenCoil','no2Acrylic','no2Canopy','schoolCord','clubMesh',
    'clubSpray','yzSpray','clubGlass','officeLED','flatpaint','road','lane','hupanRoad','pave',
    'kerb','paint','iron','laneIron','crack','poolWater','lakePave','yzLanding','kyPavers','shanPebbles',
    'lakeTurf','gateGrass','schoolPool','yzPool','clubWater','haiqingRound','yueBasin',
    'classroom','yueShallows','pondMirror','poolImage','northPool',
    'blockNumber','qingyiNumber','dquPane','foyer','clinicHall','shopProduce']);
  // Go by batch name. Several names share one material, such as the shop
  // produce and every white wall, post and railing in the estate.
  // Combine sparse 500 m cells into 1000 m super-cells while keeping
  // vertex counts <= 50,000 so indices stay 16-bit even after ramp cuts.
  // Transparent decals with depthWrite=false (e.g. cracks) don't need per-cell depth sorting.
  const groups=new Map(),batches=[];
  for(const b of cells.values()){
    if(!b.ni)continue;
    const material=mats[b.m];
    if((material.transparent&&material.depthWrite!==false)||b.nv>50000){batches.push(b);continue;}
    const key=b.m+'|'+(b.cx>>1)+'|'+(b.cz>>1)+'|'+(b.U?1:0);
    let list=groups.get(key);
    if(!list)groups.set(key,list=[]);
    list.push(b);
  }
  for(const list of groups.values()){
    if(list.length===1){batches.push(list[0]);continue;}
    list.sort((a,b)=>b.nv-a.nv);
    const bins=[];
    for(const b of list){
      let dst=null;
      for(const cand of bins)if(cand.nv+b.nv<=50000){dst=cand;break;}
      if(dst)dst.append(b);
      else bins.push(b);
    }
    for(const b of bins)batches.push(b);
  }
  for(const b of batches){
    if(!b.ni)continue;
    const material=mats[b.m];
    const m=new T.Mesh(b.geo(prepareBatch(material)),material);
    if(tunnel&&['pave','kerb','paint','lane','road','iron','crack'].includes(b.m)){
      const {min,max}=m.geometry.boundingBox;
      if(overCut(min.x,max.x,min.z,max.z))cutRamps(m.geometry,tunnel);
    }
    pack(m.geometry,material);
    for(const g of material.transparent?[m.geometry]:splitWide(m.geometry,fineBins,work)){
      const part=g===m.geometry?m:new T.Mesh(g,material);
      part.castShadow=!unshadowed.has(b.m)&&(!material.transparent||material.shadowSide!=null);
      part.receiveShadow=true;
      staticRange(part,b.m,work,lightStorage);
      part.matrixAutoUpdate=false;
      scene.add(part);
    }
  }
  cells.clear();
  details?.flush(scene,mats,prepareBatch,pack,work);
}
// ---------- water
export const waters=[];export let waterMat;
export function makeWater(scene,trees=D.items){
  const r=rng(9),[c,g]=sketch(256),im=g.createImageData(256,256),w=[];for(let i=0;i<22;i++)w.push([(r()*12-6)|0,(r()*12-6)|0,r()*7,.4+r()]);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){let v=0;for(const q of w)v+=Math.sin((x*q[0]+y*q[1])/256*Math.PI*2+q[2])*q[3];const i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=128+v*9;im.data[i+3]=255}g.putImageData(im,0,0);
  waterMat=new T.MeshStandardMaterial({color:0x26382a,roughness:.08,metalness:.2,normalMap:normalFrom(c,2.5,true),normalScale:new T.Vector2(.35,.35),envMapIntensity:1.3});
  const shared=new Buf();
  for(const[lv,ring,holes,name]of D.water){
    const o=pts(ring),h=holes.map(pts),V=a=>a.map(q=>new T.Vector2(q[0],q[1])),f=T.ShapeUtils.triangulateShape(V(o),h.map(V)),all=[...o,...h.flat()];
    const y=lv/100;
    if(name==='祈福湖'){
      const b=new Buf();
      for(const q of all)b.v(q[0],y,q[1],0,1,0,q[0]/14,q[1]/14,1,1,1);
      for(const t of f)b.tri(t[0],t[1],t[2]);
      const mat=lakeReflection(waterMat,trees,ground,y,tops,night,{o,h,y});
      const m=new T.Mesh(b.geo(),mat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
    }else{
      const base=shared.nv;
      shared.room(all.length);
      for(const q of all)shared.v(q[0],y,q[1],0,1,0,q[0]/14,q[1]/14,1,1,1);
      for(const t of f)shared.tri(base+t[0],base+t[1],base+t[2]);
    }
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(let i=0;i<o.length;i++){const qx=o[i][0],qz=o[i][1];if(qx<x0)x0=qx;if(qx>x1)x1=qx;if(qz<z0)z0=qz;if(qz>z1)z1=qz}
    waters.push({o,h,y,b:[x0,x1,z0,z1]});
  }
  if(shared.ni){
    const m=new T.Mesh(shared.geo(),waterMat);
    m.receiveShadow=true;m.matrixAutoUpdate=false;
    staticRange(m,'water',[],lightStorage);
    scene.add(m);
  }
  waterAt=waterIndex(waters,inside);
}
export let waterAt=()=>null;
export const inWater=(x,z)=>!!waterAt(x,z);
