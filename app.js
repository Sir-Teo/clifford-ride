import {depthShadow,sealEnvironment} from './shadow-depth.js';
import {artResidency} from './art-residency.js';
import {packScene} from './pack-position.js';
import {loadRealSurfaces} from './real-surfaces.js';
import {drawDormWalk} from './dorm-map.js';
import {drawWestYards} from './academy-west-map.js';
import {drawEntrance,drawFieldWalk} from './academy-entrance-map.js';
import {drawPool} from './school-pool-map.js';
import {miniOutline} from './mini-paths.js';
import {sportsMap} from './school-sports-map.js';
import {drawGateFive,drawCrossing,drawPlazaEntry} from './gate-five-map.js';
import {tianhuCurveBay} from './tianhu-curve.js';
import {westApproach as atWestTurn,westOpposingTurn,westYield} from './west-turn.js';
import {haiqingYield} from './haiqing-merge.js';
import {curveBay,fittedParking} from './curve458.js';
import {breezeBay} from './breeze-bays.js';
import {pebbleLift} from './tianhu-pebbles.js';
import {tianhuParking,tianhuBayLift} from './tianhu-parking.js';
import {westernLaneBay} from './western-lane-bays.js';
import {parkingLane,spurBay} from './parking-lanes.js';
import {mingjiaParking,mingjiaBayLift} from './mingjia-parking.js';
import {southBays,southBayVerge,southBayLift,southBayDrive} from './lakeview-south.js';
import {circleLift,circleVerge,circleBays} from './avenue-circle-bays.js';
import {shoreCourtLift,shoreVerge} from './lake-court-plan.js';
import {southAvenue,southAvenueLift} from './south-avenue.js';
import {avenueCircle,avenuePalms,insideBeds,circleWalk} from './avenue-circle.js';
import {amenityRoofs} from './estate-annexes.js';
import {thirdStreet} from './fuyi-third.js';
import {fifthStops} from './fuyi-fifth.js';
import {fuyiNose} from './fuyi-nose.js';
import {medianGap} from './fuyi-open.js';
import {courtFootprint} from './equ-east-court.js';
import {oneWayParking} from './one-way-parking.js';
import {villaRoots,villaMargins} from './fuyi-verge.js';
import {streetArrow} from './fuyi-wayfinding.js';
import {islandGarden,islandLift} from './kornville-island.js';
import {villaCourtDrive,villaCourtGarden,villaCourtLift} from './kornville-court.js';
import {ninthLawn} from './shan-ninth-verge.js';
import {gardenBed,bedTree,gardenLawn} from './qingyi-garden-bed.js';
import {qingyiFoot} from './qingyi-circle.js';
import {kangyiWalk} from './kangyi-foot.js';
import {cuiyiWalks} from './cuiyi-paths.js';
import {avenueLabel} from './luyi-crossings.js';
import {parkBranches} from './qianse-paths.js';
import {rowWays} from './row-ways.js';
import {luyiWalks} from './luyi-paths.js';
import {luyiFoot} from './luyi-west.js';
import {lakeShadeFoot} from './lake-north-trail.js';
import {laneWidth} from './kornville-lane.js';
import {courtLift as fuyiCourtLift} from './fuyi-court.js';
import {boothRail,clearBoothPath} from './haiqing-booth-garden.js';
import {cornerGarden,laneGardens,laneTrees} from './kornville-corner.js';
import {kornvilleTerrace} from './kornville-terrace.js';
import {sideGate,sideGateLift} from './kornville-gate.js';
import {northGarden} from './kornville-north.js';
import {kornvillePool} from './kornville-pool.js';
import {kornvilleGarden,kornvillePalms} from './kangyi-stone.js';
import {courtFurniture} from './fuyi-mast.js';
import {hongfuKiosk,hongfuLift} from './hongfu-kiosk.js';
import {northGate} from './qingyi-north-gate.js';
import {qiTenthLift,qiTenthPalms} from './qingyi-tenth.js';
import {schoolFurniture,schoolLift} from './fuyi-school.js';
import {qiTurnLift} from './qingyi-turn.js';
import {eastArmDrive,eastArmLift,eastArmDrums,eastArmPalms} from './qingyi-east.js';
import {qingyiPadStreet,qingyiBayBlocked,qingyiPassage,qingyiPassageAt,drawQingyi} from './qingyi-lanes.js';
import {lowPad} from './qingyi-low.js';
import {qiNorthLift} from './qingyi-north.js';
import {rimLift} from './qingyi-rim.js';
import {parallelLift,turnLift,turnFurniture} from './fuyi-turn.js';
import {qiWestDrive,qiWestLift,westGate} from './qingyi-west.js';
import {qingyiShade} from './qingyi-shade.js';
import {secondLift} from './qingyi-second.js';
import {qiCircleBay} from './qingyi-ring.js';
import {vergeBay} from './qingyi-verge.js';
import {junctionLift,junctionGate,blueMoped} from './qingyi-junction.js';
import {entryApron,entryBay} from './qingyi-entry.js';
import {entryBooth} from './qingyi-booth.js';
import {starCars} from './shan-star-parking.js';
import {tenthHydrant} from './diewu-ten.js';
import {qiCorner,qiBay} from './qingyi-south.js';
import {climbCars,climbShade} from './shan-climb-parking.js';
import {canReverse} from './road-direction.js';
import {collegeVerges,vergeTraffic} from './college-verges.js';
import {sixteenApproach} from './college-sixteen.js';
import {collegeGates,gatePlant} from './college-gates.js';
import {academyFront,schoolPlant} from './academy-front.js';
import {schoolNotices,noticeApron} from './school-notices.js';
import {shadeLift,southRow} from './luyi-east-parking.js';
import {shadeGarden,shadeVerge} from './luyi-shade.js';
import {cuihuGates,cuihuTraffic,cuihuFit,cuihuVerge} from './cuihu-gates.js';
import {dormGate,dormPlant} from './dorm-gate.js';
import {schoolParking,schoolVerge,collegeApron,dormFront,dormGateLift} from './college-road.js';
import {collegeCorner,collegeVerge,collegePad} from './college-corner.js';
import {springStreet} from './spring-street.js';
import {springLift,springClear} from './spring-lane.js';
import {funingMart} from './funing-mart.js';
import {funingMartClear,funingMartLift,funingPave} from './funing-mart-plan.js';
import {upperApron,upperClear} from './east-approach.js';
import {cornerLift as loopLift,vergeClear,atBreezeStreet} from './breeze-kerb.js';
import {breezeStreet} from './breeze-street.js';
import {lotGround} from './club-lot.js';
import {clubLift,clubClear} from './club-parking.js';
import {clubStreet} from './club-street.js';
import {garageFloor,onGarage} from './yihu-garage-plan.js';
import {linkLift,linkClear} from './yihu-link-plan.js';
import {yihuLink} from './yihu-link.js';
import {firstGardenPlant} from './luyi-one.js';
import {innerFuning} from './funing-inner.js';
import {innerLift} from './funing-inner-plan.js';
import {funingGarden,funingGardenLift} from './funing-garden.js';
import {firstStop,firstStopLift} from './luyi-first-stop.js';
import {yiyunDrive,yiyunBed,yiyunClear,yiyunLift,yiyunOnWalk} from './yiyun-parking.js';
import {yiyunStreet} from './yiyun-street.js';
import {northClear,northLift} from './yihu-north-plan.js';
import {yihuNorth} from './yihu-north.js';
import {xiaofengStreet} from './xiaofeng-street.js';
import {northPaths} from './horizon-paths.js';
import {northBank} from './horizon-bank.js';
import {squareDrive} from './zhongfu-square.js';
import {zhongfuApron} from './zhongfu-site.js';
import {parkingGround} from './horizon-north.js';
import {parkClears,parkLift as tianhuParkingLift} from './horizon-parking.js';
import {driveFloor,onDrive} from './horizon-drive.js';
import {westCourt,arbourFloor} from './horizon-court.js';
import {parkVerge} from './horizon-verge.js';
import {benchLift,benchClear} from './xiaofeng-parking.js';
import {utilityClear,utilityLift} from './yihu-utility-plan.js';
import {yihuUtility} from './yihu-utility.js';
import {shopClear,shopLift} from './yihu-shops-plan.js';
import {yihuShops} from './yihu-shops.js';
import {turnLenses} from './indicators.js';
import {laneTarget} from './junction-path.js';
import {eastParkingShift,bendParking} from './luyi-east-parking.js';
import {motorRoad,resetTurns,turnSpeed,travel,turnFlash} from './traffic-turns.js';
import {fountainPaving} from './lake-fountain.js';
import {riseClear,riseLift} from './yihu-rise-plan.js';
import {yihuRise} from './yihu-rise.js';
import {eastClear,eastLift} from './yihu-east-plan.js';
import {yihuEast} from './yihu-east.js';
import {serviceClear,serviceLift} from './yihu-service-plan.js';
import {yihuService} from './yihu-service.js';
import {atBend,bendClear,bendLift} from './yihu-bend-plan.js';
import {yihuBendSite,bendGarden} from './yihu-bend.js';
import {pairRampFloor} from './yihu-pair-garden.js';
import {yihuCorner,yihuVerge,yihuBrickLift} from './yihu-junction.js';
import {courtEntryLift,southLakeEntry} from './lake-access.js';
import {southClearing,sandCourt} from './lake-south.js';
import {northPaving,northFloor} from './lake-north.js';
import {islandShelter} from './lake-island.js';
import {lookoutFloor,lookoutName} from './lake-lookout.js';
import {sailApproach} from './lake-sails.js';
import {ringEntry} from './lake-ring-entry.js';
import {ringWalk} from './lake-ring-walk.js';
import {southFan} from './lake-forecourt.js';
import {galleryLift} from './lake-gallery.js';
import {onPier,pierHeight,pierTop,pierStation} from './lake-pier.js';
import {onLakePlaza,lakePlazaLift,plazaStation} from './lake-plaza.js';
import {lakeWalk,lakeFloor,lakePaving,lakePlants,bankLimits,bankFloor} from './lake-walk.js';
import {hedgeLift,hedgeWalk,hedgeBlocked} from './hedge-walk.js';
import {parkWalk,parkCanopy,parkPlants,parkPaving,parkLift} from './park-walk.js';
import {filmSources,setFilmSource} from './school-film-links.js';
import {photoNames,photoLook,landmarkViews,landmarkLook,photoDaylight,cloudCover,gardenNames} from './photo-views.js';
import {ensureRoundRect} from './canvas-compat.js';
import {gpuTimer} from './gpu-timer.js';
import {surfaceLevel,capSurfaceLevel,setSurfaceLevel} from './surface-level.js';
import {drawingRatio,qualityURL,resolutionController} from './graphics.js';
import {blocksMetroBParking} from './metro-b-approach.js';
import {isVehicleShed} from './north-landmarks.js';
import {compactGrounds} from './compact-grounds.js';
import {compactLuyi} from './luyi-compact.js';
import {tenthGardens,tenthTrees,tenthLane} from './luyi-courts.js';
import {luyiDoors} from './luyi-doors.js';
import {compactBlocks} from './compact-blocks.js';
import {jinfuBlocked} from './jinfu-plan.js';
import {westCampus,onWestCampus} from './yuzheng-site.js';
import {onYuzhengSports} from './yuzheng-sports.js';
import {yuzhengWalkLift} from './yuzheng-walk.js';
import {yuzhengGateLift} from './yuzheng-gate.js';
import {yuzhengLook,yuzhengViews} from './yuzheng-ride.js';
import {acrossKangyiEntry,kangyiLook,kangyiViews} from './kangyi-ride.js';
import {morningSun} from './morning-light.js';
import {fitSunShadow} from './daylight.js';
import {setSkylight} from './compact-skylight.js';
import {qingluCanopy} from './qinglu-canopy.js';
import {kangyiStreets,kangyiStreetLift,kangyiParkingCut} from './kangyi-streets.js';
import {atKangyiDoor} from './kangyi-compact.js';
import {firstPlant,tenthLift} from './luyi-streets.js';
import {nineteenthCorner} from './east-nineteenth-corner.js';
import {dquStreet,atDquCourt,compactDquLift} from './dqu-street.js';
import {stopTrees} from './cuiyi-stop.js';
import {cuiyiWalk,cuiyiWalkLift,atCuiyiPavilion} from './cuiyi-walk.js';
import {luyiNine,atNineDoor,nineLift} from './luyi-nine.js';
import {cuiyiSouth,atCuiyiSouthDoor,cuiyiSouthLift} from './cuiyi-south.js';
import {cuiyiFifteen,fifteenLift,atFifteenDoor} from './cuiyi-fifteen.js';
import {cuiyiSixteen,sixteenLift,atSixteenDoor} from './cuiyi-sixteen.js';
import {cuiyiSeventeen,seventeenLift,atSeventeenDoor} from './cuiyi-seventeen.js';
import {atCuiyiDoor,cuiyiEast,cuiyiEastLift} from './cuiyi-east.js';
import {westHomes,westHomePlant} from './qingyi-west-homes.js';
import {qingyiPier,pierWalk,pierPlant} from './qingyi-pier.js';
import {atQingyiDoor,qingyiDoorDetail} from './qingyi-fronts.js';
import {qingyiPlay,gardenPlayLift,playTrees} from './qingyi-play.js';
import {eightParking,eightLift,eightVerge} from './avenue-eight.js';
import {palmRow,palmRowLift} from './qifu-palm-row.js';
import {qifuCrossing,crossingLift} from './qifu-crossing.js';
import {avenueStreet,avenueLift,avenueMoped} from './avenue-approach.js';
import {sixthCorner} from './qingyi-sixth-corner.js';
import {qingyiSixth} from './qingyi-sixth.js';
import {atDiewuDoor,diewuCorners,diewuPalms} from './diewu-corners.js';
import {kangyiIsland,gateApron,gateForecourt,gatePalms,islandVerge,gateStall} from './kangyi-island.js';
import {approachBays,approachCars} from './kangyi-approach.js';
import {kangyiArc,kangyiArcLift,kangyiArcVerge,kangyiArcBay} from './kangyi-arc.js';
import {kangyiPad,padLift,padVerge} from './kangyi-pad.js';
import {kangyiCanopy} from './kangyi-canopy.js';
import {outerDistricts} from './outer-districts.js';
import {distantRidges,lowlandHaze,lowlandPlane,landCoverTexture} from './ridges.js';
import {luyiVerge,luyiCars,onLuyiVerge,luyiVergeLift} from './luyi-verge.js';
import {gateTrees,gateSurface,onGateApron,gateLane,clearGateLamps} from './gate-approach.js';
import {luyiGate,gateVerge} from './luyi-gate.js';
import {letterVerge} from './wonderland-letters.js';
import {clearTableParking} from './luyi-tables.js';
import {surveyLook} from './survey-camera.js';
import {qianseMart,martVerge,martFloor,onMartLink} from './qianse-mart.js';
import {lakeviewPassage,passageLift} from './lakeview-passage.js';
import {lakeviewEast} from './lakeview-east.js';
import {lakeviewAccess} from './lakeview-parking.js';
import {stopX,stopZ,pitch,stopOffset} from './fuyin-stop.js';
import {fuyinWindow} from './fuyin-window.js';
import {fuyinMart,martAccess,martGround} from './fuyin-mart.js';
import {gardenCrossings,gardenSteps} from './qianse-crossings.js';
import {cascadeFloor,cascadeGarden,cascadeVerge} from './qianse-cascade.js';
import {sunFloor,sunGarden,sunPlants} from './qianse-sun.js';
import {playFloor,playTerrace} from './qianse-play.js';
import {gardenWall,edgeVerge} from './qianse-edge.js';
import {courtEntrance,courtVerge} from './qianse-court.js';
import {southBelt} from './qianse-south.js';
import {qianseGrove} from './qianse-grove.js';
import {qiansePlaza,inQiansePlaza} from './qianse.js';
import {companionTree} from './street-trees.js';
import {worksBlocked,worksTrees} from './east-works.js';
import {parkingShade} from './parking-shade.js';
import {clubLook} from './club-ride.js';
import {waterTime,gardenDeck,channelDeck} from './club-water.js';
import {mingwangFloor,mingwangStairs} from './mingwang-terrace.js';
import {mingwangLook,mingwangBlocked,forecourtTrees} from './mingwang-site.js';
import {yardLook} from './oldyard-site.js';
import {yardApronBlocked} from './oldyard-apron.js';
import {yardLinkBlocked} from './oldyard-link.js';
import {setOfficeReflection,conventionPost} from './office-convention.js';
import {officeBlocked,officeLook} from './office-site.js';
import {officeGardensBlocked} from './office-gardens.js';
import {officeLinkBlocked} from './office-link.js';
import {academyBlocked,academyLift,fieldPathLift,upperWestY} from './academy-site.js';
import {standCamera,standPitch} from './school-pool-stand.js';
import {dormCourtBlocked,dormCourtLift} from './dorm-court.js';
import {rearWalkBlocked,rearWalkLift} from './school-rear-walk.js';
import {kindergartenLift} from './school-kindergarten.js';
import {dormBlocked,dormLift} from './academy-dorms.js';
import {academyPlazaBlocked,setPlaza2018} from './academy-plaza.js';
import {rearLawnBlocked} from './academy-lawn-trees.js';
import {busContact} from './school-buses.js';
import {yardFleet} from './school-yard-fleet.js';
import {schoolDirectory} from './school-directory.js';
import {yardLanding} from './lower-court.js';
import {academyLook} from './academy-ride.js';
import {enterRamp,tunnelStep} from './hongfu-route.js';
import {jinshanVerge,jinshanVergeAt} from './jinshan-verge.js';
import {jinshanBores} from './jinshan-bores.js';
import {jinshanMerge} from './jinshan-merge.js';
import {jinshanScreen,jinshanScreenAt} from './jinshan-screen.js';
import {makeHongfuTunnel} from './hongfu-tunnel.js';
import {atLuyi25} from './hongfu-site.js';
import {blocksWonderlandWest} from './wonderland-west.js';
import {readerVerge,readerCourt,readerDrive} from './wonderland-reader.js';
import {coachLane} from './wonderland-north.js';
import {blocksWonderlandSouth,foodLane} from './wonderland-south.js';
import {blocksHuoliAnnex} from './huoli-annex.js';
import {fuyiLook} from './fuyi-ride.js';
import {wonderlandLook} from './wonderland-ride.js';
import {blocksWonderlandDoors} from './wonderland-front.js';
import {clearBridgeApproaches,bridgeApproach} from './wonderland-bridges.js';
import {onPlaza} from './wonderland-plaza.js';
import {wenxingLift} from './wenxing-court.js';
import {serviceTree,showroomLift} from './showroom-court.js';
import {showrooms} from './showrooms.js';
import {warehouseFronts,warehouseLift} from './warehouse-fronts.js';
import {loadingFronts,loadingLift} from './loading-fronts.js';
import {warehouseWest,warehouseWestLift} from './warehouse-west.js';
import {logisticsShed} from './logistics-shed.js';
import {freightGate,freightLift} from './freight-gate.js';
import {wenxingHotel} from './wenxing.js';
import {zhongyunTrees,zhongyunVerge} from './zhongyun-verge.js';
import {poolVerge,silverGarden} from './wonderland-island.js';
import {clearLobbyApproaches,lobbyIndex} from './tower-entry.js';
import {streetSigns} from './street-signs.js';
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {oldKangyiPlant,kornvilleDistance} from './kangyi-site.js';
import {hillsideDoors,hillsideLift} from './banshan-entry.js';
import {banshanLift,banshanBlocked} from './banshan-garden.js';
import {xueyuanSite,carriageOffset,xueyuanCars,clippedHedges} from './xueyuan-ride.js';
import {southCourtBlocked,southCourtLift} from './hospital-court.js';
import {fuyiBlocked,fuyiLift} from './fuyi.js';
import {hospitalLook} from './hospital-ride.js';
import {junctionBlocked} from './hospital-junction.js';
import {hospitalWalk,wardLift,wardTrees} from './hospital-walk.js';
import {hospitalAisle,aisleLift,aisleVerge,wardBay} from './hospital-aisle.js';
import {avenuePlants} from './hospital-avenue.js';
import {hospitalBlocked,courtLift} from './hospital-courts.js';
import {hospitalSteps} from './hospital-east.js';
import {hospitalWestBlocked,hospitalWestLift} from './hospital-west.js';
import {vehicleYardBlocked,vehicleYardLift} from './vehicle-yard.js';
import {lakeStreetBlocked,lakeStreetLift} from './lake-street.js';
import {xiaofengDrive,xiaofengBlocked,xiaofengLift} from './xiaofeng-site.js';
import {crescentBlocked,crescentLift} from './crescent-club.js';
import {eastCourtBlocked,eastCourtLift} from './east-court.js';
import {offYihuVerge,lakesideVerge,sideLot} from './lakeside-verge.js';
import {lakesideBlocked,lakesideLift} from './lakeside-site.js';
import {terminalLook,frontageName} from './transport-ride.js';
import {terminalBuses,terminalForecourt} from './transport-site.js';
import {seventhParking} from './garden-seventh.js';
import {westRing,openWest,westCourtLift} from './wonderland-west-plan.js';
import {eastApronLift as wonderEastLift,atEastApron} from './wonderland-east.js';
import {westArcade} from './wonderland-west-court.js';
import {wonderCourtRing,openWonderCourt,wonderCourtLift} from './wonderland-court.js';
import {northGapParking} from './north-gap-parking.js';
import {transportBlocked} from './transport-roof.js';
import {westBlocked,westLift} from './west.js';
import {westYardDrive,westYardMouth,westYardHeight} from './west-yard-drive.js';
import {onWestGate,westGateHeight,clearWestGate} from './west-checkpoint-apron.js';
import {westPark,parkStreetTrees} from './west-park.js';
import {westCheckpoint} from './west-checkpoint.js';
import {estatesBlocked,estatesLift} from './estates-school.js';
import {cultureClubBlocked,cultureClubLift} from './culture-club.js';
import {hilltopBlocked,hilltopLift} from './hilltop.js';
import {yuxiuCars,yuxiuDrive} from './yuxiu-parking.js';
import {atYuxiu,yuxiuLift} from './yuxiu.js';
import {mingjiaBlocked,mingjiaLift,mingjiaVerge} from './mingjia.js';
import {yaofuBlocked} from './yaofu-tunnel.js';
import {clubBridgeWalk,atClubWalk} from './club-bridge-walk.js';
import {atWaterClub,waterClubLift} from './water-club.js';
import {officeApronLift} from './office-landing.js';
import {atKangyiInfill,kangyiInfillLift} from './kangyi-infill.js';
import {stationItems,stationEdge,lakeviewItems,streetEdgeLift} from './lakeview-verges.js';
import {atFireStation,fireStationLift} from './fire-station.js';
import {atServiceHall,serviceHallLift} from './service-hall.js';
import {huoliVerge} from './huoli2-bank.js';
import {eastBlocked,eastGateLift,eastPlants} from './huoli2-gate.js';
import {mingduBlocked,mingduLift,mingduCars,mingduCourtDrive} from './mingdu-court.js';
import {mingduDrive,mingduGateLift,mingduGateBlocked,mingduGatePlants,mingduGateCars} from './mingdu-gate.js';
import {huoliLook} from './huoli-ride.js';
import {huoliLift,huoliBlocked,onHuoliBridge} from './huoli-lake.js';
import {blocksHuoliGate,gatePlants,gateLift} from './huoli-gate.js';
import {atBreezeCorner,cornerLift} from './breeze-junction.js';
import {breezeLift,breezeBlocked,onYiyunBridge} from './breeze-pools.js';
import {funingCut,funingLift,funingLip} from './funing-verge.js';
import {schoolGround} from './yuxian-site.js';
import {yuxianDrive} from './yuxian-yard.js';
import {inSignView,blocksBreezeSign} from './breeze-signs.js';
import {lowBlocked} from './shore-gardens.js';
import {lakeBlocked} from './lake-courts.js';
import {equBlocked} from './equ-parking.js';
import {equGateLift} from './equ-twenty-two.js';
import {equBelts} from './equ-belts.js';
import {aquCars,aquTrees,aquBlocked} from './aqu-parking.js';
import {fuxiangName} from './aqu-ride.js';
import {aquPassage,passageVerge,aquPassageLift} from './aqu-passage.js';
import {aquLawn,lawnLift,lawnVerge} from './aqu-lawn.js';
import {aquLift} from './aqu-gardens.js';
import {fulinVerge} from './bqu-corner.js';
import {bquCars,bquTrees,bquBlocked} from './bqu-parking.js';
import {fulinName} from './bqu-ride.js';
import {nineteenthLift,nineteenthVerge} from './nineteenth-garden.js';
import {sixthLanding} from './fulin-walk.js';
import {portalParking,eastPortalBlocked} from './east-portals.js';
import {bquLift} from './bqu-gardens.js';
import {gardenLinks,villaWalks} from './garden-paths.js';
import {linkLift as cquLinkLift} from './cqu-links.js';
import {fulinPathLift} from './bqu-walk.js';
import {cquCars,cquTrees,cquBlocked} from './cqu-parking.js';
import {cquLift} from './cqu-gardens.js';
import {setLuyiReflection} from './luyi-mirror.js';
import {hujingNorthPlants} from './hujing-north-plants.js';
import {firstStreetShift,hujingCars,hujingMedian,hujingBays,hujingTrees,hujingBlocked} from './hujing-parking.js';
import {hujingLook,streetPitch} from './hujing-ride.js';
import {hujingLift} from './hujing-gardens.js';
import {shopPaving,shopForecourt,shopVerge} from './hujing-forecourt.js';
import {hujingShelter} from './hujing-shelter.js';
import {hujingShop} from './hujing-shop.js';
import {shopLift as lakeviewShopLift} from './hujing-shop-plan.js';
import {courtHeight,hujingCourtDetails} from './hujing-courts.js';
import {shanApproachLift as apartmentApproachLift} from './shan-approach.js';
import {springMap} from './shan-walk-map.js';
import {streetName,districtNames,districtName,walkTitle} from './explore-places.js';
import {shanGardens,shanBlocked,shanLift} from './shan-gardens.js';
import {bendPlanting} from './shan-bend.js';
import {fittedCovers} from './shan-sunshade.js';
import {shanBays,shanCars,shanShade} from './shan-parking.js';
import {boardingLift,boardingTrees} from './yue-boarding.js';
import {yueThroat,yueLoop,yueStop,yueStopClear,yueStopCars,yueParking} from './yue-stop.js';
import {yueGardens,yueBlocked} from './yue-gardens.js';
import {haiqingBank,haiqingCanopy} from './haiqing-bank.js';
import {channelGarden,porticoHeight} from './haiqing-channel.js';
import {channelGround} from './haiqing-channel-plan.js';
import {roundGarden,gardenPaving} from './haiqing-circle.js';
import {passageFloor} from './haiqing-walk.js';
import {waveEnds,waveLift} from './haiqing-wave-walk.js';
import {gardenLamps,gardenLift} from './haiqing-stepping.js';
import {poolMouths,poolLift} from './haiqing-pool-walk.js';
import {haiqingBendGarden,haiqingBendLift} from './haiqing-bend.js';
import {twinGarden,twinLift} from './haiqing-twin.js';
import {orchardGarden,orchardLift} from './haiqing-orchard.js';
import {upperGarden,upperLift} from './haiqing-upper.js';
import {haiqingWestDrive} from './haiqing-west-drive.js';
import {palmMouth,palmLift} from './haiqing-palm.js';
import {bridgeMouth,bridgeLift as channelApproachLift} from './haiqing-bridge.js';
import {eastMouth,apronLift as eastApronLift} from './haiqing-lane.js';
import {sixthMouth} from './haiqing-sixth.js';
import {yuemingAnnex} from './yueming-annex.js';
import {ridgeVerge} from './ridge-verge.js';
import {ridgeCourt,ridgeClear,ridgeLift} from './ridge-court.js';
import {kangyiFirst} from './kangyi-first.js';
import {haiqingCorner} from './haiqing-corner.js';
import {cornerLift as haiqingCornerLift} from './haiqing-corner-plan.js';
import {haiqingAnnex} from './haiqing-annex.js';
import {annexLift} from './haiqing-annex-plan.js';
import {haiqingHall,hallItems,hallLift} from './haiqing-hall.js';
import {gardenEntryLift} from './haiqing-south-entry.js';
import {haiqingGardens} from './haiqing-gardens.js';
import {haiqingPlace} from './haiqing-place.js';
import {haiqingBlocked,haiqingCars} from './haiqing-site.js';
import {metroCHeight} from './metro-c-approach.js';
import {metroAHeight} from './metro-a-approach.js';
import {hupanPathFloor} from './hupan-paths.js';
import {hupanSouth} from './hupan-south.js';
import {hupanCars} from './hupan-cars.js';
import {hupanStreet,oldHupanPlant,sceneBuildings} from './hupan-site.js';
import {gardenCar} from './garden-cars.js';
import {obstructedParking,duplicateBay} from './parking-clearance.js';
import {poseParkedCars,parkedModel} from './parking-pose.js';
import {prepareRollingWheels,movingPose} from './wheels.js';
import {neighbourhoodSound} from './neighbourhood-sound.js';
import {trafficSound,roadNoise,driveSound,hornSound} from './traffic-sound.js';
import {lawnPlay} from './school-lawn-play.js';
import {coverRoads,coverLayer,leafMargin,grassMargin} from './ground-cover.js';
import {driveClearance,indexWall} from './drive-clearance.js';
import {carAccess,seatPath,indexCar,parkedContact} from './car-access.js';
import {makePlayerCar} from './player-car.js';
import {driver,drivingWater,schoolDrive} from './player-drive.js';
import {estateMap,ink} from './estate-map.js';
import {openStart} from './start-map.js';
import {readResident,writeResident} from './start-places.js';
import {residents} from './residents.js';
import {driveHud,miniMap,marker,sheetSize} from './drive-hud.js';
import {touchPad,readGamepad} from './touch-pad.js';
import {waypoints} from './waypoint.js';
import {pauseMenu} from './pause-menu.js';
import {mapFootprints} from './ride-charts.js';
import {directions} from './school-directions.js';
import {createWalker} from './foot-avatar.js';
import {boarding} from './boarding.js';
import {peopleSource} from './model-pack.js';
import {followCamera} from './third-person.js';
import {mover,push,met,land as touchdown,bodyTop,clears} from './foot-move.js';
import {controls} from './controls.js';
import {gear} from './handling.js';
import {createDeck} from './campus-deck.js';
import {standLook} from './school-track-stand.js';
import {schoolWeight,campusLenses,bakeCampus,lightCampus} from './campus-light.js';
import {campusEvening,eveningFittings} from './campus-evening.js';
import {schoolLenses} from './school-lenses.js';
import {fallingLeaves} from './campus-breeze.js';
import {walkCamera} from './walk-camera.js';
import {streetStop} from './campus-street.js';
import {campusStart,campusArea,nearestStop,campusGuide,campusFrame} from './campus-guide.js';
import {southStart,linkX,linkFront,linkBack,linkHalf} from './school-south-plan.js';
import {doorFor,entrances,names,nearSchool,openRooms} from './school-entries.js';
import {drawTrail} from './school-trail-map.js';
import {trailGuide} from './school-trail.js';
import {galleryMap} from './school-gallery-map.js';
import {entranceX,entranceZ,toGallery} from './international-axis.js';
import {classX,floors,lastFloor,studioDoors} from './international-plan.js';
import {stairPitch} from './secondary-stair.js';
import {southLayer,teachingLayer,recreationLayer,passageLayer,secondaryLayer,schoolStart} from './school-layers.js';
import {lampDimensions} from './traffic-lighting.js';
import {fuhuaSurface} from './fuhua-paving.js';
import {inJunction,junctionLevel,blocksFuhuaJunction} from './fuhua-junction.js';
import {fuhuaLighting} from './fuhua-light.js';
import {fuhuaTrees,fuhuaWalk} from './fuhua-courts.js';
import {inFuhuaVerge} from './fuhua-verge.js';
import {streetLighting,lensPosition} from './street-lighting.js';
import {makeFinds,fitStreetScenes} from './finds.js';
import {treeModels,litterModels,lampModel,distantLamp,carLow,parkedCarSilhouette,busModel,wind,carLight} from './models.js';
import {shower,showerLight,rainClouds} from './showers.js';
import {rainField} from './rain-field.js';
import {wetRoads} from './wet-road.js';
import {rainSound} from './rain-sound.js';
import {display} from './ride-display.js';
import {bookmark,currentBookmark} from './bookmark.js';
import {streetSky} from './street-sky.js';
import {nightSky,duskSky,lampHalos,lowSun} from './street-dusk.js';
import {atFuyiBed} from './fuyi-median.js';
import {gateCircle,circlePlants} from './gate-roundabout.js';
import {clearMedianLamps} from './gate-median.js';
import {speedHumps,drawHump,humpField} from './speed-humps.js';
import {setGardenReflection,setGardenPlates,setGardenPapers} from './garden-no2-finish.js';
import {gardenDaylight,phoneShadow} from './garden-daylight.js';
import {panDuration,streetPan,panOffset} from './garden-pan.js';
import {schoolRise,riseDuration,plazaTurn,turnDuration} from './school-rise.js';
import {foodApronLift} from './wonderland-food-apron.js';
import {gardenNorthLift} from './garden-north-screen.js';
import {gardenApproaches} from './garden-row-frontage.js';
import {rowGardens,gardenBayBlocked,gardenBlocked,gardenCanopy,gardenScooters,gardenSpaces,gardenTrees,gardenTurf,gardenView,gardenLook,gardenFov,portraitBalcony,replacedGardenBuilding,villas} from './garden-lane.js';
import {schoolGarageLift,blocksSchoolGarage,blocksSchoolCanopy,schoolLaneX} from './school-garage.js';
import {compactSite,compactLandmarks,freezeStatic,updateSigns,canopyLamps,lakeItems,westItems,estatesPlants,clubPlants,mingjiaTrees,yuxiuTrees,hilltopTrees,banshanTrees,mingduTrees,huoliTrees,breezeTrees,shoreGround,equGround,hupanPlants,kangyiPlants,haiqingPlants,yuePlants,shanPlants,hujingPlants,cquPlants,bquPlants,aquPlants,blocksDquPath,blocksQingyiPath,clearSchoolRoofs,SHOPS,PLANTS,CROSS,inBld,roadGap,paved,GATES} from './landmarks-core.js';
import {crossingSites} from './crossing-sites.js';
import {zebraLimit} from './pedestrian-crossings.js';
import {makeLife} from './life.js';
import {loadCars,loadPeople} from './assets.js';
import {fetchAsset,loadImage} from './loading.js';
import {isCliffordHotel,hotelApproach} from './hotel.js';
import {fittingModels} from './fittings.js';
import {distantTrees,orbitCanopy,bandBounds,selectBand} from './distance.js';
import {registerRidge,wallView} from './wall-view.js';
import {instanceView,streetVisibility,trafficRange,trafficBatch} from './instance-view.js';
import {culling,occlusionCuller,registerMeshes} from './hiz.js';
import {terrainTiles,enableStaticSpans} from './static-range.js';
import {centreAir,gestureAir,moveAir,northYaw} from './air-map.js';
import {photoStops,mapEye} from './explore-photos.js';
import {moveTo,parsePosition,viewHash} from './explore-position.js';
import {rideStart} from './ride-starts.js';
import {roadFollower} from './follower.js';
import {gardenMini} from './garden-mini.js';
import {mapControls} from './map-menu.js';
import {spatialHash,segmentDistance,roadLift,parkedAvoidance,rideable,roadIndex,mapPlaces,blocksTravelLane,queueSpeed,vehicleContact,crossingAhead,besideVehicle,narrowLaneTarget,facadeOffset,constrainBike} from './navigation.js';
// everything melts into haze at the edge of the mapped area
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec2 vFW;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFW=cameraPosition.xz+vec2(dot(viewMatrix[0].xyz,mvPosition.xyz),dot(viewMatrix[2].xyz,mvPosition.xyz));\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec2 vFW;uniform float fogDensity;\n#endif';
T.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
  float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  if(abs(vFW.x)>1750.||abs(vFW.y)>1330.){
    vec2 fe=smoothstep(vec2(1750.,1330.),vec2(2330.,1840.),abs(vFW));
    // The overview hides the outer terrain. At riding height, retain the
    // colour of the foreground and taper the last section of road instead.
    float distanceToEdge=min(2350.-abs(vFW.x),min(1860.-vFW.y,1900.+vFW.y));
    float fringe=(1.-smoothstep(0.,24.,distanceToEdge))*smoothstep(1.5,18.,vFogDepth);
    float fade=max(smoothstep(75.,236.,cameraPosition.y),smoothstep(14.,165.,vFogDepth));
    fogFactor=max(fogFactor,max(fringe,fade*(1.-(1.-fe.x)*(1.-fe.y))));
  }
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`;
const $=i=>document.getElementById(i),{clamp,ground,rng}=W,touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=()=>new Promise(r=>setTimeout(r,20));
// ---------- words
const TX={en:{load:'Opening the estate',build:'Building the streets',map:'Map',rain:'Rain',time:['Morning','Sunset','Night'],run:'Run',lang:'中文',pause:'Pause',resume:'Resume',on:'Sound on',off:'Sound off',near:'near ',path:'Unnamed lane',grass:'Off the road',back:'Resume',
  about:'Streets, lakes, hills and most buildings follow the real map. Terraces, villas, schools, sports grounds and the workshops by the metro missing from the map were placed by eye from aerial pictures, good to a few metres. The gate, both schools, hospital, hotel, metro exits and lake pier are modelled after photographs. Window layouts, colours of single houses, small shops, street furniture, plants, cars, scooters, people and the street scenes you can find are imagined.'},
 zh:{load:'正在打开小区',build:'正在铺设街道',map:'地图',rain:'下雨',time:['早晨','日落','夜晚'],run:'奔跑',lang:'EN',pause:'暂停',resume:'继续',on:'声音：开',off:'声音：关',near:'靠近',path:'无名小路',grass:'离开道路',back:'继续',
  about:'街道、湖泊、山坡和大部分建筑依据真实地图。地图上缺少的联排屋、别墅、学校、运动场和地铁站旁的厂房，是对照航拍图目测补上的，误差约几米。小区正门、两所学校、医院、酒店、地铁口和湖边码头参照照片建模。窗户排布、单栋房屋颜色、小店铺、街道设施、植物、车辆、电动车、行人和街头小景为想象。'}};
let lang='en';try{if(localStorage.getItem('ride-lang')==='zh')lang='zh'}catch{}
const L=k=>TX[lang][k];$('loadT').textContent=L('load');
// ---------- load
import {readSurvey} from './survey-items.js';
import {unpackOutlines} from './compact-outlines.js';
const packed=typeof PACKED_SURVEY!=='undefined'&&PACKED_SURVEY;
const binarySurvey=packed&&typeof DecompressionStream==='function'&&typeof TransformStream==='function';
const bundleURL=file=>new URL('./'+file+new URL(import.meta.url).search,import.meta.url).href;
const worldURL=binarySurvey?bundleURL('world.bin'):'./data/world.json';
async function readMap(response) {
  if (!response.body||typeof TextDecoder==='undefined') return response.json();
  const total=Number(response.headers.get('content-length')) || (binarySurvey?588298:3656176);
  let received=0;
  function progress(value){
    received+=value.length;
    $('bar').firstChild.style.width=Math.min(60,received/total*60)+'%';
  }
  if(binarySurvey){
    const body=response.body.pipeThrough(new TransformStream({
      transform(chunk,controller){progress(chunk);controller.enqueue(chunk)}
    }));
    return readSurvey(body);
  }
  const reader=response.body.getReader(), decoder=new TextDecoder();
  const chunks=[];
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    chunks.push(decoder.decode(value,{stream:true}));
    progress(value);
  }
  chunks.push(decoder.decode());
  return JSON.parse(chunks.join(''));
}
// Check WebGL before downloading the whole map.
ensureRoundRect();
let D;
let graphicsLost=false;
const graphicsError=()=>Object.assign(new Error('WebGL context lost'),{rideStage:'context'});
const checkGraphics=()=>{if(graphicsLost||R.getContext().isContextLost())throw graphicsError()};
$('view').addEventListener('webglcontextlost',event=>{
  // Static batches release their vertex arrays on upload. They must be
  // rebuilt before drawing again. Never retry the same heavy build in a loop.
  event.preventDefault();
  graphicsLost=true;
  window.dispatchEvent(new CustomEvent('ride-boot-error',{detail:graphicsError()}));
});
const {R,PO,cam,graphics}=display($('view'),touch),{compact,hdr,maxSize}=graphics;
enableStaticSpans(R);
const activeKey='clifford-ride-active';
let mapZoom=1.2;
try{
  const last=Number(sessionStorage.getItem('clifford-map-zoom'));
  if(last>=.05&&last<=14)mapZoom=last;
}catch{}
let lastCheckpoint='';
function checkpoint(x,z){
  const next=viewHash('explore',x,z,mapZoom);
  if(next===lastCheckpoint)return;
  lastCheckpoint=next;
  try{sessionStorage.setItem(activeKey,next)}catch{}
}
addEventListener('pagehide',()=>{
  try{sessionStorage.removeItem(activeKey)}catch{}
});
const reduced=touch||compact;
// The west-lit afternoon views have a much thinner cloud deck than the
// morning ride. Load just one daytime hemisphere, also used for reflections.
const fieldLight=()=>location.hash==='#schoolside'||location.hash==='#schoolfield';
const streetGlassPromise=loadImage('./tex/garden-street.webp').then(image=>{
  const t=new T.Texture(image);
  t.wrapS=T.RepeatWrapping;
  t.needsUpdate=true;
  return t;
}).catch(error=>{
  console.warn('Using the sky alone for parked car reflections',error);
  return null;
});
// Start optional vehicle downloads in parallel with the map and textures.
// Retain the no-download fleet for data saver and graphics recovery.
const vehicles=loadCars(compact,!navigator.connection?.saveData&&hdr&&!graphics.interrupted,streetGlassPromise);
async function loadSkyTexture(name){
  try {
    const image=await loadImage('./tex/'+(compact?'compact-':'')+name+'.jpg');
    const t=new T.Texture(image);
    t.generateMipmaps=false;
    t.minFilter=T.LinearFilter;
    t.wrapS=T.RepeatWrapping;
    t.needsUpdate=true;
    return t;
  } catch (error) {
    console.warn('Using the procedural sky',error);
    return null;
  }
}
let duskHook,scans=null;
async function loadSurfaces(){
  const photos=[null,null];
  // Load the dusk sky hemisphere in the background so daytime startup does not wait for it.
  loadSkyTexture('sky_dusk').then(t=>{
    photos[1]=t;
    duskHook?.(t);
  });
  return Promise.all([
    loadSkyTexture(fieldLight()?'sky_cirrus':'sky_day').then(t=>{photos[0]=t;return photos}),
    streetGlassPromise,
    loadImage('./tex/garden-plates.png').then(setGardenPlates).catch(error=>{
      console.warn('Using local fonts for 18th Street signs',error);
    }),
    loadImage('./tex/garden-papers.png').then(setGardenPapers).catch(error=>{
      console.warn('Using local fonts for 18th Street notices',error);
    }),
    compact?null:loadImage('./tex/office-street.webp').then(setOfficeReflection).catch(error=>{
      console.warn('Using sky reflections at the convention centre',error);
    }),
    loadImage('./tex/garden-window.webp').then(setGardenReflection).catch(error=>{
      console.warn('Using the sky alone in the garden windows',error);
    }),
    compact?null:loadImage('./tex/luyi-junction.webp').then(setLuyiReflection).catch(error=>{
      console.warn('Using the sky alone in the 绿怡南路 mirror',error);
    }),
    loadRealSurfaces(R,{compact}).then(s=>{scans=s;return W.loadTextures(reduced,compact,!!s)}),
    compact?null:Promise.race([document.fonts?.load('700 40px "Noto Sans SC"','祈福新村医院学校').catch(()=>0),new Promise(r=>setTimeout(r,450))])
  ]);
}
const fullLandmarks=compact?null:import('./landmarks-full.js');
let outlines,PHOTO,streetGlass;
try {
  [D,outlines,[PHOTO,streetGlass]]=await Promise.all([
    fetchAsset(worldURL,readMap,45000),
    compact?fetchAsset(packed?bundleURL('compact.json'):'./data/compact.json',r=>r.json(),45000):null,
    loadSurfaces()
  ]);
  if(packed&&compact)outlines=unpackOutlines(outlines,D.buildings);
  W.setData(D);
  D=W.D;
} catch (error) {
  throw Object.assign(new Error('Could not load the map',{cause:error}),{rideStage:'map'});
}
const mapTarget=parsePosition(location.hash,D.box);
// Begin over the same part of Qifu as the street map. This is a free
// aerial camera, so show the place pins and enable pan, tilt and zoom.
const homeAir=!location.hash||location.hash==='#drive'?{x:schoolDrive.x,z:schoolDrive.z,d:795,yaw:-.22,p:.83}:
  mapTarget?.drive?{x:mapTarget.x,z:mapTarget.z,d:155,yaw:-mapTarget.h,p:.83}:
  mapTarget?.s?{x:mapTarget.x,z:mapTarget.z,d:clamp(680/mapTarget.s,82,2150),yaw:0,p:.99}:null;
// A plain visit opens on the map of the estate. Any link goes straight in.
const store=(()=>{try{return localStorage}catch{return null}})();
const previewZone=districtNames(D.zones,D.roads.map(r=>({n:r[4],p:W.pts(r[5])})));
const opening=!location.hash&&!window.claude?.hot?openStart({residents,store,language:lang,calm,box:D.box,
  budget:compact?1100000:2600000,map:estateMap({D,pts:W.pts}),
  describe:(x,z,l)=>spotName(x,z,l),resolve:streetSpot,
  onLanguage(l){lang=l;try{localStorage.setItem('ride-lang',l)}catch{}},
  onStart:spot=>beginAt(spot)}):null;
// Before the streets exist, the survey's own lines give the nearest way in.
function surveyRoad(x,z){
  let best=null,near=Infinity;
  for(const r of D.roads){
    if(r[0]<3||r[0]>8)continue;
    const p=r[5];
    for(let i=2;i<p.length;i+=2){
      const a=p[i-2]/10,b=p[i-1]/10,u=p[i]/10-a,v=p[i+1]/10-b;
      const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1),d=(a+u*t-x)**2+(b+v*t-z)**2;
      if(d<near){near=d;best={x:a+u*t,z:b+v*t,n:r[4],d:Math.sqrt(d)}}
    }
  }
  return best;
}
function streetSpot(x,z){const r=surveyRoad(x,z);return r&&{x:r.x,z:r.z}}
function spotName(x,z,l){
  const r=surveyRoad(x,z),zone=previewZone(x,z);
  return {street:r?.n&&r.d<30?(l==='zh'?r.n:streetName(r.n)):'',zone:l==='zh'?zone:districtName(zone)};
}
let browse3D=!!homeAir||mapTarget?.d!=null||mapTarget?.h!=null;
const entry=homeAir||mapTarget||rideStart(location.hash);
if(entry)checkpoint(entry.x,entry.z);
const step=async p=>{
  checkGraphics();
  performance.mark('s'+p);
  $('loadT').textContent=L('build');
  $('bar').firstChild.style.width=p+'%';
  opening?.progress(p/100);
  await wait();
  // Let the map answer a finger between two stages of building.
  if(opening?.active)await Promise.race([new Promise(r=>requestAnimationFrame(()=>setTimeout(r,8))),new Promise(r=>setTimeout(r,80))]);
  checkGraphics();
};
// ---------- renderer
capSurfaceLevel(compact?2:3);
const askedScale=Number(new URLSearchParams(location.search).get('scale'));
const resolution=resolutionController({temporal:graphics.temporal,samples:graphics.samples,most:graphics.most,cap:surfaceLevel.cap,
  fixed:{aa:graphics.chosen,scale:askedScale>=.4&&askedScale<=1?askedScale:undefined}});
const benching=new URLSearchParams(location.search).has('bench');
const gpu=gpuTimer(R.getContext());
function govern(){
  setSurfaceLevel(resolution.surface);
  if(!!PO.temporal!==resolution.temporal||PO.main.samples!==resolution.samples)
    PO.antialias({temporal:resolution.temporal,samples:resolution.samples});
}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;W.setAniso(Math.min(compact?2:8,R.capabilities.getMaxAnisotropy()));
const S=new T.Scene();S.matrixAutoUpdate=false;S.fog=new T.FogExp2(0xc8d6dc,.0005);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(compact?1024:touch?2048:4096);sun.shadow.bias=-.0004;depthShadow(R,sun);S.add(sun,sun.target);const hemi=new T.HemisphereLight(0xffffff,0x6f7350,.6);S.add(hemi);
// Draw the sky at far depth after solid geometry. The depth test skips
// cloud and haze shading behind buildings, roads and tree silhouettes.
const weather=shower(),drops=rainField(S,reduced),impact={value:0};
const SU={lowSun,cirrus:{value:0},land:{value:landCoverTexture()},rain:weather.rain,stormTop:{value:new T.Color()},stormCloud:{value:new T.Color()},stormHorizon:{value:new T.Color()},sd:{value:new T.Vector3()},top:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},cl:{value:new T.Color()},tm:{value:0},star:{value:0},cov:{value:.5},ph:{value:null},pk:{value:0},pt:{value:new T.Color()},pa:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({uniforms:SU,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 sd,top,hor,glow,cl,stormTop,stormCloud,stormHorizon;uniform float rain;uniform float tm,star,cov,pk,pa,cirrus,lowSun;uniform sampler2D ph;uniform vec3 pt;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
 ${lowlandHaze}
 ${nightSky}
 ${duskSky}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);float gradient=cirrus>0.?1.-exp(-4.55*pow(y,.96)):pow(y,.48);
 vec3 c=mix(hor,top,gradient);float m=max(dot(v,sd),0.);c+=glow*(pow(m,6.)*.28+pow(m,60.)*.5)*(1.-.9*star)+glow*smoothstep(.9994,.9998,m)*6.*(1.-star);
 if(star>0.)c=nightSky(c,v,sd);
 if(pk>0.){vec2 q=vec2(fract((atan(v.x,-v.z)-pa)/6.28318+.6),clamp(asin(clamp(y,0.,1.))/1.5708,.002,.998));vec3 e=pow(texture2D(ph,q).rgb,vec3(2.2));e=min(e/(1.-min(e,.93)),vec3(7.))*pt*pk;if(lowSun>0.)e=mix(e,duskSky(e,v,sd),lowSun);e+=glow*(pow(m,40.)*.25+smoothstep(.9994,.9998,m)*6.);c=mix(e,hor,exp(-y*15.));}
 else if(cirrus>0.&&v.y>.012){
   // Photo 3. Wisps of high cloud cross the blue gap above the towers.
   // Sample in world direction so they move through the view when panning.
   vec2 a=vec2(dot(v.xz,vec2(.955,.296)),y);
   // Two separate wind-sheared wisps. The blue opening remains
   // clear above the balconies. A thinner low cloud sits to the west.
   float along=a.y-.075*a.x;
   float feathers=fb(vec2(13.*a.x+tm*.006,56.*along));
   float veil=fb(vec2(31.*a.x+tm*.011,149.*along+feathers*4.2));
   float right=smoothstep(.28,.59,a.x);
   float ribbon=1.-smoothstep(.008,.079,abs(along-.331-.04*feathers));
   float plume=smoothstep(.29,.76,.63*feathers+.37*veil);
   float low=(1.-smoothstep(.012,.057,abs(y-.044+.026*a.x)))*smoothstep(.1,.53,-a.x);
   float high=smoothstep(.46,.7,y)*smoothstep(.08,.42,abs(a.x));
   c=mix(c,cl,(.25*ribbon*right+.38*low+.045*high)*plume);
 }
 else if(v.y>.015&&cov<1.){vec2 p=v.xz/(v.y+.12)*1.15+tm*.004;float f=fb(p*1.3),k=smoothstep(cov,cov+.26,f),e=fb(p*1.3+sd.xz*.16);vec3 w=cl*mix(.66,1.12,smoothstep(.0,.3,f-e+.16));c=mix(c,w,k*.9*smoothstep(.015,.2,v.y));}
 ${rainClouds}
 gl_FragColor=vec4(lowlandHaze(c,v,cameraPosition.y,rain),1.);

 }`}));sky.layers.enable(passageLayer);sky.layers.enable(teachingLayer);sky.frustumCulled=false;sky.renderOrder=1000;S.add(sky);
PO.sun=sun;
const relief=distantRidges(S,SU);
const PM=hdr?new T.PMREMGenerator(R):null,envS=new T.Scene(),envSky=new T.Mesh(new T.SphereGeometry(50,32,16),sky.material.clone());envSky.material.uniforms=SU;envSky.material.vertexShader='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';envSky.material.fragmentShader=envSky.material.fragmentShader.replace('gl_FragColor=','if(v.y<0.)c=mix(hor*.55,vec3(.10,.115,.06)*dot(hor,vec3(.6)),smoothstep(0.,-.12,v.y));gl_FragColor=');envS.add(envSky);let env,envKey;
const TIMES=[{pk:.8,pt:'#dcecff',rl:.2,az:118,el:43,sun:'#ffe9c5',si:5.2,ha:1.1,top:'#1f5fae',hor:'#b4cad6',glow:'#fff1cf',cl:'#ffffff',fog:'#b4cad6',he:.42,exp:1.6,env:.76,n:0,cov:.56},
 {pk:.95,pt:'#ffdcc4',rl:.12,az:262,el:10,sun:'#ffb672',si:6.4,ha:2.6,top:'#3c639e',hor:'#ffc48e',glow:'#ffa552',cl:'#ffd9bd',fog:'#ffc48e',he:.54,exp:1.9,env:.7,n:.35,cov:.52},
 {pk:0,pt:'#fff',rl:.004,az:140,el:48,sun:'#b9c9f0',si:.5,top:'#07112a',hor:'#27354f',glow:'#40557c',cl:'#303a50',fog:'#27354f',he:1.1,exp:2.2,env:1,n:1,cov:.55}];
let afternoon=false,time=0;const col=new T.Color(),sdir=new T.Vector3(),lamps=lampModel(),plights=[];
for(let i=0;i<4;i++){const p=new T.PointLight(0xffc27a,0,26,1.6);p.visible=false;S.add(p);plights.push(p)}
// Diffuse skylight in the shaded villa strip. Blend back into the
// wider scene continuously on the ride out and when pulling up to the map.
let gardenFill=0,courtyardLight=0,streetLight=0,boreFill=0;
// A bright cloud deck above the lake and hedge walk. Lighter broken
// cloud over the park lets spots of direct sun through the canopy.
const daylightCloud=()=>time===0?cloudCover(stopHash):0;
function atmosphere(){
  const t=TIMES[time],storm=showerLight(time),r=weather.rain.value;
  sun.color.set(t.sun).lerp(col.set(storm.sun),r).lerp(col.set('#fffaff'),courtyardLight);
  sun.intensity=t.si+(storm.direct-t.si)*r-1.78*gardenFill-.52*courtyardLight;
  hemi.intensity=t.he+(storm.ambient-t.he)*r+1.34*gardenFill+1.12*courtyardLight-.72*streetLight;
  sun.color.lerp(col.set('#ffe0ac'),streetLight);
  sun.intensity+=1.15*streetLight;
  if(time===0&&morningSun(location.hash)){
    sun.color.lerp(col.set('#ffcf8d'),.78*(1-r));
    sun.intensity+=1.52*(1-r);
  }
  hemi.color.set(time===1?'#a9b4d6':t.hor).lerp(col.set('#fff3dc'),time===2?0:time===1?.22:.5-.32*courtyardLight).lerp(SU.stormHorizon.value,r);
  if(afternoon&&time===0){
    sun.color.lerp(col.set('#ffdca2'),.68*(1-r));
    sun.intensity+=1.05*(1-r);
    hemi.color.lerp(col.set('#d2e3ff'),.64*(1-r));
    hemi.intensity+=.1*(1-r);
  }
  const gardenDay=time===0&&gardenDaylight[gardenHash];
  if(gardenDay){
    sun.intensity+=(gardenDay.direct-sun.intensity)*(1-r);
    hemi.intensity+=(gardenDay.ambient-hemi.intensity)*(1-r);
    sun.color.lerp(col.set(gardenDay.sun),1-r);
    hemi.color.lerp(col.set('#fff0dc'),.82*(1-r));
  }
  S.fog.color.set(t.fog).lerp(SU.stormHorizon.value,r);
  PO.out.glow.value.set(t.sun).multiplyScalar((time===2?.05:t.ha)*(1-.94*r));
  S.environmentIntensity=t.env*(1+.22*r)*(gardenDay?1-.53*(1-r):1);
  if(gardenDay&&gardenHash==='#portico')S.environmentIntensity*=1-.28*(1-r);
  setSkylight(time,r,S.environmentIntensity);
  const cloud=daylightCloud()*(1-r);
  if(cloud){
    sun.color.lerp(col.set('#f4f6ff'),cloud);
    sun.intensity*=1-.78*cloud;
    hemi.color.lerp(col.set('#e1edff'),cloud);
    hemi.intensity+=2.52*cloud;
    S.fog.color.lerp(col.set('#bacbd9'),cloud);
    PO.out.glow.value.multiplyScalar(1-cloud);
  }
  if(boreFill){
    // The white lining bounces LED light onto the gloves and basket.
    hemi.color.lerp(col.set('#e2edff'),boreFill);
    hemi.intensity+=(2.28-hemi.intensity)*boreFill;
    sun.intensity*=1-boreFill;
  }
  carLight.value=Math.max(t.n*1.6,r);
  lowSun.value=time===1?1-r:0;
}
let photographer;
function setTime(i){
  time=i;
  PO.cut();
  const recording=i===0&&gardenHash==='#pan18';
  if(recording&&!photographer){
    photographer=phoneShadow(ground);
    S.add(photographer);
  }
  if(photographer)photographer.visible=recording;
  // Late morning in the narrow garden between the hotel and the offices.
  // A higher sun clears the hotel's roof and reaches the fountain.
  const court=i===0&&D.office&&officeLook(location.hash);
  // Afternoon sunlight from the northwest clears the tall mall frontage
  // and falls across the open yard and the north-facing arcade.
  const yard=i===0&&D.oldYard&&(location.hash==='#busyard'||yardLook(location.hash));
  // Sun over the mall roof reaches the west-facing clock and the lane.
  const westClub=i===0&&D.waterClub&&location.hash==='#club';
  const poolDay=i===0&&D.waterClub&&clubLook(location.hash);
  const station=i===0&&(location.hash==='#terminal'||terminalLook(location.hash));
  const shops=i===0&&(location.hash==='#wonderland'||wonderlandLook(location.hash));
  const markets=i===0&&(location.hash==='#fuyi'||fuyiLook(location.hash));
  // Grazing light separates the paired rear walls from the tile apron.
  const thirdStreet=i===0&&D.kangyi&&(!schoolStop&&stopHash&&!inPhotos||location.hash==='#kangyi');
  const schoolLight=i===0&&D.yuzheng&&((schoolStop&&stopHash&&!inPhotos)||location.hash==='#yuzhengride');
  const lakeView=i===0&&D.hujing&&hujingLook(location.hash);
  const luyiDay=i===0&&gardenLook(gardenHash||(sitePreset&&location.hash));
  const schoolside=luyiDay&&fieldLight();
  // Low raking light along the eastern wall, as seen from the lane.
  const house=atGarden&&gardenHash!=='#garden'&&i===0;
  const clinicDay=i===0&&hospitalLook(location.hash);
  // Keep the U-shaped roof garden visible between the two tower wings.
  const roofDay=clinicDay&&location.hash==='#skycourt';
  const dormDay=i===0&&(location.hash==='#dorms'||location.hash==='#dormcourt');
  const gardenDay=i===0&&huoliLook(location.hash);
  const northWing=location.hash==='#northwing';
  const westDrive=location.hash==='#westdrive';
  const north=location.hash==='#wonderland2'||location.hash==='#hotelwalk';
  // Low sunlight catches the west faces reflected in the balcony photo.
  const photoSun=i===0&&(afternoon?{az:292,el:29}:gardenDaylight[gardenHash]??(
    stopHash==='#buses2022'?{az:280,el:53}:stopHash==='#laundry'?{az:75,el:56}:morningSun(location.hash)));
  const t=TIMES[i],a=(photoSun?photoSun.az:schoolLight?114:thirdStreet?49:lakeView?(location.hash==='#hujingwest'?201:71):markets?103:schoolside?283:house?66:luyiDay?135:roofDay?168:clinicDay?150:dormDay?111:gardenDay?(northWing?138:146):shops?(westDrive?234:150):station?(north?329:231):court?84:yard?282:westClub?246:poolDay?194:t.az)*Math.PI/180,
    e=(photoSun?photoSun.el:schoolLight?41:thirdStreet?47:lakeView?(location.hash==='#hujingwest'?49:36):markets?43:schoolside?31:house?33:luyiDay?49:roofDay?72:clinicDay?50:dormDay?61:gardenDay?(northWing?62:68):shops?(westDrive?64:50):station?(north?61:47):court?74:yard?56:westClub?61:poolDay?65:t.el)*Math.PI/180,storm=showerLight(i);
  sdir.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
  SU.sd.value.copy(sdir);
  SU.top.value.set(t.top);SU.hor.value.set(t.hor);SU.glow.value.set(t.glow);SU.cl.value.set(t.cl);
  SU.stormTop.value.set(storm.top);SU.stormHorizon.value.set(storm.horizon);SU.stormCloud.value.set(storm.cloud);
  SU.star.value=i===2?1:0;SU.cov.value=t.cov;SU.pk.value=PHOTO[i]?t.pk:0;
  SU.cirrus.value=+(i===0&&stopHash==='#laundry');
  // The filmed turn has a clear blue sky. Keep the existing dusk,
  // night and weather transitions available from the same camera.
  if(i===0&&(stopHash==='#laundry'||['#pan18','#portico','#no2','#garden','#terrace'].includes(gardenHash))){
    SU.pk.value=0;SU.cov.value=1;
    SU.top.value.set(SU.cirrus.value?'#0367df':gardenHash==='#garden'?'#0372f0':gardenHash==='#no2'?'#068ffa':'#2979ce');
    SU.hor.value.set(SU.cirrus.value?'#adf3ff':gardenHash==='#no2'?'#baeaff':'#a5d4fd');
    if(gardenHash==='#no2')SU.hor.value.b=1.64;
  }
  if(i===0&&(gardenHash==='#pan18'||gardenHash==='#portico')){
    SU.top.value.set('#1479fd');
    SU.hor.value.set('#a2d9ff');
    SU.hor.value.b=1.45;
    // The still exposes for the shaded entry. The sky above the roof
    // is considerably paler than in the moving view from the gate.
    if(gardenHash==='#portico'){
      SU.top.value.set('#35a7ff');
      SU.top.value.b=1.72;
      SU.hor.value.set('#afdcff');
      SU.hor.value.b=1.96;
    }
  }
  if(SU.cirrus.value){
    // Extra blue in the bright band close to the roof line survives
    // the final tone mapping while the upper sky retains its colour.
    SU.glow.value.multiplyScalar(.27);
    SU.hor.value.g=1.06;
    SU.hor.value.b=2.18;
  }
  const cloud=daylightCloud();
  if(cloud){
    SU.pk.value=0;SU.cov.value=.51;
    SU.top.value.lerp(col.set('#9ab1cb'),cloud);
    SU.hor.value.lerp(col.set('#d6dfea'),cloud);
    SU.cl.value.lerp(col.set('#c5d1de'),cloud);
    if(stopHash==='#lakeview'){
      SU.top.value.set('#a7c4e5');
      SU.hor.value.set('#dadfe2');
      SU.cl.value.set('#c4d2e1');
      SU.cov.value=.43;
    }
    if(stopHash==='#hedgewalk'){
      // The hedge walk looks into a very bright, cool overcast.
      SU.top.value.setRGB(1.34,1.21,1.72);
      SU.hor.value.setRGB(1.67,1.48,1.86);
      SU.cl.value.setRGB(1.15,1.01,1.48);
    }
    SU.glow.value.multiplyScalar(1-cloud);
  }
  SU.pt.value.set(t.pt);SU.pa.value=a;{const photo=PHOTO[Math.min(i,1)];if(SU.ph.value!==photo)SU.ph.value?.dispose();SU.ph.value=photo}
  W.roomLight.value=t.rl;
  PO.out.ex.value=t.exp;PO.out.hz.value=i===1?.0035:.0016;PO.out.aoK.value=i===2?.7:.95;
  for(const[m,k,day=0]of W.night)m.emissiveIntensity=day+(k-day)*t.n;
  lamps.h.emissiveIntensity=t.n*5;
  streetLights.setLevel(t.n);halos.setLevel(t.n);
  fuhua?.setLevel(t.n);
  for(const p of plights){p.visible=i===2;p.intensity=0}
  atmosphere();
  environment();
  sun.shadow.needsUpdate=true;
}
duskHook=t=>{if(t&&time>=1){SU.ph.value=t;if(time===1)SU.pk.value=TIMES[1].pk}};
function environment(){
  if(!PM)return;
  // Booting directly into a ride sets the same lighting twice. Bake only
  // when a destination actually changes the light, weather or sky texture.
  const key=[time,sdir.x,sdir.y,sdir.z,weather.enabled,stopHash,gardenHash,SU.ph.value?.id,SU.pk.value,SU.cov.value,daylightCloud()].join('/');
  if(key===envKey)return;
  const r=SU.rain.value,star=SU.star.value;
  SU.rain.value=Number(weather.enabled);
  // A star fills a whole texel of the probe and lands on glass as a blot.
  SU.star.value=0;
  env?.dispose();
  env=PM.fromScene(envS,0,.1,100);
  sealEnvironment(R,PM,env);
  S.environment=env.texture;
  envKey=key;
  SU.rain.value=r;SU.star.value=star;
}
function setRain(on){
  if(weather.enabled===!!on)return;
  weather.set(on);
  $('bRain').setAttribute('aria-pressed',String(weather.enabled));
  environment();
  if(on)audio();
}
// ---------- world
await step(62);W.makeMaterials({compact,tight:true});await step(68);const terrain=W.makeTerrain(compact);W.mats.terrain=terrain.material;const terrainGroup=terrainTiles(terrain);
S.add(terrainGroup);registerRidge(S,terrainGroup,terrain.geometry);
lowlandPlane(S,SU);
const districts=outerDistricts(S,SU);
await step(74);W.prepRoads();
const schoolRoad=xueyuanSite(W.roads[192])?W.roads[192]:null;
const {roadH,nearRoad,landing}=roadIndex(W.roads);
const springGuide=springMap(D.shan,ground);
// Use the same clearance check for marked bays, kerb cuts and parked cars.
const atYueStop=D.yue&&yueLoop(W.roads[20]);
const yueLift=(x,z)=>D.yue&&x> -1080&&x< -480&&z>490&&z<865?
  apartmentApproachLift(x,z,D.yue.sites,ground):0;
const atYihuCorner=yihuCorner(W.roads),westBend=atBend(D);
const onPrivateGround=t=>
  (D.tianhuPark&&parkClears(t))||
  (D.funingMart&&funingMartClear(t))||
  (D.yihuLink&&linkClear(t))||(D.yihuNorth&&northClear(t))||(D.yihuUtility&&utilityClear(t))||(D.yihuShops&&shopClear(t))||(D.yihuRise&&riseClear(t))||(D.yihuEast&&eastClear(t))||(D.yihuService&&serviceClear(t))||(atYihuCorner&&yihuVerge(t))||(westBend&&bendClear(t))||
  W.tunnel&&(jinshanVergeAt(t.x,t.z)||W.tunnel.motorway?.inside(t.x,t.z)||jinshanScreenAt(t.x,t.z,W.roads[188]))||
  (W.tunnel?.clear(t.x,t.z)&&!(t.k===3&&t.x>485&&t.z> -615))||
  blocksMetroBParking(t)||hedgeBlocked(t)||
  (D.jinfu&&jinfuBlocked(t))||
  (D.yuzheng&&(onWestCampus(t)||onYuzhengSports(t)))||
  (D.kangyi&&acrossKangyiEntry(t,W.roads))||
  (D.mingwang&&mingwangBlocked(t))||
  (D.eastWorks&&worksBlocked(t,W.inside))||
  (D.oldYard&&(yardApronBlocked(t)||yardLinkBlocked(t)))||
  (D.office&&(officeBlocked(t)||officeGardensBlocked(t)||officeLinkBlocked(t)))||
  (D.fuyi&&fuyiBlocked(t))||
  (D.academy&&(academyBlocked(t,D.academy.west)||academyPlazaBlocked(t)||rearLawnBlocked(t)||dormCourtBlocked(t)||dormBlocked(t)||rearWalkBlocked(t)))||
  (D.mingdu&&(mingduGateBlocked(t)||mingduBlocked(t)))||
  (D.banshan&&banshanBlocked(t))||(D.huoli2&&eastBlocked(t))||
  (D.crescent&&crescentBlocked(t))||(D.lakeside&&lakesideBlocked(t))||(D.yihuBend&&offYihuVerge(t))||
  (D.eastCourt&&(eastCourtBlocked(t)||upperClear(t)))||
  (D.vehicleYard&&vehicleYardBlocked(t))||(D.lakeStreet&&lakeStreetBlocked(t))||
  (D.hospitalNorth&&(hospitalBlocked(t)||southCourtBlocked(t)||hospitalWestBlocked(t)||junctionBlocked(t)))||
  (D.springLane&&springClear(t))||(D.breezeKerb&&vergeClear(t))||(D.clubKerb&&clubClear(t))||(D.yiyunCourt&&yiyunClear(t))||(D.xiaofengCourt&&benchClear(t))||
  (D.xiaofeng&&!t.xiaofengBay&&xiaofengBlocked(t))||(D.west&&westBlocked(t))||
  (D.estatesSchool&&estatesBlocked(t))||(D.cultureClub&&cultureClubBlocked(t))||
  (D.hilltop&&hilltopBlocked(t))||
  (D.yuxiu&&!t.springBay&&!(t.k===3&&D.springLane&&springLift(t.x,t.z))&&atYuxiu(t))||(D.mingjia&&(mingjiaBlocked(t)||yaofuBlocked(t,W.roads[567])))||
  (D.kangyiInfill&&atKangyiInfill(t))||(D.waterClub&&atWaterClub(t))||
  (D.fireStation&&atFireStation(t))||(D.serviceHall&&atServiceHall(t));
const occupiedByPost=obstructedParking(D.items);
const bays=(D.bays||[]).filter(([x,z,s])=>
  !(D.hospitalNorth&&wardBay(x,z))&&!duplicateBay(x,z)&&!occupiedByPost(x,z)&&!(D.kangyi&&(kangyiArcBay(x/10,z/10)||gateStall(x/10,z/10)))&&
  !onPrivateGround({x:x/10,z:z/10,k:4,s:s/100})&&
  !(D.equ&&equBlocked({x:x/10,z:z/10,k:4}))&&
  !(D.aqu&&aquBlocked({x:x/10,z:z/10,k:4}))&&
  !(D.bqu&&bquBlocked({x:x/10,z:z/10,k:4}))&&
  !(D.cqu&&cquBlocked({x:x/10,z:z/10,k:4}))&&
  !(D.hujing&&hujingBlocked({x:x/10,z:z/10,k:4}))&&
  !(D.shan&&shanBlocked({x:x/10,z:z/10,k:4,s:s/100},D.shan.sites))&&
  !(D.yue&&yueBlocked({x:x/10,z:z/10,k:4,s:s/100},D.yue.sites))&&
  !(D.haiqing&&haiqingBlocked({x:x/10,z:z/10,k:4,s:s/100}))&&
  !gardenBayBlocked(x/10,z/10)&&!qingyiBayBlocked(x/10,z/10,s/100)&&!blocksTravelLane(x/10,z/10,roadH,s/100));
if(D.hujing)bays.push(...hujingBays());
if(D.shan)bays.push(...shanBays());
W.makeRoads(bays,compact);
await step(80);
const laneSky=streetSky(compact);
if(compact){
  laneSky.add(outlines);
  // Both rows on 18th Street use the original models, including their
  // gates, fences, courts and balconies. Avoid a second shell through them.
  for(const t of outlines){
    if(t.street18||isVehicleShed(t,D))continue;
    W.tops.push(t);
  }
  outlines=null;
}else W.makeBuildings();
// Filled after the site models place their trees. The water reads the
// final positions on the first render, once the survey has been filtered.
const items=[];
W.makeWater(S,items);
const grounds=compact?compactGrounds(compactSite(S)):null;
// The two compact sites share one scan of the estate streets and footprints.
let compactEntry=compact&&D.banshan?lobbyIndex(D,W.roads,W):null;
const hillDoors=hillsideDoors(compactSite(S),compactEntry);
const secondPier=qingyiPier(compactSite(S),grounds);
const secondRow=secondPier&&westHomes(compactSite(S),grounds);
const luyi=grounds&&compactLuyi(grounds.blocks,W);
if(grounds){
  // The fitted campus models register only physical edges. In particular
  // the gallery roofs must not create an invisible wall across the path.
  for(const {p} of grounds.blocks)
    for(let i=0;i<p.length;i++)W.walls.push([...p[i],...p[(i+1)%p.length]]);
  compactBlocks(grounds.blocks,{...compactSite(S),luyi});
  luyiDoors(Array.from(luyi.houses.values(),plan=>({luyi:plan})),compactSite(S));
}
const lake=W.waters.find(w=>W.inside(w.o,300,600)),lakeLevel=lake?.y;
const bank=lake&&bankLimits(lake,W.roads[718]);
if(bank)lakeWalk(W,lakeLevel,bank);
parkWalk(W);
const walkItems=hedgeWalk(W);
if(secondPier)walkItems.push(...secondPier.trees);
if(secondRow)walkItems.push(...secondRow.trees);
await step(85);
if(compact)compactLandmarks(S,compactEntry);
else (await fullLandmarks).makeLandmarks(S);
compactEntry=null;
if(!compact)laneSky.add(W.tops);
const extraRoofs=W.tops.length;
const jinshanPlants=[];
if(W.tunnel){
  const site=compactSite(S);
  makeHongfuTunnel(site,W.tunnel,compact);
  jinshanBores(site,W.tunnel.motorway,compact);
  jinshanScreen(site,W.tunnel,compact);
  jinshanMerge(site,W.tunnel,compact);
  jinshanPlants.push(...jinshanVerge(site,W.tunnel,compact));
}
parkCanopy(W,compact);
const terminal=W.tops.find(t=>t.terminal);
if(schoolRoad)clippedHedges(W);
qiansePlaza(W);
if(D.hospitalNorth){hospitalAisle(compactSite(S));hospitalWalk(compactSite(S))}
if(atYueStop)yueStop(compactSite(S));
qianseMart({...compactSite(S),compact});
luyiGate(compactSite(S));
const tenthPlants=tenthGardens(compactSite(S),luyi?luyi.houses.values():W.tops.map(t=>t.luyi));
if(W.D.suitesSite)silverGarden(compactSite(S));
zhongyunVerge(compactSite(S));
diewuCorners(compactSite(S),compact);
walkItems.push(...diewuPalms(D));
if(D.cuiyiEast)cuiyiEast(compactSite(S),compact);
if(D.dquCourts){
  dquStreet(compactSite(S));
  nineteenthCorner(compactSite(S));
}
if(D.innerFuning)walkItems.push(...innerFuning(compactSite(S)));
if(D.funingGarden)walkItems.push(...funingGarden(compactSite(S)));
const newTrees=grounds?.hillPlants??[];
if(D.cuiyiWalk)for(const t of cuiyiWalk(compactSite(S),compact))
  (t.k===0?newTrees:walkItems).push(t);
if(D.luyiNine)walkItems.push(...firstStop(compactSite(S)));
if(D.luyiNine)walkItems.push(...luyiNine(compactSite(S),compact,luyi?luyi.houses.values():W.tops.map(t=>t.luyi)));
if(D.cuiyiSouth)walkItems.push(...cuiyiSouth(compactSite(S),compact));
walkItems.push(...cuiyiFifteen(compactSite(S),compact));
walkItems.push(...cuiyiSixteen(compactSite(S),compact));
walkItems.push(...cuiyiSeventeen(compactSite(S),compact));
if(!compact)qingyiDoorDetail(compactSite(S),W.tops);
const kangyiFront=kangyiStreets(compactSite(S),compact);
const wenxing=wenxingHotel(compactSite(S));
const showCourts=showrooms(compactSite(S));
const warehouseCourt=warehouseFronts(compactSite(S),compact);
const loadingYard=loadingFronts(compactSite(S),compact);
const westDeck=warehouseWest(compactSite(S),compact);
freightGate(compactSite(S),compact);
logisticsShed(compactSite(S),compact);
westCheckpoint(compactSite(S));
const {items:westParkItems,lift:westParkLift}=westPark(compactSite(S));
fuyinMart({...compactSite(S),compact});
fuyinWindow({...compactSite(S),compact});
if(D.funingMart)walkItems.push(...funingMart({...compactSite(S),compact}));
qingyiSixth(compactSite(S));
sixthCorner(compactSite(S));
if(D.eastArm)eastArmDrums(compactSite(S));
if(D.fuyiCourt)courtFurniture(compactSite(S));
if(D.kornvilleEntry){
  const site=compactSite(S);
  kornvilleGarden(site);
  kornvillePool(site);
  if(D.kornvilleEntry.innerCars)villaCourtGarden(site);
  if(D.kornvilleEntry.islandCars)islandGarden(site);
  if(D.fuyiVerge){
    villaRoots(site);
    thirdStreet(site);
    fifthStops(site);
    medianGap(site);
    fuyiNose(site);
    streetArrow(site,-497.08,557.8,5,'康怡','KANGYI');
  }
  northGarden(site);
  sideGate(site);
  if(D.kornvilleEntry.gardenBay){kornvilleTerrace(site);cornerGarden(site);boothRail(site)}
  if(W.roads[474]?.widths)laneGardens(site);
}
if(D.fuyiSchool)newTrees.push(...schoolFurniture(compactSite(S)));
if(D.qiWest){westGate(compactSite(S));turnFurniture(compactSite(S))}
if(D.qiJunction)junctionGate(compactSite(S));
if(D.qiEntry)entryBooth(compactSite(S));
if(D.qiTenth)northGate(compactSite(S));
if(D.qiTenth)hongfuKiosk(compactSite(S));
if(D.hupan)walkItems.push(...hupanSouth(compactSite(S)));
qifuCrossing(compactSite(S));
palmRow(compactSite(S));
if(D.avenuePalms)eightParking(compactSite(S));
qingyiPlay(compactSite(S));
gardenBed(compactSite(S),compact);
if(D.avenueApproach){
  const site=compactSite(S);
  avenueStreet(site,compact);
  avenueCircle(site);
  southAvenue(site);
  walkItems.push(...circleBays(site,compact));
}
if(D.lakeviewPassage)lakeviewPassage(compactSite(S),compact);
if(D.dquCourts)tianhuParking(W);
if(D.mingjia)mingjiaParking(W);
if(D.hujing)lakeviewEast(compactSite(S),compact);
if(D.hujing){
  const site=compactSite(S);
  shopForecourt(site);
  hujingShop(site);
  hujingShelter(site);
  walkItems.push(...southBays(site,compact));
}
// Full mode builds these with the apartment gardens in makeHujing.
const courtGreens=compact&&D.hujing?hujingCourtDetails(compactSite(S),true):null;
if(D.haiqingAnnex)walkItems.push(...haiqingAnnex(compactSite(S)));
if(D.haiqingCorner)walkItems.push(...haiqingCorner(compactSite(S)));
if(D.kangyiFirst)kangyiFirst(compactSite(S));
if(D.kangyi){
  const site=compactSite(S);
  kangyiPad(site);
  kangyiArc(site,compact);
  approachBays(site);
  kangyiIsland(site);
}
if(D.aqu){const env=compactSite(S);aquLawn(env);aquPassage(env)}
if(D.ridgeCourt)ridgeCourt(compactSite(S));
if(D.yue)yuemingAnnex(compactSite(S));
if(D.haiqing){
  haiqingHall(compactSite(S),compact);
  haiqingBank(W);
}
if(D.yihuBend)walkItems.push(...lakesideVerge(compactSite(S)));
if(westBend){
  yihuBendSite(compactSite(S),compact);
  walkItems.push(...bendGarden());
}
if(D.yihuService)walkItems.push(...yihuService(compactSite(S),compact));
const eastGarden=D.yihuEast?yihuEast(compactSite(S),compact):[];
if(D.yihuLink)eastGarden.push(...yihuLink(compactSite(S),compact));
if(D.yihuNorth)eastGarden.push(...yihuNorth(compactSite(S),compact));
if(D.yihuUtility)eastGarden.push(...yihuUtility(compactSite(S),compact));
const college=collegeCorner(compactSite(S));
const gardenEntry=collegeGates(compactSite(S));
const sixteenItems=gardenEntry?sixteenApproach(compactSite(S)):[];
const atSchoolVerge=schoolVerge(W.roads);
if(atSchoolVerge){
  const site=compactSite(S);
  eastGarden.push(...academyFront(site),...schoolNotices(site));
}
const atDormGate=D.academy&&dormFront(W.roads);
if(atDormGate)eastGarden.push(...dormGate(compactSite(S)));
const atShade=D.equ&&southRow(W.roads);
if(D.qiBays){
  const site=compactSite(S);
  qiCorner(site);
  tenthHydrant(site);
}
if(atShade)eastGarden.push(...shadeGarden(compactSite(S)));
const collegeItems=collegeVerges(compactSite(S));
eastGarden.push(...collegeItems);
const atCuihu=D.equ&&cuihuFit(W.roads);
if(atCuihu)eastGarden.push(...cuihuGates(compactSite(S)));
if(D.springLane)springStreet(compactSite(S));
if(D.breezeKerb)eastGarden.push(...breezeStreet(compactSite(S)));
if(D.clubKerb)eastGarden.push(...clubStreet(compactSite(S)));
if(D.tianhuPark){
  const site=compactSite(S);
  eastGarden.push(...parkVerge(site),...westCourt(site),...northBank(site),...northPaths(site));
}
if(D.yiyunCourt)eastGarden.push(...yiyunStreet(compactSite(S)));
if(D.xiaofengCourt)eastGarden.push(...xiaofengStreet(compactSite(S)));
if(D.yihuShops)eastGarden.push(...yihuShops(compactSite(S),compact));
if(D.yihuRise)eastGarden.push(...yihuRise(compactSite(S),compact));
if(D.palmWalk)eastGarden.push(...palmMouth(compactSite(S)));
if(D.bridgeWalk)eastGarden.push(...bridgeMouth(compactSite(S)));
if(D.eastLane)eastGarden.push(...eastMouth(compactSite(S)));
if(D.haiqingSixth)eastGarden.push(...sixthMouth(compactSite(S)));
if(D.channelBays)eastGarden.push(...channelGarden(compactSite(S)));
if(D.eastGardenBays)eastGarden.push(...roundGarden(compactSite(S)));
if(D.waveCourt)waveEnds(compactSite(S),compact);
if(D.poolWalk)poolMouths(compactSite(S));
if(D.gardenStalls)gardenLamps(compactSite(S));
if(D.bendCourt)eastGarden.push(...haiqingBendGarden(compactSite(S)));
if(D.twin)eastGarden.push(...twinGarden(compactSite(S),compact));
if(D.orchard)eastGarden.push(...orchardGarden(compactSite(S),compact));
if(D.haiqingUpper)eastGarden.push(...upperGarden(compactSite(S),compact));
if(D.haiqingWestBays)haiqingWestDrive(compactSite(S),compact);
W.tops.push(...amenityRoofs(W));
laneSky.add(W.tops,extraRoofs);
PO.setStreetSky(laneSky.finish());
courtEntrance(compactSite(S));
gardenWall(compactSite(S));
const playPlants=playTerrace(compactSite(S));
playPlants.push(...sunGarden(compactSite(S)));
if(atShade)playPlants.push(...cascadeGarden(compactSite(S)),...gardenCrossings(compactSite(S)));
luyiVerge(W,compact);
const strips=speedHumps(W.roads,roadH,CROSS),lift=humpField(strips);
for(const strip of strips)drawHump(strip,undefined,compact);
const mall=W.tops.find(t=>t.mall);
if(mall&&D.waterClub)walkItems.push(...clubBridgeWalk(compactSite(S)));
if(mall)walkItems.push(...westArcade(compactSite(S),mall.top));
if(mall)readerCourt(compactSite(S));
freezeStatic();
performance.mark('L-marks');W.flush(S);await step(90);
// ---------- hashes for collision and lookup
if(mall){openWonderCourt(W.walls);openWest(W.walls)}
const wallH=spatialHash(12),thingH=spatialHash(8);
for(const w of W.walls)indexWall(wallH,w);
const hospitalDatum=D.hospitalNorth&&W.tops.find(t=>t.name==='二号楼'&&t.podium===6)?.lo;
const poolWingBase=D.academy&&W.tops.find(t=>t.academy===5778)?.lo;
const poolStandBase=poolWingBase&&ground(359,-236)+.125;
const recreationBase=D.academy&&W.tops.find(t=>t.academy===5774)?.lo;
// Use the rendered paving and ramps underfoot.
// Only the mapped footbridge spans are hard surfaces over the pools.
const formerApron=(x,z)=>D.oldYard&&x>=239&&x<=396&&z>=-997&&z<=-891&&yardApronBlocked({x,z,k:0});
const yardLift=(x,z)=>D.warehouse?Math.max(warehouseLift(x,z,warehouseCourt),
  warehouseWestLift(x,z,westDeck),freightLift(x,z),loadingLift(x,z,loadingYard)):0;
const medianPaving=(x,z)=>W.tunnel&&x>=477.5&&x<=580&&z> -607&&z< -599.25;
const fuhuaLift=fuhuaWalk(W);
const villaPath=D.hupan?hupanPathFloor(D.hupan.sites,W.roads,ground):()=>undefined;
const parkingBase=D.tianhuPark?parkingGround(ground):ground;
const parkingBed=D.clubKerb?lotGround(parkingBase):parkingBase;
const tyreBed=D.yiyunCourt?yiyunBed(parkingBed):parkingBed;
const lakePath=(x,z)=>{
  const west=x< -100,east=x>80,south=z>60,north=z<120;
  if(x> -220&&x<0&&(D.avenuePalms&&eightLift(x,z)>0||D.avenueApproach&&(southAvenueLift(x,z)>0||insideBeds(x,z)||circleWalk(x,z)>0||circleLift(x,z)>0)||D.avenuePalms&&(gardenPlayLift(x,z)>0||x< -166.9&&palmRowLift(x,z)>0)))return true;
  if(west&&D.zhongfu&&zhongfuApron(x,z))return true;
  if(D.waterClub&&x>560&&x<820&&z> -880&&z< -680&&atClubWalk(x,z))return true;
  if(mall&&x>160&&x<640&&z> -960&&z< -540&&(bridgeApproach(x,z)||readerDrive(x,z)||westCourtLift(x,z)>0||wonderEastLift(x,z)>0))return true;
  if(east&&(
    D.banshan&&x>=1094&&z>=220&&(banshanLift(x,z,W.ground)>0||hillsideLift(hillDoors,x,z,W.ground)>0)||
    D.dquCourts&&x>800&&z> -140&&z<280&&tianhuBayLift(x,z)>0||
    D.mingjia&&x>=893&&z< -503&&(mingjiaBayLift(x,z)>0||mingjiaLift(x,z,W.ground)>0)||
    D.tianhuPark&&x>1150&&(onDrive(x,z)||arbourFloor(x,z,ground)!=null||tianhuParkingLift(x,z,ground)>0)||
    D.funingMart&&x>1060&&funingPave(x,z)||
    D.eastCourt&&x>620&&z>520&&(upperApron(x,z)||eastCourtLift(x,z,ground)>0)||
    D.aqu&&x>580&&z<0&&(lawnLift(x,z)>0||aquPassageLift(x,z)>0)||
    D.ridgeCourt&&x>600&&x<880&&z>140&&z<360&&ridgeLift(x,z)>0
  ))return true;
  if(D.hujing&&x> -160&&x<180&&z>60&&z<920&&(southBayLift(x,z)>0||courtHeight(x,z)>0||shopPaving(x,z)>0))return true;
  if(west&&south&&(
    D.kangyi&&x> -860&&(gateApron(x,z)||kangyiArcLift(x,z)>0||padLift(x,z,W.ground)>0)||
    D.kornvilleEntry?.islandCars&&islandLift(x,z)>0||D.kornvilleEntry?.innerCars&&villaCourtLift(x,z)>0||D.kornvilleEntry&&sideGateLift(x,z)>0||
    D.fuyiCourt&&fuyiCourtLift(x,z)>0||D.fuyiSchool&&schoolLift(x,z)>0||
    D.springLane&&springLift(x,z)>0||D.breezeKerb&&loopLift(x,z)>0||D.clubKerb&&clubLift(x,z)>0||
    D.yiyunCourt&&yiyunLift(x,z)>0||D.xiaofengCourt&&benchLift(x,z)>0
  ))return true;
  if(x> -560&&x< -80&&z> -620&&z<180&&(
    D.qiTurn&&qiTurnLift(x,z)>0||D.qiTenth&&qiTenthLift(x,z)>0||D.eastArm&&eastArmLift(x,z)>0||
    D.qiNorth&&(qingyiPassage(x,z)||lowPad(x,z)||qiNorthLift(x,z)>0)||D.qiRim&&rimLift(x,z)>0||
    D.qiWest&&(qiWestLift(x,z)>0||turnLift(x,z)>0||parallelLift(x,z)>0)||D.qiSecond&&secondLift(x,z)>0||
    D.qiCircle&&qiCircleBay(x,z)||D.qiVerge&&vergeBay(x,z)||D.qiJunction&&junctionLift(x,z)>0||
    D.qiEntry&&(entryApron(x,z)||entryBay(x,z))||D.qiBays&&qiBay(x,z)||
    secondPier&&pierWalk(x,z)>0||secondRow&&secondRow.lift(x,z)>0
  ))return true;
  if(x> -1000&&x< -480&&z>40&&z<440&&(
    D.palmWalk&&palmLift(x,z)>0||D.bridgeWalk&&channelApproachLift(x,z)>0||D.haiqingCorner&&haiqingCornerLift(x,z)>0||
    D.eastLane&&eastApronLift(x,z)>0||D.haiqingAnnex&&annexLift(x,z)>0||D.channelBays&&channelGround(x,z,.19)||
    D.eastGardenBays&&gardenPaving(x,z)||D.haiqingWalk&&passageFloor(x,z)
  ))return true;
  if(D.hospitalNorth&&x> -520&&x< -140&&z< -540&&(aisleLift(x,z)>0||wardLift(x,z)>0))return true;
  if(D.luyiNine&&x> -200&&x<180&&north&&firstStopLift(x,z)>0)return true;
  if(atShade&&x>100&&x<560&&z>60&&z<420&&shadeLift(x,z)>0)return true;
  if(east&&south&&(
    D.shoreCourt&&shoreCourtLift(x,z,W.ground)>0||
    D.yihuLink&&(linkLift(x,z)>0||onGarage(x,z))||
    westBend&&bendLift(x,z)>0||
    villaPath(x,z)!=null||lakePaving(x,z)||northPaving(x,z)||fountainPaving(x,z)||onPier(x,z)||onLakePlaza(x,z)||lookoutFloor(x,z)!=null
  ))return true;
  return false;
};
const exitAFloor=(x,z)=>x>970&&x<1020&&z> -1005&&z< -958
  ?metroAHeight(x,z,ground,W.metroSite?.portals?.[0]):undefined;
const gardenRamp=gardenApproaches(rowGardens,W.roadGap);
const dquLift=compact?compactDquLift:blocksDquPath.lift;
const surf=(x,z)=>{
  const ramp=gardenRamp(x,z);
  if(ramp)return ground(x,z)+ramp;
  if(D.qiNorthGate&&x> -195&&x< -192){const h=hongfuLift(x,z);if(h)return ground(x,z)+h}
  if(D.mingwang&&x>540&&x<920&&z> -920&&z< -560){const y=mingwangFloor(x,z,ground);if(y!=null)return y}
  if(x>944&&x<1020&&z> -1005&&z< -882){
    const exitA=exitAFloor(x,z);
    if(exitA!=null)return exitA;
    if(x<1003&&z> -926){
      const h=metroCHeight(x,z,ground,W.metroSite?.portals?.[2]);
      if(h!=null)return h;
    }
  }
  if(D.funingMart&&x>1060&&z> -40&&z<160){const h=funingMartLift(x,z,ground);if(h)return ground(x,z)+h}
  if(x> -560&&x< -100&&z> -640&&z<160){
    if(secondPier){const h=pierWalk(x,z);if(h)return ground(x,z)+h}
    if(secondRow){const h=secondRow.lift(x,z);if(h)return ground(x,z)+h}
  }
  // The parking entry and school turning head replace the raised kerb.
  if(atYueStop&&x< -720&&z> -40&&z<760){
    const h=boardingLift(x,z);if(h)return ground(x,z)+h;
    if(yueParking(x,z)||yueThroat(x,z))return ground(x,z)+.126;
  }
  if(x>344&&x<368&&z>912&&z<918&&pairRampFloor){const y=pairRampFloor(x,z);if(y!=null)return y}
  if(D.yihuEast&&x>340&&x<660&&z>820&&z<980&&eastLift(x,z))return ground(x,z)+.12;
  if(x< -120&&z>20){
    if(D.fuyiCourt){const h=fuyiCourtLift(x,z);if(h)return ground(x,z)+h}
    if(D.kornvilleEntry?.islandCars){const h=islandLift(x,z);if(h)return ground(x,z)+h}
    if(D.kornvilleEntry?.innerCars){const h=villaCourtLift(x,z);if(h)return ground(x,z)+h}
    if(D.kornvilleEntry){const h=sideGateLift(x,z);if(h)return ground(x,z)+h}
    if(D.fuyiSchool){const h=schoolLift(x,z);if(h)return ground(x,z)+h}
  }
  if(x> -560&&x< -100&&z> -640&&z<160){
    if(D.eastArm){const h=eastArmLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiTenth){const h=qiTenthLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiTurn){const h=qiTurnLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiNorth){const h=qiNorthLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiRim){const h=rimLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiWest){const h=qiWestLift(x,z)||turnLift(x,z)||parallelLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiSecond){const h=secondLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiNorth&&qingyiPassage(x,z)&&W.roadGap(x,z)>.2)return ground(x,z)+.088;
    if(qingyiPadStreet(W.roads,x,z))return ground(x,z)+.055;
    if(D.qiNorth&&lowPad(x,z))return ground(x,z)+.056;
    if(D.qiCircle&&qiCircleBay(x,z))return ground(x,z)+.143;
    if(D.qiVerge&&vergeBay(x,z)||D.qiBays&&qiBay(x,z)||D.qiEntry&&entryBay(x,z))return ground(x,z)+.146;
    if(D.qiJunction){const h=junctionLift(x,z);if(h)return ground(x,z)+h}
    if(D.qiEntry&&entryApron(x,z))return ground(x,z)+.13;
  }
  if(x>80&&x<560&&z> -480&&z<420){
    if(atShade){const h=shadeLift(x,z);if(h)return ground(x,z)+h}
    if(atDormGate){const h=dormGateLift(x,z);if(h)return ground(x,z)+Math.max(h,martGround(x,z,ground))}
    if(atSchoolVerge&&schoolParking(x,z))return ground(x,z)+.143;
    if(atSchoolVerge&&D.academy&&noticeApron(x,z))return ground(x,z)+W.roadY(5)+.11;
    if(gardenEntry&&collegeApron(x,z))return ground(x,z)+.148;
    if(college&&collegePad(x,z))return ground(x,z)+.103;
  }
  if(x< -460&&z>60){
    if(D.springLane){const h=springLift(x,z);if(h)return ground(x,z)+h}
    if(D.breezeKerb){const h=loopLift(x,z);if(h)return ground(x,z)+h}
    if(D.clubKerb){const h=clubLift(x,z);if(h)return parkingBed(x,z)+h}
    if(D.yiyunCourt){const h=yiyunLift(x,z);if(h)return ground(x,z)+h}
    if(D.xiaofengCourt&&benchLift(x,z))return ground(x,z)+.171;
  }
  if(D.tianhuPark&&x>1150&&z>140&&z<520){
    const h=tianhuParkingLift(x,z,ground);if(h)return parkingBed(x,z)+h;
    const y=driveFloor(x,z,ground)??arbourFloor(x,z,ground);
    if(y!=null)return y;
  }
  if(x>60&&x<860&&z>600&&z<1020){
    if(D.yihuLink){
      const y=garageFloor(x,z,ground);
      if(y!=null)return y;
      const h=linkLift(x,z);if(h)return ground(x,z)+h;
    }
    if(D.yihuNorth){const h=northLift(x,z);if(h)return ground(x,z)+h}
    if(D.yihuUtility){const h=utilityLift(x,z);if(h)return ground(x,z)+h}
    if(D.yihuShops){const h=shopLift(x,z);if(h)return ground(x,z)+h}
    if(D.yihuRise){const h=riseLift(x,z);if(h)return ground(x,z)+h}
    if(D.yihuService&&serviceLift(x,z))return ground(x,z)+.12;
    if(westBend){const h=bendLift(x,z);if(h)return ground(x,z)+h}
    if(D.yihuBend&&sideLot(x,z))return ground(x,z)+.153;
  }
  if(x> -1000&&x< -480&&z>40&&z<440){
    if(D.eastLane){const a=eastApronLift(x,z);if(a)return ground(x,z)+a}
    if(D.haiqingCorner){const a=haiqingCornerLift(x,z);if(a)return ground(x,z)+a}
    if(D.orchard){const a=orchardLift(x,z);if(a)return ground(x,z)+a}
    if(D.haiqingUpper){const a=upperLift(x,z);if(a)return ground(x,z)+a}
    if(D.haiqingAnnex){const a=annexLift(x,z);if(a)return ground(x,z)+a}
    if(D.channelBays){const y=porticoHeight(x,z,ground);if(y!=null)return y}
    if(D.eastGardenBays&&gardenPaving(x,z))return ground(x,z)+.146;
    if(D.waveCourt&&waveLift(x,z,W.roads[469]))return ground(x,z)+.136;
    if(D.poolWalk&&poolLift(x,z))return ground(x,z)+.136;
    if(D.gardenStalls&&x> -787&&x< -774){const h=gardenLift(x,z);if(h)return ground(x,z)+h}
    if(D.haiqingWalk&&passageFloor(x,z))return ground(x,z)+.084;
    if(D.haiqing){const h=hallLift(x,z,ground)||gardenEntryLift(x,z,D.haiqing.sites,ground);if(h)return ground(x,z)+h}
    // Give the four sloping entrances priority over their overlapping shoulders.
    if(D.bendCourt){const h=haiqingBendLift(x,z);if(h)return ground(x,z)+h}
    if(D.twin){const a=twinLift(x,z);if(a)return ground(x,z)+a}
    if(D.palmWalk){const h=palmLift(x,z);if(h)return ground(x,z)+h}
    if(D.bridgeWalk){const h=channelApproachLift(x,z);if(h)return ground(x,z)+h}
  }
  if(D.aqu&&D.bqu&&x>540&&x<920&&z> -420&&z<140&&sixthLanding(x,z))return ground(x,z)+.19;
  if(x>920&&z> -520&&z<140){
    if(D.innerFuning){const h=innerLift(x,z);if(h)return ground(x,z)+h}
    if(D.funingGarden){const h=funingGardenLift(x,z);if(h)return ground(x,z)+h}
  }
  if(x> -200&&x<180&&z> -620&&z<160){
    if(D.cuiyiWalk){const h=cuiyiWalkLift(x,z,D.cuiyiStop);if(h)return ground(x,z)+h}
    if(D.luyiNine){const h=firstStopLift(x,z)||nineLift(x,z);if(h)return ground(x,z)+h}
    if(D.cuiyiSouth){const h=cuiyiSouthLift(x,z);if(h)return ground(x,z)+h}
    const streetLift=fifteenLift(x,z)||sixteenLift(x,z)||seventeenLift(x,z)||tenthLift(x,z);if(streetLift)return ground(x,z)+streetLift;
    if(D.cuiyiEast){const h=cuiyiEastLift(x,z);if(h)return ground(x,z)+h}
  }
  if(D.lakeviewPassage&&x>80&&x<280&&z>430&&z<900){const h=passageLift(x,z);if(h)return ground(x,z)+h}
  if(x> -260&&x< -60){
    if(D.avenuePalms){const h=eightLift(x,z)||palmRowLift(x,z)||gardenPlayLift(x,z);if(h)return ground(x,z)+h}
    if(D.qifuTurn){const h=crossingLift(x,z);if(h)return ground(x,z)+h}
    if(D.avenueApproach){const h=southAvenueLift(x,z)||avenueLift(x,z)||circleWalk(x,z)||circleLift(x,z);if(h)return ground(x,z)+h}
  }
  if(kangyiFront&&x> -500&&x< -140&&z>400&&z<900&&kangyiParkingCut(x,z))return ground(x,z)+.138;
  if(D.fireStation&&x> -560&&x< -360&&z>800&&z<960){
    const lift=streetEdgeLift(x,z);
    if(lift)return ground(x,z)+lift;
  }
  if(D.breeze&&x< -840&&z>180&&z<620){
    const pad=cornerLift(x,z);
    if(pad)return ground(x,z)+pad;
  }
  if(D.yuxiu&&x>=-1114.5&&x<=-1111&&z>=98&&z<=108)return ground(x,z)+.105;
  if(D.yuxian&&x>920&&z>100&&z<400){
    const lift=funingLift(x,z);
    if(lift)return ground(x,z)+lift;
  }
  if(x>80&&x<300&&z>260&&z<920){
    const villa=villaPath(x,z);
    if(villa!=null)return villa;
  }
  if(x>200&&x<680&&z>320&&z<960){
    if(lake&&sandCourt(x,z))return ground(x,z)+(courtEntryLift(x,z)||.06);
    if(lake&&fountainPaving(x,z))return ground(x,z)+.06;
    if(atYihuCorner){
      const h=yihuBrickLift(x,z);
      if(h)return ground(x,z)+h;
    }
    if(lake&&northPaving(x,z))return northFloor(x,z,ground,lakeLevel);
    if(lake&&x>541&&x<564&&z>689&&z<712){
      const floor=lookoutFloor(x,z);
      if(floor!=null)return floor;
    }
    if(lake){
      const h=pierHeight(x,z);
      if(h!=null)return lakeLevel+h;
    }
    if(lake&&onLakePlaza(x,z))return ground(x,z)+lakePlazaLift(x,z,ground,lakeLevel);
  }
  if(x> -220&&x< -60&&z> -660&&z< -460){
    const circle=gateCircle(x,z);
    if(circle)return ground(x,z)+circle;
  }
  if(mall&&x>160&&x<640&&z> -980&&z< -540){
    const queue=readerDrive(x,z)?.124:coachLane(x,z)?.11:foodLane(x,z)?.098:0;
    const h=queue||bridgeApproach(x,z)||wonderCourtLift(x,z)||westCourtLift(x,z)||wonderEastLift(x,z);
    if(h)return ground(x,z)+h;
  }
  if(x> -240&&x<640&&z> -660&&z< -460&&medianPaving(x,z))return ground(x,z)+.165;
  if(W.fuhuaJunction&&x>520&&x<720&&z> -980&&z< -740){
    if(inJunction(x,z))return ground(x,z)+junctionLevel(z,x);
    const h=fuhuaSurface(x,z,W.roadY(6));
    if(h!=null)return ground(x,z)+h;
  }
  if(D.hujing&&x>=-98&&x< -48&&z>=113&&z<=145){
    const h=lakeviewShopLift(x,z,ground)||shopPaving(x,z);
    if(h)return ground(x,z)+h;
  }
  if(D.ridgeCourt&&x>600&&x<880&&z>140&&z<360){const h=ridgeLift(x,z);if(h)return ground(x,z)+h}
  if(D.dquCourts&&x>800&&x<1420&&z> -140&&z<280){const h=pebbleLift(x,z)||tianhuBayLift(x,z);if(h)return ground(x,z)+h}
  if(D.mingjia&&x>840&&x<1060&&z> -660&&z< -440){const h=mingjiaBayLift(x,z);if(h)return ground(x,z)+h}
  if(D.hujing&&x> -140&&x<160&&z>780&&z<920){const h=southBayLift(x,z);if(h)return ground(x,z)+h}
  if(D.kangyi&&x> -860&&x< -120&&z>80&&z<900){const h=gateForecourt(x,z)?.14:gateApron(x,z)?.137:kangyiArcLift(x,z)||padLift(x,z,ground);if(h)return ground(x,z)+h}
  if(D.shoreCourt&&x>120&&x<1560&&z>160&&z<980){const h=shoreCourtLift(x,z,ground);if(h)return ground(x,z)+h}
  if(bank&&x>200&&x<640&&z>340&&z<960){
    if(lakePaving(x,z))return lakeFloor(x,z,ground,lakeLevel);
    if(x>250&&x<310&&z>=701&&z<800){
      const [a,b]=bank.get(Math.floor(z));
      if(x>a&&x<b)return bankFloor(x,z,ground,lakeLevel)+.022;
    }
  }
  if(D.west&&x< -760&&z> -140&&z<120){
    if(westYardMouth(x,z))return ground(x,z)+westYardHeight(x,z);
    if(onWestGate(x,z))return ground(x,z)+westGateHeight;
  }
  if(x>70&&x<220&&z> -620&&z<120){
    const play=playFloor(x,z)??(atShade?sunFloor(x,z)??cascadeFloor(x,z)??gardenSteps(x,z,ground):undefined);
    if(play!=null)return play;
    const mart=martFloor(x,z,ground);
    if(mart!=null)return mart;
    if(parkPaving(x,z))return ground(x,z)+parkLift(x,z);
    if(inQiansePlaza(x,z))return ground(x,z)+.098;
  }else if(atShade&&x>100&&x<560&&z>60&&z<420){
    const play=sunFloor(x,z)??cascadeFloor(x,z)??gardenSteps(x,z,ground);
    if(play!=null)return play;
  }
  if(x> -210&&x< -70&&z> -600&&z< -480&&onGateApron(x,z))return ground(x,z)+gateSurface;
  let best=roadLift(roadH,x,z,W.roadY);
  const bump=v=>{if(v>best)best=v};
  if(x>0){
    if(z<0){
      if(x>160&&x<240&&z> -560&&z< -300)bump(luyiVergeLift(x,z));
      if(x>150&&x<240&&z> -600&&z< -440)bump(gardenNorthLift(x,z));
      if(x>200&&x<600&&z> -920&&z< -580)bump(foodApronLift(x,z));
      if(x>500&&x<1200&&z> -1000)bump(fuhuaLift(x,z));
      if(x>880&&x<1000&&z> -1050&&z< -940)bump(wenxingLift(x,z,ground,wenxing));
      if(x>1140&&x<1320&&z> -860&&z< -720)bump(showroomLift(x,z,showCourts));
      if(x>160&&x<1360&&z> -720&&z< -400)bump(yardLift(x,z));
      if(x<360&&z> -600&&z< -420)bump(hedgeLift(x,z));
      if(x>200&&x<440&&z> -1040&&z< -860&&formerApron(x,z))bump(.085);
      if(D.academy&&x>200&&x<460&&z> -620){
        bump(schoolGarageLift(x,z,ground));
        bump(academyLift(x,z,ground,recreationBase,poolWingBase,D.academy.west));
        if(!compact)bump(fieldPathLift(x,z));
        bump(dormLift(x,z,ground));bump(dormCourtLift(x,z));bump(rearWalkLift(x,z));bump(kindergartenLift(x,z));
      }
      if(D.vehicleYard&&x>30&&x<240&&z> -960&&z< -810)bump(vehicleYardLift(x,z,W.ground));
      if(D.cultureClub&&x>540&&x<780&&z> -520&&z< -260)bump(cultureClubLift(x,z,W.ground));
      if(D.mingjia&&x>850&&x<1060&&z> -660&&z< -440)bump(mingjiaLift(x,z,W.ground));
      if(D.waterClub&&x>580&&x<820&&z> -880&&z< -680)bump(waterClubLift(x,z));
      if(D.office&&x>600&&x<760&&z> -1020&&z< -890)bump(officeApronLift(x,z));
      if(D.huoli2&&x>120&&x<260&&z> -790&&z< -580)bump(eastGateLift(x,z,W.ground));
      if(D.huoli&&x> -140&&x<200&&z> -860&&z< -580){bump(gateLift(x,z));bump(huoliLift(x,z,W.ground))}
      if(D.aqu&&x>600&&x<1180&&z> -590){
        bump(lawnLift(x,z)||aquPassageLift(x,z));
        if(x>619&&x<1164&&z> -580&&z< -43)bump(aquLift(x,z,D.aqu.sites,ground));
      }
      if(D.bqu&&x>607&&x<852&&z> -373)bump(bquLift(x,z,D.bqu.sites,ground));
      if(D.cqu&&x>418&&x<600&&z> -575)bump(cquLift(x,z,D.cqu.sites,ground));
      if(dquLift&&x>850&&x<1380&&z> -85)bump(dquLift(x,z,W.inside));
    }else{
      if(x>500&&x<1200&&z<300)bump(fuhuaLift(x,z));
      if(D.yuxian&&x>1080&&z>140&&z<260)bump(funingLip(x,z));
      if(D.aqu&&D.bqu&&x>700&&x<780&&z>70&&z<165)bump(nineteenthLift(x,z));
      if(D.academy&&x>200&&x<460&&z<120){
        bump(schoolGarageLift(x,z,ground));
        bump(academyLift(x,z,ground,recreationBase,poolWingBase,D.academy.west));
        bump(dormLift(x,z,ground));bump(dormCourtLift(x,z));bump(rearWalkLift(x,z));bump(kindergartenLift(x,z));
      }
      if(D.banshan&&x>1060&&x<1280&&z>190&&z<460){bump(banshanLift(x,z,W.ground));bump(hillsideLift(hillDoors,x,z,W.ground))}
      if(D.lakeside&&x>640&&x<780&&z>640&&z<760)bump(lakesideLift(x,z));
      if(D.eastCourt&&x>660&&x<860&&z>580&&z<760)bump(upperApron(x,z)?.116:eastCourtLift(x,z,W.ground));
      if(x>360&&x<440&&z>20&&z<100)bump(martGround(x,z,W.ground));
      if(shoreGround&&((x>115&&x<710&&z>760&&z<946)||(x>1244&&x<1486&&z>195&&z<450)))bump(shoreGround.lift(x,z));
      if(equGround&&x>120&&x<550&&z>90&&z<369)bump(equGround.lift(x,z));
      if(dquLift&&x>850&&x<1380&&z<230)bump(dquLift(x,z,W.inside));
      if(D.bqu&&x>607&&x<852&&z<85)bump(bquLift(x,z,D.bqu.sites,ground));
      if(D.cqu&&x>418&&x<600&&z<298)bump(cquLift(x,z,D.cqu.sites,ground));
      if(D.hujing&&x<112&&z>97&&z<846)bump(courtHeight(x,z)||hujingLift(x,z,D.hujing.sites,ground));
    }
  }else{
    if(z<0){
      if(x> -120&&z> -600&&z< -420)bump(hedgeLift(x,z));
      if(D.fuyi&&x> -760&&x< -200&&z> -800)bump(fuyiLift(x,z));
      if(D.yuzheng&&x< -1160&&z> -260){bump(yuzhengWalkLift(x,z,ground));bump(yuzhengGateLift(x,z,ground,westCampus))}
      if(D.shan&&x< -1080&&z> -100)bump(shanLift(x,z,D.shan.sites,ground));
      if(hospitalDatum&&x> -520&&x< -160&&z> -860&&z< -540){
        bump(wardLift(x,z));bump(aisleLift(x,z));bump(courtLift(x,z));
        bump(southCourtLift(x,z,W.ground));bump(hospitalSteps(x,z,W.ground,hospitalDatum));bump(hospitalWestLift(x,z,W.ground));
      }
      if(D.west&&x> -1140&&x< -740&&z> -140)bump(westLift(x,z,W.ground));
      if(x> -1060&&x< -600&&z> -620)bump(westParkLift(x,z));
      if(D.estatesSchool&&x> -820&&x< -480&&z> -150)bump(estatesLift(x,z,W.ground));
      if(D.mingdu&&x> -860&&x< -480&&z> -440&&z< -110){bump(mingduGateLift(x,z));bump(mingduLift(x,z,W.ground))}
      if(D.huoli&&x> -140&&z> -860&&z< -580){bump(gateLift(x,z));bump(huoliLift(x,z,W.ground))}
    }else{
      if(D.fuyi&&x> -760&&x< -200&&z<340)bump(fuyiLift(x,z));
      if(x< -520&&z<860)bump(yueLift(x,z));
      if(D.shan&&x< -1080&&z<440)bump(shanLift(x,z,D.shan.sites,ground));
      if(D.crescent&&x> -1140&&x< -340&&z>400&&z<760)bump(crescentLift(x,z,W.ground));
      if(x> -660&&x< -380&&z>580&&z<760&&formerApron(x,z))bump(.085);
      if(D.lakeStreet&&x> -240&&x< -140&&z>820&&z<940)bump(lakeStreetLift(x,z,W.ground));
      if(D.xiaofeng&&x> -700&&x< -500&&z>820&&z<1060)bump(xiaofengLift(x,z,W.ground));
      if(D.west&&x> -1140&&x< -740&&z<110)bump(westLift(x,z,W.ground));
      if(x> -1060&&x< -600&&z<140)bump(westParkLift(x,z));
      if(D.estatesSchool&&x> -820&&x< -480&&z<100)bump(estatesLift(x,z,W.ground));
      if(D.hilltop&&x> -1040&&x< -910&&z<150)bump(hilltopLift(x,z,W.ground));
      if(D.yuxiu&&x> -1140&&x< -910&&z>70&&z<250)bump(yuxiuLift(x,z,W.ground));
      if(x> -470&&x< -150&&z>450&&z<850)bump(kangyiStreetLift(x,z,kangyiFront));
      if(D.kangyiInfill&&x> -500&&x< -140&&z>500&&z<860)bump(kangyiInfillLift(x,z,W.ground));
      if(D.fireStation&&x> -490&&x< -400&&z>840&&z<940)bump(fireStationLift(x,z,W.ground));
      if(D.serviceHall&&x> -420&&x< -340&&z>830&&z<900)bump(serviceHallLift(x,z,W.ground));
      if(D.breeze&&x> -1200&&x< -840&&z>180&&z<620)bump(breezeLift(x,z,W.ground));
      if(D.hujing&&x> -115&&z>97&&z<846)bump(courtHeight(x,z)||hujingLift(x,z,D.hujing.sites,ground));
    }
  }
  if(x> -152&&x< -130)bump(W.medianLift(x,z));
  const base=ground(x,z);
  return Math.max(base+best,W.bayHeight(x,z));
};
performance.mark('I-surf');
// road graph
const advance=roadFollower(W.roads);
performance.mark('I-graph');
// ---------- plants, lamps, cars
const hotel=D.buildings.some(isCliffordHotel);
const annex=W.tops.some(t=>t.huoliAnnex);
const plaza=W.tops.some(t=>t.suites);
const infill=D.buildings.filter(b=>b[6]?.base===919).map(b=>W.pts(b[4]));
let inX0=Infinity,inX1=-Infinity,inZ0=Infinity,inZ1=-Infinity;
for(const poly of infill)for(const p of poly){if(p[0]<inX0)inX0=p[0];if(p[0]>inX1)inX1=p[0];if(p[1]<inZ0)inZ0=p[1];if(p[1]>inZ1)inZ1=p[1]}
function inInfill(t){
  if(t.x<inX0||t.x>inX1||t.z<inZ0||t.z>inZ1)return false;
  for(let i=0;i<infill.length;i++)if(W.inside(infill[i],t.x,t.z))return true;
  return false;
}
const crossGrid=new Map();
for(let i=0;i<CROSS.length;i++){
  const c=CROSS[i],r=c[2]+4.6;
  const x0=Math.floor((c[0]-r)/32),x1=Math.floor((c[0]+r)/32),z0=Math.floor((c[1]-r)/32),z1=Math.floor((c[1]+r)/32);
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){
    const k=gx*8192+gz;
    let b=crossGrid.get(k);
    if(!b)crossGrid.set(k,b=[]);
    b.push(c);
  }
}
function nearCrossing(t){
  const list=crossGrid.get(Math.floor(t.x/32)*8192+Math.floor(t.z/32));
  if(!list)return false;
  for(let i=0;i<list.length;i++){
    const c=list[i],r=c[2]+4.6,dx=c[0]-t.x,dz=c[1]-t.z;
    if(dx*dx+dz*dz<r*r)return true;
  }
  return false;
}
function keepItem(t){
  if(secondPier&&pierPlant(t))return false;
  if(secondRow&&westHomePlant(t))return false;
  if(D.fireStation&&stationEdge(t))return false;
  if(t.k===3&&D.fireStation&&((t.x===-485.9&&t.z===857.7)||(t.x===-491.4&&t.z===849.3))&&
    W.roads[648]?.p[0]?.join()==='-495.9,849.8')return false;
  if(D.hujing&&t.k===4&&t.x===113.2&&t.z===334.1)return false;
  if(t.k<=2&&t.x>345&&t.x<430&&t.z>548&&t.z<584&&islandShelter(t.x,t.z,t.k===2?.55:1.4))return false;
  if(t.k<=2&&(fountainPaving(t.x,t.z,.45)||southClearing(t.x,t.z,.48)||northPaving(t.x,t.z,t.k===2?.9:1.12)||lookoutFloor(t.x,t.z,1.25)!=null||onPier(t.x,t.z,.35)||onLakePlaza(t.x,t.z,.35)))return false;
  if(W.fuhuaJunction&&blocksFuhuaJunction(t))return false;
  // The two trees framing the west lawn replace the trunk in the sightline.
  if(t.k<2&&Math.abs(t.x-281.4)<2&&Math.abs(t.z-740)<2)return false;
  return !(annex&&blocksHuoliAnnex(t)) &&
  !(D.luyi25&&atLuyi25(t)) &&
  !onPrivateGround(t) && !northGapParking(t,W.roads) && !transportBlocked(t) && !(terminal&&terminalForecourt(t)) &&
  !(D.huoli&&(blocksHuoliGate(t)||huoliBlocked(t))) &&
  !(D.yuxian&&(schoolGround(t)||t.k<=2&&funingCut(t.x,t.z)||t.k===2&&t.x>1177&&t.x<1182.5&&t.z>202.6&&t.z<205.8)) &&
  !(D.breeze&&(atBreezeCorner(t)||inSignView(t)||breezeBlocked(t)||blocksBreezeSign(t.x,t.z,1.35))) &&
  !(D.shore&&(lakeBlocked(t)||lowBlocked(t))) && !(D.equ&&equBlocked(t)) && !(D.aqu&&aquBlocked(t)) && !(D.bqu&&bquBlocked(t)) && !(D.cqu&&cquBlocked(t)) && !(D.hujing&&hujingBlocked(t)) && !(D.shan&&shanBlocked(t,D.shan.sites)) && !(D.yue&&yueBlocked(t,D.yue.sites)) && !(D.haiqing&&haiqingBlocked(t)) && !(D.kangyi&&oldKangyiPlant(t)) && !(D.hupan&&oldHupanPlant(t)) && !gardenBlocked(t) && !blocksSchoolGarage(t) && !blocksSchoolCanopy(t) && !blocksDquPath(t) && !blocksQingyiPath(t) && !W.blocksWalkup(t) && !luyi?.blocksItem(t) && !(compact&&(atKangyiDoor(t)||atDiewuDoor(t)||atQingyiDoor(t)||atCuiyiDoor(t)||atNineDoor(t)||atCuiyiSouthDoor(t)||atFifteenDoor(t)||atSixteenDoor(t)||atSeventeenDoor(t)||atDquCourt(t))) && !(plaza&&onPlaza(t)) && !(mall&&(blocksWonderlandDoors(t)||blocksWonderlandSouth(t)||blocksWonderlandWest(t)||atEastApron(t)||inFuhuaVerge(t,W.roads[245]))) &&
  !(hotel && hotelApproach(t)) && !inInfill(t) && (t.k!==4 || (!nearCrossing(t) &&
    !blocksTravelLane(t.x,t.z,roadH,t.s)));
}
for(let i=0;i<D.items.length;i++){
  const row=D.items[i],x=row[0],z=row[1],k=row[2],s=row[3];
  if(k===4&&occupiedByPost(x,z))continue;
  const t={x:x/10,z:z/10,k,s:s/100};
  if(k===4){oneWayParking(t,W.roads);westernLaneBay(t);breezeBay(t);curveBay(t);tianhuCurveBay(t);spurBay(t)}
  if(row===D.yihuOne?.cars[0])Object.assign(t,{parkModel:0,c:[.506,.51,.483]});
  if(row===D.yihuOne?.cars[1])Object.assign(t,{parkModel:0,c:[.021,.035,.082]});
  if(k===4&&D.qiBays)Object.assign(t,D.qiBays.paint.get(row));
  if(k===4&&D.springLane)Object.assign(t,D.springLane.paint.get(row));
  if(k===4&&D.breezeKerb)Object.assign(t,D.breezeKerb.paint.get(row));
  if(k===4&&D.clubKerb)Object.assign(t,D.clubKerb.paint.get(row));
  if(k===4&&D.tianhuPark)Object.assign(t,D.tianhuPark.paint.get(row));
  if(k===4&&D.yiyunCourt)Object.assign(t,D.yiyunCourt.paint.get(row));
  if(k===4&&D.xiaofengCourt)Object.assign(t,D.xiaofengCourt.paint.get(row));
  if(k===4&&D.dquCourts?.covered?.has(row))t.parkModel=2;
  if(k===4&&D.palmWalk)Object.assign(t,D.palmWalk.paint.get(row));
  if(k===4&&D.bridgeWalk)Object.assign(t,D.bridgeWalk.paint.get(row));
  if(k===4&&D.wavePaint)Object.assign(t,D.wavePaint.get(row));
  if(k===4&&D.poolWalk)Object.assign(t,D.poolWalk.paint.get(row));
  if(row===D.gardenStalls?.tree)Object.assign(t,{azimuth:4.271,stretch:1.08,c:[.928,.961,.881]});
  if(k===4&&D.gardenStalls)Object.assign(t,D.gardenStalls.paint.get(row));
  if(k===4&&D.bendCourt)Object.assign(t,D.bendCourt.paint.get(row));
  if(k===4&&D.twin)Object.assign(t,D.twin.paint.get(row));
  if(k===4&&D.orchard)Object.assign(t,D.orchard.paint.get(row));
  if(k===4&&D.haiqingUpper)Object.assign(t,D.haiqingUpper.paint.get(row));
  if(k===4&&D.eastLane)Object.assign(t,D.eastLane.paint.get(row));
  if(D.equ&&k===4&&x===4130&&z===2245)t.z=229.8;
  if(k===4&&D.yihuDrive)Object.assign(t,D.yihuDrive.paint.get(row));
  if(bank)southLakeEntry(t);
  if(D.academy&&k===3&&x===4039&&z===-5904){t.x=406.95;t.z=-590.49}
  if(W.tunnel&&k===3){
    if(x===5152&&z===-6059){t.x=510.6;t.z=-605.52}
    if(x===5792&&z===-6063){t.x=575.6;t.z=-605.9}
  }
  clearTableParking(t);
  if(college)collegeVerge(t);
  if(gardenEntry&&gatePlant(t))continue;
  if(atShade&&shadeVerge(t))continue;
  if(atCuihu&&cuihuVerge(t))continue;
  if(atDormGate&&dormPlant(t))continue;
  if(atSchoolVerge&&schoolPlant(t))continue;
  serviceTree(t,showCourts);
  if(D.west)clearWestGate(t);
  if(D.aqu&&D.bqu&&k===4)portalParking(t);
  if(D.aqu&&D.bqu&&(nineteenthVerge(t)||eastPortalBlocked(t)))continue;
  // The planted pool and the island at 福华二街 supply their own canopy.
  if(D.aqu&&D.bqu&&k<=2&&x>=6070&&x<=6360&&z>=-5340&&z<=-4960)continue;
  letterVerge(t,W.roads[288]);
  firstPlant(t);
  if(D.luyiNine)firstGardenPlant(t,!!D.luyiEastCars);
  if(keepItem(t))items.push(t);
}
if(D.ridgeCourt)ridgeVerge(items,ridgeClear);
if(D.cqu&&D.bqu)fuhuaTrees(W,items);
const rv=rng(21),mx=new T.Matrix4(),q0=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),UP=new T.Vector3(0,1,0),mk=(a)=>{const n=a.length,m=new Float32Array(n*16),c=new Float32Array(n*3);return{a,m,c,n}};
if(D.shoreCourt)shoreVerge(items);
if(D.hujing)hujingMedian(items);
gardenCanopy(items);
qianseGrove(items);
if(tenthPlants.length){tenthTrees(items);items.push(...tenthPlants)}
items.push(...gateTrees(),...jinshanPlants);
if(grounds)items.push(...grounds.items);
const vergeCars=luyiCars(items);
items.push(...gardenSpaces,...gardenScooters,...gardenTrees);
if(D.academy)items.push(...seventhParking(W.roads));
if(schoolRoad)items.push(...xueyuanCars());
items.push(...hupanPlants,...kangyiPlants,...haiqingPlants,...yuePlants,...shanPlants,...hujingPlants,...cquPlants,...bquPlants,...aquPlants);
if(D.mingwang)items.push(...forecourtTrees);
if(D.eastWorks)items.push(...worksTrees(W));
items.push(...lakeItems,...westItems,...estatesPlants,...clubPlants,...mingjiaTrees,...yuxiuTrees,...hilltopTrees);
if(D.yuxiu)items.push(...yuxiuCars());
if(D.banshan)items.push(...banshanTrees);
if(D.huoli2)items.push(...eastPlants());
if(D.mingdu)items.push(...mingduTrees,...mingduCars(),...mingduGatePlants(),...mingduGateCars());
if(D.huoli)items.push(...huoliTrees,...gatePlants());
if(D.breeze)items.push(...breezeTrees);
if(shoreGround)items.push(...shoreGround.items);
if(equGround)items.push(...equGround.items);
if(D.aqu)items.push(...aquCars(),...aquTrees());
if(D.bqu)items.push(...bquCars(),...bquTrees(),...fulinVerge(ground));
if(D.cqu)items.push(...cquCars(),...cquTrees());
if(D.hujing)items.push(...hujingCars(),...hujingTrees(),...lakeviewItems());
if(D.fireStation)items.push(...stationItems());
if(D.shan)items.push(...shanCars(),...shanGardens(D.shan.sites,W.roads,D.items),...shanShade(),...bendPlanting());
if(D.yue)items.push(...yueGardens(D.yue.sites,W.roads,D.items));
if(atYueStop){
  let write=0;
  for(const t of items)if(!yueStopClear(t))items[write++]=t;
  items.length=write;
  items.push(...yueStopCars(),...boardingTrees());
}
if(D.haiqing)items.push(...haiqingCars(),...hallItems(),...haiqingGardens(D.haiqing.sites,W.roads,D.items));
if(D.hupan)items.push(...hupanCars(D.hupan.sites));
for(const[x,z,y,s,c]of PLANTS)items.push({x,z,k:2,s:s/.85,y,c,a:1});
items.push(...vergeCars);
if(D.shan)items.push(...climbShade(W.roads[13]));
if(tenthPlants.length)items.push(...tenthLane());
clearSchoolRoofs(items);
circlePlants(items);
if(D.hospitalNorth){avenuePlants(items);aisleVerge(items);wardTrees(items)}
clearGateLamps(items);
parkPlants(items);
gateVerge(items,W.roads[580]);
if(W.D.suitesSite)poolVerge(items);
zhongyunTrees(items,W.roads);
martVerge(items);
martAccess(items);
courtVerge(items);
edgeVerge(items);
if(atShade){sunPlants(items,ground);cascadeVerge(items)}
items.push(...playPlants,...wenxing.plants);
if(bank)lakePlants(items,ground,lakeLevel,bank,W.roads,lake);
items.push(...walkItems);
clearMedianLamps(items);
performance.mark('I-list');
// parked scooters along the shops and by the flats
const standOK=(x,z)=>{const n=nearRoad(x,z,q=>q.c<=9);return !n||n.e>1||n.r.s&&n.e>.6};
for(const[x,z,a]of W.stands)if(!inBld(x,z)&&standOK(x,z)&&!(mall&&inFuhuaVerge({x,z,k:5},W.roads[245])))items.push({x,z,k:5,s:a});
clearLobbyApproaches(W.tops,items);
// The 7–9 palms and scooters stand on the islands beyond the through
// walk. Keep the generic clearance test for automatically placed items.
items.push(...eastGarden);
if(shoreGround)items.push(...shoreGround.scooters);
if(D.qiJunction)items.push({...blueMoped});
if(D.eastArm)items.push(...eastArmPalms());
if(D.qiTenth)items.push(...qiTenthPalms());
if(D.kornvilleEntry)items.push(...kornvillePalms());
if(W.roads[474]?.widths)items.push(...laneTrees());
const skywalk=clearBridgeApproaches(W.tops,items,W.ground);
items.push(...qingluCanopy(W,items));
items.push(...kangyiCanopy(W,items));
if(D.kangyi)padVerge(items);
if(D.hujing)items.push(...hujingNorthPlants());
parkStreetTrees(items,westParkItems);
items.push(...westParkItems);
if(D.haiqing)items.push(...haiqingCanopy(items,W.roads,D.haiqing.sites));
if(D.hujing)lakeviewAccess(items);
if(D.cuiyiStop)items.push(...stopTrees());
if(D.avenuePalms&&D.qingyiBays)items.push(...playTrees(),bedTree());
if(courtGreens)items.push(...courtGreens);
if(D.aqu){lawnVerge(items);passageVerge(items)}
if(D.huoli2)huoliVerge(items);
if(D.dquCourts)tianhuParking(W,items);
if(D.mingjia)mingjiaParking(W,items);
if(D.hujing){shopVerge(items);southBayVerge(items)}
if(D.kangyi){kangyiArcVerge(items);islandVerge(items)}
if(D.avenueApproach){
  circleVerge(items);
  const palms=avenuePalms();
  // The former three desktop shrub rings consumed one angle per plant.
  // Preserve the car paint sequence after replacing them with solid beds.
  if(!compact)palms[0].samplePaint=140+189+80;
  items.push(...palms);
}
// Tree variants depend on the position in the instance array. Append
// these sites after all earlier trees have settled on their final indices.
if(D.equ)newTrees.push(...equBelts());
if(atShade)newTrees.push(...southBelt());
if(D.qiSecond&&D.qiNorth)newTrees.push(...qingyiShade());
items.push(...newTrees);
if(D.avenuePalms)eightVerge(items);
if(mall)readerVerge(items);
if(D.kornvilleEntry?.gardenBay)clearBoothPath(items);
W.shadeRoots(terrain,items);
items.push(...westDeck.cars);
if(D.shan)items.push(...climbCars(W.roads[13]),...starCars());
items.push(...sixteenItems);
if(D.kangyi)items.push(...approachCars(),...gatePalms());
if(D.avenueApproach)items.push(avenueMoped());
performance.mark('I-stand');
// The site builders have finished using the original packed survey rows.
// Release them before allocating instance transforms and procedural models.
D.items=[];
const types=Array.from({length:6},()=>[]);
const lateCars=[];
for(const item of items)(item.k===4&&item.lateModel?lateCars:types[item.k]).push(item);
// Preserve earlier model assignments when adding the former scenery
// pickup and the blue hatch at the corner of Fifteenth.
for(const match of [t=>t.vehicle==='coveredPickup',t=>t.cornerHatch]){
  const i=types[4].findIndex(match);
  if(i>=0)types[4].push(types[4].splice(i,1)[0]);
}
types[4].push(...bendParking(W.roads[580]),...lateCars);
// Keep the original paint sequence and make indices when removing a
// redundant car where a generated row overlaps a perpendicular bay.
let skipped=0;
types[4]=types[4].filter((t,i)=>{
  if(duplicateBay(t.x*10,t.z*10)){skipped++;return false}
  if(skipped){t.samplePaint=(t.samplePaint||0)+skipped;skipped=0}
  t.parkModel=parkedModel(t,i);
  return true;
});
const by=types.map(mk);
types.length=0;
const PAINT=['#e9e9e6','#1d1f21','#b3262b','#2f5f8f','#7fb8a8','#d9c9a8','#5a5d60'];const CAR=['#f4f4f2','#f4f4f2','#c9ccd0','#1b1c1f','#3c4046','#7d1f1f','#2c4f7c','#b9d6cd'];
let eveningCampus=null;
if(D.academy){
  const lenses=campusLenses(ground);
  canopyLamps.push(...lenses);
  const fittings=eveningFittings(ground,by[0].a,canopyLamps);
  lightCampus(PO.out,bakeCampus(ground,by[0].a,canopyLamps.filter(l=>l.z<80&&schoolWeight(l.x,l.z)>.5&&l.x>246),
    fittings.concat(schoolLenses),W.walls));
  eveningCampus=campusEvening(S,W,fittings,wind,calm);
}
const streetLights=streetLighting(D.office?[...by[3].a,conventionPost]:by[3].a,D.box,ground,W.mats,plights,canopyLamps,D.academy?by[0].a:null,compact,weather.wet);
const halos=lampHalos(S,by[3].a.map(lensPosition),ground);
const fuhua=mall&&!compact?fuhuaLighting(W.mats,ground):null;
wetRoads(W.mats,weather.wet,weather.clock,impact);
performance.mark('I-by');
by.forEach((o,k)=>o.a.forEach((t,i)=>{
  if(k===4)t.slot=i;
  const s=k===2?t.s*.85:k<3?t.s:1;
  const y=t.deckY??t.y??(k>3?surf(t.x,t.z):ground(t.x,t.z)+(t.lift??0)-(k<3?.08:.02));
  // Fit surveyed silhouettes after drawing the usual variation, keeping
  // the seeded placements on the rest of the map unchanged.
  const ang=k<3?(t.azimuth??rv()*6.28):t.s;
  const stretch=t.stretch??(k<2?(.9+rv()*.25)*(t.growth??1):1);
  mx.compose(v0.set(t.x,y,t.z),q0.setFromAxisAngle(UP,t.crownPose?.azimuth??ang),
    v1.set(s,s*(t.crownPose?.stretch??stretch),s)).toArray(o.m,i*16);
  // One draw per car replaced. Kornville consolidates 19 successive
  // templates into one white saloon. The other flags are booleans.
  if(t.samplePaint)for(let j=0;j<t.samplePaint;j++)rv();
  if(t.c)col.setRGB(...t.c);else if(k===5)col.set(PAINT[rv()*7|0]);else if(k===4)col.set(CAR[t.lateModel?i%8:rv()*8|0]).multiplyScalar(.82);else if(k===2){if(rv()<.2)col.setRGB(...[[5.2,.3,2.6],[4.8,.4,3.8],[4.2,2.6,2.6]][rv()*3|0]);else col.setRGB(1.15,1.3,.95)}else if(k===3)col.set('#fff');else col.setHSL(.2+rv()*.09,.3,.84+rv()*.16);// Keep the verge under the mature trees in shade. Preserve the random
  // sequence that positions the shrubs elsewhere in the estate.
  if(t.bendShrub)col.setRGB(.911,1.161,.723);
  if(k===2&&!t.c&&t.z>640&&t.z<655&&t.x> -450&&t.x< -162&&col.r>3)
    col.setRGB(1.48,.98,.89);
  col.toArray(o.c,i*3);
  if(k===4&&t.deckY==null)indexCar(thingH,t);
  else if(k!==2&&t.deckY==null)thingH.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t)}));
performance.mark('L-items');const TM=treeModels(compact),layers=[];fuhua?.palms(TM.palm,TM.shrub);performance.mark('L-trees');
// turf and fallen leaves in 4 m cells round the rider, made once and kept
const LM=litterModels(),GN=compact?1600:touch?5000:16000,LN=compact?900:touch?3000:14000,GR=compact?10:touch?15:25,turf=new T.InstancedMesh(LM.grass,LM.gm,GN),litter=new T.InstancedMesh(LM.leaf,LM.lm,LN),gCells=new Map();for(const[m,n]of[[turf,GN],[litter,LN]]){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.count=0;S.add(m)}
const windfall=!calm&&D.academy?fallingLeaves(S,LM,by[0].a,ground):null;
const bldH=spatialHash(16);
function indexFootprint(p){
  const x=p.map(q=>q[0]),z=p.map(q=>q[1]);
  bldH.put(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),p);
}
for(const b of sceneBuildings(D))if(b!==W.metroSite.underground&&!replacedGardenBuilding(b)){
  // The open undercroft already has solid columns and stairwells.
  // Match the replacement block in world.js, not the old market outline.
  if(b===D.zhongfu?.garage||D.yuxian?.canopies.has(b))continue;
  const p=b===D.zhongfu?.old?D.zhongfu.west:W.pts(b[4]);
  indexFootprint(mall&&b===D.buildings[925]?westRing(wonderCourtRing(p)):p);
}
for(const b of D.yuzheng?.plan??[])indexFootprint(W.pts(b[4]));
for(const b of D.jinfu?.plan??[])indexFootprint(W.pts(b[4]));
if(D.equ)indexFootprint(courtFootprint);
for(const {p} of villas)indexFootprint(p);
const lakeTurfWet=(x,z)=>x>263&&x<581&&z>391&&z<826&&W.inWater(x,z);
const noLitter=(x,z)=>D.kornvilleEntry?.islandCars&&islandLift(x,z)>0||D.fuyiCourt&&fuyiCourtLift(x,z)>0||D.fuyiSchool&&schoolLift(x,z)>0||D.eastArm&&eastArmLift(x,z)>0||lakeTurfWet(x,z);
const gEuler=new T.Euler(),gProbe={x:0,z:0,k:2},gProbeS={x:0,z:0,k:2,s:.1},gEmpty=[];
function gCell(i,j){const k=i+','+j;let c=gCells.get(k);if(c)return c;
  const near=coverRoads(roadH,i*4+2,j*4+2);
  const r=rng(i*7349+j*911),g=[],gc=[],l=[],lc=[];for(let n=0;n<(reduced?46:88);n++){const x=(i+r())*4,z=(j+r())*4;let d=99,road=false;for(const[a,b,R0]of near){const s=segmentDistance(x,z,a,b)-R0.w/2,v=R0.i===649&&x< -496&&villaMargins(R0,z),o=s-(v?v[1]+.05:R0.s?2.15:.25);if(o<0)road=true;d=Math.min(d,Math.abs(s))}
    if(D.huoli2&&x>=164.9&&x<=206&&z>=-715&&z<=-675&&eastGateLift(x,z,ground)>0)continue;
    if(lakeTurfWet(x,z)||D.equ&&equGateLift(x,z)>0||D.aqu&&D.bqu&&nineteenthLift(x,z))continue;
    const u=r();let wet=false;const bs=bldH.get(x,z,gEmpty);for(let bi=0;bi<bs.length;bi++)if(W.inside(bs[bi],x,z)){wet=true;break}
    gProbe.x=gProbeS.x=x;gProbe.z=gProbeS.z=z;
    if(wet||W.fuhuaJunction&&inJunction(x,z)||lakePath(x,z)||parkPaving(x,z)||onMartLink(x,z)||gateCircle(x,z)||onGateApron(x,z)||blocksWonderlandSouth(gProbe)||inQiansePlaza(x,z)||onLuyiVerge(x,z)||gardenTurf(x,z)||onPrivateGround(gProbe)||(D.huoli&&(blocksHuoliGate(gProbe)||huoliBlocked(gProbe)))||(D.yuxian&&(schoolGround(gProbe)||funingCut(x,z)))||(D.breeze&&(breezeBlocked(gProbe)||blocksBreezeSign(x,z,1.35)))||(D.shore&&(lakeBlocked(gProbe)||lowBlocked(gProbe)))||(D.equ&&equBlocked(gProbe))||(D.aqu&&aquBlocked(gProbe))||(D.bqu&&bquBlocked(gProbe))||(D.cqu&&cquBlocked(gProbe))||(D.hujing&&hujingBlocked(gProbe))||(D.shan&&shanBlocked(gProbeS,D.shan.sites))||(D.yue&&yueBlocked(gProbeS,D.yue.sites))||(D.haiqing&&haiqingBlocked(gProbeS))||(D.hupan&&hupanStreet(x,z)))continue;if(!road&&W.grassy(x,z)&&!paved(x,z)){const s=.8+r()*.9+(d<1.2?.35:0);mx.compose(v0.set(x,ground(x,z)-.01,z),q0.setFromAxisAngle(UP,r()*6.28),v1.set(s*1.2,s,s*1.2)).toArray(g,g.length);const t=r();gc.push(.135+t*.09,.19+t*.075,.045+t*.03)}
    if(u<(d<1?.5:road?.05:.16)){mx.compose(v0.set(x,(road?surf(x,z):ground(x,z))+.008,z),q0.setFromEuler(gEuler.set((r()-.5)*.5,r()*6.28,(r()-.5)*.5)),v1.setScalar(.75+r()*.8)).toArray(l,l.length);const t=r();if(t<.45)lc.push(.23,.13,.045);else if(t<.75)lc.push(.36,.23,.06);else if(t<.9)lc.push(.13,.075,.035);else lc.push(.13,.17,.04)}}
  // leaves gather along the kerb
  for(let n=0;n<(reduced?50:150);n++){const x=(i+r())*4,z=(j+r())*4;let d=99;for(const[a,b,R0]of near)d=Math.min(d,Math.max(0,R0.w/2-segmentDistance(x,z,a,b))||99);if(d>.55||r()<d||noLitter(x,z)||D.yihuLink&&(linkLift(x,z)>0||onGarage(x,z))||W.tunnel?.clear(x,z)||onGateApron(x,z)||W.fuhuaJunction&&inJunction(x,z))continue;mx.compose(v0.set(x,surf(x,z)+.01,z),q0.setFromEuler(gEuler.set((r()-.5)*.6,r()*6.28,(r()-.5)*.6)),v1.setScalar(.7+r()*.9)).toArray(l,l.length);const t=r();if(t<.4)lc.push(.26,.15,.045);else if(t<.7)lc.push(.42,.27,.06);else if(t<.88)lc.push(.14,.08,.035);else lc.push(.15,.19,.05)}
  // and drift into heaps against it here and there
  for(const[a,b,R0]of near){if(Math.abs(segmentDistance(i*4+2,j*4+2,a,b)-R0.w/2)>3.5)continue;const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,m=((i*4+2-a[0])*dx+(j*4+2-a[1])*dz)/L;for(const e of[-1,1])for(let n=0;n<(reduced?36:130);n++){const t=m+(r()-.5)*6,o=R0.w/2-.03-r()*r()*.55,x=a[0]+dx/L*t-dz/L*o*e,z=a[1]+dz/L*t+dx/L*o*e;if(noLitter(x,z)||D.yihuLink&&(linkLift(x,z)>0||onGarage(x,z))||W.tunnel?.clear(x,z)||onGateApron(x,z)||W.fuhuaJunction&&inJunction(x,z)||t<0||t>L||x<i*4||x>=i*4+4||z<j*4||z>=j*4+4||Math.sin(x*.21+z*.37)+Math.sin(z*.13-x*.29)<r()*1.1-.55)continue;let ok=true;for(const[p,q,R1]of near)if(R1!==R0&&segmentDistance(x,z,p,q)<R1.w/2+.1){ok=false;break}if(!ok)continue;
    mx.compose(v0.set(x,surf(x,z)+.012+r()*.02,z),q0.setFromEuler(gEuler.set((r()-.5)*.8,r()*6.28,(r()-.5)*.8)),v1.setScalar(1+r()*1.1)).toArray(l,l.length);const k=r();if(k<.4)lc.push(.3,.17,.045);else if(k<.75)lc.push(.5,.33,.06);else if(k<.9)lc.push(.16,.09,.035);else lc.push(.2,.24,.05)}}
  c={g:Float32Array.from(g),gc:Float32Array.from(gc),l:Float32Array.from(l),lc:Float32Array.from(lc)};gCells.set(k,c);if(gCells.size>(compact?220:900))gCells.delete(gCells.keys().next().value);return c}
const blades=coverLayer(turf,grassMargin),fallen=coverLayer(litter,leafMargin);
let gx=1e9,gz=1e9;
function doTurf(x,z){
  if(Math.hypot(x-gx,z-gz)<2)return;
  gx=x;gz=z;
  const R0=Math.ceil(GR/4),ci=Math.floor(x/4),cj=Math.floor(z/4),cells=[];
  for(let i=-R0;i<=R0;i++)for(let j=-R0;j<=R0;j++){
    const d=Math.hypot((ci+i+.5)*4-x,(cj+j+.5)*4-z);
    if(d<GR)cells.push([d,ci+i,cj+j]);
  }
  cells.sort((p,q)=>p[0]-q[0]);
  blades.reset();fallen.reset();
  let built=0,pending=false;
  for(const [,i,j] of cells){
    let c=gCells.get(i+','+j);
    if(!c){if(built>=24){pending=true;continue}c=gCell(i,j);built++}
    blades.add(c.g,c.gc);fallen.add(c.l,c.lc);
  }
  if(pending)gx=1e9;
}
const layer=(o,parts,near,far,cast,max)=>{
  o.bounds??=bandBounds(o.a);
  const n=Math.min(o.n,max),ms=parts.map(([g,m])=>{const i=new T.InstancedMesh(g,m,n);i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);if(cast&&m.userData.shade)i.customDepthMaterial=m.userData.shade;i.frustumCulled=false;i.castShadow=!!cast;i.receiveShadow=true;i.matrixAutoUpdate=false;i.count=0;S.add(i);return i});for(const i of ms.slice(1)){i.instanceMatrix=ms[0].instanceMatrix;i.instanceColor=ms[0].instanceColor}const l={o,ms,near,far,cast,max:n,instances:instanceView(o,ms,n,cast)};layers.push(l);return l};
performance.mark('L-cells');const q=compact?.44:touch?.7:1,HI=compact?21:75*q,MI=compact?78:300*q;
// split one list of things into several, keeping every place and colour
const split=(o,of,n)=>{const L=Array.from({length:n},()=>[]);for(let i=0;i<o.n;i++)L[of(o.a[i],i)].push(i);return L.map(ix=>{const p=mk(ix.map(i=>o.a[i]));ix.forEach((i,j)=>{p.m.set(o.m.subarray(i*16,i*16+16),j*16);p.c.set(o.c.subarray(i*3,i*3+3),j*3)});return p})};
// each neighbourhood was planted with one kind of tree, with a few strangers
const canopyTiles=[];
{const mixT=(t,i)=>{if(t.crown!==undefined)return t.crown;const h=Math.abs(Math.sin(Math.floor(t.x/130+t.z*.0011)*12.9898+Math.floor(t.z/170)*78.233)*43758.5453)%1,s=Math.abs(Math.sin(i*91.7+3)*9973)%1,g=s<.13?(s*77)%1:h;return g<.5?0:g<.8?1:g<.86?2:3};
 split(by[0],mixT,4).forEach((o,k)=>{
   if(!o.n)return;
   const main=k?TM.more[k-1]:TM.tree;
   const groups=TM.twins[k]?split(o,companionTree,2):[o];
   groups.forEach((group,index)=>{
     if(!group.n)return;
     const m=index?TM.twins[k]:main;
     group.fixed=graphics.cull;
     layer(group,m.hi,0,HI,1,1000);
     layer(group,m.mid,HI,MI,1,5000);
   });
   canopyTiles.push(distantTrees(S,o,TM.low[k]));
 });
 const [palms,fans]=split(by[1],t=>Number(TM.fan.matches(t)),2);
 by[1]=palms;
 for(const [group,p] of [[palms,TM.palm],[fans,TM.fan]])if(group.n){
   group.fixed=graphics.cull;
   layer(group,p.hi,0,HI,1,1600);layer(group,p.mid,HI,MI,1,9000);
 }
 // Nine compact crowns keep their fan outline even on the aerial map.
 if(fans.n)for(const part of TM.fan.mid)canopyTiles.push(distantTrees(S,fans,part));}
// Each species now owns its transforms, including the distant tiles.
by[0]=null;
const distantPalms = distantTrees(S,by[1],TM.palm.low[0]);
const treeView=new T.Frustum(),viewProjection=new T.Matrix4();
const streetView=streetVisibility(layers,[...canopyTiles,distantPalms]);
// The scene callback runs after the camera matrices update but before
// Three uploads the instance buffers. Also runs on stationary free look.
S.onBeforeRender=(_renderer,_scene,camera)=>{
  if(!camera.layers.isEnabled(0))return;
  if(bm!=='ride'){
    for(const batch of trafficBatches)batch.update();
    if(bm!=='low')return;
  }
  treeView.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(R.shadowMap.autoUpdate||R.shadowMap.needsUpdate)sun.shadow.updateMatrices(sun);
  if(bm==='low'){
    // Low surveys share the near bands with the street. Keep off-screen
    // casters for the orbit light, including distant canopy tiles.
    streetView.update(treeView,sun.shadow.getFrustum());
    return;
  }
  if(turf.visible){blades.draw(treeView);fallen.draw(treeView)}
  for(const batch of trafficBatches)batch.update(treeView,sun.shadow.getFrustum());
  // In Three r170 the scene callback runs one frame counter increment
  // before mesh callbacks. Both passes can use the same opaque panels.
  const walls=wallView(_renderer,_scene,camera,_renderer.info.render.frame+1);
  streetView.update(camera.userData.streetView||treeView,sun.shadow.getFrustum(),walls,culling.active&&camera===culling.camera);
};
by[2].fixed=graphics.cull;
layer(by[2],TM.shrub,0,110*q,1,5000);
const lampLayer=layer(by[3],[[lamps.g,lamps.m],[lamps.k,lamps.h]],0,compact?155:650,1,3000);
lampLayer.ms[1].castShadow=false;
if(compact)layer(by[3],[[distantLamp(),lamps.m],[lamps.k,lamps.h]],155,650,0,3000);
const CARS=(performance.mark('L-plants'),await vehicles);performance.mark('L-cars');
// The air view can see more cars than the silhouette batch holds. Rank
// only its draw indices, preserving model assignments and street poses.
const gardenCars=new Set(gardenSpaces),localCars=[];
const plain=carLow(),carProxy=[parkedCarSilhouette(),plain.m];
const carOrder=new Uint32Array(by[4].n),carRange=new Float64Array(by[4].n);
function overheadCars(cars,x,z,limit,radiusSq){
  let count=0;
  for(let i=0;i<cars.length;i++){
    const car=cars[i],dx=car.x-x,dz=car.z-z,d=dx*dx+dz*dz;
    if(d>=radiusSq||car.taken)continue;
    carRange[i]=gardenCars.has(car)?-1:d;
    carOrder[count++]=i;
  }
  const order=carOrder.subarray(0,count);
  if(count>limit)order.sort((a,b)=>carRange[a]-carRange[b]);
  return order;
}
const finds=makeFinds({S,W,surf,LM:{inBld,roadGap},items,nearRoad,rideable,note});
// Fit parked cars once, before splitting the same matrices across all LODs.
{
  const o=by[4];
  fitStreetScenes(finds.list,ground,points=>poseParkedCars(o,CARS.cars,S,W.mats,tyreBed,by[5],!CARS.trim,points));
  // The fitted covers follow two different body profiles. Leave the
  // fallback proxies bare when the detailed vehicle pack is unavailable.
  const cover=fittedCovers(W);
  if(D.shan&&CARS.cars[2][0].attributes.kind)for(const [i,car] of o.a.entries()){
    if(!car.sunshade&&!car.silverCover)continue;
    const body=cover(car);
    body.matrixAutoUpdate=false;body.matrix.fromArray(o.m,16*i);
    body.matrixWorldNeedsUpdate=true;S.add(body);localCars.push({car,body});
  }
  layer(o,[parkingShade()],0,82*q,0,300).ms[0].renderOrder=1;
  // Custom vehicles use the measured wheel planes through the close
  // and middle ranges. Only the overhead/distant layer is shared.
  for(const [i,car] of o.a.entries())if(car.vehicle){
    const body=gardenCar(car.vehicle,car.vehicle==='roadster'?null:streetGlass);
    body.matrixAutoUpdate=false;body.matrix.fromArray(o.m,16*i);
    body.matrixWorldNeedsUpdate=true;S.add(body);localCars.push({car,body});
  }
  if(compact){
    // The entire fleet shares one distant silhouette. Limit the eight
    // textured models to the near street, including a 14 m bucket margin.
    const [ordinary]=split(o,t=>t.vehicle?1:0,2);
    const near=CARS.cars[0][0].attributes.kind?38:0;
    if(near)split(o,(t,i)=>t.vehicle?8:parkedModel(t,i),9).slice(0,8).forEach((p,k)=>{
      if(!p.n)return;
      layer(p,[[CARS.cars[k][0],CARS.still]],0,16,1,120);
      layer(p,[[CARS.cars[k][1],CARS.still]],16,near,1,p.n);
    });
    if(ordinary.n)layer(ordinary,[[plain.g,plain.m]],near,150*q,1,ordinary.n);
  }else split(o,(t,i)=>t.vehicle?8:parkedModel(t,i),9).slice(0,8).forEach((p,k)=>{
    if(!p.n)return;
    const g=CARS.cars[k];
    layer(p,[[g[0],CARS.still]],0,34*q,1,120);
    layer(p,[[g[1],CARS.still]],34*q,150*q,1,500);
  });
  const silhouettes=[carProxy];
  if(compact)layer(o,silhouettes,150*q,155,1,2600);
  layer(o,silhouettes,compact?155:150*q,420,!compact,2600);
}
const closeScooters=[[CARS.scoot[0],CARS.scootM]];
if(CARS.trim)closeScooters.push([CARS.trim.g,CARS.trim.m]);
if(compact)layer(by[5],closeScooters,0,130*q,1,980);
else{
  layer(by[5],closeScooters,0,14*q,1,80);
  layer(by[5],[[CARS.scoot[1],CARS.scootM]],14*q,130*q,1,900);
}
performance.mark('L-parked');// sills, grilles and air conditioners on the houses close by
{
  const FT=fittingModels(),groups=[[],[],[],[]],models=[FT.win,FT.bare,FT.pots,FT.ac];
  for(const f of W.fits)groups[f[0]].push(f);
  W.fits.length=0;
  groups.forEach((a,t)=>{
    if(!a.length)return;
    const o=mk(a.map(f=>({x:f[1],z:f[3],k:6})));
    a.forEach((f,i)=>{
      mx.compose(v0.set(f[1],f[2],f[3]),q0.setFromAxisAngle(UP,f[4]),v1.set(f[5],f[6],1)).toArray(o.m,i*16);
      o.c.set(f[7],i*3);
    });
    o.fixed=graphics.cull;
    const batch=layer(o,[models[t]],0,[70,60,60,80][t]*q,1,[3500,900,900,1800][t]);
    batch.condenser=models[t]===FT.ac;
  });
}
performance.mark('L-fits');let bx=1e9,bz=1e9,bm='';
let treeEye=null,parkedDirty=false;
function bucket(x,z,mode,altitude){
  if(time===2)streetLights.update(x,z,mode==='air');
  const chg=bm!==mode,air=mode==='air',hov=mode==='low';
  const fresh=chg||(parkedDirty&&mode!=='ride')||Math.hypot(x-bx,z-bz)>=(air?120:hov?40:14);
  const eye=hov?orbitCanopy(treeEye,cam.position,altitude,lk.d,reduced):null;
  if(!fresh&&!parkedDirty&&eye===treeEye)return;
  // A changed orbit eye can repartition the trees inside one focus cell.
  streetView.reset();
  if(eye!==treeEye){treeEye=eye;shK=''}
  const carsOnly=parkedDirty&&!fresh;
  if(fresh||parkedDirty){
    // A switch in the same street band only changes parked rows. Retain
    // the original centre for all LODs, including covers and returned cars.
    parkedDirty=false;
    if(fresh){bx=x;bz=z;bm=mode}
    for(const {car,body} of localCars)
      body.visible=!car.taken&&!air&&Math.hypot(car.x-bx,car.z-bz)<150*q;
    access.update(bx,bz,air);
  }
  if(fresh){
    const horizon=compact?1080:undefined;
    for(const canopy of canopyTiles)canopy(x,z,mode,MI,horizon,true);
    distantPalms(x,z,mode,MI,horizon,true);
  }
  for(const l of layers){
    const tree=l.o.a[0].k<2;
    if(carsOnly?l.o.a[0].k!==4:!fresh&&!tree)continue;
    let n0=l.near,n1=l.far;
    // The camera over 祈福大道 looks past five end walls before
    // reaching the orbit centre. Keep the units on the near shelves.
    if(hov&&l.condenser&&sitePreset?.condenserRadius)n1=sitePreset.condenserRadius;
    const orbitTree=hov&&tree;
    // The near/mid split follows the eye, the distant tiles follow bx,bz.
    if(orbitTree){n0=0;n1=(!eye&&l.near===0)?0:MI}
    if(air){
      n0=0;
      n1=l.o.a[0].k===4&&l.far===420?1500:0;
    }
    if(air&&!chg&&tree)continue;
    l.instances.reset();
    if(n1<=n0){l.instances.draw();continue}
    if(air){
      const order=overheadCars(l.o.a,x,z,l.max,n1*n1);
      for(let i=0;i<order.length&&i<l.max;i++)l.instances.add(order[i]);
    }else selectBand(l,bx,bz,n0,n1,orbitTree,eye);
    if(air)l.instances.draw();
  }
}
// traffic
// Start the traffic stream at its pre-western-Haiqing state (0a7884a).
// A new shrub or parked car must not reshuffle the fleet across Qifu.
const trafficRandom=rng(compact?856992914:763005169);
const NV=compact?10:reduced?14:26,veh=[];
// The compact fleet shares one body. Keep the eight sound variants and
// per-vehicle paint, lamp and wheel attributes in a single instanced draw.
const bodies=compact?[CARS.cars[0]]:CARS.cars;
const vcar=bodies.map(([body],k)=>{
  const n=Math.ceil((NV-k)/bodies.length),g=new T.BufferGeometry();
  for(const a in body.attributes)g.setAttribute(a,body.attributes[a]);
  g.setIndex(body.index);
  const plates=new Float32Array(n).map((_,i)=>((i*bodies.length+k)*23+5)%64);
  g.setAttribute('plate',new T.InstancedBufferAttribute(plates,1));
  return new T.InstancedMesh(g,CARS.moving,n);
});
const BM=[busModel(true,compact),busModel(false,compact)];
const busTrim=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.2});
const waiting=terminal?terminalBuses(terminal.p,ground):[[],[]];
const vbus=BM.map((b,i)=>new T.InstancedMesh(b.g,b.m,2+waiting[i].length));
const vbw=BM.map((b,i)=>new T.InstancedMesh(b.w,busTrim,2+waiting[i].length));
waiting.forEach((bays,k)=>bays.forEach(({x,y,z,heading,pitch},i)=>{
  vbus[k].setMatrixAt(i+2,mx.makeRotationFromEuler(new T.Euler(-pitch,heading,0,'YXZ')).setPosition(x,y,z));
}));
// Only the shuttle at the boarding apron carries the blue wrap.
vbus.forEach((mesh,i)=>{
  const wrap=new Float32Array(mesh.count);
  if(terminal&&i===1)wrap[2]=1;
  mesh.geometry.setAttribute('shuttle',new T.InstancedBufferAttribute(wrap,1));
});
const VR=W.roads.filter(r=>motorRoad(r)&&r.len>60);
vbw.forEach((m,i)=>m.instanceMatrix=vbus[i].instanceMatrix);
for(const mesh of [...vcar,...vbus]){
  turnLenses(mesh);
  mesh.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(mesh.count),1));
}
const rollWheels=prepareRollingWheels([...vcar,...vbw]);
const lampSizes=vcar.map(m=>lampDimensions(m.geometry));
if(compact)while(lampSizes.length<8)lampSizes.push(lampSizes[0]);
for(let id=0;id<NV+4;id++){
  const bus=id>=NV,k=bus?(id-NV)&1:id&7;
  const batch=bus?k:id%bodies.length,i=bus?(id-NV)>>1:Math.floor(id/bodies.length);
  veh.push({bus,i,k,batch,r:null,v:0,sp:bus?7:6+trafficRandom()*4,h:0});
  if(!bus)vcar[batch].setColorAt(i,col.set(CAR[trafficRandom()*8|0]));
}
// Use the same green-plate column as carPaint, including repeated instances.
for(const f of veh)if(!f.bus){
  const g=vcar[f.batch].geometry;
  f.green=!!g.attributes.kind && g.attributes.plate.getX(f.i)%4===3;
}
const trafficBatches=vcar.map(trafficBatch);
for(const m of [...vbus,...vbw])trafficRange(m);
for(const m of [...trafficBatches.map(b=>b.mesh),...vbus,...vbw]){
  m.castShadow=m.receiveShadow=true;
  m.frustumCulled=false;
  m.matrixAutoUpdate=false;
  S.add(m);
}
const dodge=parkedAvoidance(thingH,gateLane),carAngles=new T.Euler(),spawnAt=[0,0,0,0],carPose={rise:0,pitch:0,bank:0};
let trafficLag=0;
function spawn(f,x,z,any){resetTurns(f);f.braking=f.wait=0;for(let k=0;k<40;k++){const r=VR[trafficRandom()*VR.length|0];if(f.bus&&r.w<6.4)continue;const d=trafficRandom()*r.len,p=W.at(r,d,spawnAt),e=Math.hypot(p[0]-x,p[1]-z);if(e>(any?25:130)&&e<520){f.r=r;f.d=d;f.dir=!canReverse(r,d)||trafficRandom()<.5?1:-1;f.v=f.sp;f.x=null;return}}f.r=null;f.x=f.z=null}
const laneOffset=(r,z,o,x,dir,bus,d)=>{
  o=parkingLane(r,d,dir,bus,o);
  // Fit both tangent points before interpolating a turn onto 湖景一街.
  if(D.fireStation&&r.i===647)return o-firstStreetShift(x,dir,bus);
  if(r!==schoolRoad)return W.tunnel?W.tunnel.jinshanOffset(r,z,o):o;
  const offset=atCuihu&&z>0?cuihuTraffic(z,o):carriageOffset(z,o);
  return collegeItems.length?vergeTraffic(z,offset):offset;
};
function traffic(dt,x,z){
  if(mode==='air'&&!fly&&lk.d>650&&dt>.002){trafficLag+=dt;if(trafficLag<.1)return;dt=trafficLag;trafficLag=0}
  else if(trafficLag){dt+=trafficLag;trafficLag=0}
  let carDirty=0,busDirty=0;
  for(const f of veh){const m=f.bus?vbus[f.k]:vcar[f.batch];if(!f.r||Math.hypot((f.x??x)-x,(f.z??z)-z)>600)spawn(f,x,z);if(!f.r){m.setMatrixAt(f.i,mx.makeScale(0,0,0));if(f.bus)busDirty|=1<<f.k;else carDirty|=1<<f.batch;continue}
    const water=weather.wet.value;
    let lim=Math.min(f.sp*(1-.16*water),turnSpeed(f,advance,trafficRandom)),waitingForWalker=false;
    const fx=Math.sin(f.h),fz=Math.cos(f.h);
    if(f.x!=null){
      const crossingSpeed=zebraLimit(life.zebras.active,f,fx,fz,f.bus?5.3:2.5,f.bus?1.25:1,7);
      waitingForWalker=crossingSpeed<f.v && crossingSpeed<1.5;
      lim=Math.min(lim,crossingSpeed);
      if(W.fuhuaJunction)lim=Math.min(lim,W.fuhuaJunction.limit(f,f.bus?5.3:2.5));
      if(mode==='ride' && !player.tunnel && Math.abs(player.x-f.x)<24 && Math.abs(player.z-f.z)<24 &&
          !besideVehicle(f,player,fx,fz)){
        const dx=player.x-f.x,dz=player.z-f.z,along=dx*fx+dz*fz;
        if(along>0 && along<18 && (crossingAhead(f,player,fx,fz) || Math.abs(dx*fz-dz*fx)<1.9))
          lim=Math.min(lim,Math.max(0,(along-(f.bus?8:6))*.8));
      }
      const west=atWestTurn(f),opposing=west?westOpposingTurn(f,veh):Infinity;
      const merge=f.r.i===459?f.r.len-f.d<40:f.r.i===458&&f.dir<0&&f.d<40;
      for(const o of veh)if(o!==f&&o.x!=null){
        lim=Math.min(lim,queueSpeed(f,o,fx,fz,water));
        if(west)lim=Math.min(lim,westYield(f,o,opposing));
        if(merge)lim=Math.min(lim,haiqingYield(f,o));
      }
      if(driving.actor)lim=Math.min(lim,driving.speedLimit(f,fx,fz,water));
    }
    // Keep the signal visible through brief changes of target speed and
    // while stopped in a queue. Reset the timer when the vehicle respawns.
    f.braking=waitingForWalker || lim<f.v-.15 || lim<.15 ? .25 : Math.max(0,f.braking-dt);
    const lamp=m.geometry.attributes.brake,signal=f.braking>0?1:0;
    if(lamp.getX(f.i)!==signal){lamp.setX(f.i,signal);lamp.needsUpdate=true}
    f.v+=clamp(lim-f.v,-7*dt,2.4*dt);if(!travel(f,f.v*dt,advance,trafficRandom)){f.r=null;f.x=null;m.setMatrixAt(f.i,mx.makeScale(0,0,0));if(f.bus)busDirty|=1<<f.k;else carDirty|=1<<f.batch;continue}
    const turn=m.geometry.attributes.turn,flash=turnFlash(f,dt);
    f.flash=flash;
    if(turn.getX(f.i)!==flash){turn.setX(f.i,flash);turn.needsUpdate=true}
    const previousX=f.x,previousZ=f.z;
    const [lx,lz,tx,tz,cx,cz]=laneTarget(f,laneOffset);
    const shift=D.luyiEastCars&&f.r.i===580?eastParkingShift(cz,f.dir,f.bus):0;
    const fitted=fittedParking(f);
    const [X,Z]=dodge(lx+tz*shift,lz-tx*shift,tx,tz,cx,cz,f.bus?2.4:2.05,6.5,fitted);
    const k=f.x==null?1:1-Math.exp(-dt*5);
    f.x=k===1?X:f.x+(X-f.x)*k;
    f.z=k===1?Z:f.z+(Z-f.z)*k;
    const error=Math.atan2(tx,tz)-f.h;
    const yaw=Math.atan2(Math.sin(error),Math.cos(error))*k;
    f.h+=yaw;
    const y=surf(f.x,f.z),dx=Math.sin(f.h),dz=Math.cos(f.h);
    // Use the rendered distance including start and stop smoothing. Lateral
    // avoidance and a move to a new spawn point must not spin the wheels.
    const wheelMesh=f.bus?vbw[f.k]:m;
    const metres=previousX==null?0:(f.x-previousX)*dx+(f.z-previousZ)*dz;
    // Hold the steering angle while stopped. Filter a little of the
    // survey noise before applying the individual wheel angle limits.
    if(metres>.0001)f.steer+=(clamp(yaw/metres,-.25,.25)-f.steer)*(1-Math.exp(-dt*10));
    rollWheels(wheelMesh,f.i,metres,f.steer);
    f.axles=wheelMesh.userData.axles;
    const {rise,pitch,bank}=movingPose(f.x,f.z,dx,dz,f.axles,ground,lift,carPose);
    q0.setFromEuler(carAngles.set(-pitch,f.h,bank,'YXZ'));
    mx.compose(v0.set(f.x,y+rise,f.z),q0,v1.setScalar(1));
    m.instanceMatrix.array.set(mx.elements,16*f.i);
    if(f.bus)busDirty|=1<<f.k;else carDirty|=1<<f.batch;
  }
  for(let b=0;b<vcar.length;b++)if(carDirty&(1<<b))vcar[b].instanceMatrix.needsUpdate=true;
  if(busDirty&1)vbus[0].instanceMatrix.needsUpdate=true;
  if(busDirty&2)vbus[1].instanceMatrix.needsUpdate=true;}
// Empty collision cells are read only. Reuse them for the 120 Hz bumper probes.
const emptyContacts=[];
const blocked=(x,z)=>{if(D.fuyi&&atFuyiBed(x,z))return true;for(const p of bldH.get(x,z,emptyContacts))if(W.inside(p,x,z))return true;return false};
const sites=crossingSites(W.roads,blocked,thingH,roadH);
performance.mark('L-life');
const life=makeLife({sites,S,compact,camera:cam,sunDirection:sdir,touch:reduced,W,lift,advance,dodge,surf,veh,blocked,clearFoot,scoot:CARS,gates:GATES});
// street signs at junctions
const doSigns=streetSigns(S,W.roads,roadH,localStreetName,compact);
W.releaseTextureCopies(S);
await step(96);
// Third-person controls. The legacy street bookmark, map, and traffic
// interfaces all use h=0 looking north. Movement is camera-relative.
const deck=createDeck(W);
let upstairs=false;
const fleet=D.academy?.west&&yardFleet(S);
const busBlocked=(x,z,r)=>fleet&&busContact(x,z,r,graduationWalk);
const lawn=D.academy&&lawnPlay(S,ground,surf);
let graduationWalk=false,schoolRetryAt=0;
let door=null,schoolRooms=null,exitCompass=null,lowerCameras=null,schoolPromise=null;
function ensureSchool(){
  if(!D.academy)return Promise.resolve(null);
  if(door)return Promise.resolve(door);
  return schoolPromise??=import('./school-interior-bundle.js').then(mod=>{
    schoolRooms=mod.schoolRooms;
    exitCompass=mod.exitCompass;
    lowerCameras=schoolRooms.find(r=>r[0]==='lower')[4].map(([x,y,z,a,...rest])=>
      [309.11-z,ground(307.65,-132.36)+.464+y,-120.3+x,a+90,...rest]);
    door=mod.schoolDoor(S,ground,compact,W.tops.find(t=>t.academy===5774)?.lo);
    miniKey='';
    return door;
  }).catch(err=>{
    schoolPromise=null;
    schoolRetryAt=performance.now()+30000;
    throw err;
  });
}
const player={x:0,z:0,h:0,v:0,y:0,dist:0,dx:0,dz:0,on:null};
let mode='air',look={x:0,y:0},placed=false,run=false,zoom=1;
let readyToDress=false;
const readPeople=peopleSource(compact);
const tailor=who=>({mesh,mat})=>art.figure({material:mat,geometry:mesh},
  ()=>{const p=who().root.position;return Math.hypot(cam.position.x-p.x,cam.position.z-p.z)-.5});
// Paving and lawns can lie at another angle than the survey below them.
const footing={ground:surf};
const avatar=createWalker(footing,()=>readyToDress,readPeople,tailor(()=>avatar));
S.add(avatar.root);
// The driver who hands over a car in traffic. Compact shows the plain figure.
function neighbour(id){
  const w=createWalker(footing,()=>readyToDress&&!compact,readPeople,tailor(()=>w),id,false);
  w.root.traverse(o=>{for(const n of [teachingLayer,secondaryLayer,recreationLayer,passageLayer,southLayer])o.layers.enable(n)});
  S.add(w.root);return w;
}
const boards=boarding({avatar,calm,spawn:neighbour,ground:(x,z)=>surf(x,z),clear:(x,z)=>!blocked(x,z)&&clearFoot(x,z,.32)});
for(const root of [avatar.root,sun,hemi])root.traverse(o=>{o.layers.enable(teachingLayer);o.layers.enable(secondaryLayer);o.layers.enable(recreationLayer);o.layers.enable(passageLayer);o.layers.enable(southLayer)});
// Exposure under classroom lamps. It settles in the second or so after a
// walker comes through the door, and returns to the street's on the way out.
const ROOM_EXPOSURE=[1.6,1.6,1.3];
const openAir=new Set(['atrium','garden']);
let indoors=0;
const currentRoom=()=>(player.z< -300?door?.wing.location(player):null)||door?.teaching(player.z,player.x).location(player);
// The door action is local to the pedestrian. Keep aerial Drive as a
// quick start and reject cars behind a fence or on a different floor.
const playerModel=makePlayerCar({S,CARS});
const clearance=driveClearance(wallH,thingH);
const access=carAccess({S,CARS,playerBody:playerModel.root,compact,proxy:carProxy,near:150*q,things:thingH,traffic:veh,batches:vcar,parked:by[4],locals:localCars,
  refresh(){clearance.reset();parkedDirty=true;shK='';little.forget()},
  reachable(p,x,z,source){
    const y=source.y??(source.slot!=null?by[4].m[16*source.slot+13]:surf(x,z));
    if(Math.abs(y-p.y)>1.1)return false;
    return seatPath(p,x,z,wallH,blocked);
  }});
const driving=driver({access,apronSurface:(x,z)=>D.dquCourts&&tianhuBayLift(x,z)>0||D.mingjia&&mingjiaBayLift(x,z)>0||D.hujing&&southBayDrive(x,z)||D.zhongfu&&(zhongfuApron(x,z)||squareDrive(x,z))||
  x>1099&&x<1297&&z< -520&&z> -835&&
    (showroomLift(x,z,showCourts)>0||loadingLift(x,z,loadingYard)>0||D.warehouse&&freightLift(x,z)>0)||
  D.hospitalNorth&&aisleLift(x,z)>0||mall&&(coachLane(x,z)||readerDrive(x,z)||foodLane(x,z))||
  D.eastArm&&eastArmDrive(x,z)||D.kornvilleEntry?.innerCars&&villaCourtDrive(x,z)||
  D.qiWest&&qiWestDrive(x,z)||D.mingdu&&(mingduDrive(x,z)||mingduCourtDrive(x,z))||
  D.yuxiu&&yuxiuDrive(x,z)||D.yuxian&&yuxianDrive(x,z)||
  D.yiyunCourt&&yiyunDrive(x,z)||D.xiaofeng&&xiaofengDrive(x,z)||
  D.west&&(westYardDrive(x,z)||onWestGate(x,z)),
  // Lawns, forecourts and yards: how loose the ground is, or -1 to refuse.
  roam(x,z){
    if(x<D.box[0]+4||x>D.box[1]-4||z<D.box[2]+4||z>D.box[3]-4||door?.inside(x,z))return -1;
    return surf(x,z)-ground(x,z)>.035?.08:.62;
  },
  trunk(x,z,branches=false){
    // A palm crown is above the chase camera. Only low branches
    // need the extra clearance on either side of the initial view.
    for(const item of thingH.get(x,z,emptyContacts))
      if((branches?item.k===0:item.k<2)&&(item.x-x)**2+(item.z-z)**2<(branches?1.44:.81))return true;
    return false;
  },model:playerModel,nearRoad,
  clearFoot:(x,z,r,i)=>i==null?clearFoot(x,z,r):!busBlocked(x,z,r)&&clearance.clear(x,z,r,i),
  blocked:(x,z)=>D.mingwang&&mingwangStairs(x,z)||blocked(x,z),
  inWater:drivingWater(W,nearRoad),ground:tyreBed,lift,surf,veh,
  // Start clear of the whole row. A manual driver has no automatic
  // parked-car avoidance, so reserve the same margin as the coach.
  trafficOffset:(r,z,o,x,dir,d)=>laneOffset(r,z,o,x,dir,true,d)});
const headlights=()=>Math.max(TIMES[time].n,weather.rain.value*.65);
const follow=followCamera((x,z,eye)=>{
  if(skywalk?.active)return skywalk.camera(x,z,eye);
  if(deck.gateView(x,z))return true;
  if(upstairs)return deck.clear(x,z,eye);
  if(poolStandBase&&x>374&&x<387){
    const clear=standCamera(x,z,eye,poolStandBase);
    if(clear!=null)return clear;
  }
  // The bus yard planters stop the walker but the camera clears the
  // clipped tops. Leave space for the classroom ribs beyond the beds.
  if(fleet&&x>272.6&&x<276.62&&z> -273.6&&z< -194.4&&eye>upperWestY+1.06)return true;
  const pass=door?.pass(x,z,eye,player.y);
  if(pass!=null)return pass;
  if(player.tunnel){
    const q=W.tunnel.nearest(x,z);
    return !q||Math.abs(q.o)<3.23;
  }
  return eye>ground(x,z)+.29&&clearFoot(x,z,.18);
},()=>(upstairs?1:0)|(skywalk?.active?2:0)|(player.tunnel?4:0)|(graduationWalk?8:0));
function clearFoot(x,z,r){
  if(busBlocked(x,z,r))return false;
  for(const [a,b,c,d] of wallH.get(x,z,emptyContacts)){
    const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
    if((x-a-t*u)**2+(z-b-t*v)**2<r*r)return false;
  }
  for(const item of thingH.get(x,z,emptyContacts)){
    const dx=x-item.x,dz=z-item.z;
    if(item.k===4){
      if(parkedContact(item,dx,dz,r))return false;
    }else if(dx*dx+dz*dz<(r+(item.k===3?.106:.19))**2)return false;
  }
  return true;
}
// Resolve contact along the actual tangent. Axis-only movement leaves
// players stuck against a diagonally parked car or a sloping kerb.
function slide(x,z){
  if(skywalk&&(skywalk.active||skywalk.near(x,z))){
    const next=skywalk.move(player,x,z);
    if(next)return next;
  }
  if(busBlocked(x,z,.285)){
    if(busBlocked(x,player.z,.285))x=player.x;
    if(busBlocked(x,z,.285))z=player.z;
  }
  // At the southeast opening the graded pavement meets the running deck.
  // Hand over at the edge itself in either direction, never through a rail.
  if(deck.gate(x,z)){
    upstairs=deck.contains(x,z);
    return [x,z];
  }
  if(upstairs){
    const a=deck.safe(x,player.z)?x:player.x;
    return [a,deck.safe(a,z)?z:player.z];
  }
  // The western approach ramps continue below the stands.
  if(x>258.5&&deck.contains(x,z))return [player.x,player.z];
  const pass=door?.pass(x,z,null,player.y);
  if(pass!=null){
    if(pass)return [x,z];
    const a=door.pass(x,player.z,null,player.y)?x:player.x;
    return [a,door.pass(a,z,null,player.y)?z:player.z];
  }
  for(const [a,b,c,d] of wallH.get(x,z,emptyContacts)){
    const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
    const dx=x-a-t*u,dz=z-b-t*v;
    if(dx*dx+dz*dz>=.285**2)continue;
    const r=Math.hypot(dx,dz);
    if(r>0){
      x+=dx*(.285/r-1);
      z+=dz*(.285/r-1);
    }
  }
  for(const p of thingH.get(x,z,emptyContacts)){
    const dx=x-p.x,dz=z-p.z;
    if(p.k===4){
      const width=1.14,length=p.halfLength??2.49;
      if(dx*dx+dz*dz>length*length+width*width||hop>.3&&clears(player.y+hop,carTop(x,z,p,p.s,p.spec?.k??p.parkModel,.3)))continue;
      const c=Math.cos(p.s),s=Math.sin(p.s),u=dx*c-dz*s,v=dx*s+dz*c;
      // Round the clearance around bumpers so a diagonal approach can
      // slide along the end of the car instead of catching its corner.
      const du=u-clamp(u,.31-width,width-.31),dv=v-clamp(v,.31-length,length-.31);
      const r=Math.hypot(du,dv);
      if(r>0&&r<.31){
        x+=(du*c+dv*s)*(.31/r-1);z+=(dv*c-du*s)*(.31/r-1);
      }else if(r===0){
        const a=Math.sign(u||1)*width-u,b=Math.sign(v||1)*length-v;
        if(Math.abs(a)<Math.abs(b)){x+=a*c;z-=a*s}
        else{x+=b*s;z+=b*c}
      }
    }else{
      const min=p.k===3?.4:.5;
      if(dx*dx+dz*dz>=min*min)continue;
      const r=Math.hypot(dx,dz);
      if(r>0){x+=dx*(min/r-1);z+=dz*(min/r-1)}
    }
  }
  if(W.inWater(x,z)&&!onPier(x,z)&&!(player.on?.e<.5))return [player.x,player.z];
  if(driving.actor&&!(hop>.3&&clears(player.y+hop,carTop(x,z,driving.car,Math.PI-driving.car.h,driving.car.k,.3)))){
    const hit=vehicleContact(x,z,driving.actor);
    if(hit)[x,z]=hit;
  }
  for(const car of veh)if(car.x!=null){
    const contact=vehicleContact(x,z,car);
    if(contact)[x,z]=contact;
  }
  return [x,z];
}
const feet=(x,z)=>skywalk?.active?skywalk.height(x,z):upstairs?deck.height(x,z):player.tunnel?.y??door?.level(x,z,player.y)??surf(x,z);
// Choose a coherent sun direction at the start of a walk. Leave the
// shadows stable even if the walker crosses into a neighbouring street.
function afternoonWalk(on){
  if(afternoon===on)return;
  afternoon=on;
  setTime(time);
}
// Running, jumping and falling. hop is the height above the floor below.
const legs=mover();
let walkDistance=0,hop=0,eyeY=0,bailing=false;
const eyeBody={};
// Everything the avatar, the HUD and the sound need, refreshed each tick.
const motion={kind:'foot',speed:0,air:false,vy:0,landed:0,lean:0,sprint:false,wind:1,
  gear:1,revs:0,slip:0,hit:0,vehicle:null};
function stand(){
  legs.vx=legs.vz=legs.vy=legs.landed=legs.lean=0;legs.air=false;legs.h=player.h;
  hop=0;eyeY=player.y;
}
const bodyHeights=[1.46,1.75,1.44,1.89,1.51,1.48,1.81,1.34];
// The bonnet or roof under a point, in metres above the datum. s is the
// body's yaw with its nose along +Z. Null when the point is not over it.
function carTop(x,z,car,s,k,edge=0){
  const dx=x-car.x,dz=z-car.z,c=Math.cos(s),n=Math.sin(s);
  const length=(car.halfLength??2.49)-.15,width=.92;
  let u=dx*c-dz*n,v=dx*n+dz*c;
  if(Math.abs(u)>width+edge||Math.abs(v)>length+edge)return null;
  u=clamp(u,-width,width);v=clamp(v,-length,length);
  const top=bodyTop(u,v,{width,length,roof:bodyHeights[k]??1.5});
  return top==null?null:top+(car.y??surf(car.x,car.z));
}
function perch(x,z,y){
  let top=-Infinity;
  const consider=h=>{if(clears(y,h))top=Math.max(top,h)};
  for(const p of thingH.get(x,z,emptyContacts))
    if(p.k===4)consider(carTop(x,z,p,p.s,p.spec?.k??p.parkModel));
  const own=driving.car;
  if(own&&!driving.active)consider(carTop(x,z,own,Math.PI-own.h,own.k));
  return top;
}
function snap(resumeDeck=false){
  PO.cut();
  // Refresh the distance too. A jump from a dock to the bank can
  // leave the same nearest road ID in the minimap cache.
  player.on=player.tunnel?{r:W.tunnel.link,e:0}:nearRoad(player.x,player.z);
  if(skywalk&&!resumeDeck)skywalk.active=false;
  // The west stands overlap the garage. Only a walker already on the
  // deck can resume there without using the entrance again.
  upstairs=(resumeDeck||player.x>258.5)&&deck.safe(player.x,player.z);
  door?.update(player.x,player.z,time,weather.rain.value,player.y+1.62,player);
  player.y=feet(player.x,player.z);
  player.v=player.dx=player.dz=walkDistance=0;
  stand();
  follow.reset(player.h);
}
function walkCam(P,Q,dt){
  if(driving.active){
    const v=driving.camera(dt,cam.aspect,zoom);
    const fov=54+(calm?3:17)*(1-Math.exp(-Math.abs(driving.car.v)/21));
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    P.set(v.x,v.y,v.z);v0.set(v.tx,v.ty,v.tz);
    mx.lookAt(P,v0,UP);Q.setFromRotationMatrix(mx);
    return;
  }
  const body=player;
  // A portrait viewport can otherwise frame only the walker's shoulders
  // when a desk or a wall shortens the camera arm inside a room.
  const inWing=door?.wing.inside(player.x,player.z);
  const cover=inWing?1:door?.teaching(player.z,player.x).cover(player.x,player.z)||0;
  const fov=rideFov+cover*15*clamp((.93-cam.aspect)/.47,0,1);
  if(lens.active){
    if(lens.place(P,Q,cam.aspect))return;
    // Retain the side columns and window bays of the portrait references
    // on phones narrower than the photographs. Free walking is unchanged.
    const angle=cam.aspect<lens.aspect?
      Math.min(99,Math.atan(Math.tan(fov*Math.PI/360)*lens.aspect/cam.aspect)*360/Math.PI):fov;
    if(cam.fov!==angle){cam.fov=angle;cam.updateProjectionMatrix()}
    P.set(body.x,body.y+1.62,body.z);
    Q.setFromEuler(rideAngles.set(look.y,-player.h,0,'YXZ'));
    return;
  }
  const indoor=skywalk?.active||cover||door?.inside(player.x,player.z);
  const framing=door&&cover<1?(1-cover)*schoolWeight(player.x,player.z)*
    clamp((Math.abs(player.x-schoolStart.x)+Math.abs(player.z+120)-6)/7,0,1):0;
  const play=lawn&&!indoor?lawn.framing(player.x,player.z):0;
  const slope=skywalk?.active?skywalk.pitch(body.x,body.z,body.h):upstairs?standLook(body.x,body.z,body.h):
    door&&cover===1?stairPitch(body.x,body.z,body.h):
    poolStandBase?standPitch(body.x,body.z,body.h):0;
  // Centre the camera between the gallery window and the paired piers.
  // Blend back to the usual over-shoulder view across the open yard.
  const shoulder=upstairs&&body.x<256&&body.z>=-549&&body.z<=-433?clamp((body.x-254)/1.8,0,1):
    door?.lower.inYard(body.x,body.z)?
    clamp((9.47-Math.abs(body.x-305.2))/2.1,0,1):1;
  // The view rides a jump more softly than the walker does.
  Object.assign(eyeBody,{x:body.x,y:eyeY,z:body.z,h:body.h,dx:body.dx,dz:body.dz});
  const view=follow.follow(eyeBody,dt,walkDistance,indoor,slope?{y:look.y+slope}:look,cam.aspect,zoom,framing,calm,play,shoulder);
  if(cam.fov!==fov+view.widen){cam.fov=fov+view.widen;cam.updateProjectionMatrix()}
  P.set(view.x,view.y,view.z);
  const rise=framing*clamp((10-Math.hypot(player.x-318.5,player.z+153.28))/6,0,1);
  Q.setFromEuler(rideAngles.set(view.pitch+.062*rise,-view.yaw,0,'YXZ'));
  avatar.update(body.x,body.y,body.z,view.heading,walkDistance,dt,view.fade,legs);
  // Keep the sound on the animation's alternating foot plants while the
  // stride grows from a careful analogue step into a full sprint.
  stepPhase+=walkDistance/avatar.stepLength;
  if(legs.air)stepPhase=.9;
  else if(stepPhase>=1){
    stepPhase%=1;
    footfall(player.v>3);
  }
}
const rideAngles=new T.Euler();
let inPhotos=Object.hasOwn(photoNames,location.hash)||Object.hasOwn(landmarkViews,location.hash);
const schoolStop=D.yuzheng&&Object.hasOwn(yuzhengViews,location.hash);
const stopViews=schoolStop?yuzhengViews:kangyiViews;
const stopLook=hash=>schoolStop?yuzhengLook(hash,ground):kangyiLook(hash);
let stopHash=inPhotos||schoolStop||D.kangyi&&kangyiLook(location.hash)?location.hash:'';
if(stopHash&&!inPhotos){
  $('gardenStop').querySelector('b').textContent=schoolStop?'毓正小学 · 祈福护老公寓':'康怡居 · 康怡三街';
  $('gardenFacing').replaceChildren(...Object.keys(stopViews).map(hash=>new Option('',hash)));
}
const photoOptions={...photoNames,...gardenNames,...landmarkViews};
function fillPhotos(){
  $('gardenFacing').replaceChildren(...Object.keys(photoOptions).map(hash=>new Option('',hash)));
}
if(inPhotos)fillPhotos();
let gardenHash=Object.hasOwn(gardenNames,location.hash)?location.hash:'';
let atGarden=!!gardenHash,gardenZoom=1;
const rideFov=cam.fov;
if(gardenHash==='#garden'){cam.fov=gardenFov;cam.updateProjectionMatrix()}
const overview={x:0,z:0,d:2350,yaw:.32,p:.62};
const siteLook=hash=>surveyLook(hash,ground,D.box)||photoLook(hash,ground)||landmarkLook(hash,ground,W.metroSite,W.tunnel)||(D.yuzheng&&yuzhengLook(hash,ground))||(D.kangyi&&kangyiLook(hash))||(D.hujing&&hujingLook(hash))||((hash==='#northwing'?annex:D.huoli)&&huoliLook(hash))||(D.academy&&gardenLook(hash))||(D.fuyi&&fuyiLook(hash))||(mall&&wonderlandLook(hash))||(terminal&&terminalLook(hash))||(D.waterClub&&clubLook(hash))||(D.mingwang&&mingwangLook(hash))||(D.oldYard&&yardLook(hash))||(D.hospitalNorth&&hospitalLook(hash))||(D.academy&&academyLook(hash))||(D.office&&officeLook(hash));
const roomHash=D.academy&&/^#school\/([a-z]+)(?:\/([1-9]\d?))?$/.exec(location.hash);
const roomIndex=roomHash?schoolDirectory.findIndex(r=>r[0]===roomHash[1]):-1;
let roomStart=roomIndex>=0?[roomIndex,Number(roomHash[2]||1)-1]:null;
let sitePreset=mapTarget?.d?mapTarget:siteLook(location.hash);
if(sitePreset?.fov){cam.fov=sitePreset.fov;cam.updateProjectionMatrix()}
const viewMin=()=>{
  if(atGarden)return sitePreset?.minD??6;
  if(!sitePreset)return 36;
  return sitePreset.minD??(sitePreset.d<=35||location.hash==='#frog'?6:35);
};
const lk={...(homeAir||sitePreset||(atGarden?gardenView:overview))},goal={...lk};let fly=null;
// Explicit play keeps bookmarks still, including on reduced-motion devices.
const panTime=$('panTime'),panPlay=$('panPlay');
const clipLength=()=>stopHash==='#rise2019'?riseDuration:stopHash==='#plaza2019'?turnDuration:panDuration;
let panSeconds=0,panPlaying=false;
function panLabel(){
  const label=panPlaying?['Pause','暂停']:panSeconds>=clipLength()?['Replay','重播']:['Play','播放'];
  panPlay.textContent=label[lang==='zh'?1:0];
}
function panUI(){
  const rise=stopHash==='#rise2019',active=rise||stopHash==='#plaza2019'||gardenHash==='#pan18';
  $('panControls').hidden=!active;
  $('gardenStop').querySelector('b').hidden=active;
  if(!active)return;
  panTime.max=clipLength();
  panTime.setAttribute('aria-label',rise?(lang==='zh'?'航拍进度（秒）':'Flight position in seconds'):
    (lang==='zh'?'全景进度（秒）':'Pan position in seconds'));
  panLabel();
  $('panReadout').textContent=panSeconds.toFixed(1)+' s';
}
function seekPan(t){
  panSeconds=Math.min(clipLength(),t);
  const angles=gardenHash==='#pan18'?streetPan(panSeconds):sitePreset;
  Object.assign(lk,angles);Object.assign(goal,angles);
  panTime.value=panSeconds;
  $('panReadout').textContent=panSeconds.toFixed(1)+' s';
  if(panSeconds>=clipLength())stopPan();
}
function stopPan(){
  if(!panPlaying)return;
  panPlaying=false;
  panLabel();
}
panPlay.onclick=()=>{
  if(panPlaying)return stopPan();
  if(panSeconds>=clipLength())seekPan(0);
  panPlaying=true;panLabel();
};
panTime.oninput=()=>{
  stopPan();seekPan(panTime.valueAsNumber);panLabel();
};
// Keep the camera, sky and controls in sync even in a standalone file
// where history.replaceState cannot change the hash.
function openPhoto(hash){
  const pose=siteLook(hash)||(hash==='#garden'&&gardenView);
  if(!pose||!Object.hasOwn(photoOptions,hash))return;
  if(!inPhotos)fillPhotos();
  inPhotos=true;
  stopPan();panTime.value=panSeconds=0;
  atGarden=Object.hasOwn(gardenNames,hash);
  gardenHash=atGarden?hash:'';
  stopHash=atGarden?'':hash;
  sitePreset=pose;
  Object.assign(lk,pose);Object.assign(goal,pose);
  cam.fov=pose.fov??rideFov;cam.zoom=gardenZoom=1;
  bookmark(hash);
  size();setTime(time);ui();
}
$('photoViews').onclick=()=>{
  if(fly||paused||mode!=='air')return;
  menu.closePlaces();
  openPhoto('#lakeview');
  cvs.focus({preventScroll:true});
};
// A direct cut avoids flying through the walls of the house. The selector
// and time of day continue working when the standalone HTML has no URL API.
$('gardenFacing').onchange=e=>{
  const hash=e.target.value;
  if(fly||paused)return;
  if(inPhotos)return openPhoto(hash);
  if(stopHash){
    if(!Object.hasOwn(stopViews,hash))return;
    stopHash=hash;
    sitePreset=stopLook(hash);
    Object.assign(lk,sitePreset);Object.assign(goal,sitePreset);
    cam.fov=sitePreset.fov;cam.updateProjectionMatrix();
    bookmark(hash);
    return;
  }
  if(!atGarden||!Object.hasOwn(gardenNames,hash))return;
  stopPan();
  panTime.value=panSeconds=0;
  gardenHash=hash;
  panUI();
  sitePreset=gardenLook(hash);
  const pose=sitePreset||gardenView;
  Object.assign(lk,pose);Object.assign(goal,pose);
  gardenZoom=cam.zoom=1;gardenFraming();cam.updateProjectionMatrix();
  bookmark(hash);
  setTime(time);
};
function leaveGarden(){
  stopPan();
  atGarden=false;gardenHash='';sitePreset=null;gardenZoom=cam.zoom=1;
  cam.fov=rideFov;cam.updateProjectionMatrix();
  if(Object.hasOwn(gardenNames,location.hash))bookmark('');
  setTime(time);
}
$('gardenRide').onclick=()=>{
  if(paused||fly||mode!=='air'||(!stopHash&&!atGarden))return;
  if(stopHash&&inPhotos){
    audio();
    const start=stopHash==='#lakeview'?'#lakewalk':
      stopHash==='#brickwalk'?'#brickride':stopHash==='#tortoise'?'#parkride':landmarkViews[stopHash]?.[2];
    // Keep the selected direction when stepping out of the 360° turn.
    const square=stopHash==='#plaza2019';
    if(square)placePlayer({...campusStart(start),id:'plaza2019',h:-plazaTurn(panSeconds)});
    else if(start)placePlayer(rideStart(start)||campusStart(start));
    else land(sitePreset.x,sitePreset.z,-sitePreset.yaw);
    if(fly){
      fly.T=.01;
      if(square)bookmark(viewHash('bike',player.x,player.z,player.h));
      else if(start)bookmark(start);
    }
    cvs.focus({preventScroll:true});
    return;
  }
  const hash=stopHash?(schoolStop?'#yuzhengride':'#kangyi'):'#ride18';
  audio();
  placePlayer(rideStart(hash));
  cvs.focus({preventScroll:true});
  if(fly)bookmark(hash);
  // Cut to street level to avoid crossing the neighbour's walls.
  if(fly)fly.T=.01;
};
$('gardenMap').onclick=()=>{
  stopPan();
  if(stopHash){
    stopHash='';sitePreset=null;
    cam.fov=rideFov;cam.updateProjectionMatrix();
    bookmark('');
    setTime(time);
  }else leaveGarden();
  toAir(overview);
  cvs.focus({preventScroll:true});
};
// ---------- input
const key={};const padLook={x:0,y:0},pad=touchPad({wake:()=>audio()});const cvs=$('view'),ptr=new Map();let moved=0,pinch=0;
// The lower classroom is already part of the estate. Rotate its local
// camera coordinates by the same quarter-turn as its open shell once loaded.
const lens=walkCamera({$,cam,player,look,key,resetInput,language:()=>lang,bookmark,
  room:()=>currentRoom()||(door&&player.z>=-125.1&&player.z< -115.5&&door.inside(player.x,player.z)?{id:'lower'}:null),
  cameraShots:id=>id==='lower'?lowerCameras:openRooms[id]==='sports'?door?.sports.shots[id]:
    openRooms[id]?door?.[openRooms[id]].branches[id]??door?.[openRooms[id]].shots:schoolRooms?.find(r=>r[0]===id)?.[4],
  frame:()=>door?campusFrame(player,look):null,
  draw:()=>{tick(.001);renderWorld()},
  time:()=>setTime((time+1)%3),rain:()=>setRain(!weather.enabled),
  sky:()=>({time:L('time')[time],rain:L('rain'),raining:weather.enabled})});
addEventListener('keydown',e=>{
  if($('campus').open)return;
  if(mode==='ride'&&!paused&&!fly&&!driving.active&&lens.handle(e))return;
  if(document.body.classList.contains('clearPhoto')){
    document.body.classList.remove('clearPhoto');
    if(e.key==='Escape')return;
  }
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT'||e.target===panTime&&e.key!=='Escape')return;
  const k=e.key.toLowerCase();
  if(menu.handleKey(e))return;
  if(e.target.tagName==='BUTTON'&&(k===' '||k==='enter'))return;
  if(paused){if(k==='escape'||k==='m'&&e.target.tagName!=='INPUT')pause(false);return}
  key[k]=1;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(k==='f'||driving.active)audio();
  if(k===' '&&!driving.active)controls.jump();
  if(k==='f')toggleDrive();
  if(k==='e')nearby();
  if(k==='m')pause(true);
  if(k==='v')mode==='air'?back():toAir();
  if(k==='t')setTime((time+1)%3);
  if(k==='r')setRain(!weather.enabled);
  if(k==='escape')pause(true);
});
addEventListener('keyup',e=>key[e.key.toLowerCase()]=0);
function resetInput(){
  pad.reset();
  controls.release();
  for(const k in key)key[k]=0;
  ptr.clear();pinch=0;
}
addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()});
cvs.addEventListener('pointerdown',e=>{audio();cvs.focus({preventScroll:true});cvs.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=ptr.size>1?99:0;if(mode==='ride'&&!fly&&!lens.active)pad.begin(e)});
cvs.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(mode==='ride'){if(pad.move(e));else if(driving.active)driving.orbitBy(dx,dy);else if(lens.active){
    player.h+=dx*.004/cam.zoom;
    look.y=clamp(look.y-dy*.004/cam.zoom,-.96,1.13);
  }else{player.h+=dx*.0062;look.y=clamp(look.y-dy*.004,-.74,.84)}}
  else if(mode==='air'&&!fly){
    if(ptr.size===1&&!atGarden&&(e.buttons===2||e.shiftKey)){
      goal.yaw-=dx*.005;
      goal.p=clamp(goal.p+dy*.004,browse3D?.45:Math.min(.22,sitePreset?.p??.22),browse3D?1.53:1.45);
      if(browse3D)tiltLabel();
    }else if(browse3D&&!atGarden&&!stopHash){
      if(moved>5&&ptr.size<=2){
        const other=ptr.size===2?[...ptr.values()].find(q=>q!==p):null;
        gestureAir(goal,[p[0]-dx,p[1]-dy],p,other,airScreen(),D.box);
      }
    }else if(ptr.size===2){
      const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(pinch&&d>0)zoomAir(pinch/d);
      pinch=d;
      if(!atGarden)pan(dx/2,dy/2);
    }else if(atGarden){if(moved>5)lookGarden(dx,dy)}
    else if(moved>5)pan(dx,dy);
  }
});
function airScreen(){
  return {w:innerWidth,h:innerHeight,k:2*Math.tan(cam.fov*Math.PI/360)/(innerHeight*cam.zoom)};
}
const up=e=>{
  const was=ptr.delete(e.pointerId);
  if(ptr.size<2)pinch=0;
  pad.end(e);
  if(!was||e.type!=='pointerup'||fly||moved>5||e.button!==0)return;
  if(mode==='air')pick(e.clientX,e.clientY);
  else if(mode==='ride'&&!driving.active&&!lens.active){
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
    toggleDrive(ray);
  }
};
cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('lostpointercapture',up);cvs.addEventListener('contextmenu',e=>e.preventDefault());
cvs.addEventListener('wheel',e=>{
  e.preventDefault();
  if(lens.active){lens.zoom(Math.exp(-e.deltaY*.0014));return}
  if(mode==='ride'&&!fly){zoom=clamp(zoom*Math.exp(e.deltaY*.0014),.62,1.58);return}
  if(mode!=='air'||fly)return;
  const factor=Math.exp(clamp(e.deltaY,-120,120)*.0016);
  if(browse3D&&!atGarden&&!stopHash){
    const anchor=[e.clientX,e.clientY];
    moveAir(goal,anchor,anchor,factor,0,airScreen(),D.box);
  }else zoomAir(factor);
},{passive:false});
function zoomAir(factor){
  if(atGarden)gardenZoom=clamp(gardenZoom/factor,.77,4);
  else goal.d=clamp(goal.d*factor,viewMin(),4200);
}
function lookGarden(dx,dy){
  stopPan();
  const k=2*Math.tan(cam.fov*Math.PI/360)/(innerHeight*cam.zoom);
  goal.yaw+=dx*k;
  goal.p=clamp(goal.p-dy*k,-1.32,1.34);
}
function pan(dx,dy){const k=goal.d*.0014,c=Math.cos(goal.yaw),s=Math.sin(goal.yaw);goal.x=clamp(goal.x-(dx*c+dy*s)*k,-2300,2300);goal.z=clamp(goal.z+(dx*s-dy*c)*k,-1850,1800)}
const ray=new T.Raycaster();
function pick(x,y){
  if(activePhoto()){
    // Look around or play the recorded pan without controls covering
    // the frame. Use the button to start walking nearby.
    document.body.classList.toggle('clearPhoto');
    return;
  }
  ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);
  const o=ray.ray.origin,d=ray.ray.direction;
  if(d.y>-.02)return;
  let t=0;
  for(let i=0;i<400&&t<cam.far;i++){
    const X=o.x+d.x*t,Z=o.z+d.z*t,h=o.y+d.y*t-ground(X,Z);
    if(h<.5){
      if(browse3D&&!atGarden&&!stopHash)centreAir(goal,X,Z,D.box);
      else land(X,Z);
      return;
    }
    t+=Math.max(.5,h*.6);
  }
}
// ---------- moves between map and street
// A tap midway down a shortcut must not snap to a parallel villa road.
const villaLines=villaWalks(D),gardenLines=gardenLinks(D,equGround?.walks),rowLines=luyiWalks(D).concat(cuiyiWalks(D,W.roads),rowWays(D,W.roads));
function onVillaWalk(x,z){
  if(z< -577||z>331||x<245||x>1068)return false;
  return walkAt(z>0?gardenLines:villaLines,x,z);
}
// Index segments independently. A point on a long avenue only needs
// the local kerb and gates, including at the two garden junctions.
const rowGrid=spatialHash(16);
function indexWalk(line){
  const {p,w}=line,h=w/2;
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    rowGrid.put(Math.min(a[0],b[0])-h,Math.min(a[1],b[1])-h,
      Math.max(a[0],b[0])+h,Math.max(a[1],b[1])+h,{line,a,b});
  }
}
// A narrow viewing bay can overlap the painted end of a crossing.
if(atShade)parkBranches((w,inset,p,zh,en)=>indexWalk({p,w,park:true,title:zh&&[zh,en]}));
for(const line of rowLines)indexWalk(line);
function rowWalkAt(x,z){
  if(x< -136||x>131||z< -600||z>91)return;
  for(const {line,a,b} of rowGrid.get(x,z,emptyContacts))
    if(segmentDistance(x,z,a,b)<=line.w/2)return line;
}
function walkAt(lines,x,z){
  for(const line of lines){
    const {p,w}=line;
    const half=w/2;
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i];
      if(x<Math.min(a[0],b[0])-half||x>Math.max(a[0],b[0])+half)continue;
      if(segmentDistance(x,z,a,b)<=half)return line;
    }
  }
  return false;
}
const shoreTrail=r=>r.i===713||r.i===718;
function shoreFoot(x,z){
  if(!lake||x<243||x>582||z<389||z>871)return false;
  // The short crossing under the pavilion ends at the sand apron.
  return lakeShadeFoot(x,z)||sandCourt(x,z)||x>=329.7&&x<=334&&Math.abs(z-835.55)<=.76||
    z>=425&&nearRoad(x,z,shoreTrail)?.e<=0;
}
// The east footway of 绿怡东路 connects the separate park entrances.
// Stay on its side of the street and retain vehicle and obstacle checks.
function qianseFoot(x,z){
  if(x<98||x>131||z< -592||z>84)return false;
  if(inQiansePlaza(x,z)||playFloor(x,z)!=null||atShade&&(cascadeFloor(x,z)!=null||sunFloor(x,z)!=null))return true;
  const n=nearRoad(x,z,r=>r.i===580);
  if(!n||x<n.x||n.e>=1.7)return false;
  return n.e>=-.4||Math.abs(z+563.75)<.8||Math.abs(z-44.1)<.7||Math.abs(z-68.38)<.8;
}
function land(x,z,h){
  // In the air view a tap carries no heading. Look along the private
  // passage and leave explicit headings from the map untouched.
  if(h==null&&D.qiTurn){
    const lane=qingyiPassageAt(x,z);
    if(lane){
      const [[a,b],[A,B]]=lane.path;
      h=Math.atan2(A-a,b-B)+(x>(a+A)/2?Math.PI:0);
    }
  }
  const paved=D.equ&&equGateLift(x,z)>0||parkPaving(x,z)||onMartLink(x,z)||lakePath(x,z)||D.academy&&yardLanding(x,z);
  // Keep taps on the chosen pavement at the school turn and on 福荫路.
  // Use the usual collision checks and leave carriageway taps to landing().
  const bend=college&&x>244&&x<254&&z>=56&&z<98;
  const verge=(bend||D.cqu&&D.equ&&x>405&&x<425)&&nearRoad(x,z,rideable);
  if(verge&&verge.e>=.46&&(bend?verge.r.i===192||verge.r.i===4:verge.r.i===9)){
    const heading=h??Math.atan2(verge.tx,-verge.tz);
    let foot=verge.e<=1.75&&streetFoot(x,z,heading);
    // A bench and two posts line the outer edge of the north approach.
    if(!foot&&bend&&verge.r.i===192&&verge.e<=2.1&&z>=71.35&&z<=82)
      foot=streetFoot(245.3,z,heading);
    // A roof or bin tap belongs on the same clear strip as the map walk.
    if(!foot&&Math.abs(x-stopX)<=pitch/2&&z>=stopZ-2.5*pitch&&z<=252.38)
      foot=streetFoot(verge.x-stopOffset,z,heading);
    if(foot)return placePlayer(foot);
  }
  const court=(onVillaWalk(x,z)||rowWalkAt(x,z)||shoreFoot(x,z)||qianseFoot(x,z)||D.mingdu&&mingduCourtDrive(x,z)||D.yiyunCourt&&yiyunOnWalk(x,z)||
    mall&&wonderCourtLift(x,z)>0||D.huoli&&(gateLift(x,z)>0||onHuoliBridge(x,z)))&&streetFoot(x,z,h??Math.PI);
  const start=court||(paved?{x,z,h:h??Math.PI}:springGuide?.start(x,z,h)??landing(x,z,h));
  if(start)placePlayer(start);
}
function safeStart(start,fromLink=false){
  let {x,z,h}=start;
  // A walk begun by zooming down onto a bus starts in the adjacent
  // aisle, even when the detailed vehicle hasn't been drawn yet.
  if(busBlocked(x,z,.34))x=x<267?263.53:271.56;
  // The guided walk starts on the pavement. The narrow-lane alignment
  // for 十六街 otherwise nudges a south-facing walker off the trail.
  if(start.target||start.precise)return {x,z,h};
  if(fromLink){
    if(streetFoot(x,z,h))return {x,z,h};
    // Below the playing field the only open garage approaches are
    // on the west side. A link on a deck railing must stay upstairs.
    if(x>258.5&&deck.contains(x,z)){
      const open=nearbyFoot(x,z,h,true);
      if(open)return open;
      const track=campusStart('#campus/track');
      return {x:track.x,z:track.z,h};
    }
  }
  // These positions are in a classroom aisle, beyond the road network.
  if(start.storey!=null&&door)return {x,z,h,y:door.wing.height(start.storey)};
  const n=nearRoad(x,z,rideable);
  const width=n?.r.widths?laneWidth(n.x):n?.r.w;
  if(!(D.equ&&equGateLift(x,z))&&!lakePath(x,z)&&!parkPaving(x,z)&&!onMartLink(x,z)&&n&&n.e<1&&width<=9){
    const tx=Math.sin(h),tz=-Math.cos(h),o=(z-n.z)*tx-(x-n.x)*tz;
    const [cx,cz]=narrowLaneTarget(n.x,n.z,tx,tz,o,width,thingH,.96);
    const shift=facadeOffset(n.x,n.z,tx,tz,(cz-n.z)*tx-(cx-n.x)*tz,wallH)-o;
    x-=tz*shift;z+=tx*shift;
  }
  x=schoolLaneX(x,z,h);
  [x,z]=constrainBike(x,z,D.box);
  return {x,z,h};
}
function placePlayer(start){
  driving.park();
  if(start.id==='kick')lawn?.reset();
  graduationWalk=start.id==='plaza2019';
  trailTarget=start.target;
  start=safeStart(start);
  Object.assign(player,start,{v:0,tunnel:enterRamp(W.tunnel,start.x,start.z)});
  player.y=start.y??surf(player.x,player.z);
  for(const f of veh)if(f.x!=null&&Math.hypot(f.x-player.x,f.z-player.z)<18)spawn(f,player.x,player.z);
  placed=true;
  down();
}
function airCam(P,Q){
  // At a photo location, keep the eye on its landing or in the lane.
  // Rotating about the target or dollying would pass through the house.
  const rise=stopHash==='#rise2019'?schoolRise(panSeconds):null;
  const eye=atGarden?(sitePreset||gardenView):lk;
  const {dx,dy,dz}=gardenHash==='#pan18'?panOffset(panSeconds):{dx:0,dy:0,dz:0};
  const y=ground(eye.x+dx,eye.z+dz)+(sitePreset?.focus??0)+dy+(rise?.height??0);
  const p=sitePreset?.clearance?streetPitch(eye,sitePreset):eye.p;
  P.set(eye.x+dx+Math.sin(eye.yaw)*Math.cos(p)*eye.d,y+Math.sin(p)*eye.d,
    eye.z+dz+Math.cos(eye.yaw)*Math.cos(p)*eye.d);
  if(sitePreset?.clearance)P.y=Math.max(P.y,ground(P.x,P.z)+sitePreset.clearance);
  if(atGarden){
    // On a wide display include the upper window above the gate.
    // On phones preserve the handheld sightline down to both covers.
    const balcony=gardenHash==='#garden'?portraitBalcony(cam.aspect):null;
    const tilt=lk.p+(balcony?.pitch??0)-(gardenHash==='#street18'?.05*clamp((cam.aspect-.65)/.78,0,1):0);
    // Leave room for the number plaque on the right post in portrait.
    const yaw=lk.yaw+(balcony?.yaw??0)-(gardenHash==='#no2'?.025*clamp((.68-cam.aspect)/.19,0,1):0);
    v0.set(-Math.sin(yaw)*Math.cos(tilt),-Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt)).add(P);
  }else if(sitePreset?.portrait&&cam.aspect<1){
    // Re-aim a tight crop without moving the mapped camera position.
    const f=clamp((1-cam.aspect)/.54,0,1)*Math.PI/180;
    const yaw=eye.yaw-sitePreset.portrait.turn*f,tilt=p+sitePreset.portrait.down*f;
    v0.set(-Math.sin(yaw)*Math.cos(tilt),-Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt)).add(P);
  }else v0.set(lk.x,y,lk.z);
  mx.lookAt(P,v0,UP);Q.setFromRotationMatrix(mx);
  if(rise)Q.multiply(q0.setFromAxisAngle(v1.set(1,0,0),rise.tilt));
  else if(stopHash==='#plaza2019')Q.premultiply(q0.setFromAxisAngle(UP,plazaTurn(panSeconds)));
  else if(gardenHash==='#pan18')Q.multiply(q0.setFromAxisAngle(v1.set(0,0,-1),lk.roll));
  else if(sitePreset?.bankRoll)Q.multiply(q0.setFromAxisAngle(v1.set(0,0,1),sitePreset.bankRoll));
}
function start(to){
  afternoonWalk(!!D.academy&&to==='ride'&&schoolWeight(player.x,player.z)>.5);
  if(to==='ride')releaseView();
  if(atGarden&&to==='ride')leaveGarden();fly={t:0,to,P:cam.position.clone(),Q:cam.quaternion.clone(),T:calm?.01:to==='ride'?2.6:1.8};ui()}
function releaseView(){
  if(sitePreset){
    stopPan();
    const resetSky=daylightCloud()||stopHash==='#laundry';
    stopHash='';
    if(sitePreset.fov){cam.fov=rideFov;cam.updateProjectionMatrix()}
    sitePreset=null;
    if(resetSky)setTime(time);
    if(siteLook(location.hash))bookmark('');
  }
}
function down(resumeDeck){resetInput();look.x=look.y=0;snap(resumeDeck);mode='air';start('ride')}
function toAir(view){
  if(fly)return;
  if(driving.active&&!leaveCar())return;
  // Exiting a car moves the player to a free door or bumper.
  view??={x:player.x,z:player.z,d:1100,yaw:-player.h,p:.8};
  browse3D=true;
  resetInput();
  player.v=0;
  Object.assign(goal,view);
  Object.assign(lk,goal);
  mode='air';
  start('air');
}
function back(){if(!fly&&placed)down(upstairs||skywalk?.active)}
// Keep walking controls, including a held thumbstick, across a threshold.
function settleDoor(){
  walkDistance=player.v=look.y=0;
  snap();
  const hash=currentBookmark();
  if(hash.startsWith('#school/')&&!currentRoom()&&hash!=='#school/lower')
    bookmark(viewHash('bike',player.x,player.z,player.h));
  miniKey='';hud();
}
function walk(dt){
  // The car waits while someone gets in or out.
  if(boards.active){
    if(driving.active)driving.car.v=driving.car.vx=driving.car.vz=0;
    return;
  }
  if(driving.active){
    const steer=controls.steer||(key.d||key.arrowright||0)-(key.a||key.arrowleft||0);
    let gas=controls.gas-controls.brake||(key.w||key.arrowup||0)-(key.s||key.arrowdown||0);
    // Nobody steps out of a car at speed. Ask, and it pulls up first.
    if(bailing){
      if(Math.abs(driving.car.v)<1.4){bailing=false;toggleDrive();return}
      gas=0;
    }
    driving.move(player,dt,{gas,steer,brake:bailing,
      handbrake:!!(controls.handbrake||key[' ']),wet:weather.wet.value},headlights());
    const car=driving.car,g=gear(car.v,driving.handling);
    motion.kind='car';motion.speed=Math.abs(car.v);motion.gear=g.gear;motion.revs=g.revs;
    motion.slip=car.slip;motion.hit=car.hit;motion.vehicle=driving.kind;motion.air=motion.sprint=false;
    return;
  }
  const turn=(key.arrowright||0)-(key.arrowleft||0);
  player.h+=turn*dt*2.24;
  look.y=clamp(look.y+((key.arrowup||0)-(key.arrowdown||0))*dt*1.28,-.74,.84);
  let forward=(key.w||0)-(key.s||0),side=(key.d||0)-(key.a||0);
  if(controls.touch){forward=controls.move.y;side=controls.move.x}
  const hurry=run||key.shift||controls.sprint,indoors=door?.inside(player.x,player.z)||skywalk?.active;
  // Indoors an easy walk fits between the desks, and Shift breaks into a jog.
  const size=indoors?(hurry?1:.62):1;
  const [mx,mz]=push(legs,dt,{side:side*size,forward:forward*size,yaw:player.h,
    sprint:hurry&&!indoors,walk:indoors&&!hurry,jump:controls.takeJump()});
  const dx=dt?mx/dt:0,dz=dt?mz/dt:0;
  walkOutside(dx,dz,dt);
  player.v=walkDistance/(dt||1);
  player.dist+=walkDistance;
  motion.kind='foot';motion.speed=player.v;motion.air=legs.air;motion.vy=legs.vy;
  motion.landed=legs.landed;motion.lean=legs.lean;motion.wind=legs.wind;motion.vehicle=null;
  motion.sprint=player.v>4.6;motion.hit=0;
  if(walkDistance){
    const hash=currentBookmark();
    if(hash==='#school/lower'&&(player.z< -125.1||player.z> -115.5))bookmark('#walkschool');
    // Side-room links also lead back to the plaza via their own wing.
    if(hash.startsWith('#school/')&&hash!=='#school/lower'&&!door?.teaching(player.z,player.x).inside(player.x,player.z)){
      const site=doorFor(hash.slice(8))?.id;
      if(openRooms[site]==='wing'&&!door.wing.inside(player.x,player.z))bookmark('#campus/international');
      if(southStart[site])bookmark('#campus/'+southStart[site]);
      if(openRooms[site]==='lower')bookmark('#walkschool');
      if(site==='upper'||site==='high'||site==='sports')bookmark('#campus/'+site);
    }
  }
  if(door?.inside(player.x,player.z)&&player.z> -123&&player.z< -115.5)finds?.enterClass();
  if(forward<0&&walkDistance>0)finds?.backwards();
  if(walkDistance&&door&&player.z< -341&&door.wing.lift(player))return settleDoor();
}
function walkOutside(dx,dz,dt){
  const X=player.x,Z=player.z,height=player.y;
  // Doors, stairs and storeys go by the floor underfoot, even in mid-air.
  player.y-=hop;
  player.on=player.tunnel?{r:W.tunnel.link,e:0}:nearRoad(X,Z);
  // Resolve each axis separately to slide past jambs. Even at a sprint
  // the longest substep is shorter than half a floor-mask cell.
  const steps=Math.ceil(Math.hypot(dx,dz)*dt/.03);
  for(let i=0;i<steps;i++){
    const x=player.x+dx*dt/steps,z=player.z+dz*dt/steps;
    const step=skywalk?.active?null:tunnelStep(W.tunnel,player,x,z,1,dt/steps);
    player.tunnel=step?.[2];
    if(step){
      [player.x,player.z]=step;
    }else{
      [player.x,player.z]=slide(x,z);
    }
  }
  [player.x,player.z]=constrainBike(player.x,player.z,D.box);
  player.dx=player.x-X;player.dz=player.z-Z;
  walkDistance=Math.hypot(player.dx,player.dz);
  met(legs,dt,player.dx,player.dz);
  const floor=feet(player.x,player.z),top=perch(player.x,player.z,height);
  const under=Math.max(floor,top);
  player.y=touchdown(legs,dt,height,under);
  hop=player.y-floor;
  eyeY+=(player.y-eyeY)*(1-Math.exp(-dt*(legs.air?9:22)));
}
// ---------- sound
let AC,snd=true,horn,passing,engine,showerSound,ambient;
function audio(){
  if(!snd)return;
  if(AC){
    if(!paused && AC.state==='suspended')AC.resume();
    return;
  }
  try{
    AC=new(window.AudioContext||webkitAudioContext)();
    const n=roadNoise(AC);
    stepNoise=n;
    if(AC.createStereoPanner){passing=trafficSound(AC,n);engine=driveSound(AC,n)}
    ambient=neighbourhoodSound(AC,thingH,W.waters);
  }catch{
    AC?.close();
    AC=horn=passing=engine=showerSound=ambient=null;
  }
}
// A short filtered noise burst follows distance travelled, with softer
// contact on carpet. Traffic, rain and local ambience share this context.
let stepPhase=0,stepNoise;
function footfall(running){
  if(!AC||!snd||AC.state!=='running')return;
  const inside=door?.inside(player.x,player.z),now=AC.currentTime;
  const source=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
  filter.type='lowpass';filter.frequency.value=inside?380:830;
  source.buffer=stepNoise;
  source.playbackRate.value=.88+Math.random()*.23;
  gain.gain.setValueAtTime(.001,now);
  gain.gain.linearRampToValueAtTime((running?.26:.17)*(inside?.5:1),now+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.136);
  source.connect(filter).connect(gain).connect(AC.destination);
  source.start(now,0,.16);
}
// ---------- interface
const pins=mapPlaces(D,W.roads);
document.fonts?.addEventListener('loadingdone',()=>{
  for(const p of pins)p.w=p.h=undefined;
});
// A few POIs land on the far side of the landmark when snapped to
// the closest street. Face the entrance, preserving the actual map pin.
const pinStarts={'祈福湖':'#lakewalk','千色园':'#parkride','祈福大道正门':'#maingate','市广路站':'#metrob','祈福水上世界':'#club','祈福名都':'#mingduentry'};
const menu=mapControls($,pins,({x,z,zh,hash},source)=>{
  if(fly || mode!=='air')return;
  audio();
  if(browse3D&&source==='label'&&!atGarden&&!stopHash){
    centreAir(goal,x,z,D.box);
    goal.d=Math.min(goal.d,255);
    return;
  }
  const target=hash||pinStarts[zh]||'';
  if(target){
    placePlayer(rideStart(target));
    if(fly&&hash)fly.T=.01;
  }else land(x,z);
  if(fly&&(target||rideStart(location.hash))){
    // Leave the browser at the chosen start. Returning to an ordinary
    // pin clears a previous street's lighting and reload destination.
    bookmark(target);
    setTime(time);
  }
});
const pinsEl=$('pins');
let pinsShown=null,pinsKey='';
function doPins(){
  const show=mode==='air'&&!fly&&!atGarden&&(!sitePreset||lk.d>=Math.max(245,sitePreset.d*1.14));
  if(pinsShown!==show){pinsShown=show;pinsEl.hidden=!show;pinsKey=''}
  if(!show)return;
  const {x:cx,y:cy,z:cz}=cam.position,{x:qx,y:qy,z:qz,w:qw}=cam.quaternion;
  const key=`${cx.toFixed(3)},${cy.toFixed(3)},${cz.toFixed(3)},${qx.toFixed(5)},${qy.toFixed(5)},${qz.toFixed(5)},${qw.toFixed(5)},${innerWidth},${innerHeight},${browse3D},${placed},${pins[0]?.w??-1}`;
  if(key===pinsKey)return;
  pinsKey=key;
  for(const p of pins){if(p.w==null){p.w=p.b.offsetWidth;p.h=p.b.offsetHeight}}
  const used=[[0,0,Math.min(520,innerWidth*.6),110],[innerWidth-480,0,480,innerWidth<410&&placed?118:74]];
  if(browse3D){
    used.push([innerWidth/2-12,innerHeight/2-12,24,24]);
    used.push(innerHeight<=460?[innerWidth-210,innerHeight-74,210,74]:[innerWidth-70,innerHeight-215,70,215]);
  }
  for(const p of pins){
    v0.set(p.x,ground(p.x,p.z)+25,p.z).project(cam);
    const x=(v0.x+1)/2*innerWidth,y=(1-v0.y)/2*innerHeight;
    const a=x-p.w/2,b=y-p.h-16;
    const ok=v0.z<1&&a>4&&a+p.w<innerWidth-4&&b>4&&y<innerHeight-10&&!used.some(u=>a<u[0]+u[2]+5&&a+p.w+5>u[0]&&b<u[1]+u[3]+5&&b+p.h+5>u[1]);
    const vis=ok?'':'hidden';
    if(p._vis!==vis){p._vis=vis;p.b.style.visibility=vis}
    if(ok){
      used.push([a,b,p.w,p.h]);
      const tf=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;
      if(p._tf!==tf){p._tf=tf;p.b.style.transform=tf}
    }
  }
}
const schoolButton=$('walkSchool');
function schoolLabel(){
  if(schoolButton.disabled)return lang==='zh'?'校园加载中…':'Loading school…';
  return lang==='zh'?'走进英校':'Walk into school';
}
function schoolShortcut(){
  const hide=mode!=='air'||!!fly||!!stopHash||atGarden||!D.academy||paused||
    goal.x<224||goal.x>406||goal.z< -584||goal.z>76;
  if(schoolButton.hidden!==hide)schoolButton.hidden=hide;
}
function ui(){
  setPlaza2018(stopHash?.endsWith('2018'));
  if(stopHash==='#play2018')lawn?.reset();
  document.body.classList.remove('clearPhoto');
  const air=mode==='air',garden=(atGarden||!!stopHash)&&air&&!fly;
  $('airTools').hidden=$('airAim').hidden=!browse3D||!air||!!fly||garden;
  if(!$('airTools').hidden)tiltLabel();
  $('gardenStop').hidden=!garden;
  panUI();
  schoolShortcut();
  schoolButton.lastElementChild.textContent=schoolLabel();
  $('photoViews').textContent=lang==='zh'?'实景视角':'Photo views';
  if(inPhotos)$('gardenStop').querySelector('b').textContent=lang==='zh'?'祈福新邨 · 实景视角':'Clifford Estates';
  const film=filmSources[stopHash];
  setFilmSource($('filmSource'),film,lang==='zh');
  $('gardenStop').querySelector('b').hidden=!!film||gardenHash==='#pan18';
  $('gardenRide').textContent=lang==='zh'?'附近步行':'Walk nearby';
  $('gardenMap').textContent=lang==='zh'?'鸟瞰':'Aerial view';
  const viewpoints=$('gardenFacing');
  viewpoints.setAttribute('aria-label',lang==='zh'?'切换视角 · 位置为估计':'Viewpoint · Approximate site');
  for(const option of viewpoints.options)option.textContent=(stopViews[option.value]||photoOptions[option.value])[lang==='zh'?1:0];
  if(atGarden||stopHash)viewpoints.value=stopHash||gardenHash;
  $('bExplore').textContent=lang==='zh'?'二维':'2D';
  $('bExplore').title=lang==='zh'?'二维地图':'2D map';
  $('bRideHere').textContent=lang==='zh'?'在此步行':'Walk here';
  $('bRideHere').hidden=!air||!!fly||garden;
  menu.update(lang,air&&!fly);$('corner').hidden=false;$('tools').hidden=paused||!air||garden;$('hud').hidden=air;$('bMap').textContent=lang==='zh'?'返回原处':'Back';$('bMap').hidden=!placed;syncDriveUI();
}
let driveBlocked=false;
function syncDriveUI(near=mode==='ride'&&!driving.active&&access.available(player,driving.car)){
  const active=driving.active,air=mode==='air',zh=lang==='zh';
  const btn=$('bDrive');
  driveBlocked=!!fly||atGarden||air&&!!stopHash||!air&&!active&&
    !!(upstairs||skywalk?.active||player.tunnel||door?.inside(player.x,player.z));
  // On foot the prompt is there only when there is a car to get into.
  btn.hidden=driveBlocked||paused||!active&&!avatar.resident.drives||!air&&!active&&!near;
  btn.toggleAttribute('data-car',active||near);
  const label=active?(zh?'下车':'Exit car'):near?(zh?'上车':'Get in'):(zh?'驾驶':'Drive');
  if(btn.textContent!==label){btn.textContent=label;btn.title=label+' (F)'}
  $('openLens').hidden=active||air;
  document.body.classList.toggle('driving',active);
  pad.update(!air&&!fly&&!paused&&!lens.active,active,lang);
}
const boardPose=()=>({...driving.car,halfWidth:playerModel.halfWidth,halfLength:playerModel.halfLength});
// Which side of a car a point is on: -1 the driver's door, 1 the kerb side.
const doorSide=(car,p)=>(p.x-car.x)*Math.cos(car.h)+(p.z-car.z)*Math.sin(car.h)<0?-1:1;
function leaveCar(walks=false){
  const pose=boardPose();
  if(!driving.exit(player))return false;
  if(walks)boards.leave(pose,doorSide(pose,player),null,{place:{x:player.x,y:player.y,z:player.z,h:player.h},mesh:playerModel.root});
  look.x=look.y=0;
  snap();
  bookmark(viewHash('bike',player.x,player.z,player.h));
  return true;
}
function toggleDrive(pickRay,origin){
  if(paused||fly||lens.active||mode==='ride'&&skywalk?.active||driveBlocked)return;
  if(boards.active){boards.skip();return}
  if(!driving.active&&!avatar.resident.drives)return;
  const near=mode==='ride'&&!driving.active?driving.nearby(player,pickRay):null;
  const from={x:player.x,y:player.y,z:player.z,h:legs.h??player.h};
  if(driving.active){
    if(Math.abs(driving.car.v)>3){bailing=!bailing;return}
    bailing=false;
    if(!leaveCar(true))return;
  }else{
    const requireCar=mode==='ride'&&$('bDrive').hasAttribute('data-car');
    if(!driving.enter(player,origin??(mode==='air'?goal:player),headlights(),pickRay,requireCar)){
      if(requireCar&&!pickRay){miniKey='';syncDriveUI(false)}
      return;
    }
    if(near&&Math.hypot(from.x-driving.car.x,from.z-driving.car.z)<7){
      const pose=boardPose(),side=doorSide(pose,from);
      driving.car.v=driving.car.vx=driving.car.vz=0;
      boards.enter(pose,side,null,{place:from,mesh:playerModel.root});
      if(near.traffic)boards.stepOut(pose,-side,{mesh:playerModel.root});
    }
    releaseView();
    mode='ride';placed=true;
    if(skywalk)skywalk.active=false;
    upstairs=graduationWalk=false;
    look.x=look.y=walkDistance=0;
    endTrail();
    afternoonWalk(!!D.academy&&schoolWeight(player.x,player.z)>.5);
    bookmark(viewHash('drive',player.x,player.z,player.h));
  }
  resetInput();menu.closePlaces();ui();
  miniKey='';hud();
  cvs.focus({preventScroll:true});
}
function activePhoto(){
  if(mode!=='air'||fly||!(stopHash||gardenHash))return;
  const photo=stopHash||gardenHash;
  if(sitePreset&&Object.hasOwn(landmarkViews,photo))return {photo,...mapEye(sitePreset)};
  return photoStops.find(p=>p.photo===photo);
}
function mapPosition(){
  // A panorama is located at the eye, which may be tens of metres from
  // the look target. In particular the lake view starts on the bank.
  const {x,z}=mode==='ride'||fly?.to==='ride'?player:activePhoto()||lk;
  return [clamp(x,D.box[0],D.box[1]),clamp(z,D.box[2],D.box[3])];
}
$('bExplore').onclick=()=>{
  const photo=activePhoto();
  if(photo)try{sessionStorage.setItem('clifford-map-camera',photo.photo)}catch{}
  moveTo('explore',...mapPosition(),mapZoom);
};
// Only use an unsnapped point on a walkable surface, well clear of
// walls and parked bodies. On the track the garage underneath has
// different barriers. Use exactly the floor that snap() will select.
function streetFoot(x,z,h){
  if(deck.contains(x,z)){
    if(x>258.5&&deck.safe(x,z))return {x,z,h,precise:true};
    return;
  }
  if(blocked(x,z)||!clearFoot(x,z,.46)||
     W.inWater(x,z)&&!onPier(x,z)||driving.actor&&vehicleContact(x,z,driving.actor))return;
  if(D.waterClub&&x>675&&x<790&&z> -862&&z< -763&&
      (W.inside(gardenDeck,x,z)||W.inside(channelDeck,x,z)))return;
  if(!(nearRoad(x,z,rideable)?.e<2.4||lakePath(x,z)||surf(x,z)-ground(x,z)>.035||
       qingyiFoot(x,z)||luyiFoot(x,z)||rowWalkAt(x,z)||shoreFoot(x,z)||qianseFoot(x,z)||gardenLawn(x,z)||ninthLawn(x,z)||
       D.yiyunCourt&&yiyunOnWalk(x,z)||
       D.mingjia&&mingjiaVerge(x,z)))return;
  return {x,z,h,precise:true};
}
function nearbyFoot(x,z,h,deckOnly=false){
  const here=!deckOnly&&streetFoot(x,z,h);
  if(here)return here;
  // Some camera origins sit directly on a tree or in a parked body.
  // Prefer a step to either side of the original sightline.
  for(const r of deckOnly?[.75,1.5,1.75,2.5,4,7,10]:[.75,1.5,2.5,4]){
    for(let k=0;k<12;k++){
      const a=h+k*Math.PI/6,X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
      if(deckOnly&&!deck.contains(X,Z))continue;
      const spot=streetFoot(X,Z,h);
      if(spot)return spot;
    }
  }
}
// Guide cameras behind fences, beyond planting or above an unwalkable surface.
// Keep the original view. Walk starts on a checked approach facing the subject.
const guideApproaches=[
  [1118.98,209.92,1164.62,188.4,-90],[1124.55,211.87,1164.62,188.4,-90],
  [-173.65,-288.85,-183,-284.7,-42],[-201.9,-285.7,-200.78,-289.88,161],
  [-307,-242.6,-295,-242.6,270],[901,-537,894.45,-537,21],
  [401.66,-348.4,400.36,-341.01,32],[502.1,828,500.39,823.3,0],
  [573,-1052,571.39,-1070.43,150],[452,-922,454.57,-914.95,0]
];
function surveyFoot(point,y){
  const eye=mapEye(point);
  if(y-ground(eye.x,eye.z)>8.01)return;
  // Garden and pool photographs can look out from behind a fence.
  // Keep the viewpoint available and start the walk on the public side.
  const approach=kangyiWalk(eye.x,eye.z);
  if(approach){
    const [x,z,h=-point.yaw]=approach;
    return streetFoot(x,z,h);
  }
  // The photographed sightline sits above the canal. Its dry east
  // bank has the same view of the sign and both pairs of lamps.
  const upperCanal=Math.abs(eye.x-757.2)<.01&&
    (Math.abs(eye.z+821.3)<.01||Math.abs(eye.z+837.8)<.01);
  if(D.waterClub&&(upperCanal||Math.abs(eye.z+791)<9&&W.inside(channelDeck,eye.x,eye.z))){
    if(clearFoot(785.4,-791,.46)&&!blocked(785.4,-791))return {x:785.4,z:-791,h:-1.73};
    return;
  }
  if(deck.contains(eye.x,eye.z)&&y<=deck.height(eye.x,eye.z))return;
  const near=nearbyFoot(eye.x,eye.z,-point.yaw);
  if(near)return near;
  for(const [a,b,x,z,bearing] of guideApproaches)
    if(Math.abs(eye.x-a)<.01&&Math.abs(eye.z-b)<.01)return streetFoot(x,z,bearing*Math.PI/180);
}
$('bRideHere').onclick=()=>{
  if(fly||paused||mode!=='air')return;
  const point=browse3D?goal:lk,{x,z}=point;
  if(placed&&!sitePreset&&Math.hypot(x-player.x,z-player.z)<.1)return back();
  const site=D.academy&&nearestStop(x,z,false);
  const home=!placed&&Math.hypot(x-schoolDrive.x,z-schoolDrive.z)<.1;
  if(site&&Math.hypot(site.x-x,site.z-z)<(home?28:2))return startCampus(site);
  const framed=sitePreset&&Math.hypot(x-sitePreset.x,z-sitePreset.z)<.1;
  if(framed&&sitePreset.walk)land(...sitePreset.walk);
  else{
    let spot;
    if(framed&&currentBookmark().startsWith('#survey/'))spot=surveyFoot(point,cam.position.y);
    if(!spot&&browse3D)spot=nearbyFoot(x,z,-point.yaw);
    if(spot)placePlayer(spot);
    else land(x,z);
  }
  if(fly)bookmark(viewHash('bike',player.x,player.z,player.h));
};
let trailTarget;
function endTrail(){
  trailTarget=undefined;
  $('trail').hidden=true;
  if(location.hash.startsWith('#walkto/'))bookmark('');
  miniKey='';
}
async function startCampus(site){
  if(fly||paused||!D.academy)return;
  // Once loaded, apply directory actions in the same input tick.
  if(!door)await ensureSchool();
  if(fly||paused||!door)return;
  menu.closePlaces();audio();
  bookmark(site.target?'#walkto/'+site.target.id:site.id==='lower'?'#walkschool':(site.storey!=null?'#showcase/':site.rooms?'#campus/':'#xueyuan/')+site.id);
  placePlayer(site);fly.T=.01;
}
async function visitRoom(id,shot=0){
  driving.park();
  if(trailTarget)endTrail();
  // A directory shortcut puts the walker at the same door as a visit
  // on foot. Return through that doorway to continue around campus.
  if(id!=='lower'&&!openRooms[id])return;
  if(!door)await ensureSchool();
  if(!door)return;
  resetInput();
  const start=id==='lower'?{...schoolStart,z:-123.94}:door[openRooms[id]].arrival(null,0,id,shot);
  Object.assign(player,start,{tunnel:null,on:null});
  settleDoor();
}
const showCampus=campusGuide({$,go:startCampus,endTrail,visit:visitRoom});
schoolButton.onclick=async()=>{
  if(!door){
    schoolButton.disabled=true;
    schoolButton.lastElementChild.textContent=schoolLabel();
    let failed=false;
    try{await ensureSchool()}
    catch(err){
      failed=true;
      console.warn('School unavailable',err);
    }finally{
      schoolButton.disabled=false;
      schoolButton.lastElementChild.textContent=failed?(lang==='zh'?'重试加载校园':'Retry school'):schoolLabel();
    }
    // A walk or drive started during the download takes precedence.
    if(failed||schoolButton.hidden||mode!=='air')return;
  }
  startCampus(campusStart('#walkschool'));
};
$('campusButton').onclick=nearby;
function nearby(){
  if(mode==='ride'&&!fly&&!paused&&!$('campusButton').hidden){
    resetInput();
    const atWing=door.wing.inside(player.x,player.z);
    showCampus(lang,nearestStop(player.x,player.z,!graduationWalk),streetStop(player.x,player.z),
      atWing?door.wing.storey(player):null,trailTarget);
  }
}
let compassAngle;
const compass=$('airNorth').firstElementChild;
$('airNorth').onclick=()=>{goal.yaw=northYaw(goal.yaw)};
function tiltLabel(){
  $('airTilt').textContent=goal.p>1.4?(lang==='zh'?'倾斜':'Tilt'):(lang==='zh'?'俯视':'Top');
}
$('airTilt').onclick=()=>{goal.p=goal.p>1.4?.73:1.53;tiltLabel()};
$('airIn').onclick=()=>zoomAir(1/1.6);
$('airOut').onclick=()=>zoomAir(1.6);
function changeQuality(){
  const target=qualityURL(compact?'full':'compact');
  if(target===location.href)location.reload();
  else location.replace(target);
}
function words(){
  for(const [id,en,zh] of [['airNorth','Face north','朝北'],['airIn','Zoom in','放大'],['airOut','Zoom out','缩小']]){
    $(id).title=lang==='zh'?zh:en;
    $(id).setAttribute('aria-label',$(id).title);
  }
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  lens.labels();
  const guide=lang==='zh'?'学院路、校园和室内 (E)':'Street, grounds and rooms (E)';
  $('campusButton').title=guide;
  $('campusButton').setAttribute('aria-label',guide);
  $('bPause').setAttribute('aria-label',lang==='zh'?'地图与菜单':'Map and menu');$('bPause').title=(lang==='zh'?'地图与菜单':'Map and menu')+' (Esc)';
  glass.language(lang==='zh');little.forget();miniKey='';hudK='';
  if(paused)screen.update();
  $('about').textContent=L('about');
  $('credits').querySelector('summary').textContent=lang==='zh'?'制作与来源':'Credits';
  ui();
}
// Put the player down at a chosen place. The camera starts above it, so a
// trip across the estate never flies through the houses in between.
function arrive(spot){
  if(fly)return;
  const site=D.academy&&spot.hash&&campusStart(spot.hash);
  if(site)return startCampus(site);
  const start=spot.hash&&rideStart(spot.hash)||spot;
  const from={x:start.x,z:start.z,d:calm?60:430,yaw:-(start.h??0),p:.92};
  Object.assign(lk,from);Object.assign(goal,from);
  releaseView();
  if(atGarden)leaveGarden();
  airCam(cam.position,cam.quaternion);
  placePlayer(start);
  bookmark(spot.hash||viewHash('bike',player.x,player.z,player.h));
}
// The nearest place to stand, facing along the street.
function standNear(x,z){
  if(!estatePlan().inside(x,z))return null;
  const r=nearRoad(x,z,rideable),h=r?Math.atan2(r.tx,-r.tz):0;
  const s=nearbyFoot(x,z,h)||landing(x,z,h);
  return s&&{x:s.x,z:s.z,h:s.h??h,precise:s.precise};
}
function chooseResident(id){writeResident(store,id);resident=id;avatar.setResident?.(id)}
let resident=readResident(store)||residents[0].id;
function beginAt(spot){
  chooseResident(spot.resident||resident);
  words();
  if(!spot.air)arrive({...spot,hash:spot.place});
}
// Show a change of light behind the pause screen.
function glimpse(){if(!graphicsLost){tick(.001);renderWorld()}}
const leavePause=f=>()=>{pause(false);f()};
let paused=false;
function pause(v,tab) {
  if(v===paused||v&&fly)return;
  paused=v;
  if(v)AC?.suspend();
  else if(AC)AC.resume();
  else if(mode==='ride')audio();
  for(const id of ['view','tools','pins','gardenStop','airTools','hud','walkSchool','corner','prompt','pad'])$(id).inert=v;
  document.body.classList.toggle('paused',v);
  v?screen.open(tab):screen.close();
  $('tools').hidden=v||mode!=='air'||!!(atGarden||stopHash);
  schoolShortcut();
  $('credits').open=false;
  resetInput();syncDriveUI();
  (v?$('resume'):cvs).focus({preventScroll:true});
}
const tap=(id,f)=>$(id).onclick=e=>{f();if(e.detail)$(id).blur()};tap('bDrive',()=>{audio();toggleDrive()});
tap('bMap',()=>mode==='air'?back():toAir());tap('bPause',()=>pause(true));tap('resume',()=>pause(false));
const zoneAt=districtNames(D.zones,W.roads);let mt=0,hudK='';
function localStreetName(r,x){
  // The survey names only the northbound half of this divided avenue.
  if(D.avenueApproach&&r.i===7&&!r.n)return '祈福大道';
  if(D.aqu){
    const name=fuxiangName(r,x);
    if(name!==r.n)return name;
  }
  return D.bqu?fulinName(r,x):r.n;
}
let lastStreet,translatedStreet;
function hudStreet(r,x){
  const name=localStreetName(r,x);
  if(!name||lang==='zh')return name;
  if(name!==lastStreet){
    lastStreet=name;
    translatedStreet=streetName(name);
  }
  return translatedStreet;
}
let miniSports,miniKey='',miniSchool=null,miniGuide=null;
const drawGardens=gardenMini(D,W.tops,mall,villaLines.concat(gardenLines,rowLines));
const academyTops=W.tops.filter(t=>t.academy);
// The finished streets and roofs, shared by the little map and the pause map.
let plan;
function estatePlan(){
  if(plan)return plan;
  const tall=new Set(W.tops.filter(t=>t.top-t.lo>22||t.floors>6).map(t=>t.p));
  return plan=estateMap({D,pts:W.pts,roads:W.roads,roofs:mapFootprints(W).map(p=>({p,tall:tall.has(p)}))});
}
// One sheet of the street map in world metres, drawn when the last runs out.
function paintSheet(g,px,pz,zoom){
  const school=miniSchool,guide=miniGuide,m=sheetSize/2/zoom,map=estatePlan();
  const near=(x,z,w,d)=>Math.abs(px-x)<w+m&&Math.abs(pz-z)<d+m;
  map.ground(g,px-m,px+m,pz-m,pz+m,zoom,0,2);
  map.ground(g,px-m,px+m,pz-m,pz+m,zoom,3);
  drawGardens(g,px,pz,m);
  springGuide?.draw(g,px,pz);
  if(D.qiTurn)drawQingyi(g,px,pz);
  if(D.academy&&near(294,-213,50,97))drawEntrance(g,.95);
  if(fleet&&near(266,-178,15,127))drawWestYards(g,.95,graduationWalk);
  map.ground(g,px-m,px+m,pz-m,pz+m,zoom,2,3);
  if(D.cqu&&D.equ&&near(stopX,stopZ,12,12)){
    g.fillStyle=ink.roof;
    g.fillRect(stopX-pitch/2,stopZ-2.5*pitch,pitch,5*pitch);
  }
  if(guide&&D.academy&&near(239.39,-121.8,14,14)){
    // Road 192 at 468.5 m. Only the walking zoom resolves individual bars.
    g.fillStyle='#758481';g.fillRect(233.89,-123.4,11,3.2);
    g.fillStyle='#fffefa';
    for(let i=0;i<11;i++)g.fillRect(244.09-i*.95,-123.4,.5,3.2);
  }
  if(player.tunnel){
    g.beginPath();
    for(const [x,z] of W.tunnel.link.p)g.lineTo(x,z);
    g.strokeStyle='#f6c477';g.lineWidth=6;g.stroke();
  }
  if(school){
    g.fillStyle='#4f9a8b';
    for(const roof of academyTops)g.fill(miniOutline(roof),'evenodd');
    if(near(324,-448,76,135))(miniSports??=sportsMap(D))?.draw(g,.95);
    if(near(314,10,49,61))drawDormWalk(g,.95);
    if(near(365,-235,26,36))drawPool(g,.95);
    if(near(345,-230,17,192))drawFieldWalk(g,zoom);
  }
  if(D.academy&&near(286,-340,56,58)){
    drawGateFive(g,.95);drawCrossing(g,zoom);
    if(guide&&near(304.5,-326,23,8))drawPlazaEntry(g);
  }
  const unit=.95/zoom;
  // Parked cars you could take.
  if(!guide){
    g.fillStyle='#cfe3d6';g.beginPath();
    const all=by[4].m,r=1.5*Math.sqrt(unit);
    for(let i=0;i<by[4].n;i++){
      const x=all[16*i+12],z=all[16*i+14];
      if((all[16*i]||all[16*i+2])&&Math.abs(x-px)<m&&Math.abs(z-pz)<m)g.rect(x-r,z-r,2*r,2*r);
    }
    g.fill();
  }
  if(school){
    g.fillStyle='#64e6ca';g.strokeStyle='#15493d';g.lineWidth=2*unit;
    const mark=(x,z)=>{
      const r=5*unit;
      g.fillRect(x-r,z-r,2*r,2*r);g.strokeRect(x-r,z-r,2*r,2*r);
    };
    mark(entranceX,entranceZ);
    mark(schoolStart.x,-125.1);mark(schoolStart.x,-95.4);
    for(const d of entrances)if(!d.inside)mark(d.x,d.z);
  }
}
// What moves or belongs to this moment goes on top, every time.
function paintLive(g,px,pz,zoom){
  const unit=.95/zoom;
  way.draw(g,zoom,ink.route);
  g.fillStyle='#fff6e2';
  for(const v of veh)if(v.x!=null&&Math.abs(v.x-px)*zoom<132&&Math.abs(v.z-pz)*zoom<132){
    g.beginPath();g.arc(v.x,v.z,3.4*unit,0,7);g.fill();
  }
  if(driving.car&&!driving.active){
    g.save();g.translate(driving.car.x,driving.car.z);g.rotate(driving.car.h);g.scale(unit,unit);
    g.fillStyle='#19c9b4';g.strokeStyle='#f7ffff';g.lineWidth=2.5;
    g.fillRect(-5,-8,10,16);g.strokeRect(-5,-8,10,16);g.restore();
  }
  if(miniGuide)drawTrail(g,player,miniGuide,zoom);
  if(!player.tunnel&&finds)for(const l of finds.list)if(l.t<2&&!l.o&&!finds.got.has(l.id)&&Math.hypot(l.x-px,l.z-pz)*zoom<150){
    g.fillStyle=l.t?'#8fd0e6':'#ffc14d';g.beginPath();g.arc(l.x,l.z,6.5*unit,0,7);g.fill();
  }
}
const little=miniMap($('mini'),paintSheet,paintLive),mini=little.pen;
const way=waypoints({roads:W.roads,landing,nearRoad});
const glass=driveHud({$});
let miniX=0,miniZ=0,miniH=9,miniWait=0,miniStill=0,miniInside=false,wayShown='';
// Turning and moving redraw the small canvas only: one picture and a few marks.
function littleMap(dt){
  if((miniWait-=dt)>0||miniInside)return;
  miniWait=compact?.045:.03;
  const h=player.h;
  if((miniStill+=miniWait)<.3&&Math.abs(player.x-miniX)+Math.abs(player.z-miniZ)<.04&&Math.abs(h-miniH)<.004)return;
  miniX=player.x;miniZ=player.z;miniH=h;miniStill=0;
  // Show the next bend on a school walk, and a wider piece from a car.
  const zoom=miniGuide?4.25:driving.active?.62:.95;
  little.draw(miniX,miniZ,h,zoom,(miniSchool?1:0)+(miniGuide?2:0)+(player.tunnel?4:0)+(graduationWalk?8:0)+(fleet?16:0)+(door?32:0),lang==='zh'?'北':'N');
}
function showWay(){
  const s=!way.goal?'':way.left<950?Math.round(way.left/10)*10+(lang==='zh'?' 米':' m'):(way.left/1000).toFixed(1)+(lang==='zh'?' 公里':' km');
  if(s===wayShown)return;
  wayShown=s;$('wayLeft').hidden=!s;$('wayLeft').textContent=s;
}
const screen=pauseMenu({$,map:estatePlan,people:residents,lang:()=>lang,calm,budget:compact?1200000:2600000,waypoint:way,
  state:()=>({player:mode==='ride'||fly?player:{x:lk.x,z:lk.z,h:-lk.yaw},car:driving.active?null:driving.car,
    canCall:mode==='ride'&&!driving.active&&!driveBlocked&&avatar.resident.drives,canPhoto:mode==='ride'&&!driving.active,
    resident,rain:weather.enabled,sound:snd,time,compact,fixedQuality:graphics.mobileSafari||!hdr||maxSize<4096,
    photos:Object.entries(photoOptions).map(([hash,[en,zh]])=>[hash,en,zh])}),
  act:{resolve:standNear,describe:spotName,resume:()=>pause(false),
    go:p=>{pause(false);audio();arrive(p)},
    car:leavePause(()=>{audio();toggleDrive()}),
    air:leavePause(()=>{if(mode==='ride')toAir()}),
    flat:()=>$('bExplore').click(),
    routes(){const url=new URL(location.href);url.searchParams.set('quality','map');location.assign(url.href)},
    camera:leavePause(()=>$('openLens').click()),
    language(){lang=lang==='zh'?'en':'zh';try{localStorage.setItem('ride-lang',lang)}catch{}words()},
    sound(){snd=!snd;if(!snd&&AC){AC.close();AC=horn=passing=engine=showerSound=ambient=null}words()},
    quality:changeQuality,
    rain(){setRain(!weather.enabled);weather.tick(30,true);AC?.suspend();glimpse()},
    time(i){setTime(i);glimpse()},
    photo(hash){
      if(driving.active&&!leaveCar())return;
      pause(false);mode='air';player.v=0;openPhoto(hash);cvs.focus({preventScroll:true});
    },
    resident:chooseResident}});
function qianseName(x,z,n,zh){
  if(x<102||x>131||z< -592||z>84)return;
  if(inQiansePlaza(x,z))return x<110.5?(zh?'柱廊':'Colonnade'):(zh?'圆广场':'Round plaza');
  if(onMartLink(x,z))return zh?'便利店旁':'Mart passage';
  if(playFloor(x,z)!=null)return zh?'滑梯平台':'Slide platform';
  if(atShade&&sunFloor(x,z)!=null)return zh?'太阳门':'Sun arch';
  if(atShade&&cascadeFloor(x,z)!=null)return zh?'假山石阶':'Rock garden stairs';
  if(parkPaving(x,z)){
    if(z> -85)return zh?'林间凉亭':'Woodland shelter';
    if(z> -529&&z< -479)return zh?'龟兔竞赛场':'Tortoise and rabbit';
    if(z> -378&&z< -333)return zh?'砖径':'Brick walk';
    if(z> -431&&z< -378)return zh?'长廊步道':'Shelter walk';
    return zh?'花园步道':'Garden walk';
  }
  if(n?.r.i===580&&n.e>0&&n.e<1.6&&x>n.x)return zh?'绿怡东路步道':'Lüyi East footway';
}
function shoreName(x,z,n,zh){
  if(x<237||x>596||z<370||z>871)return;
  if(z<445){
    if(lakeShadeFoot(x,z))return zh?'北岸凉亭':'North shore shelter';
    if(fountainPaving(x,z)){
      if(z>407)return zh?'林间小径':'Grove path';
      if(z<387.5)return zh?'水池入口':'Pool entrance';
      return zh?'北岸水池':'North shore pool';
    }
    if(northPaving(x,z))return x>380&&z>399?(zh?'北岸观景台':'North overlook'):(zh?'北岸步道':'North shore walk');
  }
  if(lookoutFloor(x,z)!=null)return lookoutName[zh?0:1];
  if(z>748){
    const top=pierHeight(x,z);
    if(x>517&&top!=null){
      if((zh||top<pierTop)&&pierStation(x,z)[0]<-1.65)return zh?'游船码头':'Boat jetty';
      if(top<pierTop)return zh?'游船泊位':'Boat slips';
      return zh?'栈桥步道':'Boat jetty';
    }
    if(onLakePlaza(x,z)){
      const [d,u]=plazaStation(x,z);
      if(d<=9.5&&Math.abs(u)<2.5)return zh?'游船码头':'Boat jetty';
      if(d>=8&&d<=30.75&&Math.abs(Math.abs(u)-3.5)<=1)return zh?'池畔步道':'Poolside walk';
      return zh?'水池广场':'Reflecting pool';
    }
    if(sandCourt(x,z))return zh?'沙滩排球场':'Sand volleyball';
    if(sailApproach(x,z)||top!=null)return zh?'双帆亭步道':'Twin Sails walk';
    if(southFan(x,z))return zh?'南岸小广场':'South forecourt';
    if(galleryLift(x,z)>0)return zh?'南岸长廊':'South shore gallery';
    if(ringEntry(x,z))return zh?'南岸岔口':'South shore fork';
    if(ringWalk(x,z))return zh?'西南入口':'Southwest entrance';
  }
  if(n?.e<.5){
    if(n.r.i===718)return zh?'西岸步道':'West shore walk';
    if(n.r.i===713)return zh?'东岸步道':'East shore walk';
  }
}
function hud(){
  const room=currentRoom();
  if(room){
    if(trailTarget)endTrail();
    const indoorKey=[room.id,Math.round(room.body.x*4),Math.round(room.body.y*4),Math.round(room.body.z*4),Math.round(player.h*50),lang].join();
    if(miniKey===indoorKey)return;
    miniKey=indoorKey;hudK='';miniInside=true;syncDriveUI();glass.named();
    exitCompass?.(mini,room,lang==='zh');
    $('campusButton').hidden=false;
    $('street').textContent=room.labels[lang==='zh'?1:0];
    $('zone').textContent=directions(room,room.body,lang==='zh')||(lang==='zh'?'沿指针走回出口':'Follow the arrow to the exit');
    return;
  }
  // Passing cars change the action even with a stationary walker.
  const nearCar=!driving.active&&access.available(player,driving.car);
  const key=[driving.active,nearCar,Math.round(player.x*4),Math.round(player.z*4),Math.round(player.h*50),Math.abs(look.y)<.02,lang,trailTarget?.id,door?.wing.storey(player),finds?.got.size,player.on?.r?.i].join();
  if(key===miniKey)return;
  miniKey=key;syncDriveUI(nearCar);
  if(way.goal)showWay();
  const school=door&&nearestStop(player.x,player.z,!graduationWalk);
  const street=door&&streetStop(player.x,player.z);
  const guide=trailTarget&&trailGuide(trailTarget,player,door.wing,lang);
  if(!guide)trailTarget=undefined;
  $('trail').hidden=!guide;
  if(guide&&$('trail').textContent!==guide.text)$('trail').textContent=guide.text;
  $('campusButton').hidden=!school&&!street&&!guide;
  miniSchool=school;miniGuide=guide||null;
  miniInside=!!door?.wing.inside(player.x,player.z);
  if(miniInside){galleryMap(mini,player,door.wing.storey(player),guide,door.wing);marker(mini,132,134)}
  else miniH=9;
  const {x,z,on:n}=player;
  const springWalk=springGuide?.label(x,z);
  const qingyiStreet=D.qiTurn&&(n&&n.e<=0
    ? (n.r.i===78?n.r.n:null)
    : qingyiPassageAt(x,z)?.street||qingyiPadStreet(W.roads,x,z));
  const frontage=frontageName(n,x,z,lang,W.metroSite,terminal,D.office);
  const haiqing=D.haiqing&&haiqingPlace(n,lang);
  const rowWalk=!driving.active&&rowWalkAt(x,z);
  const stopName=rowWalk?.verge===8&&avenueLabel(x,z);
  let nm,t;
  if(player.tunnel){
    nm=lang==='zh'?'鸿福隧道':'Hongfu Tunnel';
    const reverse=Math.cos(player.h-player.tunnel.h)<0;
    const metres=Math.round(reverse?player.tunnel.s:W.tunnel.length-player.tunnel.s);
    t=(lang==='zh'?(reverse?'鸿福路':'金山大道方向'):(reverse?'Hongfu Rd':'Towards Jinshan Ave'))+' · '+metres+(lang==='zh'?' 米':' m');
  }else if(mall&&(coachLane(x,z)||readerDrive(x,z))){
    [nm,t]=lang==='zh'?['祈福缤纷世界','迎福路 · 落客区']:['Clifford Wonderland','Yingfu Road · Drop-off'];
  }else if(mall&&foodLane(x,z)){
    [nm,t]=lang==='zh'?['祈福食街','鸿福路 · 落客区']:['Food Street','Hongfu Road · Drop-off'];
  }else if(mall&&z>=-755.8&&westCourtLift(x,z)>0){
    [nm,t]=lang==='zh'?['祈福缤纷汇','祈福食街 · 3号门']:['Binfenhui','Food Street · Gate 3'];
  }else if(mall&&wonderCourtLift(x,z)>0){
    const garage=x<470.3;
    [nm,t]=lang==='zh'?['祈福缤纷汇',garage?'鸿福路B':'动感乐园']:['Binfenhui',garage?'Hongfu Road B':'Wonder Park'];
  }else if(D.huoli&&onHuoliBridge(x,z)){
    [nm,t]=lang==='zh'?['活力花园','水上步道']:['Huoli Garden','Footbridge'];
  }else if(D.huoli&&(gateLift(x,z)>0||z>=-602.76&&z<=-601.75&&Math.abs(x-42)<=1.4)){
    // The map starts on the east approach a metre before the raised paving.
    nm=lang==='zh'?'活力花园':'Huoli Garden';
    if(z>=-616.9)t=lang==='zh'?'南门':'South gate';
    else if(Math.hypot(x-37.5,z+626)<11.75)t=lang==='zh'?'花园环岛':'Garden circle';
    else if(z< -636)t=lang==='zh'?'滨水步道':'Promenade';
    else t=lang==='zh'?'花园步道':'Garden walk';
  }else if(D.avenuePalms&&eightLift(x,z)||D.avenueApproach&&southAvenueLift(x,z)){
    [nm,t]=lang==='zh'?['祈福大道','路边停车位']:['Clifford Avenue','Kerbside parking'];
  }else if(D.zhongfu&&zhongfuApron(x,z)){
    const aisle=z< -605.1;
    [nm,t]=lang==='zh'?['钟福广场',aisle?'西侧通道':'停车场']:['Zhongfu Plaza',aisle?'West service lane':'Car park'];
  }else if(n?.r.i===717&&n.e<.5){
    [nm,t]=lang==='zh'?['烧烤园入口桥','祈福湖']:['BBQ Garden bridge','Clifford Lake'];
  }else if(rowWalk?.park&&rowWalk.title){
    nm=rowWalk.title[lang==='zh'?0:1];
    t=lang==='zh'?'千色园':'Qianse Garden';
  }else if((nm=qianseName(x,z,n,lang==='zh'))){
    t=lang==='zh'?'千色园':'Qianse Garden';
  }else if(lake&&(nm=shoreName(x,z,n,lang==='zh'))){
    t=lang==='zh'?'祈福湖':'Clifford Lake';
  }else if(D.shore&&x>1296&&x<1319&&z>181&&z<213.6){
    // The glass atrium sits outside the tower polygon and closer
    // to the Elite Kindergarten pin than to the centre of Tianhu.
    [nm,t]=lang==='zh'?['天湖居','北入口']:['Tianhu','North entrance'];
  }else if(D.fireStation&&(streetEdgeLift(x,z)>0||fireStationLift(x,z,ground)>0)){
    [nm,t]=lang==='zh'?['祈福消防救援站','湖景一街']:['Fire station','Lake View · 1st St'];
  }else if(D.lakeStreet&&lakeStreetLift(x,z,ground)>0){
    [nm,t]=lang==='zh'?['湖景一街','花园步道']:['Lake View · 1st St','Garden walk'];
  }else if(D.kangyi&&x>=-299&&x< -157.5&&z>454&&z<513&&[21,447,617,618,619].includes(n?.r.i)){
    const gate=x> -182&&Math.abs(z-483.42)<9;
    const circle=Math.hypot(x+247.4,z-483.8)<28.5;
    [nm,t]=lang==='zh'?['康怡居 · 蝶舞轩',gate?'祈福大道入口':circle?'喷泉环岛':z>484&&x> -230?'泳池旁':'青怡路方向']:
      ['Kangyi · Diewu',gate?'Clifford Avenue gate':circle?'Fountain circle':z>484&&x> -230?'Poolside':'Towards Qingyi Road'];
  }else if(D.kangyiInfill&&kangyiInfillLift(x,z,ground)>0){
    [nm,t]=lang==='zh'?['康怡居','花园步道']:['Kangyi','Garden walk'];
  }else if(D.aqu&&D.bqu&&nineteenthLift(x,z)>0){
    [nm,t]=lang==='zh'?['绿怡南路','棕榈步道']:['Lüyi South Road','Palm walk'];
  }else if(D.cqu&&D.equ&&!driving.active&&x>=stopX-pitch/2&&x<=stopX+pitch/2+.36&&Math.abs(z-stopZ)<=2.5*pitch){
    [nm,t]=lang==='zh'?['福荫路','翠湖居巴士站']:['Fuyin Road','Cuihu bus stop'];
  }else if(D.equ&&equGateLift(x,z)>0){
    [nm,t]=lang==='zh'?['E区','翠湖二十二路入口']:['Zone E','Cuihu 22nd Road gate'];
  }else if(D.equ&&x>245&&x<545&&z>93&&z<331&&(!n||n.e>0)&&onVillaWalk(x,z)){
    [nm,t]=lang==='zh'?['E区 · 翠湖居','花园步道']:['Zone E · Cuihu','Garden walk'];
  }else if(D.aqu&&(lawnLift(x,z)||aquPassageLift(x,z))){
    [nm,t]=lang==='zh'?['A区','花园步道']:['Zone A','Garden walk'];
  }else if(D.cqu&&cquLinkLift(x,z)){
    [nm,t]=lang==='zh'?['C区','花园步道']:['Zone C','Garden walk'];
  }else if(D.bqu&&fulinPathLift(x,z)>0){
    [nm,t]=lang==='zh'?['B区','花园步道']:['Zone B','Garden walk'];
  }else if(D.xiaofeng&&xiaofengLift(x,z,ground)>0){
    [nm,t]=lang==='zh'?['晓峰园','山坡车道']:['Xiaofeng','Hillside drive'];
  }else if(D.banshan&&(banshanLift(x,z,ground)>0||hillsideLift(hillDoors,x,z,ground)>0)){
    [nm,t]=lang==='zh'?['祈福·半山臻品','花园步道']:['Banshan Zhenpin','Garden walk'];
  }else if(D.yiyunCourt&&yiyunDrive(x,z)){
    [nm,t]=lang==='zh'?['倚云居','出口经129号岗亭']:['Rainbow Court','Exit via booth 129'];
  }else if(D.yiyunCourt&&z>454&&z<591&&(breezeLift(x,z,ground)>0||(!n||n.e>0)&&yiyunOnWalk(x,z))){
    const bridge=onYiyunBridge(x,z);
    [nm,t]=lang==='zh'?['倚云居',bridge?'花园木桥':'花园步道']:['Rainbow Court',bridge?'Garden bridge':'Garden walk'];
  }else if(D.yuxiu&&yuxiuDrive(x,z)){
    [nm,t]=lang==='zh'?['毓秀小学','下坡往晋景路']:['Yuxiu Primary','Downhill to Jinjing Road'];
  }else if(D.yuxian&&yuxianDrive(x,z)){
    [nm,t]=lang==='zh'?['毓贤学校','沿教学楼往福宁路']:['Yuxian School','Past the classrooms to Funing Road'];
  }else if(D.mingdu&&mingduCourtDrive(x,z)){
    [nm,t]=lang==='zh'?['祈福名都','往晋福路']:['Mingdu','Towards Jinfu Road'];
  }else if(D.breezeKerb&&atBreezeStreet(x,z)){
    [nm,t]=lang==='zh'?['迎风阁','祈福迎风中街']:['The Breeze','Qifu Yingfeng Zhongjie'];
  }else if(D.office&&x>626.8&&x<630.2&&z> -934.7&&z< -927.4){
    [nm,t]=lang==='zh'?['祈福集团中心','中国银行']:['Group Centre','Bank of China'];
  }else if(qingyiFoot(x,z)){
    [nm,t]=lang==='zh'?['青怡居','茶壶喷泉']:['Qingyi','Kettle fountain'];
  }else if(gardenLawn(x,z)){
    [nm,t]=lang==='zh'?['青怡居','六街花园']:['Qingyi','6th St garden'];
  }else if(stopName){
    nm=lang==='zh'?'祈福大道':'Clifford Avenue';
    t=stopName[lang==='zh'?0:1];
  }else if(rowWalk&&!rowWalk.park&&!rowWalk.verge&&(!rowWalk.one||n?.e>0)){
    t=walkTitle(rowWalk)[lang==='zh'?0:1];
    nm=rowWalk.cuiyi?(lang==='zh'?'翠怡居':'Cuiyi'):(lang==='zh'?'绿怡居':'Lüyi');
  }else if(D.cuiyiWalk&&!driving.active&&atCuiyiPavilion(x,z)){
    [nm,t]=lang==='zh'?['翠怡居','十二街凉亭']:['Cuiyi','12th St pavilion'];
  }else if(D.luyiNine&&z<=39&&firstStopLift(x,z)){
    [nm,t]=lang==='zh'?['绿怡居','一街凉亭']:['Lüyi','1st Street shelter'];
  }else if(luyiFoot(x,z)){
    [nm,t]=lang==='zh'?['绿怡居','林下长椅']:['Lüyi','Garden seats'];
  }else if(ninthLawn(x,z)){
    [nm,t]=lang==='zh'?['山泉居','九街']:['Spring Garden','9th St'];
  }else if(qingyiStreet){
    const name=qingyiStreet;
    [nm,t]=lang==='zh'?['青怡居',name.slice(2)]:['Qingyi',streetName(name).slice('Qingyi '.length)];
  }else if(springWalk){
    const number=springWalk.n.slice(3);
    [nm,t]=lang==='zh'?['山泉居',number||'花园步道']:
      ['Spring Garden',number?streetName(springWalk.n).slice('Spring Garden '.length):'Garden walk'];
  }else if(exitAFloor(x,z)!=null){
    [nm,t]=lang==='zh'?['市广路站','22号线 · A口']:['Shiguanglu','Line 22 · Exit A'];
  }else if(x>944&&x<1003&&z> -926&&z< -882&&metroCHeight(x,z,ground,W.metroSite?.portals?.[2])!=null){
    [nm,t]=lang==='zh'?['市广路站','22号线 · C口']:['Shiguanglu','Line 22 · Exit C'];
  }else if(D.hupan&&n?.r.i===10&&z>855&&z<865.6){
    [nm,t]=lang==='zh'?['豪景西路','湖畔豪庭']:['Haojing West Road','Lakeside Villas'];
  }else if(haiqing){
    [nm,t]=haiqing;
  }else if(frontage){
    [nm,t]=frontage;
    if(n.r.n)nm=hudStreet(n.r,x);
  }else{
    nm=lakePaving(x,z)?(lang==='zh'?'祈福湖畔':'Clifford Lake'):
      parkPaving(x,z)||onMartLink(x,z)||inQiansePlaza(x,z)?(lang==='zh'?'千色园':'Qianse Garden'):
      n&&n.e<3?(hudStreet(n.r,x)||L('path')):L('grass');
    const zone=zoneAt(x,z);
    t=lang==='zh'?zone:districtName(zone);
    if(!zone){
      let nearest=null;
      for(const p of D.pois){
        const d=Math.hypot(p[2]-x,p[3]-z);
        if(p[4]!=='peak'&&d<260&&(!nearest||d<nearest[0]))nearest=[d,p];
      }
      if(nearest)t=L('near')+(lang==='en'&&nearest[1][1]||nearest[1][0]);
    }
  }
  const entry=school&&!door?.wing.above(player)&&entrances.find(d=>openRooms[d.id]!=='wing'&&Math.hypot(d.x-x,d.z-z)<(d.inside?2.23:6)&&
    ((d.x-x)*Math.sin(d.h)-(d.z-z)*Math.cos(d.h))>0);
  // In the reading hall two doors can be within reach at once. Keep the
  // hall name steady and let directions() select the door ahead.
  if(entry&&openRooms[entry.id]!=='lower'){
    nm=names(entry.id)[lang==='zh'?1:0];
    t=lang==='zh'?'走到门前即可进入':'Walk up to the door to enter';
  }else if(door?.wing.inside(x,z)){
    const i=door.wing.storey(player),zh=lang==='zh',d=toGallery(x,z).x>classX-.24&&door.wing.lessonAt(x,i);
    const title=zh?'国际楼':'International',floor=zh?(i+1)+'楼':(i+1)+'F';
    nm=d?d.no+' · '+d[lang]:i?title+' · '+floor:(zh?'国际楼长廊':'International Building');
    if(!i&&x>332.33){
      nm=zh?'国际楼东梯':'International · East stairs';
      t=zh?'北往篮球场 · 南往108室':'Courts north · Room 108 south';
    }else if(i===4&&x<292.6&&z< -331.48){
      nm=zh?'图书馆走廊':'Library passage';
      t=zh?'往北到中庭 · 往西到图书馆':'North to atrium · West to library';
    }else if(door.wing.onSteps(x,z)){
      const lower=door.wing.flightAt(x,player.y)+1;
      nm=zh?'国际楼楼梯':'International stairs';
      t=zh?lower+'楼  ↔  '+(lower+1)+'楼':lower+'F  ↔  '+(lower+1)+'F';
    }else if(d)t=title+' · '+floor+(d.grade?'  ·  '+(zh?d.grade+' 年级':'Grade '+d.grade):'');
    else if(i){
      const numbers=floors[i].map(d=>d.no).join(' / ');
      t=names(studioDoors[i].id)[zh?1:0]+' ←   '+numbers+(i===lastFloor?'   ↓ 4F':'   ↑ '+(i+2)+'F   ↓ '+i+'F');
    }else t=zh?'← 104 · 105     中庭 ↑     106 · 108 →':'← 104 · 105    Atrium ↑    106 · 108 →';
  }else if(door&&x>=334.6&&x<400.76&&z>=-341.34&&z<=-336.53){
    nm=lang==='zh'?'篮球场步道':'Court walk';
    t=lang==='zh'?'西往国际楼 · 北往篮球场':'International west · Courts north';
  }else if(door&&x>=334.6&&x<=339.53&&z>=-390.15&&z< -321){
    nm=lang==='zh'?'体育馆连廊':'Gym walkway';
    t=lang==='zh'?'北往田径场 · 南往小广场':'Track north · Plaza south';
  }else if(fleet&&x>=257.5&&x<277&&z>=-286&&z<=-202){
    nm=lang==='zh'?'西侧校车场':'School bus yard';
    t=lang==='zh'?'北往5号门 · 南往正门':'Gate 5 north · Main gate south';
  }else if(door&&x>246.2&&x<317&&Math.abs(z+307.75)<(x<=267?5.7:2.5)){
    nm=x<267?(lang==='zh'?'5号门':'Gate 5'):(lang==='zh'?'小广场':'Secondary plaza');
    t=lang==='zh'?'国际楼在小广场北侧':'International is on the north side of the plaza';
    if(school?.id==='wicket'&&x<258.8&&Math.abs(z-school.z)<1){
      nm=school[lang];
      t=lang==='zh'?'经过岗亭后左转，前往小广场':'Turn left past the booth for the plaza';
    }
  }else if(door&&z<entranceZ+16&&z>entranceZ&&Math.abs(x-entranceX)<5){
    nm=lang==='zh'?'国际楼':'International Building';
    t=lang==='zh'?'沿台阶走进教学楼':'Walk up the steps to the classrooms';
  }else if(door?.inside(x,z)&&z> -95.4&&x<316){
    nm=lang==='zh'?'体育馆入口':'Gym approach';
    t=lang==='zh'?'北侧中庭 · 南侧体育馆':'Courtyard north · Gym south';
  }else if(door?.inside(x,z)&&z> -100&&x>=309.99){
    const back=Math.sin(player.h)<-.3||Math.cos(player.h)>.7;
    nm=lang==='zh'?'庭院花园':'Courtyard garden';
    t=back?(lang==='zh'?'向西返回阅读月长廊':'West to Reading Month'):
      x>325.18?(lang==='zh'?'向南进入花园':'South to the garden'):(lang==='zh'?'走到尽头右转':'Turn right at the end');
  }else if(door?.inside(x,z)&&z>=-115.5){
    nm=lang==='zh'?'阅读月长廊':'Reading Month gallery';
    t=lang==='zh'?'穿过长廊前往中庭':'Through to the courtyard';
  }else if(door?.inside(x,z)){
    nm=lang==='zh'?'低年级教室':'Lower Elementary classroom';
    t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }else if(door&&Math.abs(x-schoolStart.x)<6&&z>=-146&&z< -125.1){
    nm=lang==='zh'?'低年级教学楼':'Lower Elementary';
    t=lang==='zh'?'沿台阶走进教室':'Walk up the steps into class';
  }
  else if(street){
    nm=lang==='zh'?'学院路':'Xueyuan Road';
    if(Math.abs(z-street.z)<15)t=street[lang];
  }
  else if(upstairs&&x<259&&z>=-550&&z<=-432){
    nm=lang==='zh'?'田径场西看台':'West stands';
    t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }else if(upstairs&&x>=297&&x<=314&&z>=-560&&z<=-546){
    nm=lang==='zh'?'跳绳区':'Skipping area';
    t=lang==='zh'?'运动场 · 北球门':'Athletics grounds · North goal';
  }else if(door&&kindergartenLift(x,z)){
    nm=lang==='zh'?'幼儿园中庭':'Kindergarten courtyard';
    t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }else if(door&&dormCourtLift(x,z)&&z<31){
    nm=lang==='zh'?'宿舍庭院':'Dormitory garden';
    t=lang==='zh'?'西侧宿舍 · 东侧餐厅':'Dorms west · Cafeteria east';
  }else if(door&&rearWalkLift(x,z)){
    nm=lang==='zh'?(z< -16?'幼儿园连廊':'校后小径'):(z< -16?'Kindergarten passage':'Rear garden walk');
    t=lang==='zh'?'北至教学楼 · 南至宿舍':'Classrooms north · Dorms south';
  }else if(door&&z>linkFront-.3&&z<linkBack&&Math.abs(x-linkX)<linkHalf){
    nm=lang==='zh'?'西宿舍楼通廊':'West dorm passage';
    t=lang==='zh'?'北侧小径 · 南侧中庭':'Pink path north · Courtyard south';
  }else if(door&&z>=-124.22&&z<=-26.72&&Math.abs(x-274.17)<(z< -50?1.95:1)){
    nm=z< -50?(lang==='zh'?'西侧长廊':'Covered walk'):(lang==='zh'?'宿舍楼外小径':'Pink tile path');
    t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }else if(school&&(campusArea(x,z)||Math.hypot(x-school.x,z-school.z)<18)){
    nm=school[lang];t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }else if(upstairs&&deck.contains(x,z)){
    nm=lang==='zh'?'学校运动场':'Athletics grounds';
    t=lang==='zh'?'祈福英语实验学校':'Clifford School';
  }
  if(skywalk?.active){
    nm=lang==='zh'?'鸿福路天桥':'Hongfu Road footbridge';
    t=lang==='zh'?'祈福缤纷世界 · 南侧':'Clifford Wonderland · South';
  }
  if(school?.photo&&campusFrame(player,look))t=lang==='zh'?'点相机查看取景':'Open camera for photo view';
  if(!driving.active&&school&&!upstairs&&!skywalk?.active){
    const storey=door.wing.storey(player);
    t=directions(null,storey?{...player,storey}:player,lang==='zh')||t;
  }
  if(!driving.active&&lawn?.close(x,z)){
    nm=lang==='zh'?'广场草坪':'Plaza lawn';
    t=lang==='zh'?'朝球走去就能踢球，跑起来踢得更远':'Walk into the ball to kick it. Run to kick farther.';
  }
  const k=nm+t;
  if(k!==hudK){hudK=k;glass.named();$('street').textContent=nm;$('zone').textContent=t}
}
// ---------- frame
// Leave room for both tiled gateposts on tall phones. In the other
// views preserve the vertical framing of the reference photograph.
function gardenFraming(){
  if(!atGarden)return;
  const wide=(sitePreset?.fov??portraitBalcony(cam.aspect).fov)+
    (gardenHash==='#street18'?4*clamp((cam.aspect-.85)/.72,0,1):0);
  cam.fov=gardenHash==='#no2'?clamp(2*Math.atan(.42/cam.aspect)*180/Math.PI,wide,87):wide;
}
let bufferWidth=0,bufferHeight=0,bufferRatio=0,resizeTimer;
function size(){
  clearTimeout(resizeTimer);
  if(graphicsLost||innerWidth<1||innerHeight<1)return;
  const ratio=drawingRatio(innerWidth,innerHeight,devicePixelRatio,compact,maxSize)*resolution.scale;
  // A change of viewpoint can alter the lens without changing the canvas.
  // Reassigning even an identical canvas.width clears its drawing buffer.
  if(innerWidth!==bufferWidth||innerHeight!==bufferHeight||ratio!==bufferRatio){
    R.setDrawingBufferSize(innerWidth,innerHeight,ratio);
    PO.size();
    bufferWidth=innerWidth;
    bufferHeight=innerHeight;
    bufferRatio=ratio;
  }
  cam.aspect=innerWidth/innerHeight;
  // Keep both ends of a wide landmark visible when rotating a phone.
  if(sitePreset?.minHorizontalFov){
    const span=Math.tan(sitePreset.minHorizontalFov*Math.PI/360);
    cam.fov=clamp(2*Math.atan(span/cam.aspect)*180/Math.PI,sitePreset.fov,94);
  }
  gardenFraming();cam.updateProjectionMatrix();
  for(const p of pins)p.w=p.h=undefined;
}
addEventListener('resize',()=>{
  if(!graphics.mobileSafari)return size();
  // Safari may send many intermediate viewport sizes during rotation,
  // toolbar animation or iPad split-view resizing. Resize the whole chain
  // once, when settled, keeping the previous frame available in the meantime.
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(size,110);
});
let shK='',shadowAge=0;
function light(x,z,y,r,far){
  const shadow=sun.shadow;
  fitSunShadow(shadow,r,far);
  const g=r*2/shadow.mapSize.x*4;
  x=Math.round(x/g)*g;z=Math.round(z/g)*g;
  sun.target.position.set(x,y,z);
  sun.position.set(x,y,z).addScaledVector(sdir,far/2);
}
let nextCheckpoint=0;
const clock=new T.Clock(),P1=new T.Vector3(),Q1=new T.Quaternion();
// Capture tools pause this callback by name, even in the minified build.
Object.defineProperty(frame,'name',{value:'frame'});
function frame(){
  // The benchmark draws its own frames.
  if(graphicsLost||benching)return;
  requestAnimationFrame(frame);
  const raw=clock.getDelta();
  if(paused||document.hidden||$('campus').open){
    resolution.reset();
    return;
  }
  if(clock.elapsedTime>=nextCheckpoint){
    checkpoint(...mapPosition());
    nextCheckpoint=clock.elapsedTime+2;
  }
  if(resolution.sample(raw,gpu.take()))size();
  govern();
  PO.out.filterGlints.value=compact&&resolution.filter;
  // Nothing to draw under the opening. Save the battery for the map.
  if(opening?.active)return;
  tick(Math.min(.05,raw),raw);
  gpu.begin();
  renderWorld();
  gpu.end();
  art.update(cam);
}
const wingSkyBackup=new T.Color(),streetBounce=new T.Color(),plasterLight=new T.Color('#fff5e6');
// The temporal filter follows the car or the figure in front of the lens.
const bodyLow=new T.Vector3(),bodyHigh=new T.Vector3();
function followBody(){
  const drive=driving.active&&!boards.active;
  bodyHigh.set(drive?playerModel.halfWidth+.1:.5,drive?2.4:2,drive?playerModel.halfLength+.1:.5);
  bodyLow.set(-bodyHigh.x,.05,-bodyHigh.z);
  PO.temporal?.follow(drive?playerModel.root:avatar.root,bodyLow,bodyHigh);
}
function renderWorld(){
  followBody();
  const {x,z}=cam.position;
  if(fleet)fleet(cam.position,stopHash,graduationWalk);
  if(mode!=='ride'||fly||!door)return PO.render(S,sdir);
  if(cam.position.y<38&&kindergartenLift(x,z)){
    // At walking height the only long sight line out of the court
    // passes through both ends of the 3.9 x 15.2 m passage. Keep the
    // dorms in range there. The usual projection is needed on exit.
    const far=cam.far;
    cam.far=Math.abs(x-362.45)<2.14+(-32-z)*.26?126:46;
    cam.updateProjectionMatrix();
    try{return PO.render(S,sdir)}
    finally{cam.far=far;cam.updateProjectionMatrix()}
  }
  const section=door.teaching(z,x),teaching=section.inside(x,z)||section.approach?.(cam);
  if(!teaching&&!door.wing.inside(x,z))return PO.render(S,sdir);
  // Light reflected off pale plaster and tiles replaces the lawn bounce
  // gradually. Keep the bright view back through the entrance continuous.
  const mask=cam.layers.mask,power=hemi.intensity,k=clamp((teaching?section.depth(z,x):entranceZ-z)/2,0,1);
  // Preserve the cooler garden at night without changing the light on
  // the walker as the open doorway comes into and out of view.
  const warm=section===door.south&&time===2?k*.58:k;
  wingSkyBackup.copy(hemi.color);streetBounce.copy(hemi.groundColor);
  hemi.groundColor.lerp(plasterLight,.89*warm);
  hemi.color.lerp(plasterLight,(time===2?.77:.37)*warm);
  hemi.intensity+=((time===2?1.41:2.09)-power)*warm;
  if(!teaching&&time===2)PO.out.campusIndoors.value.set(k,entranceZ);
  const enclosed=(teaching?section:door.wing).enclosed(cam);
  if(enclosed)cam.layers.set(teaching?section.layer:teachingLayer);
  else if(teaching){
    if(section===door.lower)cam.layers.enable(passageLayer);
    cam.userData.streetView=section.street?.(cam.position,cam);
  }else{
    cam.layers.enable(teachingLayer);
    cam.userData.streetView=door.wing.street(cam.position);
  }
  try{
    if(teaching)section.reflect?.(R,cam);
    PO.render(S,sdir,enclosed);
  }finally{
    PO.out.campusIndoors.value.x=0;
    cam.userData.streetView=null;
    if(teaching)section.restore();
    else door.wing.showRooms();
    cam.layers.mask=mask;
    hemi.groundColor.copy(streetBounce);hemi.color.copy(wingSkyBackup);hemi.intensity=power;
  }
}
function gamepad(p,dt){
  if(p.pause)return pause(true);
  if(mode!=='ride'||fly)return;
  if(p.enter){audio();toggleDrive()}
  if(p.guide)nearby();
  if(!padLook.x&&!padLook.y)return;
  if(driving.active)driving.orbitBy(padLook.x*dt*420,padLook.y*dt*260);
  else{player.h+=padLook.x*dt*2.5;look.y=clamp(look.y-padLook.y*dt*1.5,-.74,.84)}
}
// ---------- discovery sounds
function note(f,at,len,v,type){if(!AC||!snd||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(type==='sine')o.frequency.linearRampToValueAtTime(f*1.12,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+len+.02)}
const LOW_SAT=[1.008,1.015,1],LOW_CON=[.285,.265,.2],LOW_HZ=[.0009,.0035,.0016],LOW_FOG=[.0006,.001,.0016],trafficList=[];
function tick(dt,elapsed=dt){
  if(panPlaying)seekPan(panSeconds+elapsed);
  const oldRain=weather.rain.value;
  weather.tick(dt,calm);
  const rain=weather.rain.value;
  if(oldRain!==rain)atmosphere();
  impact.value=calm?0:rain;
  if(W.mats.clinicFlow&&!calm)W.mats.clinicFlow.map.offset.y=(W.mats.clinicFlow.map.offset.y-1.96*dt)%1;
  if(!calm&&(D.waterClub||D.huoli||D.yuzheng))waterTime.value+=dt;
  W.fuhuaJunction?.update(dt);
  wind.value+=dt;SU.tm.value+=dt;W.waterMat.normalMap.offset.x+=dt*.012;W.waterMat.normalMap.offset.y+=dt*.007;
  const pads=readGamepad(padLook,driving.active);
  if(pads)gamepad(pads,dt);
  if(lens.active)lens.aim(dt);
  else if(mode==='ride')walk(dt);
  if(mode==='ride'&&!fly){
    const got=way.update(dt,player);
    if(got||!way.goal&&wayShown){showWay();miniH=9}
    littleMap(dt);
    glass.update(dt,motion,driving.active,!!(miniInside||miniSchool||miniGuide),driving.active&&driving.car.v<-.2);
  }else glass.wake();
  engine?.(driving.active?driving.car:null,weather.wet.value,driving.handling);
  if(horn||driving.active&&(key.h||controls.horn))(horn??=AC&&snd?hornSound(AC):null)?.(driving.active&&!paused&&snd&&!!(key.h||controls.horn));
  const k=1-Math.exp(-dt*7);
  if(atGarden&&cam.zoom!==gardenZoom){
    cam.zoom=Math.abs(cam.zoom-gardenZoom)<.0001?gardenZoom:cam.zoom+(gardenZoom-cam.zoom)*k;
    cam.updateProjectionMatrix();
  }
  for(const i in lk){const d=goal[i]-lk[i];lk[i]=Math.abs(d)<(i==='p'||i==='yaw'?.0001:.01)?goal[i]:lk[i]+d*k}
  if(browse3D&&mode==='air'&&!fly)schoolShortcut();
  if(browse3D&&mode==='air'&&!fly&&(compassAngle==null||Math.abs(compassAngle-lk.yaw)>.0001)){
    compassAngle=lk.yaw;
    compass.style.transform='rotate('+compassAngle+'rad)';
  }
  if(fly){fly.t+=dt/fly.T;const t=Math.min(1,fly.t),e=t*t*t*(t*(6*t-15)+10);fly.to==='ride'?walkCam(P1,Q1,dt):airCam(P1,Q1);cam.position.lerpVectors(fly.P,P1,e);cam.position.y+=Math.sin(e*Math.PI)*(fly.to==='ride'?0:30);const g=ground(cam.position.x,cam.position.z)+1.2;if(t<1&&cam.position.y<g)cam.position.y=g;cam.quaternion.slerpQuaternions(fly.Q,Q1,e);if(t>=1){mode=fly.to;fly=null;ui();if(mode==='ride'){hud()}}}
  else{mode==='ride'?walkCam(cam.position,cam.quaternion,dt):airCam(cam.position,cam.quaternion)}
  if(door)door.update(cam.position.x,cam.position.z,time,rain,cam.position.y,player);
  else if(D.academy&&!schoolPromise&&(mode==='ride'||fly?.to==='ride')&&
    nearSchool(cam.position.x,cam.position.z)&&(!schoolRetryAt||performance.now()>=schoolRetryAt)){
    ensureSchool().catch(err=>console.warn('School unavailable',err));
  }
  const c=cam.position,al=c.y-ground(c.x,c.z),low=mode==='ride'||(fly&&al<220);const n=low&&al<20?.1:clamp(al*.05,.1,30);if(Math.abs(n-cam.near)>n*.1){cam.near=n;cam.updateProjectionMatrix()}
  PO.out.sat.value=low?LOW_SAT[time]:1.02;PO.out.con.value=low?LOW_CON[time]:.18;PO.out.ex.value=TIMES[time].exp*(low?1:.82);PO.out.hz.value=low?LOW_HZ[time]:.00012;S.fog.density=low?LOW_FOG[time]:.00011+.0001*clamp(1-al/900,0,1);
  // Diffuse sky fill on narrow streets where the opposing façades
  // otherwise fall into deep shadow for most of the ride.
  const courtDistance=Math.hypot(c.x-183,c.z+520.55,al*1.75);
  const laneDistance=D.hupan?Math.hypot(c.x-164,c.z-clamp(c.z,355,855),al*1.3):Infinity;
  const villas=D.kangyi?Math.hypot(kornvilleDistance(c.x,c.z),al*1.6):Infinity;
  const terraceDistance=Math.min(
    Math.hypot(c.x-clamp(c.x,153,634),c.z-918,al*1.8),
    Math.hypot(c.x-clamp(c.x,424,1100),c.z-clamp(c.z,-540,-54),al*1.8),
    Math.hypot(c.x-clamp(c.x,150,401),c.z-clamp(c.z,117,331),al*1.8),
    Math.hypot(c.x-clamp(c.x,438,525),c.z-clamp(c.z,307,344),al*1.8));
  // Light reflected from the white buildings around the field and courts.
  // Fall off smoothly with altitude and distance from the school grounds.
  const schoolDistance=D.academy?Math.hypot(c.x-clamp(c.x,244,398),
    c.z-clamp(c.z,-592,64),al*1.03):Infinity;
  const fill=time===0?(1-rain)*Math.max(
    // Ground bounce keeps shaded doors and recesses legible from the player.
    .59*clamp((60-al)/44,0,1),
    clamp((96-Math.min(courtDistance,laneDistance))/47,0,1),
    D.waterClub ? .78*clamp((147-Math.hypot(c.x-696,c.z+807,al*.82))/51,0,1):0,
    D.mingwang ? .72*clamp((152-Math.hypot(c.x-711,c.z+669,al*.72))/54,0,1):0,
    D.oldYard ? .71*clamp((158-Math.hypot(c.x-343,c.z+945,al*.54))/62,0,1):0,
    D.office ? .72*clamp((59-Math.hypot(c.x-697,c.z+969,al*1.4))/37,0,1):0,
    .74*clamp((133-schoolDistance)/61,0,1)*clamp((60-al)/44,0,1),
    .74*clamp((63-terraceDistance)/49,0,1),
    .68*clamp((48-villas)/37,0,1)):0;
  // In the open, pale-tiled courtyard the shaded leaves and walls pick
  // up diffuse light. Ease the effect out by the next junction.
  const bounce=fill*clamp((44-Math.hypot(c.x-210,c.z+516,al*1.65))/28,0,1);
  // The low canopy over 18街 screens the sky. Keep the sunlit
  // patches on the concrete warm and let the contrast return gradually
  // when climbing back to the upper landing.
  const shade=fill*clamp((9-Math.abs(c.z+520.55))/6,0,1)*
    clamp((5.1-al)/2.4,0,1)*clamp((50-Math.abs(c.x-182))/10,0,1);
  const bore=mode==='ride'&&player.tunnel
    ?clamp(Math.min(player.tunnel.s-W.tunnel.entry,W.tunnel.exit-player.tunnel.s)/10,0,1):0;
  if(fill!==gardenFill||bounce!==courtyardLight||shade!==streetLight||bore!==boreFill){
    boreFill=bore;
    gardenFill=fill;courtyardLight=bounce;streetLight=shade;atmosphere();
  }
  if(fill){
    PO.out.ex.value*=1+(low?.015:.18)*fill+.039*bounce;
    PO.out.con.value*=1-.38*fill+.18*streetLight;
    // In the balcony reference the distant high-rises read as cool grey
    // through humid air, while the gate and kerb retain their contrast.
    S.fog.density+=.00078*bounce;
    PO.out.sat.value*=1-.105*bounce;
  }
  // Match the softer shadow toe in the phone images. Reset on leaving
  // the viewpoint and fade back to the shared storm exposure in rain.
  const profile=time===0&&(gardenDaylight[gardenHash]??photoDaylight[stopHash]);
  const black=PO.out.lift.value.set(.005,.005,.006);
  if(profile){
    PO.out.ex.value*=1+(profile.exposure-1)*(1-rain);
    PO.out.sat.value*=1+(profile.saturation-1)*(1-rain);
    black.lerp(v1.set(...profile.lift),1-rain);
    S.fog.density+=(profile.haze??0)*(1-rain);
  }
  // Atmospheric perspective between the villas and the distant hill
  // in the southward aerial. Blend out as we approach the ground or map.
  PO.out.aerial.value=0;
  if(!low&&time===0){
    const air=clamp((al-17)/23,0,1)*clamp((147-al)/60,0,1)*
      clamp((455-Math.hypot(c.x-215,c.z+596))/220,0,1);
    // Leave roughly three quarters of the distant façades' contrast
    // at 1.2 km. The tower group stays legible behind the school.
    // Ease the exposure down over the broad area of white tile in
    // Lake View. Keep the same sky and grade when orbiting or zooming.
    const lake=D.hujing?clamp((al-8)/12,0,1)*clamp((226-al)/114,0,1)*
      clamp((164-Math.hypot(c.x-clamp(c.x,-200,120),c.z-clamp(c.z,139,802)))/122,0,1):0;
    PO.out.aerial.value=Math.max(air,lake*.67)*Math.cos(lk.p)**2;
    PO.out.ex.value*=1-.112*lake;
    S.fog.density+=.00039*lake;
    S.fog.density+=.00024*air;
    PO.out.sat.value*=1-.055*air;
    PO.out.con.value+=.057*air;
    PO.out.ex.value*=1-.26*PO.out.aerial.value;
  }
  W.details.update(cam,compact?100:165);
  updateSigns(cam);
  // The outer relief is completely inside the atmospheric fade on the map.
  relief.visible=c.y<380;
  districts.visible=c.y>22&&c.y<380;
  const underground=low&&player.tunnel&&!W.tunnel.open(player.tunnel);
  const nearGround=low&&!underground&&!door?.inside(c.x,c.z)?1-clamp((al-3)/20,0,1):0;
  const campus=D.academy?nearGround*schoolWeight(c.x,c.z):0;
  windfall?.(c.x,c.z,wind.value,rain,campus);
  // Pale paving, rather than lawn, lights the soffits around the school.
  // The sky probe already carries the green of lawns, so lean to violet.
  // Less of it at night, and in compact, where room walls skip the probe.
  hemi.groundColor.set(0x6f7350).lerp(col.set(compact||time===2?0x90878c:0x968ba2),Math.min(1,campus*1.25));
  eveningCampus?.(c.x,c.z,time,campus,rain);
  PO.out.campusDay.value=campus*(1-rain)*(time===0?1:time===1?.35:0);
  PO.out.campusNight.value=campus*(time===2?1:time===1?.2:0);
  if(campus){
    PO.out.con.value+=campus*(time===0?.039:.013);
    PO.out.hz.value+=campus*(time===0?.00049:.00012);
    PO.out.ex.value*=1+campus*(time===0?-.05:time===2?.29:0);
  }
  PO.out.dayAir.value=nearGround*(1-rain)*(time===0?1:time===1?.54:0);
  PO.out.duskAir.value=time===1?1.55*nearGround*(1-rain):0;
  halos.damp(rain);
  const cloud=daylightCloud();
  if(cloud){
    S.fog.density+=(stopHash==='#lakeview'?.00093:.00139)*cloud;
    PO.out.hz.value+=.00032*cloud;
    PO.out.sat.value*=1-.135*cloud;
    PO.out.ex.value*=1+(stopHash==='#lakeview'?-.07:.17)*cloud*(1-rain);
  }
  const room=low?currentRoom():null;
  // Entrance halls are no named rooms, but their lamps are as bright.
  const roofed=room?!openAir.has(room.id):low&&mode==='ride'&&!fly&&!!door?.inside(cam.position.x,cam.position.z);
  indoors+=((roofed?1:0)-indoors)*(1-Math.exp(-4*dt));
  if(indoors>.001)PO.out.ex.value+=(ROOM_EXPOSURE[time]-PO.out.ex.value)*indoors;
  drops.update(dt,cam,c.y-al,impact.value*nearGround,TIMES[time].n);
  PO.out.showers.value=weather.wet.value>0&&nearGround>0;
  if(rain>0&&nearGround>0){
    const haze=rain*nearGround;
    S.fog.density+=haze*.00093;
    PO.out.sat.value*=1-.15*haze;
    PO.out.con.value*=1-.29*haze;
  }
  const fx=mode==='air'&&!fly?lk.x:player.x,fz=mode==='air'&&!fly?lk.z:player.z;bucket(low?player.x:fx,low?player.z:fz,low?'ride':!fly&&lk.d<520?'low':'air',al);
  if(low){
    const a=-player.h+look.x;
    // A street shadow covers 136 m. Keep its light and projection together
    // between refreshes. Refresh immediately after a jump, pan or light change.
    const x=player.x-Math.sin(a)*38,z=player.z-Math.cos(a)*38;
    shadowAge+=dt;
    R.shadowMap.autoUpdate=false;
    const stepLim=(compact?3:.75)*resolution.shadow,rate=(compact?1/15:1/24)*resolution.shadow;
    if(shK!=='street'||sun.shadow.needsUpdate||shadowAge>=rate||
        Math.abs(x-sun.target.position.x)>stepLim||Math.abs(z-sun.target.position.z)>stepLim){
      light(x,z,player.y,68,420);
      shK='street';shadowAge=0;
      R.shadowMap.needsUpdate=true;
    }
  }else{
    // A 5.2 km shadow depth range offsets the shadow by over two metres
    // at the normal bias setting. Bound the near views to the local block.
    const r=lk.d>1500?2000:lk.d>600?1100:lk.d<90?68:lk.d<140?125:500;
    const g=r*.2,gx=Math.round(fx/g),gz=Math.round(fz/g),K=r+','+gx+','+gz+','+time+','+gardenHash;
    R.shadowMap.autoUpdate=false;
    if(K!==shK){shK=K;light(gx*g,gz*g,20,r,r<=125?560:5200);R.shadowMap.needsUpdate=true}
  }
  lawn?.update(dt,mode==='ride'&&!driving.active&&!lens.active?player:null,wind.value,calm,
    Math.abs(fx-292)<135&&Math.abs(fz+153)<126);
  finds?.update(dt,player,mode==='ride'&&!underground,time);avatar.root.visible=(!driving.active||boards.active)&&!lens.active&&(mode==='ride'||fly?.to==='ride');
  boards.update(dt,player);if(boards.active&&driving.active)avatar.update(0,0,0,0,0,dt);
  boards.doors.seat(playerModel.root,driving.active&&!boards.active,driving.car,playerModel.halfWidth);life.notice.car=driving.active;
  traffic(dt,fx,fz);
  let fleet=veh;
  if(driving.actor){trafficList.length=0;trafficList.push(driving.actor);for(let i=0;i<veh.length;i++)trafficList.push(veh[i]);fleet=trafficList}
  streetLights.traffic(fleet,fx,fz,low?Math.max(TIMES[time].n,rain*.65):0,lampSizes,thingH,wallH,low);
  life.update(dt,player.x,player.z,low,time===2?(reduced?12:34):99,player,time===2,weather.wet.value,mode==='air'&&al<18);
  turf.visible=litter.visible=low;if(low){doSigns(player.x,player.z);const f=GR*.45;doTurf(player.x+Math.sin(player.h)*f,player.z-Math.cos(player.h)*f)}if((mt+=dt)>.09&&mode==='ride'){mt=0;hud()}doPins();
  if(AC && AC.state==='running'){
    const walking=mode==='ride',v=walking?Math.abs(player.v):0,t=AC.currentTime;
    if(!showerSound&&rain>0)showerSound=rainSound(AC,AC.destination);
    showerSound?.update(rain*nearGround,v);
    passing?.(veh,walking&&!underground?player:null,look.x,wallH,t);
    ambient?.(walking&&!underground?player:null,look.x,time,rain);
  }
}
// ---------- go
const initialTime=new URLSearchParams(location.search).get('time')==='night'||
  (mall&&location.hash==='#eastbridge')?2:0;
size();words();setTime(initialTime);snap();
W.releaseUnworn(S);
const art=artResidency(R,S);
for(const m of vbus){
  const at=m.instanceMatrix.array;
  art.figure(m,()=>{let d=Infinity;for(let i=12;i<at.length;i+=16)if(at[i-12]||at[i-10])d=Math.min(d,Math.hypot(at[i]-cam.position.x,at[i+2]-cam.position.z));return d-18},[m],compact?2:3);
}
scans?.install(S,W.mats);art.collect();packScene(S);
if(scans)PO.seen=scans.seen;
if(graphics.cull){
  PO.culler=occlusionCuller(R,cam);
  culling.enabled=!!PO.culler;
  if(PO.culler)registerMeshes(S);
}
performance.mark('built');const begin=async d=>{if(d?.x!=null&&d.ride){Object.assign(player,{x:d.x,z:d.z,h:d.h,y:d.y??0,tunnel:d.tunnel&&W.tunnel?.nearest(d.x,d.z)});placed=true;afternoon=!!D.academy&&schoolWeight(player.x,player.z)>.5;setTime(d.time|0);snap();mode='ride'}
  if(roomStart){
    await ensureSchool();
    const [i,j]=roomStart;
    if(schoolRooms&&j<schoolRooms[i][4].length){
      mode='ride';placed=true;
      await visitRoom(schoolRooms[i][0],j);
      afternoonWalk(true);
      if(location.hash.split('/').length===3)lens.openShot(j);
    }else roomStart=null;
  }
  if(location.hash==='#drive'||mapTarget?.drive)toggleDrive(undefined,mapTarget??undefined);
  ui();airCam(cam.position,cam.quaternion);tick(.001);
  if(!graphics.samples)S.traverse(o=>{if(o.material?.alphaToCoverage)o.material.alphaToCoverage=false});
  // Compact mode prepares only the shaders used in the first picture.
  checkGraphics();
  if(!compact){
    R.setRenderTarget(PO.main);
    await Promise.race([R.compileAsync(S,cam),new Promise(r=>setTimeout(r,8000))]);
    R.setRenderTarget(null);
    checkGraphics();
  }
  readyToDress=true;performance.mark('compiled');
  if(roomStart)renderWorld();
  else PO.render(S,sdir);
  performance.mark('first');
  checkGraphics();
  requestAnimationFrame(frame);
  setTimeout(()=>{
    if(graphicsLost)return;
    performance.mark('shown');
    $('load').style.opacity=0;
    opening?.ready({map:estatePlan(),resolve:standNear});
    setTimeout(()=>{
      if(graphicsLost)return;
      $('load').remove();
      if(compact){
        // A restored tab stays on the safe setting through further reloads.
        if(graphics.interrupted&&location.protocol!=='file:'){
          try{history.replaceState(history.state,'',qualityURL('compact'))}catch{}
        }
        graphics.clear();
      }
      // Keep the first usable view independent of the optional avatar pack.
      if(!compact)loadPeople(S,touch,24,!!CARS.trim,readPeople).then(p=>{life.dress(p);for(const w of p.who)art.figure(w.lod[0].m,()=>life.closest(w))}).catch(e=>console.warn('Using the plain figures',e));
    },750);
  },30);
};
if(benching)import('./bench.js').then(bench=>{
  const wait=()=>$('load')?setTimeout(wait,200):bench.run({ride:window.ride,visitRoom,toAir,toggleDrive,gpu,
    hold(){resolution.hold();size();govern()},surface:()=>surfaceLevel.value}).catch(e=>{window.benchError=e;console.error(e)});
  wait();
});
window.ride={scans,avatar,boards,driving,motion,controls,art,quality:compact?'compact':'full',weather,setRain,life,finds,SHOPS,player,bike:player,look,land,setTime,tick,R,S,cam,veh,goal,lk,key,get mode(){return mode},get fly(){return!!fly},PO,TIMES,render:renderWorld,get interior(){return currentRoom()?.id},hop(x,z,h){land(x,z,h);for(let i=0;i<80;i++)tick(.05)}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({ride:mode==='ride',x:player.x,z:player.z,h:player.h,time,tunnel:!!player.tunnel}));
if (hot?.ready) {
  hot.ready(d=>begin(d).catch(error=>window.dispatchEvent(new CustomEvent('ride-boot-error',{detail:error}))));
} else {
  const campusHash=D.academy&&campusStart(location.hash);
  const start=mapTarget?.h!=null&&!mapTarget.drive?mapTarget:campusHash||rideStart(location.hash);
  // The initial aerial target is Gate 5. Only a ground-level start
  // needs school floors before the first frame.
  if(roomStart||campusHash||(start&&nearSchool(start.x,start.z)))await ensureSchool();
  trailTarget=start?.target;
  await begin(start?{...safeStart(start,start===mapTarget),ride:true,time:initialTime}:hot?.data);
}
