import {ensureRoundRect} from './canvas-compat.js';
import {graphicsProfile,drawingRatio,qualityURL,resolutionController} from './graphics.js';
import {compactBlocks} from './compact-blocks.js';
import {jinfuBlocked} from './jinfu-plan.js';
import {westCampus,onWestCampus} from './yuzheng-site.js';
import {onYuzhengSports} from './yuzheng-sports.js';
import {yuzhengWalkLift} from './yuzheng-walk.js';
import {yuzhengGateLift} from './yuzheng-gate.js';
import {yuzhengDrive,yuzhengView,yuzhengLook,yuzhengViews} from './yuzheng-ride.js';
import {acrossKangyiEntry,kangyiLook,kangyiViews,kangyiStreet,kangyiSpeed,kangyiView} from './kangyi-ride.js';
import {fitSunShadow} from './daylight.js';
import {qingluCanopy} from './qinglu-canopy.js';
import {kangyiCanopy} from './kangyi-canopy.js';
import {outerDistricts} from './outer-districts.js';
import {distantRidges,lowlandHaze,lowlandPlane,landCoverTexture} from './ridges.js';
import {luyiVerge,luyiCars,onLuyiVerge} from './luyi-verge.js';
import {qianseGrove} from './qianse-grove.js';
import {qiansePlaza,inQiansePlaza} from './qianse.js';
import {companionTree} from './street-trees.js';
import {worksBlocked,worksTrees} from './east-works.js';
import {parkingShade} from './parking-shade.js';
import {clubTrip,clubSpeed,clubView,clubLook} from './club-ride.js';
import {waterTime} from './club-water.js';
import {mingwangTrip,mingwangSpeed,mingwangView} from './mingwang-ride.js';
import {mingwangLook,mingwangBlocked,forecourtTrees} from './mingwang-site.js';
import {yardTrip,yardSpeed,yardView} from './oldyard-ride.js';
import {yardLook} from './oldyard-site.js';
import {yardApronBlocked} from './oldyard-apron.js';
import {yardLinkBlocked} from './oldyard-link.js';
import {officeBlocked,officeLook} from './office-site.js';
import {officeGardensBlocked} from './office-gardens.js';
import {officeLinkBlocked} from './office-link.js';
import {officeTrip,officeView,officeSpeed} from './office-ride.js';
import {academyBlocked,academyLift} from './academy-site.js';
import {dormCourtBlocked,dormCourtLift} from './dorm-court.js';
import {dormBlocked,dormLift} from './academy-dorms.js';
import {academyPlazaBlocked} from './academy-plaza.js';
import {academyTrip,academyView,academySpeed,academyLook} from './academy-ride.js';
import {atLuyi25} from './hongfu-site.js';
import {qingyiBayBlocked} from './qingyi-lanes.js';
import {blocksWonderlandWest} from './wonderland-west.js';
import {blocksWonderlandSouth} from './wonderland-south.js';
import {blocksHuoliAnnex} from './huoli-annex.js';
import {fuyiTrip,fuyiSpeed,fuyiView,fuyiLook} from './fuyi-ride.js';
import {wonderlandTrip,wonderlandSpeed,wonderlandView,wonderlandLook} from './wonderland-ride.js';
import {blocksWonderlandDoors} from './wonderland-front.js';
import {clearBridgeApproaches} from './wonderland-bridges.js';
import {onPlaza} from './wonderland-plaza.js';
import {clearLobbyApproaches} from './tower-entry.js';
import {streetSigns} from './street-signs.js';
import * as T from './lib/three.module.min.js';
import * as W from './world.js';
import {oldKangyiPlant,kornvilleDistance,kornvilleDrive,kornvilleView,kornvilleSpeed} from './kangyi-site.js';
import {banshanLift,banshanBlocked} from './banshan-garden.js';
import {xueyuanSite,xueyuanTrip,xueyuanSpeed,xueyuanView,carriageOffset,xueyuanCars,clippedHedges} from './xueyuan-ride.js';
import {southCourtBlocked,southCourtLift} from './hospital-court.js';
import {fuyiBlocked,fuyiLift} from './fuyi.js';
import {hospitalLook,hospitalTrip,hospitalSpeed,hospitalView,lakeStreetTrip,lakeStreetSpeed,lakeStreetView,
  vehicleYardTrip,vehicleYardSpeed,vehicleYardView} from './hospital-ride.js';
import {junctionBlocked} from './hospital-junction.js';
import {hospitalBlocked,courtLift} from './hospital-courts.js';
import {hospitalSteps} from './hospital-east.js';
import {hospitalWestBlocked,hospitalWestLift} from './hospital-west.js';
import {vehicleYardBlocked,vehicleYardLift} from './vehicle-yard.js';
import {lakeStreetBlocked,lakeStreetLift} from './lake-street.js';
import {xiaofengTrip,xiaofengSpeed,xiaofengView} from './xiaofeng-ride.js';
import {xiaofengBlocked,xiaofengLift} from './xiaofeng-site.js';
import {lakesideTrip,lakesideSpeed,lakesideView} from './lakeside-ride.js';
import {crescentTrip,crescentSpeed,crescentView} from './crescent-ride.js';
import {crescentBlocked,crescentLift} from './crescent-club.js';
import {eastCourtBlocked,eastCourtLift} from './east-court.js';
import {lakesideBlocked,lakesideLift} from './lakeside-site.js';
import {terminalLook,terminalTrip,terminalView,terminalSpeed} from './transport-ride.js';
import {terminalBuses,terminalForecourt} from './transport-site.js';
import {transportBlocked} from './transport-roof.js';
import {westBlocked,westLift} from './west.js';
import {estatesTrip,estatesSpeed,estatesView} from './estates-ride.js';
import {cultureTrip,cultureSpeed,cultureView} from './culture-ride.js';
import {estatesBlocked,estatesLift} from './estates-school.js';
import {cultureClubBlocked,cultureClubLift} from './culture-club.js';
import {yuxiuTrip,yuxiuSpeed,yuxiuView} from './yuxiu-ride.js';
import {hilltopBlocked,hilltopLift} from './hilltop.js';
import {atYuxiu,yuxiuLift} from './yuxiu.js';
import {mingjiaBlocked,mingjiaLift} from './mingjia.js';
import {atWaterClub,waterClubLift} from './water-club.js';
import {atKangyiInfill,kangyiInfillLift} from './kangyi-infill.js';
import {stationTrip,stationSpeed,stationView} from './station-ride.js';
import {atFireStation,fireStationLift} from './fire-station.js';
import {atServiceHall,serviceHallLift} from './service-hall.js';
import {eastBlocked,eastGateLift,eastPlants} from './huoli2-gate.js';
import {mingduTrip,mingduSpeed,mingduView} from './mingdu-ride.js';
import {mingduBlocked,mingduLift,mingduCars} from './mingdu-court.js';
import {mingduGateLift,mingduGateBlocked,mingduGatePlants,mingduGateCars} from './mingdu-gate.js';
import {huoliTrip,huoliSpeed,huoliView,huoliLook} from './huoli-ride.js';
import {huoliLift,huoliBlocked} from './huoli-lake.js';
import {blocksHuoliGate,gatePlants,gateLift} from './huoli-gate.js';
import {breezeTrip,breezeSpeed,breezeView} from './breeze-ride.js';
import {breezeLift,breezeBlocked} from './breeze-pools.js';
import {schoolGround} from './yuxian-site.js';
import {yuxianTrip,yuxianSpeed,yuxianView} from './yuxian-ride.js';
import {inSignView,blocksBreezeSign} from './breeze-signs.js';
import {yihuSpeed,yihuView,yihuTrip,tianhuSpeed,tianhuView,tianhuTrip} from './shore-ride.js';
import {lowBlocked} from './shore-gardens.js';
import {lakeBlocked} from './lake-courts.js';
import {equSpeed,equTrip,equView} from './equ-ride.js';
import {equBlocked} from './equ-parking.js';
import {aquCars,aquTrees,aquBlocked} from './aqu-parking.js';
import {aquSpeed,aquTrip,aquView,fuxiangName} from './aqu-ride.js';
import {aquLift} from './aqu-gardens.js';
import {bquCars,bquTrees,bquBlocked} from './bqu-parking.js';
import {bquSpeed,bquTrip,bquView,fulinName} from './bqu-ride.js';
import {bquLift} from './bqu-gardens.js';
import {cquCars,cquTrees,cquBlocked} from './cqu-parking.js';
import {cquSpeed,cquTrip,cquView} from './cqu-ride.js';
import {cquLift} from './cqu-gardens.js';
import {setLuyiReflection} from './luyi-mirror.js';
import {hujingNorthPlants} from './hujing-north-plants.js';
import {hujingCars,hujingMedian,hujingBays,hujingTrees,hujingBlocked} from './hujing-parking.js';
import {hujingLook,hujingSpeed,hujingTrip,hujingView,streetPitch} from './hujing-ride.js';
import {hujingLift} from './hujing-gardens.js';
import {courtHeight} from './hujing-courts.js';
import {shanGardens,shanBlocked,shanLift} from './shan-gardens.js';
import {shanBays,shanCars} from './shan-parking.js';
import {shanTrip,shanView,shanSpeed} from './shan-ride.js';
import {yueGardens,yueBlocked} from './yue-gardens.js';
import {yueSpeed,yueView} from './yue-site.js';
import {yueTour,yueTourStart,yueTourEnd} from './yue-roads.js';
import {haiqingGardens} from './haiqing-gardens.js';
import {haiqingBlocked,haiqingCars,haiqingDrive,haiqingView,haiqingSpeed} from './haiqing-site.js';
import {hupanCars} from './hupan-cars.js';
import {hupanView,hupanPass,hupanStreet,oldHupanPlant,sceneBuildings} from './hupan-site.js';
import {ninthPass,ninthView} from './garden-rows.js';
import {gardenCar} from './garden-cars.js';
import {poseParkedCars,parkedModel} from './parking-pose.js';
import {prepareRollingWheels} from './wheels.js';
import {trafficSound,roadNoise} from './traffic-sound.js';
import {lampDimensions} from './traffic-lighting.js';
import {fuhuaLighting} from './fuhua-light.js';
import {inFuhuaVerge} from './fuhua-verge.js';
import {streetLighting} from './street-lighting.js';
import {makeFinds} from './finds.js';
import {treeModels,litterModels,lampModel,carLow,parkedCarSilhouette,busModel,bikeModel,wind,carLight} from './models.js';
import {shower,showerLight,rainClouds} from './showers.js';
import {rainField} from './rain-field.js';
import {wetRoads} from './wet-road.js';
import {rainSound} from './rain-sound.js';
import {makePost} from './post.js';
import {clearMedianLamps} from './gate-median.js';
import {speedHumps,drawHump,humpField,wheelResponse,steerBar} from './speed-humps.js';
import {setGardenReflection,setGardenLettering} from './garden-no2-finish.js';
import {COURT,gardenBayBlocked,gardenBlocked,gardenCanopy,gardenScooters,gardenSpaces,gardenTrees,gardenTurf,gardenView,gardenLook,gardenFov,replacedGardenBuilding,villas} from './garden-lane.js';
import {schoolGarageLift,blocksSchoolGarage,blocksSchoolCanopy,schoolLaneX} from './school-garage.js';
import {compactLandmarks,makeLandmarks,lakeItems,westItems,estatesPlants,clubPlants,mingjiaTrees,yuxiuTrees,hilltopTrees,banshanTrees,mingduTrees,huoliTrees,breezeTrees,shoreGround,equGround,hupanPlants,kangyiPlants,haiqingPlants,yuePlants,shanPlants,hujingPlants,cquPlants,bquPlants,aquPlants,blocksDquPath,blocksQingyiPath,clearSchoolRoofs,SHOPS,PLANTS,CROSS,inBld,roadGap,paved,GATES} from './landmarks.js';
import {crossingSites} from './crossing-sites.js';
import {zebraLimit} from './pedestrian-crossings.js';
import {makeLife} from './life.js';
import {loadCars,loadPeople} from './assets.js';
import {fetchAsset,loadImage} from './loading.js';
import {isCliffordHotel,hotelApproach} from './hotel.js';
import {fittingModels} from './fittings.js';
import {distantTrees,orbitCanopy,closeToOrbit} from './distance.js';
import {plannerUI} from './plan-ui.js';
import {itinerary,routePlanner} from './routing.js';
import {roadFollower} from './follower.js';
import {lakeTour} from './tour.js';
import {mapControls} from './controls.js';
import {spatialHash,seg,rideable,cruiseRoad,roadIndex,mapPlaces,narrowLaneTarget,blocksTravelLane,queueSpeed,vehicleContact,crossingAhead,besideVehicle,clearMutualWait,yieldAtCrossing,facadeOffset,constrainBike} from './navigation.js';
// everything melts into haze at the edge of the mapped area
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec2 vFW;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFW=(cameraPosition+transpose(mat3(viewMatrix))*mvPosition.xyz).xz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec2 vFW;uniform float fogDensity;\n#endif';
T.ShaderChunk.fog_fragment='#ifdef USE_FOG\nfloat fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);vec2 fe=smoothstep(vec2(1750.,1330.),vec2(2330.,1840.),abs(vFW));fogFactor=max(fogFactor,1.-(1.-fe.x)*(1.-fe.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);\n#endif';
const $=i=>document.getElementById(i),{clamp,ground,rng}=W,touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=()=>new Promise(r=>setTimeout(r,20));
// ---------- words
const TX={en:{sub:'Pick a place, or click any street to start riding',load:'Opening the estate',build:'Building the streets',map:'Map',cruise:'Cruise',rain:'Rain',time:['Morning','Sunset','Night'],bell:'Bell',lang:'中文',pause:'Help',resume:'Ride on',on:'Sound on',off:'Sound off',near:'near ',path:'Unnamed lane',grass:'Off the road',
  tip:touch?'Hold and drag: up to pedal, sideways to steer':'W to pedal, A and D to steer. Drag to look around',cr:'Cruising. Steer to take over',back:'Resume',
  book:'Finds',close:'Close',groups:['Street scenes','Real places','Moments','Streets'],none:'Nothing yet. Dots on the small map show what is near.',streets:(a,b)=>`${a} of ${b} named streets ridden`,
  keys:touch?[['Drag up / down','Pedal / brake'],['Drag sideways','Steer'],['Cruise','The bike follows the road'],['Map','Fly up, tap a street to land'],['••• → Rain','Toggle rain']]:[['W / S','Pedal / brake'],['A / D','Steer'],['Shift','Pedal harder'],['Space','Bell'],['C','Cruise along the road'],['M','Map'],['T','Time of day'],['R','Toggle rain'],['Drag','Look around']],
  about:'Streets, lakes, hills and most buildings follow the real map. Terraces, villas, schools, sports grounds and the workshops by the metro missing from the map were placed by eye from aerial pictures, good to a few metres. The gate, both schools, hospital, hotel, metro exits and lake pier are modelled after photographs. Window layouts, colours of single houses, small shops, street furniture, plants, cars, scooters, people and the street scenes you can find are imagined.'},
 zh:{sub:'选一个地点，或点击任意街道开始骑行',load:'正在打开小区',build:'正在铺设街道',map:'地图',cruise:'自动骑行',rain:'下雨',time:['早晨','日落','夜晚'],bell:'车铃',lang:'EN',pause:'帮助',resume:'继续骑行',on:'声音：开',off:'声音：关',near:'靠近',path:'无名小路',grass:'离开道路',
  tip:touch?'按住拖动：向上踩踏，左右转向':'W 踩踏，A / D 转向，拖动鼠标环顾四周',cr:'自动骑行中，转向即可接管',back:'继续',
  book:'发现',close:'关闭',groups:['街头小景','真实地点','时刻','街道'],none:'还没有。小地图上的圆点表示附近有东西。',streets:(a,b)=>`已骑过 ${b} 条有名街道中的 ${a} 条`,
  keys:touch?[['上 / 下拖动','踩踏 / 刹车'],['左右拖动','转向'],['自动骑行','沿着道路前进'],['地图','升空后点击街道降落'],['••• → 下雨','切换雨天']]:[['W / S','踩踏 / 刹车'],['A / D','转向'],['Shift','加速'],['空格','车铃'],['C','自动骑行'],['M','地图'],['T','切换时间'],['R','切换雨天'],['拖动','环顾四周']],
  about:'街道、湖泊、山坡和大部分建筑依据真实地图。地图上缺少的联排屋、别墅、学校、运动场和地铁站旁的厂房，是对照航拍图目测补上的，误差约几米。小区正门、两所学校、医院、酒店、地铁口和湖边码头参照照片建模。窗户排布、单栋房屋颜色、小店铺、街道设施、植物、车辆、电动车、行人和街头小景为想象。'}};
let lang='en';try{if(localStorage.getItem('ride-lang')==='zh')lang='zh'}catch{}
const L=k=>TX[lang][k];$('loadT').textContent=L('load');
// ---------- load
async function readMap(response) {
  if (!response.body) return response.json();
  const reader=response.body.getReader(), chunks=[];
  const total=Number(response.headers.get('content-length')) || 3656176;
  let received=0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) break;
    chunks.push(value);
    received+=value.length;
    $('bar').firstChild.style.width=Math.min(60,received/total*60)+'%';
  }
  return JSON.parse(await new Blob(chunks).text());
}
// Check WebGL before downloading the whole map.
ensureRoundRect();
let R, D;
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
try {
  R=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});
} catch (error) {
  throw Object.assign(new Error('WebGL 2 unavailable',{cause:error}),{rideStage:'webgl'});
}
const graphics=graphicsProfile(R,touch),{compact,hdr,maxSize}=graphics;
const reduced=touch||compact;
let outlines;
try {
  [D,outlines]=await Promise.all([
    fetchAsset('./data/world.json',readMap,45000),
    compact?fetchAsset('./data/compact.json',r=>r.json(),45000):null
  ]);
  W.setData(D);
  D=W.D;
} catch (error) {
  throw Object.assign(new Error('Could not load the map',{cause:error}),{rideStage:'map'});
}
const step=async p=>{
  checkGraphics();
  performance.mark('s'+p);
  $('loadT').textContent=L('build');
  $('bar').firstChild.style.width=p+'%';
  await wait();
  checkGraphics();
};
// ---------- renderer
const resolution=resolutionController();
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;W.setAniso(Math.min(compact?2:8,R.capabilities.getMaxAnisotropy()));
const S=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,9000),PO=makePost(R,cam,reduced,graphics);S.fog=new T.FogExp2(0xc8d6dc,.0005);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(compact?1024:touch?2048:4096);sun.shadow.bias=-.0004;S.add(sun,sun.target);const hemi=new T.HemisphereLight(0xffffff,0x6f7350,.6);S.add(hemi);
// sky
const weather=shower(),drops=rainField(S,reduced),impact={value:0};
const SU={land:{value:landCoverTexture()},rain:weather.rain,stormTop:{value:new T.Color()},stormCloud:{value:new T.Color()},stormHorizon:{value:new T.Color()},sd:{value:new T.Vector3()},top:{value:new T.Color()},hor:{value:new T.Color()},glow:{value:new T.Color()},cl:{value:new T.Color()},tm:{value:0},star:{value:0},cov:{value:.5},ph:{value:null},pk:{value:0},pt:{value:new T.Color()},pa:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({uniforms:SU,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p;}',
 fragmentShader:`varying vec3 d;uniform vec3 sd,top,hor,glow,cl,stormTop,stormCloud,stormHorizon;uniform float rain;uniform float tm,star,cov,pk,pa;uniform sampler2D ph;uniform vec3 pt;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
 ${lowlandHaze}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.48));float m=max(dot(v,sd),0.);c+=glow*(pow(m,6.)*.28+pow(m,60.)*.5)+glow*smoothstep(.9994,.9998,m)*6.;
 if(star>0.&&v.y>0.){vec2 q=floor(v.xz/(v.y+.35)*190.);float s=step(.9965,h(q));c+=s*star*.6*h(q+3.);}
 if(pk>0.){vec2 q=vec2(fract((atan(v.x,-v.z)-pa)/6.28318+.6),clamp(asin(clamp(y,0.,1.))/1.5708,.002,.998));vec3 e=pow(texture2D(ph,q).rgb,vec3(2.2));e=min(e/(1.-min(e,.93)),vec3(7.))*pt*pk;e+=glow*(pow(m,40.)*.25+smoothstep(.9994,.9998,m)*6.);c=mix(e,hor,exp(-y*15.));}
 else if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.15+tm*.004;float f=fb(p*1.3),k=smoothstep(cov,cov+.26,f),e=fb(p*1.3+sd.xz*.16);vec3 w=cl*mix(.66,1.12,smoothstep(.0,.3,f-e+.16));c=mix(c,w,k*.9*smoothstep(.015,.2,v.y));}
 ${rainClouds}
 gl_FragColor=vec4(lowlandHaze(c,v,cameraPosition.y,rain),1.);

 }`}));sky.frustumCulled=false;sky.renderOrder=-10;S.add(sky);
const relief=distantRidges(S,SU);
const PM=hdr?new T.PMREMGenerator(R):null,envS=new T.Scene(),envSky=new T.Mesh(new T.SphereGeometry(50,32,16),sky.material.clone());envSky.material.uniforms=SU;envSky.material.vertexShader='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';envSky.material.fragmentShader=envSky.material.fragmentShader.replace('gl_FragColor=','if(v.y<0.)c=mix(hor*.55,vec3(.10,.115,.06)*dot(hor,vec3(.6)),smoothstep(0.,-.12,v.y));gl_FragColor=');envS.add(envSky);let env;
// The west-lit afternoon views have a much thinner cloud deck than the
// morning ride. Load just one daytime hemisphere, also used for reflections.
const fieldLight=()=>location.hash==='#schoolside'||location.hash==='#schoolfield';
const [PHOTO,streetGlass]=await Promise.all([
  Promise.all([fieldLight()?'sky_cirrus':'sky_day','sky_dusk'].map(async name=>{
    try {
      let image=await loadImage('./tex/'+name+'.jpg');
      if(compact){
        const sky=document.createElement('canvas');
        sky.width=1024;sky.height=256;
        sky.getContext('2d').drawImage(image,0,0,sky.width,sky.height);
        image=sky;
      }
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
  })),
  loadImage('./tex/garden-street.webp').then(image=>{
    const t=new T.Texture(image);
    t.wrapS=T.RepeatWrapping;
    t.needsUpdate=true;
    return t;
  }).catch(error=>{
    console.warn('Using the sky alone for parked car reflections',error);
    return null;
  }),
  loadImage('./tex/garden-lettering.png').then(setGardenLettering).catch(error=>{
    console.warn('Using local fonts for 18th Street',error);
  }),
  loadImage('./tex/garden-window.webp').then(setGardenReflection).catch(error=>{
    console.warn('Using the sky alone in the garden windows',error);
  }),
  compact?null:loadImage('./tex/luyi-junction.webp').then(setLuyiReflection).catch(error=>{
    console.warn('Using the sky alone in the 绿怡南路 mirror',error);
  }),
  W.loadTextures(reduced,compact),
  Promise.race([document.fonts?.load('700 40px "Noto Sans SC"','祈福新村医院学校').catch(()=>0),new Promise(r=>setTimeout(r,2500))])
]);
const TIMES=[{pk:.8,pt:'#dcecff',rl:.2,az:118,el:43,sun:'#fff0d6',si:5.2,ha:1.1,top:'#1f5fae',hor:'#b4cad6',glow:'#fff1cf',cl:'#ffffff',fog:'#b4cad6',he:.42,exp:1.6,env:.76,n:0,cov:.56},
 {pk:.95,pt:'#ffdcc4',rl:.12,az:262,el:10,sun:'#ffb070',si:6,ha:2.6,top:'#3c639e',hor:'#ffc48e',glow:'#ffa552',cl:'#ffd9bd',fog:'#ffc48e',he:.6,exp:1.9,env:.7,n:.35,cov:.52},
 {pk:0,pt:'#fff',rl:.004,az:140,el:48,sun:'#9db8ff',si:.42,top:'#060d20',hor:'#26344f',glow:'#40557c',cl:'#2a3550',fog:'#26344f',he:.7,exp:1.9,env:1,n:1,cov:.55}];
let time=0;const col=new T.Color(),sdir=new T.Vector3(),lamps=lampModel(),plights=[];
const spot=new T.SpotLight(0xfff1d8,0,45,.5,.6,1.3);spot.visible=false;for(let i=0;i<4;i++){const p=new T.PointLight(0xffc27a,0,26,1.6);p.visible=false;S.add(p);plights.push(p)}
// Diffuse skylight in the shaded villa strip. Blend back into the
// wider scene continuously on the ride out and when pulling up to the map.
let gardenFill=0,courtyardLight=0,streetLight=0;
function atmosphere(){
  const t=TIMES[time],storm=showerLight(time),r=weather.rain.value;
  sun.color.set(t.sun).lerp(col.set(storm.sun),r).lerp(col.set('#fffaff'),courtyardLight);
  sun.intensity=t.si+(storm.direct-t.si)*r-1.78*gardenFill-.52*courtyardLight;
  hemi.intensity=t.he+(storm.ambient-t.he)*r+1.34*gardenFill+1.12*courtyardLight-.72*streetLight;
  sun.color.lerp(col.set('#ffe0ac'),streetLight);
  sun.intensity+=1.15*streetLight;
  hemi.color.set(t.hor).lerp(col.set('#fff3dc'),time===2?0:.5-.32*courtyardLight).lerp(SU.stormHorizon.value,r);
  S.fog.color.set(t.fog).lerp(SU.stormHorizon.value,r);
  PO.out.glow.value.set(t.sun).multiplyScalar((time===2?.05:t.ha)*(1-.94*r));
  S.environmentIntensity=t.env*(1+.22*r);
  carLight.value=Math.max(t.n*1.6,r);
}
function setTime(i){
  time=i;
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
  const thirdStreet=i===0&&D.kangyi&&(!schoolStop&&stopHash||location.hash==='#kangyi');
  const schoolLight=i===0&&D.yuzheng&&((schoolStop&&stopHash)||location.hash==='#yuzhengride');
  const lakeView=i===0&&D.hujing&&hujingLook(location.hash);
  const luyiDay=i===0&&gardenLook(gardenHash||location.hash);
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
  const t=TIMES[i],a=(schoolLight?114:thirdStreet?49:lakeView?(location.hash==='#hujingwest'?201:71):markets?103:schoolside?283:house?66:luyiDay?135:roofDay?168:clinicDay?150:dormDay?111:gardenDay?(northWing?138:146):shops?(westDrive?234:150):station?(north?329:231):court?84:yard?282:westClub?246:poolDay?194:t.az)*Math.PI/180,
    e=(schoolLight?41:thirdStreet?47:lakeView?(location.hash==='#hujingwest'?49:36):markets?43:schoolside?31:house?33:luyiDay?49:roofDay?72:clinicDay?50:dormDay?61:gardenDay?(northWing?62:68):shops?(westDrive?64:50):station?(north?61:47):court?74:yard?56:westClub?61:poolDay?65:t.el)*Math.PI/180,storm=showerLight(i);
  sdir.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
  SU.sd.value.copy(sdir);
  SU.top.value.set(t.top);SU.hor.value.set(t.hor);SU.glow.value.set(t.glow);SU.cl.value.set(t.cl);
  SU.stormTop.value.set(storm.top);SU.stormHorizon.value.set(storm.horizon);SU.stormCloud.value.set(storm.cloud);
  SU.star.value=i===2?1:0;SU.cov.value=t.cov;SU.pk.value=PHOTO[i]?t.pk:0;
  SU.pt.value.set(t.pt);SU.pa.value=a;SU.ph.value=PHOTO[Math.min(i,1)];
  W.roomLight.value=t.rl;
  PO.out.ex.value=t.exp;PO.out.hz.value=i===1?.0035:.0016;PO.out.aoK.value=i===2?.7:.95;
  for(const[m,k,day=0]of W.night)m.emissiveIntensity=day+(k-day)*t.n;
  lamps.h.emissiveIntensity=t.n*5;
  streetLights.setLevel(t.n);
  fuhua?.setLevel(t.n);
  for(const p of plights){p.visible=i===2;p.intensity=0}
  spot.visible=i===2;spot.intensity=i===2?60:0;
  atmosphere();
  environment();
  $('bTime').textContent=L('time')[i];sun.shadow.needsUpdate=true;
}
function environment(){
  if(!PM)return;
  // Bake the destination sky once per switch, never during individual frames.
  const r=SU.rain.value;
  SU.rain.value=Number(weather.enabled);
  env?.dispose();
  env=PM.fromScene(envS,0,.1,100);
  S.environment=env.texture;
  SU.rain.value=r;
}
function setRain(on){
  if(weather.enabled===!!on)return;
  weather.set(on);
  $('bRain').setAttribute('aria-pressed',String(weather.enabled));
  environment();
  if(on)audio();
}
// ---------- world
// Start optional downloads while the procedural world is being built.
const vehicles=loadCars(compact);
await step(62);W.makeMaterials({compact});await step(68);const terrain=W.makeTerrain(compact);W.mats.terrain=terrain.material;S.add(terrain);
lowlandPlane(S,SU);
const districts=outerDistricts(S,SU);
await step(74);W.prepRoads();
const schoolRoad=xueyuanSite(W.roads[192])?W.roads[192]:null;
const {roadH,nearRoad,landing}=roadIndex(W.roads);
// Use the same clearance check for marked bays, kerb cuts and parked cars.
const onPrivateGround=t=>
  (D.jinfu&&jinfuBlocked(t))||
  (D.yuzheng&&(onWestCampus(t)||onYuzhengSports(t)))||
  (D.kangyi&&acrossKangyiEntry(t,W.roads))||
  (D.mingwang&&mingwangBlocked(t))||
  (D.eastWorks&&worksBlocked(t,W.inside))||
  (D.oldYard&&(yardApronBlocked(t)||yardLinkBlocked(t)))||
  (D.office&&(officeBlocked(t)||officeGardensBlocked(t)||officeLinkBlocked(t)))||
  (D.fuyi&&fuyiBlocked(t))||
  (D.academy&&(academyBlocked(t)||academyPlazaBlocked(t)||dormCourtBlocked(t)||dormBlocked(t)))||
  (D.mingdu&&(mingduGateBlocked(t)||mingduBlocked(t)))||
  (D.banshan&&banshanBlocked(t))||(D.huoli2&&eastBlocked(t))||
  (D.crescent&&crescentBlocked(t))||(D.lakeside&&lakesideBlocked(t))||
  (D.eastCourt&&eastCourtBlocked(t))||
  (D.vehicleYard&&vehicleYardBlocked(t))||(D.lakeStreet&&lakeStreetBlocked(t))||
  (D.hospitalNorth&&(hospitalBlocked(t)||southCourtBlocked(t)||hospitalWestBlocked(t)||junctionBlocked(t)))||
  (D.xiaofeng&&xiaofengBlocked(t))||(D.west&&westBlocked(t))||
  (D.estatesSchool&&estatesBlocked(t))||(D.cultureClub&&cultureClubBlocked(t))||
  (D.hilltop&&hilltopBlocked(t))||
  (D.yuxiu&&atYuxiu(t))||(D.mingjia&&mingjiaBlocked(t))||
  (D.kangyiInfill&&atKangyiInfill(t))||(D.waterClub&&atWaterClub(t))||
  (D.fireStation&&atFireStation(t))||(D.serviceHall&&atServiceHall(t));
const bays=(D.bays||[]).filter(([x,z,s])=>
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
if(compact){
  // Both rows on 18th Street use the original models, including their
  // gates, fences, courts and balconies. Avoid a second shell through them.
  for(const t of outlines){
    if(t.street18)continue;
    W.tops.push(t);
    for(let j=0;j<t.p.length;j++)W.walls.push([...t.p[j],...t.p[(j+1)%t.p.length]]);
  }
  outlines=null;
  compactBlocks(W.tops,W);
}else W.makeBuildings();
W.makeWater(S);
await step(85);
if(compact)compactLandmarks(S);
else makeLandmarks(S);
const terminal=W.tops.find(t=>t.terminal);
if(!compact){
  if(schoolRoad)clippedHedges(W);
  qiansePlaza(W);
  luyiVerge(W);
}
const strips=speedHumps(W.roads,roadH,CROSS),lift=humpField(strips);
for(const strip of strips)drawHump(strip);
performance.mark('L-marks');W.flush(S);await step(90);
// ---------- hashes for collision and lookup
const wallH=spatialHash(12),thingH=spatialHash(8);for(const w of W.walls)wallH.put(Math.min(w[0],w[2])-1,Math.min(w[1],w[3])-1,Math.max(w[0],w[2])+1,Math.max(w[1],w[3])+1,w);
const hospitalDatum=D.hospitalNorth&&W.tops.find(t=>t.name==='二号楼'&&t.podium===6)?.lo;
const poolWingBase=D.academy&&W.tops.find(t=>t.academy===5778)?.lo;
const recreationBase=D.academy&&W.tops.find(t=>t.academy===5774)?.lo;
const surf=(x,z)=>{let y=0,p=0;for(const[a,c,r]of roadH.get(x,z)){const d=seg(x,z,a,c)[0];if(d<r.w/2)y=Math.max(y,W.roadY(r.c));else if(r.s&&d<r.w/2+2.1)p=Math.max(p,W.roadY(r.c)+.11)}return ground(x,z)+Math.max(y||p,D.shan?shanLift(x,z,D.shan.sites,ground):0,
    D.yuzheng?Math.max(yuzhengWalkLift(x,z,ground),yuzhengGateLift(x,z,ground,westCampus)):0,
    D.fuyi?fuyiLift(x,z):0,
    D.academy?Math.max(schoolGarageLift(x,z,ground),academyLift(x,z,ground,recreationBase,poolWingBase),dormLift(x,z,ground),dormCourtLift(x,z)):0,
    D.banshan?banshanLift(x,z,W.ground):0,
    D.lakeside?lakesideLift(x,z):0,
    D.eastCourt?eastCourtLift(x,z,W.ground):0,
    D.crescent?crescentLift(x,z,W.ground):0,
    D.vehicleYard?vehicleYardLift(x,z,W.ground):0,
    D.lakeStreet?lakeStreetLift(x,z,W.ground):0,
    hospitalDatum?Math.max(courtLift(x,z),southCourtLift(x,z,W.ground),hospitalSteps(x,z,W.ground,hospitalDatum),hospitalWestLift(x,z,W.ground)):0,
    D.xiaofeng?xiaofengLift(x,z,W.ground):0,
    D.west?westLift(x,z,W.ground):0,
    D.estatesSchool?estatesLift(x,z,W.ground):0,
    D.cultureClub?cultureClubLift(x,z,W.ground):0,
    D.hilltop?hilltopLift(x,z,W.ground):0,
    D.yuxiu?yuxiuLift(x,z,W.ground):0,
    D.mingjia?mingjiaLift(x,z,W.ground):0,
    D.kangyiInfill?kangyiInfillLift(x,z,W.ground):0,
    D.waterClub?waterClubLift(x,z):0,
    D.fireStation?fireStationLift(x,z,W.ground):0,
    D.serviceHall?serviceHallLift(x,z,W.ground):0,
    D.huoli2?eastGateLift(x,z,W.ground):0,
    D.mingdu?Math.max(mingduGateLift(x,z),mingduLift(x,z,W.ground)):0,
    D.huoli?Math.max(gateLift(x,z),huoliLift(x,z,W.ground)):0,
    D.breeze?breezeLift(x,z,W.ground):0,
    shoreGround&&((x>115&&x<710&&z>760&&z<946)||(x>1260&&x<1450&&z>195&&z<395))?shoreGround.lift(x,z):0,
    equGround&&x>120&&x<550&&z>90&&z<369?equGround.lift(x,z):0,
    D.aqu&&x>619&&x<1164&&z> -580&&z< -43?aquLift(x,z,D.aqu.sites,ground):0,
    D.bqu&&x>607&&x<852&&z> -373&&z<85?bquLift(x,z,D.bqu.sites,ground):0,
    D.cqu&&x>418&&x<600&&z> -575&&z<298?cquLift(x,z,D.cqu.sites,ground):0,
    D.hujing&&x> -115&&x<112&&z>97&&z<846?courtHeight(x,z)||hujingLift(x,z,D.hujing.sites,ground):0)};
performance.mark('I-surf');
// road graph
const advance=roadFollower(W.roads);
performance.mark('I-graph');
// ---------- plants, lamps, cars
const hotel=D.buildings.some(isCliffordHotel);
const annex=W.tops.some(t=>t.huoliAnnex);
const plaza=W.tops.some(t=>t.suites),mall=W.tops.some(t=>t.mall);
const infill=D.buildings.filter(b=>b[6]?.base===919).map(b=>W.pts(b[4]));
const items=D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>
  !(annex&&blocksHuoliAnnex(t)) &&
  !(D.luyi25&&atLuyi25(t)) &&
  !onPrivateGround(t) && !transportBlocked(t) && !(terminal&&terminalForecourt(t)) &&
  !(D.huoli&&(blocksHuoliGate(t)||huoliBlocked(t))) &&
  !(D.yuxian&&schoolGround(t)) &&
  !(D.breeze&&(inSignView(t)||breezeBlocked(t)||blocksBreezeSign(t.x,t.z,1.35))) &&
  !(D.shore&&(lakeBlocked(t)||lowBlocked(t))) && !(D.equ&&equBlocked(t)) && !(D.aqu&&aquBlocked(t)) && !(D.bqu&&bquBlocked(t)) && !(D.cqu&&cquBlocked(t)) && !(D.hujing&&hujingBlocked(t)) && !(D.shan&&shanBlocked(t,D.shan.sites)) && !(D.yue&&yueBlocked(t,D.yue.sites)) && !(D.haiqing&&haiqingBlocked(t)) && !(D.kangyi&&oldKangyiPlant(t)) && !(D.hupan&&oldHupanPlant(t)) && !gardenBlocked(t) && !blocksSchoolGarage(t) && !blocksSchoolCanopy(t) && !blocksDquPath(t) && !blocksQingyiPath(t) && !W.blocksWalkup(t) && !(plaza&&onPlaza(t)) && !(mall&&(blocksWonderlandDoors(t)||blocksWonderlandSouth(t)||blocksWonderlandWest(t)||inFuhuaVerge(t,W.roads[245]))) &&
  !(hotel && hotelApproach(t)) && !infill.some(p=>W.inside(p,t.x,t.z)) && (t.k!==4 || (!CROSS.some(c=>Math.hypot(c[0]-t.x,c[1]-t.z)<c[2]+4.6) &&
    !blocksTravelLane(t.x,t.z,roadH,t.s)))),rv=rng(21),mx=new T.Matrix4(),q0=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),UP=new T.Vector3(0,1,0),mk=(a)=>{const n=a.length,m=new Float32Array(n*16),c=new Float32Array(n*3);return{a,m,c,n}};
if(D.hujing)hujingMedian(items);
gardenCanopy(items);
qianseGrove(items);
const vergeCars=luyiCars(items);
items.push(...gardenSpaces,...gardenScooters,...gardenTrees);
if(schoolRoad)items.push(...xueyuanCars());
items.push(...hupanPlants,...kangyiPlants,...haiqingPlants,...yuePlants,...shanPlants,...hujingPlants,...cquPlants,...bquPlants,...aquPlants);
if(D.mingwang)items.push(...forecourtTrees);
if(D.eastWorks)items.push(...worksTrees(W));
items.push(...lakeItems,...westItems,...estatesPlants,...clubPlants,...mingjiaTrees,...yuxiuTrees,...hilltopTrees);
if(D.banshan)items.push(...banshanTrees);
if(D.huoli2)items.push(...eastPlants());
if(D.mingdu)items.push(...mingduTrees,...mingduCars(),...mingduGatePlants(),...mingduGateCars());
if(D.huoli)items.push(...huoliTrees,...gatePlants());
if(D.breeze)items.push(...breezeTrees);
if(shoreGround)items.push(...shoreGround.items);
if(equGround)items.push(...equGround.items);
if(D.aqu)items.push(...aquCars(),...aquTrees());
if(D.bqu)items.push(...bquCars(),...bquTrees());
if(D.cqu)items.push(...cquCars(),...cquTrees());
if(D.hujing)items.push(...hujingCars(),...hujingTrees());
if(D.shan)items.push(...shanCars(),...shanGardens(D.shan.sites,W.roads,D.items));
if(D.yue)items.push(...yueGardens(D.yue.sites,W.roads,D.items));
if(D.haiqing)items.push(...haiqingCars(),...haiqingGardens(D.haiqing.sites,W.roads,D.items));
if(D.hupan)items.push(...hupanCars(D.hupan.sites));
for(const[x,z,y,s,c]of PLANTS)items.push({x,z,k:2,s:s/.85,y,c,a:1});
items.push(...vergeCars);
clearSchoolRoofs(items);
clearMedianLamps(items);
performance.mark('I-list');
// parked scooters along the shops and by the flats
const standOK=(x,z)=>{const n=nearRoad(x,z,q=>q.c<=9);return !n||n.d>n.r.w/2+1||n.r.s&&n.d>n.r.w/2+.6};
for(const[x,z,a]of W.stands)if(!inBld(x,z)&&standOK(x,z)&&!(mall&&inFuhuaVerge({x,z,k:5},W.roads[245])))items.push({x,z,k:5,s:a});
clearLobbyApproaches(W.tops,items);
clearBridgeApproaches(W.tops,items,W.ground);
items.push(...qingluCanopy(W,items));
items.push(...kangyiCanopy(W,items));
if(D.hujing)items.push(...hujingNorthPlants());
performance.mark('I-stand');const by=[0,1,2,3,4,5].map(k=>mk(items.filter(i=>i.k===k)));const PAINT=['#e9e9e6','#1d1f21','#b3262b','#2f5f8f','#7fb8a8','#d9c9a8','#5a5d60'];const CAR=['#f4f4f2','#f4f4f2','#c9ccd0','#1b1c1f','#3c4046','#7d1f1f','#2c4f7c','#b9d6cd'];
const streetLights=streetLighting(by[3].a,D.box,ground,W.mats,plights);
const fuhua=mall&&!compact?fuhuaLighting(W.mats,ground):null;
wetRoads(W.mats,weather.wet,weather.clock,impact);
performance.mark('I-by');by.forEach((o,k)=>o.a.forEach((t,i)=>{const s=k===2?t.s*.85:k<3?t.s:1,y=t.y??(k>3?surf(t.x,t.z):ground(t.x,t.z)+(t.lift??0)-(k<3?.08:.02)),ang=k<3?(t.azimuth??rv()*6.28):t.s;mx.compose(v0.set(t.x,y,t.z),q0.setFromAxisAngle(UP,ang),v1.set(s,s*(t.stretch??(k<2?(.9+rv()*.25)*(t.growth??1):1)),s)).toArray(o.m,i*16);
  if(t.c)col.setRGB(...t.c);else if(k===5)col.set(PAINT[rv()*7|0]);else if(k===4)col.set(CAR[rv()*8|0]).multiplyScalar(.82);else if(k===2){if(rv()<.2)col.setRGB(...[[5.2,.3,2.6],[4.8,.4,3.8],[4.2,2.6,2.6]][rv()*3|0]);else col.setRGB(1.15,1.3,.95)}else if(k===3)col.set('#fff');else col.setHSL(.2+rv()*.09,.3,.84+rv()*.16);// Keep the verge under the mature trees in shade. Preserve the random
  // sequence that positions the shrubs elsewhere in the estate.
  if(k===2&&!t.c&&t.z>640&&t.z<655&&t.x> -450&&t.x< -162&&col.r>3)
    col.setRGB(1.48,.98,.89);
  col.toArray(o.c,i*3);
  if(k!==2)thingH.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t)}));
performance.mark('L-items');const TM=treeModels(compact),layers=[];fuhua?.palms(TM.palm,TM.shrub);performance.mark('L-trees');
// turf and fallen leaves in 4 m cells round the rider, made once and kept
const LM=litterModels(),GN=compact?1600:touch?5000:16000,LN=compact?900:touch?3000:14000,GR=compact?10:touch?15:25,turf=new T.InstancedMesh(LM.grass,LM.gm,GN),litter=new T.InstancedMesh(LM.leaf,LM.lm,LN),gCells=new Map();for(const[m,n]of[[turf,GN],[litter,LN]]){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);m.frustumCulled=false;m.receiveShadow=true;m.count=0;S.add(m)}
const bldH=spatialHash(16);
function indexFootprint(p){
  const x=p.map(q=>q[0]),z=p.map(q=>q[1]);
  bldH.put(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),p);
}
for(const b of sceneBuildings(D))if(b!==W.metroSite.underground&&!replacedGardenBuilding(b))indexFootprint(W.pts(b[4]));
for(const b of D.yuzheng?.plan??[])indexFootprint(W.pts(b[4]));
for(const b of D.jinfu?.plan??[])indexFootprint(W.pts(b[4]));
for(const {p} of villas)indexFootprint(p);
function gCell(i,j){const k=i+','+j;let c=gCells.get(k);if(c)return c;const r=rng(i*7349+j*911),g=[],gc=[],l=[],lc=[],e=new T.Euler(),e0=e;for(let n=0;n<(reduced?46:88);n++){const x=(i+r())*4,z=(j+r())*4,y=ground(x,z);let d=99,road=false;for(const[a,b,R0]of roadH.get(x,z)){const s=seg(x,z,a,b)[0]-R0.w/2,o=s-(R0.s?2.15:.25);if(o<0)road=true;d=Math.min(d,Math.abs(s))}
    const u=r(),wet=bldH.get(x,z).some(p=>W.inside(p,x,z));if(wet||inQiansePlaza(x,z)||onLuyiVerge(x,z)||gardenTurf(x,z)||onPrivateGround({x,z,k:2})||(D.huoli&&(blocksHuoliGate({x,z,k:2})||huoliBlocked({x,z,k:2})))||(D.yuxian&&schoolGround({x,z,k:2}))||(D.breeze&&(breezeBlocked({x,z,k:2})||blocksBreezeSign(x,z,1.35)))||(D.shore&&(lakeBlocked({x,z,k:2})||lowBlocked({x,z,k:2})))||(D.equ&&equBlocked({x,z,k:2}))||(D.aqu&&aquBlocked({x,z,k:2}))||(D.bqu&&bquBlocked({x,z,k:2}))||(D.cqu&&cquBlocked({x,z,k:2}))||(D.hujing&&hujingBlocked({x,z,k:2}))||(D.shan&&shanBlocked({x,z,k:2,s:.1},D.shan.sites))||(D.yue&&yueBlocked({x,z,k:2,s:.1},D.yue.sites))||(D.haiqing&&haiqingBlocked({x,z,k:2,s:.1}))||(D.hupan&&hupanStreet(x,z)))continue;if(!road&&W.grassy(x,z)&&!paved(x,z)){const s=.8+r()*.9+(d<1.2?.35:0);mx.compose(v0.set(x,y-.01,z),q0.setFromAxisAngle(UP,r()*6.28),v1.set(s*1.2,s,s*1.2)).toArray(g,g.length);const t=r();gc.push(.135+t*.09,.19+t*.075,.045+t*.03)}
    if(u<(d<1?.5:road?.05:.16)){mx.compose(v0.set(x,(road?surf(x,z):y)+.008,z),q0.setFromEuler(e.set((r()-.5)*.5,r()*6.28,(r()-.5)*.5)),v1.setScalar(.75+r()*.8)).toArray(l,l.length);const t=r();lc.push(...(t<.45?[.23,.13,.045]:t<.75?[.36,.23,.06]:t<.9?[.13,.075,.035]:[.13,.17,.04]))}}
  // leaves gather along the kerb
  for(let n=0;n<(reduced?50:150);n++){const x=(i+r())*4,z=(j+r())*4;let d=99;for(const[a,b,R0]of roadH.get(x,z))d=Math.min(d,Math.max(0,R0.w/2-seg(x,z,a,b)[0])||99);if(d>.55||r()<d)continue;mx.compose(v0.set(x,surf(x,z)+.01,z),q0.setFromEuler(e.set((r()-.5)*.6,r()*6.28,(r()-.5)*.6)),v1.setScalar(.7+r()*.9)).toArray(l,l.length);const t=r();lc.push(...(t<.4?[.26,.15,.045]:t<.7?[.42,.27,.06]:t<.88?[.14,.08,.035]:[.15,.19,.05]))}
  // and drift into heaps against it here and there
  const near=roadH.get(i*4+2,j*4+2);for(const[a,b,R0]of near){if(Math.abs(seg(i*4+2,j*4+2,a,b)[0]-R0.w/2)>3.5)continue;const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,m=((i*4+2-a[0])*dx+(j*4+2-a[1])*dz)/L;for(const e of[-1,1])for(let n=0;n<(reduced?36:130);n++){const t=m+(r()-.5)*6,o=R0.w/2-.03-r()*r()*.55,x=a[0]+dx/L*t-dz/L*o*e,z=a[1]+dz/L*t+dx/L*o*e;if(t<0||t>L||x<i*4||x>=i*4+4||z<j*4||z>=j*4+4||Math.sin(x*.21+z*.37)+Math.sin(z*.13-x*.29)<r()*1.1-.55)continue;let ok=true;for(const[p,q,R1]of near)if(R1!==R0&&seg(x,z,p,q)[0]<R1.w/2+.1){ok=false;break}if(!ok)continue;
    mx.compose(v0.set(x,surf(x,z)+.012+r()*.02,z),q0.setFromEuler(e0.set((r()-.5)*.8,r()*6.28,(r()-.5)*.8)),v1.setScalar(1+r()*1.1)).toArray(l,l.length);const k=r();lc.push(...(k<.4?[.3,.17,.045]:k<.75?[.5,.33,.06]:k<.9?[.16,.09,.035]:[.2,.24,.05]))}}
  c={g:Float32Array.from(g),gc:Float32Array.from(gc),l:Float32Array.from(l),lc:Float32Array.from(lc)};gCells.set(k,c);if(gCells.size>(compact?220:900))gCells.delete(gCells.keys().next().value);return c}
let gx=1e9,gz=1e9;function doTurf(x,z){if(Math.hypot(x-gx,z-gz)<2)return;gx=x;gz=z;let a=0,b=0;const R0=Math.ceil(GR/4),ci=Math.floor(x/4),cj=Math.floor(z/4),L0=[];for(let i=-R0;i<=R0;i++)for(let j=-R0;j<=R0;j++){const d=Math.hypot((ci+i+.5)*4-x,(cj+j+.5)*4-z);if(d<GR)L0.push([d,ci+i,cj+j])}L0.sort((p,q)=>p[0]-q[0]);
  for(const[,i,j]of L0){const c=gCell(i,j),n=c.gc.length/3,m=c.lc.length/3;if(a+n<=GN){turf.instanceMatrix.array.set(c.g,a*16);turf.instanceColor.array.set(c.gc,a*3);a+=n}if(b+m<=LN){litter.instanceMatrix.array.set(c.l,b*16);litter.instanceColor.array.set(c.lc,b*3);b+=m}}
  turf.count=a;litter.count=b;for(const m of[turf,litter]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
const layer=(o,parts,near,far,cast,max)=>{const n=Math.min(o.n,max),ms=parts.map(([g,m])=>{const i=new T.InstancedMesh(g,m,n);i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);i.frustumCulled=false;i.castShadow=!!cast;i.receiveShadow=true;i.count=0;S.add(i);return i});for(const i of ms.slice(1)){i.instanceMatrix=ms[0].instanceMatrix;i.instanceColor=ms[0].instanceColor}const l={o,ms,near,far,cast,max:n};layers.push(l);return l};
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
     layer(group,m.hi,0,HI,1,1000);
     layer(group,m.mid,HI,MI,1,5000);
   });
   canopyTiles.push(distantTrees(S,o,TM.low[k]));
 });
 const p=TM.palm;layer(by[1],p.hi,0,HI,1,1600);layer(by[1],p.mid,HI,MI,1,9000);}
const distantPalms = distantTrees(S,by[1],TM.palm.low[0]);
layer(by[2],TM.shrub,0,110*q,1,5000);layer(by[3],[[lamps.g,lamps.m],[lamps.k,lamps.h]],0,650,1,3000);const cl=carLow(),CARS=(performance.mark('L-plants'),await vehicles);performance.mark('L-cars');
// The air view can see more cars than the silhouette batch holds. Rank
// only its draw indices, preserving model assignments and street poses.
const gardenCars=new Set(gardenSpaces),localSUVs=[];
const carOrder=new Uint32Array(by[4].n),carRange=new Float64Array(by[4].n);
function overheadCars(cars,x,z,limit,radiusSq){
  let count=0;
  for(let i=0;i<cars.length;i++){
    const car=cars[i],dx=car.x-x,dz=car.z-z,d=dx*dx+dz*dz;
    if(d>=radiusSq)continue;
    carRange[i]=gardenCars.has(car)?-1:d;
    carOrder[count++]=i;
  }
  const order=carOrder.subarray(0,count);
  if(count>limit)order.sort((a,b)=>carRange[a]-carRange[b]);
  return order;
}
// Fit parked cars once, before splitting the same matrices across all LODs.
{
  const o=by[4];
  poseParkedCars(o,CARS.cars,S,W.mats,ground,CARS.trim?by[5]:null);
  layer(o,[parkingShade()],0,82*q,0,300).ms[0].renderOrder=1;
  // Custom vehicles use the measured wheel planes through the close
  // and middle ranges. Only the overhead/distant layer is shared.
  for(const car of gardenSpaces)if(car.vehicle){
    const i=o.a.indexOf(car);
    const body=gardenCar(car.vehicle,streetGlass);
    body.matrixAutoUpdate=false;body.matrix.fromArray(o.m,16*i);
    body.matrixWorldNeedsUpdate=true;S.add(body);localSUVs.push({car,body});
  }
  split(o,(t,i)=>t.vehicle?8:parkedModel(t,i),9).slice(0,8).forEach((p,k)=>{
    if(!p.n)return;
    const g=CARS.cars[k];
    layer(p,[[g[0],CARS.still]],0,34*q,1,120);
    layer(p,[[g[1],CARS.still]],34*q,150*q,1,500);
  });
  layer(o,[[parkedCarSilhouette(),cl.m]],150*q,420,1,2600);
}
const closeScooters=[[CARS.scoot[0],CARS.scootM]];
if(CARS.trim)closeScooters.push([CARS.trim.g,CARS.trim.m]);
layer(by[5],closeScooters,0,14*q,1,80);
layer(by[5],[[CARS.scoot[1],CARS.scootM]],14*q,130*q,1,900);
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
    const batch=layer(o,[models[t]],0,[70,60,60,80][t]*q,1,[3500,900,900,1800][t]);
    batch.condenser=models[t]===FT.ac;
  });
}
performance.mark('L-fits');let bx=1e9,bz=1e9,bm='';
let treeEye=null;
function bucket(x,z,mode,altitude){
  if(time===2)streetLights.update(x,z,mode==='air');
  const chg=bm!==mode,air=mode==='air',hov=mode==='low';
  const fresh=chg||Math.hypot(x-bx,z-bz)>=(air?120:hov?40:14);
  const eye=hov?orbitCanopy(treeEye,cam.position,altitude,lk.d,reduced):null;
  if(!fresh&&eye===treeEye)return;
  if(eye!==treeEye){treeEye=eye;shK=''}
  if(fresh){
    bx=x;bz=z;bm=mode;
    for(const {car,body} of localSUVs)
      body.visible=!air&&Math.hypot(car.x-x,car.z-z)<150*q;
    const horizon=compact?1080:undefined;
    for(const canopy of canopyTiles)canopy(x,z,mode,MI,horizon);
    distantPalms(x,z,mode,MI,horizon);
  }
  for(const l of layers){
    const tree=l.o.a[0].k<2;
    if(!fresh&&!tree)continue;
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
    if(air&&!chg&&tree)continue;n0*=n0;n1*=n1;let c=0;const A=l.o.a,mt=l.ms[0].instanceMatrix.array,ct=l.ms[0].instanceColor.array;
    const order=air&&n1>0?overheadCars(A,x,z,l.max,n1):null;
    const count=order?order.length:A.length;
    for(let row=0;row<count&&c<l.max;row++){
      const i=order?order[row]:row;
      if(!order){
        const dx=A[i].x-bx,dz=A[i].z-bz,d=dx*dx+dz*dz;
        if(d<n0||d>=n1)continue;
        if(orbitTree&&closeToOrbit(eye,A[i])!==(l.near===0))continue;
      }
      const s=i*16,t=c*16;
      for(let k=0;k<16;k++)mt[t+k]=l.o.m[s+k];
      ct[c*3]=l.o.c[i*3];ct[c*3+1]=l.o.c[i*3+1];ct[c*3+2]=l.o.c[i*3+2];c++;
    }
    for(const m of l.ms){m.count=c;m.visible=c>0;m.castShadow=!!l.cast}const im=l.ms[0].instanceMatrix,ic=l.ms[0].instanceColor;im.clearUpdateRanges();ic.clearUpdateRanges();im.addUpdateRange(0,c*16);ic.addUpdateRange(0,c*3);im.needsUpdate=ic.needsUpdate=true}
}
// traffic
const NV=compact?10:reduced?14:26,veh=[];
const vcar=CARS.cars.map(([body],k)=>{
  // Car i uses model i % 8 and instance floor(i / 8). An unused instance
  // would otherwise draw at the origin with an identity matrix.
  const n=Math.ceil((NV-k)/8),g=new T.BufferGeometry();
  for(const a in body.attributes)g.setAttribute(a,body.attributes[a]);
  g.setIndex(body.index);
  const plates=new Float32Array(n).map((_,i)=>((i*8+k)*23+5)%64);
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
const drive=r=>r.c>=2&&r.c<=6&&r.len>12,VR=W.roads.filter(r=>drive(r)&&r.len>60);
vbw.forEach((m,i)=>m.instanceMatrix=vbus[i].instanceMatrix);
for(const m of [...vcar,...vbus,...vbw]){
  m.castShadow=m.receiveShadow=true;
  m.frustumCulled=false;
  S.add(m);
}
for(const mesh of [...vcar,...vbus]){
  mesh.geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(mesh.count),1));
}
const rollWheels=prepareRollingWheels([...vcar,...vbw]);
const lampSizes=vcar.map(m=>lampDimensions(m.geometry));
for(let i=0;i<NV+4;i++){const b=i>=NV;veh.push({bus:b,i:b?i-NV>>1:i>>3,k:b?(i-NV)&1:i&7,r:null,v:0,sp:b?7:6+rv()*4,h:0});if(!b)vcar[i&7].setColorAt(i>>3,col.set(CAR[rv()*8|0]))}
// Use the same green-plate column as carPaint, including repeated instances.
for(const f of veh)if(!f.bus){
  const g=vcar[f.k].geometry;
  f.green=!!g.attributes.kind && g.attributes.plate.getX(f.i)%4===3;
}
// shifts a lane point sideways so whoever follows it passes parked cars, on the side of the road centre
function dodge(X,Z,tx,tz,cx,cz,need,reach=6.5){const seen=new Set();for(const a of[-4,0,4])for(const t of thingH.get(X+tx*a,Z+tz*a))if(t.k===4&&!seen.has(t)){seen.add(t);const s=Math.sin(t.s),c=Math.cos(t.s),dx=X-t.x,dz=Z-t.z,w=dx*c-dz*s;if(Math.abs(dx*s+dz*c)<reach&&Math.abs(w)<need){const g=Math.sign((cx-t.x)*c-(cz-t.z)*s)||1,e=g*need-w;X+=e*c;Z-=e*s}}return[X,Z]}
function spawn(f,x,z,any){f.braking=f.wait=0;for(let k=0;k<40;k++){const r=VR[rv()*VR.length|0];if(f.bus&&r.w<6.4)continue;const d=rv()*r.len,p=W.at(r,d),e=Math.hypot(p[0]-x,p[1]-z);if(e>(any?25:130)&&e<520){f.r=r;f.d=d;f.dir=r.one||rv()<.5?1:-1;f.v=f.sp;f.x=null;return}}f.r=null;f.x=f.z=null}
function traffic(dt,x,z){for(const f of veh){const m=f.bus?vbus[f.k]:vcar[f.k];if(!f.r||Math.hypot((f.x??x)-x,(f.z??z)-z)>600)spawn(f,x,z);if(!f.r){m.setMatrixAt(f.i,mx.makeScale(0,0,0));continue}
    const water=weather.wet.value;
    let lim=f.sp*(1-.16*water),waitingForWalker=false;
    const fx=Math.sin(f.h),fz=Math.cos(f.h);
    if(f.x!=null){
      const crossingSpeed=zebraLimit(life.zebras.active,f,fx,fz,f.bus?5.3:2.5,f.bus?1.25:1,7);
      waitingForWalker=crossingSpeed<f.v && crossingSpeed<1.5;
      lim=Math.min(lim,crossingSpeed);
      const clear=clearMutualWait(f,bike,mode==='ride' && !!cruise,dt);
      if(!clear && mode==='ride' && Math.abs(bike.x-f.x)<24 && Math.abs(bike.z-f.z)<24 &&
          !besideVehicle(f,bike,fx,fz)){
        const dx=bike.x-f.x,dz=bike.z-f.z,along=dx*fx+dz*fz;
        if(along>0 && along<18 && (crossingAhead(f,bike,fx,fz) || Math.abs(dx*fz-dz*fx)<1.9))
          lim=Math.min(lim,Math.max(0,(along-(f.bus?8:6))*.8));
      }
      for(const o of veh)if(o!==f && o.x!=null)lim=Math.min(lim,queueSpeed(f,o,fx,fz,water));
    }
    // Keep the signal visible through brief changes of target speed and
    // while stopped in a queue. Reset the timer when the vehicle respawns.
    f.braking=waitingForWalker || lim<f.v-.15 || lim<.15 ? .25 : Math.max(0,f.braking-dt);
    const lamp=m.geometry.attributes.brake,signal=f.braking>0?1:0;
    if(lamp.getX(f.i)!==signal){lamp.setX(f.i,signal);lamp.needsUpdate=true}
    f.v+=clamp(lim-f.v,-7*dt,2.4*dt);if(!advance(f,f.v*dt,drive,rv)){f.r=null;f.x=null;m.setMatrixAt(f.i,mx.makeScale(0,0,0));continue}
    const previousX=f.x,previousZ=f.z;
    const p=W.at(f.r,f.d),tx=p[2]*f.dir,tz=p[3]*f.dir,usual=f.r.one?f.r.w*.16:f.r.w*.23;
    const o=f.r===schoolRoad?carriageOffset(p[1],usual):usual;
    const [X,Z]=dodge(p[0]-tz*o,p[1]+tx*o,tx,tz,p[0],p[1],f.bus?2.4:2.05);const k=f.x==null?1:1-Math.exp(-dt*5);f.x=f.x==null?X:f.x+(X-f.x)*k;f.z=f.z==null||k===1?Z:f.z+(Z-f.z)*k;const th=Math.atan2(tx,tz);let dh=Math.atan2(Math.sin(th-f.h),Math.cos(th-f.h));f.h+=k===1?dh:dh*(1-Math.exp(-dt*4));
    const y=surf(f.x,f.z),dx=Math.sin(f.h),dz=Math.cos(f.h);
    // Use the rendered distance including start and stop smoothing. Lateral
    // avoidance and a move to a new spawn point must not spin the wheels.
    const wheelMesh=f.bus?vbw[f.k]:m;
    if(previousX!=null)rollWheels(wheelMesh,f.i,(f.x-previousX)*dx+(f.z-previousZ)*dz);
    const {front:axle=1.35,rear=1.35}=wheelMesh.userData.axles??{};
    const frontX=f.x+dx*axle,frontZ=f.z+dz*axle,backX=f.x-dx*rear,backZ=f.z-dz*rear;
    const frontLift=lift(frontX,frontZ),rearLift=lift(backX,backZ);
    const slope=ground(frontX,frontZ)-ground(backX,backZ);
    const pitch=Math.atan2(slope+frontLift-rearLift,axle+rear);
    const rise=(frontLift*rear+rearLift*axle)/(axle+rear);
    m.setMatrixAt(f.i,mx.compose(v0.set(f.x,y+rise,f.z),q0.setFromEuler(new T.Euler(-pitch,f.h,0,'YXZ')),v1.setScalar(1)))
  }
  for(const m of vcar)m.instanceMatrix.needsUpdate=true;vbus[0].instanceMatrix.needsUpdate=vbus[1].instanceMatrix.needsUpdate=true}
const blocked=(x,z)=>{for(const p of bldH.get(x,z))if(W.inside(p,x,z))return true;return false};
const sites=crossingSites(W.roads,blocked,thingH,roadH);
const life=makeLife({sites,S,touch:reduced,W,lift,advance,dodge,surf,veh,blocked,scoot:CARS,gates:GATES});
// street signs at junctions
const doSigns=streetSigns(S,W.roads,roadH,localStreetName,compact);
await step(96);
// ---------- bike
const tour=lakeTour(W.roads,$,()=>lang);
performance.mark('bike0');const B=bikeModel(),rig=new T.Group();S.add(rig);rig.add(B.root);performance.mark('bike1');const eye=new T.Vector3(0,1.6,.02);B.root.add(spot,spot.target);spot.position.set(0,1,-1.1);spot.target.position.set(0,-.2,-12);
const bike={x:0,z:0,h:0,v:0,st:0,y:0,p:0,lean:0,dist:0,on:null};let mode='air',look={x:0,y:0,t:0},cruise=null,placed=false;
const eastApproach=gardenTrip();
function gardenTrip(){
  const end=nearRoad(COURT.x,COURT.z,r=>r.n==='绿怡花园十八街');
  if(!end)return null;
  const r=end.r,dir=Math.sign(r.p.at(-1)[0]-r.p[0][0]);
  const from=clamp(end.at-52*dir,3,r.len-3);
  const [x,z]=W.at(r,from);
  const finish={x:end.x,z:end.z,en:'No. 2, 18th Street',zh:'绿怡花园18街2号'};
  return itinerary([{r,start:from,end:end.at}],{x,z},finish);
}
function ninthTrip(){
  const start=nearRoad(ninthPass.x,ninthPass.z,r=>r.n==='绿怡花园九街');
  if(!start)return null;
  const {r}=start,dir=Math.sign(r.p.at(-1)[0]-r.p[0][0]);
  const end=start.at+dir*ninthPass.speed*ninthPass.seconds;
  if(end<0||end>r.len)return null;
  const [x,z]=W.at(r,end);
  return itinerary([{r,start:start.at,end}],{x:start.x,z:start.z},
    {x,z,en:'Lüyi Garden, 9th Street',zh:'绿怡花园九街'});
}
function hupanTrip(){
  const onLane=r=>r.n==='豪景西路';
  const a=nearRoad(164.5,hupanPass.start,onLane),b=nearRoad(164.2,hupanPass.end,onLane);
  if(!a||!b||a.r!==b.r)return null;
  return itinerary([{r:a.r,start:a.at,end:b.at}],{x:a.x,z:a.z},
    {x:b.x,z:b.z,en:'Hupan Haoting, Haojing West Road',zh:'湖畔豪庭 · 豪景西路'});
}
function laneTrip(r,en,zh,start=5,trim=6){
  const end=r.len-trim;
  const [x,z]=W.at(r,start),[X,Z]=W.at(r,end);
  // Project progress onto each straight section, including every bend.
  const steps=[start,...r.L.filter(d=>d>start&&d<end),end];
  return itinerary(steps.slice(1).map((end,i)=>({r,start:steps[i],end})),{x,z},
    {x:X,z:Z,en,zh});
}
// A direct link selects a single route and its camera once. The
// regular planner and the separate garden arrival keep their own views.
function districtRide(hash){
  switch(hash){
    case '#fuyi':return D.fuyi&&{route:fuyiTrip(W.roads),speed:fuyiSpeed,view:fuyiView};
    case '#wonderland':return mall&&{route:wonderlandTrip(W.roads),speed:wonderlandSpeed,view:wonderlandView};
    case '#terminal':return terminal&&{route:terminalTrip(W.roads),speed:terminalSpeed,view:terminalView};
    case '#club':return D.waterClub&&{route:clubTrip(W.roads),speed:clubSpeed,view:clubView};
    case '#mingwang':return D.mingwang&&{route:mingwangTrip(W.roads),speed:mingwangSpeed,view:mingwangView};
    case '#busyard':return D.oldYard&&{route:yardTrip(W.roads),speed:yardSpeed,view:yardView};
    case '#office':return D.office&&{route:officeTrip(W.roads),speed:officeSpeed,view:officeView};
    case '#academy':return D.academy&&{route:academyTrip(W.roads),speed:academySpeed,view:academyView};
    case '#xueyuan':return schoolRoad&&{route:xueyuanTrip(W.roads),speed:xueyuanSpeed,view:xueyuanView};
    case '#hospital':return D.hospitalNorth&&{route:hospitalTrip(W.roads),speed:hospitalSpeed,view:hospitalView};
    case '#hujing1':return D.lakeStreet&&{route:lakeStreetTrip(W.roads),speed:lakeStreetSpeed,view:lakeStreetView};
    case '#yard':return D.vehicleYard&&{route:vehicleYardTrip(W.roads),speed:vehicleYardSpeed,view:vehicleYardView};
    case '#xiaofeng':return D.xiaofeng&&{route:xiaofengTrip(W.roads),speed:xiaofengSpeed,view:xiaofengView};
    case '#lakeside':return D.lakeside&&{route:lakesideTrip(W.roads),speed:lakesideSpeed,view:lakesideView};
    case '#crescent':return D.crescent&&{route:crescentTrip(W.roads),speed:crescentSpeed,view:crescentView};
    case '#estates':return D.estatesSchool&&{route:estatesTrip(W.roads),speed:estatesSpeed,view:estatesView};
    case '#culture':return D.cultureClub&&{route:cultureTrip(W.roads),speed:cultureSpeed,view:cultureView};
    case '#yuxiu':return D.yuxiu&&{route:yuxiuTrip(W.roads),speed:yuxiuSpeed,view:yuxiuView};
    case '#station':return D.fireStation&&D.serviceHall&&{route:stationTrip(W.roads),speed:stationSpeed,view:stationView};
    case '#mingdu':return D.mingdu&&{route:mingduTrip(W.roads),speed:mingduSpeed,view:mingduView};
    case '#huoli':return D.huoli&&{route:huoliTrip(W.roads),speed:huoliSpeed,view:huoliView};
    case '#yuxian':return D.yuxian&&{route:yuxianTrip(W.roads),speed:yuxianSpeed,view:yuxianView};
    case '#breeze':return D.breeze&&{route:breezeTrip(W.roads),speed:breezeSpeed,view:breezeView};
    case '#yihu':return D.shore&&{route:yihuTrip(W.roads),speed:yihuSpeed,view:yihuView};
    case '#tianhu':return D.shore&&{route:tianhuTrip(W.roads),speed:tianhuSpeed,view:tianhuView};
    case '#equ':return D.equ&&{route:equTrip(W.roads),speed:equSpeed,view:equView};
    case '#aqu':return D.aqu&&{route:aquTrip(W.roads),speed:aquSpeed,view:aquView};
    case '#bqu':return D.bqu&&{route:bquTrip(W.roads),speed:bquSpeed,view:bquView};
    case '#cqu':return D.cqu&&{route:cquTrip(W.roads),speed:cquSpeed,view:cquView};
    case '#hujing':return D.hujing&&{route:hujingTrip(W.roads),speed:hujingSpeed,view:hujingView};
    case '#shanquan':return D.shan&&{route:shanTrip(W.roads),speed:shanSpeed,view:shanView};
    case '#yueming':return D.yue&&{speed:yueSpeed,view:yueView,
      route:laneTrip(W.roads[D.yue.start+yueTour],'Yueming Xuan','月明轩',yueTourStart,yueTourEnd)};
    case '#haiqing':return D.haiqing&&{speed:haiqingSpeed,view:haiqingView,
      route:laneTrip(W.roads[haiqingDrive],'Watermark, fountain','海晴居 · 喷泉')};
    case '#yuzhengride':return D.yuzheng&&{speed:yuzhengDrive.speed,view:yuzhengView,
      route:laneTrip(W.roads[yuzhengDrive.road],'Yuzheng Primary School','毓正小学',yuzhengDrive.start,yuzhengDrive.trim)};
    case '#kangyi':return D.kangyi&&{speed:kangyiSpeed,view:kangyiView,
      route:laneTrip(W.roads[kangyiStreet.road],'Kangyi, 3rd Street','康怡居 · 康怡三街',kangyiStreet.start,kangyiStreet.trim)};
    case '#kornville':return D.kangyi&&{speed:kornvilleSpeed,view:kornvilleView,
      route:laneTrip(W.roads[D.kangyi.start+kornvilleDrive],'Kornville, perimeter lane','康怡雅园 · 外环小径')};
    case '#haojing':return D.hupan&&{route:hupanTrip(),speed:hupanPass.speed,view:hupanView,coast:true};
    case '#ride9':return {route:ninthTrip(),speed:ninthPass.speed,coast:true,
      view:(d,remaining)=>ninthView(d/(d+remaining))};
  }
}
let district=districtRide(location.hash);
const schoolStop=D.yuzheng&&Object.hasOwn(yuzhengViews,location.hash);
const stopViews=schoolStop?yuzhengViews:kangyiViews;
const stopLook=hash=>schoolStop?yuzhengLook(hash,ground):kangyiLook(hash);
let stopHash=schoolStop||D.kangyi&&kangyiLook(location.hash)?location.hash:'';
if(stopHash){
  $('gardenStop').querySelector('b').textContent=schoolStop?'毓正小学 · 祈福护老公寓':'康怡居 · 康怡三街';
  $('gardenFacing').replaceChildren(...Object.keys(stopViews).map(hash=>new Option('',hash)));
}
const gardenNames={
  '#garden':['Balcony · 学院路','阳台 · 学院路'],
  '#terrace':['Balcony · Gate','阳台 · 庭院门'],
  '#no2':['Street · No. 2','十八街 · 2号门前'],
  '#street18':['Street · Looking west','十八街 · 向西望'],
  '#canopies':['Street · Verandas','十八街 · 对面露台'],
  '#portico':['Courtyard · Entrance','庭院 · 正门']
};
let gardenHash=Object.hasOwn(gardenNames,location.hash)?location.hash:'';
let atGarden=!!gardenHash,gardenZoom=1;
const rideFov=cam.fov;
if(gardenHash==='#garden'){cam.fov=gardenFov;cam.updateProjectionMatrix()}
const overview={x:0,z:0,d:2350,yaw:.32,p:.62};
const siteLook=hash=>(D.yuzheng&&yuzhengLook(hash,ground))||(D.kangyi&&kangyiLook(hash))||(D.hujing&&hujingLook(hash))||((hash==='#northwing'?annex:D.huoli)&&huoliLook(hash))||(D.academy&&gardenLook(hash))||(D.fuyi&&fuyiLook(hash))||(mall&&wonderlandLook(hash))||(terminal&&terminalLook(hash))||(D.waterClub&&clubLook(hash))||(D.mingwang&&mingwangLook(hash))||(D.oldYard&&yardLook(hash))||(D.hospitalNorth&&hospitalLook(hash))||(D.academy&&academyLook(hash))||(D.office&&officeLook(hash));
let sitePreset=siteLook(location.hash);
if(sitePreset?.fov){cam.fov=sitePreset.fov;cam.updateProjectionMatrix()}
const viewMin=()=>{
  if(atGarden)return sitePreset?.minD??6;
  if(!sitePreset)return 120;
  return sitePreset.minD??(sitePreset.d<=35||location.hash==='#frog'?6:35);
};
const lk={...(sitePreset||(atGarden?gardenView:overview))},goal={...lk};let fly=null;
// A direct cut avoids flying through the walls of the house. The selector
// and time of day continue working when the standalone HTML has no URL API.
$('gardenFacing').onchange=e=>{
  const hash=e.target.value;
  if(fly||paused)return;
  if(stopHash){
    if(!Object.hasOwn(stopViews,hash))return;
    stopHash=hash;
    sitePreset=stopLook(hash);
    Object.assign(lk,sitePreset);Object.assign(goal,sitePreset);
    cam.fov=sitePreset.fov;cam.updateProjectionMatrix();
    if(location.protocol!=='file:')history.replaceState(history.state,'',hash);
    return;
  }
  if(!atGarden||!Object.hasOwn(gardenNames,hash))return;
  gardenHash=hash;
  sitePreset=gardenLook(hash);
  const pose=sitePreset||gardenView;
  Object.assign(lk,pose);Object.assign(goal,pose);
  gardenZoom=cam.zoom=1;gardenFraming();cam.updateProjectionMatrix();
  if(location.protocol!=='file:')history.replaceState(history.state,'',hash);
  setTime(time);
};
function leaveGarden(){
  atGarden=false;gardenHash='';sitePreset=null;gardenZoom=cam.zoom=1;
  cam.fov=rideFov;cam.updateProjectionMatrix();
  if(Object.hasOwn(gardenNames,location.hash)&&location.protocol!=='file:')
    history.replaceState(history.state,'',location.pathname+location.search);
}
$('gardenRide').onclick=()=>{
  if(stopHash){
    const routeHash=schoolStop?'#yuzhengride':'#kangyi';
    district=districtRide(routeHash);
    rideTrip(district.route,time);
    if(fly&&location.protocol!=='file:')history.replaceState(history.state,'',routeHash);
  }else{
    if(!atGarden||!eastApproach)return;
    rideTrip(eastApproach,time);
  }
  // Cut to the bike to avoid crossing the neighbour's walls.
  if(fly)fly.T=.01;
};
$('gardenMap').onclick=()=>{
  if(stopHash){
    stopHash='';sitePreset=null;
    cam.fov=rideFov;cam.updateProjectionMatrix();
    if(location.protocol!=='file:')history.replaceState(history.state,'',location.pathname+location.search);
    setTime(time);
  }else leaveGarden();
  toAir(overview);
  cvs.focus({preventScroll:true});
};
// ---------- input
const key={};let joy=null;const cvs=$('view'),ptr=new Map();let moved=0,pinch=0;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();if($('planner').open||menu.handleKey(e))return;if(e.target.tagName==='BUTTON'&&(k===' '||k==='enter'))return;if(!$('pause').hidden){if(k==='escape')pause(false);return}if(!$('book').hidden){if(k==='escape')book(false);return}key[k]=1;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;if(k===' ')ring();if(k==='m')mode==='air'?back():toAir();if(k==='c')setCruise(!cruise);if(k==='t')setTime((time+1)%3);if(k==='r')setRain(!weather.enabled);if(k==='escape')pause(true)});
addEventListener('keyup',e=>key[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0});
cvs.addEventListener('pointerdown',e=>{audio();cvs.focus({preventScroll:true});cvs.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=ptr.size>1?99:0;if(mode==='ride'&&e.pointerType==='touch'&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,a:0,b:0};$('stick').hidden=false;$('stick').style.left=e.clientX+'px';$('stick').style.top=e.clientY+'px';$('stick').firstChild.style.transform=''}});
cvs.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(mode==='ride'){if(joy?.id===e.pointerId){joy.a=clamp((e.clientX-joy.x)/55,-1,1);joy.b=clamp((joy.y-e.clientY)/55,-1,1);$('stick').firstChild.style.transform=`translate(${joy.a*45}px,${-joy.b*45}px)`}else{look.x=clamp(look.x-dx*.0042,-2.6,2.6);look.y=clamp(look.y-dy*.0032,-.75,.8);look.t=1.6}}
  else if(mode==='air'&&!fly){if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d>0)zoomAir(pinch/d);pinch=d;if(!atGarden)pan(dx/2,dy/2)}else if(atGarden){if(moved>5)lookGarden(dx,dy)}else if(e.buttons===2||e.shiftKey){goal.yaw-=dx*.005;goal.p=clamp(goal.p+dy*.004,Math.min(.22,sitePreset?.p??.22),1.45)}else if(moved>5)pan(dx,dy)}});
const up=e=>{const was=ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;if(joy?.id===e.pointerId){joy=null;$('stick').hidden=true}if(was&&e.type==='pointerup'&&mode==='air'&&!fly&&moved<=5&&e.button===0)pick(e.clientX,e.clientY)};cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('contextmenu',e=>e.preventDefault());
cvs.addEventListener('wheel',e=>{e.preventDefault();if(mode==='air')zoomAir(Math.exp(clamp(e.deltaY,-120,120)*.0016))},{passive:false});
function zoomAir(factor){
  if(atGarden)gardenZoom=clamp(gardenZoom/factor,.77,4);
  else goal.d=clamp(goal.d*factor,viewMin(),4200);
}
function lookGarden(dx,dy){
  const k=2*Math.tan(cam.fov*Math.PI/360)/(innerHeight*cam.zoom);
  goal.yaw+=dx*k;
  goal.p=clamp(goal.p-dy*k,-1.32,1.34);
}
function pan(dx,dy){const k=goal.d*.0014,c=Math.cos(goal.yaw),s=Math.sin(goal.yaw);goal.x=clamp(goal.x-(dx*c+dy*s)*k,-2300,2300);goal.z=clamp(goal.z+(dx*s-dy*c)*k,-1850,1800)}
const ray=new T.Raycaster();function pick(x,y){ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>-.02)return;let t=0;for(let i=0;i<400;i++){const h=o.y+d.y*t-ground(o.x+d.x*t,o.z+d.z*t);if(h<.5)break;t+=Math.max(.5,h*.6)}land(o.x+d.x*t,o.z+d.z*t)}
// ---------- moves between map and street
function land(x,z,h){
  const start=landing(x,z,h);
  if(start)placeBike(start);
}
function safeStart(start){
  let {x,z,h}=start;
  const n=nearRoad(x,z,rideable);
  if(n && n.r.w<=6.5){
    const tx=Math.sin(h),tz=-Math.cos(h),o=(z-n.z)*tx-(x-n.x)*tz;
    const shift=facadeOffset(n.x,n.z,tx,tz,o,wallH)-o;
    x-=tz*shift;z+=tx*shift;
  }
  x=schoolLaneX(x,z,h);
  [x,z]=constrainBike(x,z,D.box);
  return {x,z,h};
}
function placeBike(start){
  start=safeStart(start);
  Object.assign(bike,start,{v:0,st:0,lean:0});
  bike.y=surf(bike.x,bike.z);
  for(const f of veh)if(f.x!=null&&Math.hypot(f.x-bike.x,f.z-bike.z)<18)spawn(f,bike.x,bike.z);
  placed=true;
  down();
}
function pose(){const h=bike.h,f=.55;const y1=surf(bike.x+Math.sin(h)*f,bike.z-Math.cos(h)*f),y0=surf(bike.x-Math.sin(h)*f,bike.z+Math.cos(h)*f);return[(y0+y1)/2,Math.atan2(y1-y0,2*f)]}
const wheels=wheelResponse(lift,tyreImpact);
let bump;
function snap(){const[y,p]=pose();bike.y=y;bike.p=p;bump=wheels(bike,0,B.bar.rotation.y)}
function placeRig(){
  rig.position.set(bike.x,bike.y,bike.z);
  rig.rotation.set(bike.p*.85,-bike.h,-bike.lean,'YXZ');
  B.root.position.y=bump.rise;
  B.root.rotation.x=bump.pitch;
}
function rideCam(P,Q){rig.updateMatrixWorld();P.copy(eye).applyMatrix4(rig.matrixWorld);if(!calm)P.y+=bump.rise*.55;Q.setFromEuler(new T.Euler(bike.p*.7-.165+look.y+(calm?0:bump.pitch*.18),-bike.h+look.x,-bike.lean*.45,'YXZ'))}
function airCam(P,Q){
  // At a photo location, keep the eye on its landing or in the lane.
  // Rotating about the target or dollying would pass through the house.
  const eye=atGarden?(sitePreset||gardenView):lk;
  const y=ground(eye.x,eye.z)+(sitePreset?.focus??0);
  const p=sitePreset?.clearance?streetPitch(eye,sitePreset):eye.p;
  P.set(eye.x+Math.sin(eye.yaw)*Math.cos(p)*eye.d,y+Math.sin(p)*eye.d,
    eye.z+Math.cos(eye.yaw)*Math.cos(p)*eye.d);
  if(sitePreset?.clearance)P.y=Math.max(P.y,ground(P.x,P.z)+sitePreset.clearance);
  if(atGarden){
    // On a wide display include the upper window above the gate.
    // On phones preserve the handheld sightline down to both covers.
    const tilt=lk.p-(gardenHash==='#street18'?.05*clamp((cam.aspect-.65)/.78,0,1):0);
    // Leave room for the number plaque on the right post in portrait.
    const yaw=lk.yaw-(gardenHash==='#no2'?.025*clamp((.68-cam.aspect)/.19,0,1):0);
    v0.set(-Math.sin(yaw)*Math.cos(tilt),-Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt)).add(P);
  }else v0.set(lk.x,y,lk.z);
  mx.lookAt(P,v0,UP);Q.setFromRotationMatrix(mx);
}
function start(to){
  if(sitePreset&&to==='ride'){
    stopHash='';
    if(sitePreset.fov){cam.fov=rideFov;cam.updateProjectionMatrix()}
    sitePreset=null;
    if(siteLook(location.hash)&&location.protocol!=='file:')history.replaceState(history.state,'',location.pathname+location.search);
  }
  if(atGarden&&to==='ride')leaveGarden();fly={t:0,to,P:cam.position.clone(),Q:cam.quaternion.clone(),T:calm?.01:to==='ride'?2.6:1.8};ui()}
function down(){tour.stop();look.x=look.y=0;setCruise(null);snap();placeRig();mode='air';start('ride')}
function toAir(view={x:bike.x,z:bike.z,d:1100,yaw:-bike.h,p:.8}){
  if(fly)return;
  tour.stop();
  setCruise(null);
  bike.v=0;
  Object.assign(goal,view);
  Object.assign(lk,goal);
  mode='air';
  start('air');
}
$('bLake').onclick=()=>{
  if(paused||fly||mode!=='ride'||$('bLake').hidden)return;
  if(tour.destination){
    const {x,z}=tour.destination;
    toAir({x,z,d:560,yaw:0,p:1.05});
    cvs.focus({preventScroll:true});
    return;
  }
  if(tour.atSchool){
    setTime(1);
    tour.begin();
    tour.update(bike,0);
    setCruise(true);
    cvs.focus({preventScroll:true});
    return;
  }
  // Fit the 295 m wide lake in portrait too, leaving room for the shore.
  const d=clamp(340/(1.2*cam.aspect),435,850);
  toAir({x:425,z:607,d,yaw:.09,p:.83});
  cvs.focus({preventScroll:true});
};
function back(){if(!fly&&placed)down()}
function cruiseButton(){
  $('bCruise').setAttribute('aria-pressed',!!cruise);
  $('bCruise').textContent=tour.button(!!cruise,L('cruise'));
}
function setCruise(v){
  if(v && mode!=='ride')return;
  if(v && tour.active)cruise=tour.target(bike);
  else if(v){
    const n=nearRoad(bike.x,bike.z,rideable);
    if(!n||n.d>40)return;
    const q=W.at(n.r,n.at);
    const dir=n.r.one||q[2]*Math.sin(bike.h)-q[3]*Math.cos(bike.h)>=0?1:-1;
    cruise={r:n.r,d:n.at,dir};
    tip(L('cr'));
  }else cruise=null;
  if(!cruise)pull=stuckT=fails=0;
  cruiseButton();
}
function startRide(kind){
  const start=tour.startAt(kind);
  if(!start||paused||fly||mode!=='air')return;
  audio();
  setTime(kind==='school'?0:1);
  land(...start,kind==='school'?0:Math.PI);
  if(fly)tour.begin(kind);
  cvs.focus({preventScroll:true});
}
$('bTour').onclick=()=>startRide('lake');
$('bSchool').onclick=()=>startRide('school');
// ---------- ride physics
let stuckT=0,pull=0,fails=0;
function ride(dt){const px0=bike.x,pz0=bike.z;
  let go=(key.w||key.arrowup?1:0)-(key.s||key.arrowdown?1:0),tn=(key.d||key.arrowright?1:0)-(key.a||key.arrowleft?1:0);if(joy){go=Math.abs(joy.b)>.12?joy.b:0;tn=Math.abs(joy.a)>.1?joy.a:0}
  if(cruise&&(tn||go<0))setCruise(null);
  const n=nearRoad(bike.x,bike.z),on=n&&n.e<.4;bike.on=n;let top=on?(key.shift?11.5:7.6):3.4;
  const onRoute=cruise&&tour.active&&district?.route&&tour.destination===district.route.finish;
  if(cruise){
    const f=cruise;
    if(tour.active){
      Object.assign(f,tour.target(bike));
      if(onRoute)top=Math.min(top,district.speed);
      // Leave time to see both frontages before the final turn to the gate.
      if(eastApproach&&tour.destination===eastApproach.finish)
        top=Math.min(top,1.7+.83*clamp((tour.remaining-5)/23,0,1));
      top=Math.min(top,1+Math.max(0,tour.remaining)*.28);
    }else{
      const road=f.r,dir=f.dir,p=W.at(road,f.d),gap=Math.hypot(p[0]-bike.x,p[1]-bike.z);
      advance(f,Math.max(0,7-gap)*dt*4,cruiseRoad,Math.random,true)||(f.dir*=-1);
      // The route reverses at a dead end. Slow down to turn across the lane.
      if(f.r===road && f.dir!==dir && road.w<=5.5)f.uTurn=true;
    }
    const t=W.at(f.r,f.d),o=f.r.one?f.r.w*.24:f.r.w*.2;
    const tx=t[2]*f.dir,tz=t[3]*f.dir;
    if(f.uTurn){
      // Return to normal steering once heading within 45 degrees of the exit.
      if(tx*Math.sin(bike.h)-tz*Math.cos(bike.h)>Math.SQRT1_2)f.uTurn=false;
      else top=Math.min(top,1.5);
    }
    let [X,Z]=(!tour.active || tour.planned) && f.r.w<=5.5
      ? narrowLaneTarget(t[0],t[1],tx,tz,o,f.r.w,thingH)
      : dodge(t[0]-tz*o,t[1]+tx*o,tx,tz,t[0],t[1],2.1,onRoute?f.parkedReach:undefined);
    if(f.r.w<=6.5){
      const lateral=(Z-t[1])*tx-(X-t[0])*tz;
      const shift=facadeOffset(t[0],t[1],tx,tz,lateral,wallH)-lateral;
      X-=tz*shift;Z+=tx*shift;
    }
    const a=Math.atan2(X-bike.x,-(Z-bike.z)),e=Math.atan2(Math.sin(a-bike.h),Math.cos(a-bike.h));tn=clamp(e*2.2,-1,1);top=Math.min(top,Math.abs(e)>.6?1.7:Math.abs(e)>.3?2.8:5.6-.8*weather.wet.value);go=bike.v<top?1:0;
    for(const c of veh)if(c.x!=null){
      if(yieldAtCrossing(c,bike)){
        go=bike.v>.18?-1:0;
        break;
      }
      if(Math.hypot(c.x-bike.x,c.z-bike.z)<9 && (c.x-bike.x)*Math.sin(bike.h)-(c.z-bike.z)*Math.cos(bike.h)>1 &&
         Math.cos(-c.h+Math.PI-bike.h)>.3)go=bike.v>.4?-.5:0;
    }
    const limit=zebraLimit(life.zebras.active,bike,Math.sin(bike.h),-Math.cos(bike.h),1,.4,5);
    if(bike.v>limit)go=bike.v>.13?-1:0;
    else if(limit<.13)go=0;
  }
  let a=0;if(go>0)a=2.6*go*(1-bike.v/top);else if(go<0)a=bike.v>.05?-6*-go:(bike.v>-1.2?-1:0);a-=9.8*Math.sin(bike.p)*.28;a-=bike.v*(on?.045:.35)+Math.sign(bike.v)*.06;if(bike.v>top)a-=(bike.v-top)*1.6;bike.v+=a*dt;if(!go&&Math.abs(bike.v)<.12)bike.v=0;if(go<=0&&bike.v>0&&bike.v+a*dt<0)bike.v=0;
  if(onRoute&&!district.coast)bike.v=Math.min(bike.v,district.speed);
  // Extra steering lock only for tight, low-speed Cruise turnarounds.
  const lim=(cruise?.uTurn?1:.62)/(1+Math.abs(bike.v)*.19);bike.st+=(tn*lim-bike.st)*(1-Math.exp(-dt*6));bike.h+=bike.v*Math.tan(bike.st)/1.12*dt;bike.lean+=(clamp(bike.v*bike.v*Math.tan(bike.st)/1.12/9.8,-.4,.4)*.6-bike.lean)*(1-Math.exp(-dt*6));
  // cruising into a corner: ease back to the middle of the road and turn to face along it
  if(!cruise)pull=stuckT=0;if(pull>0&&n){pull-=dt;const k=1-Math.exp(-dt*4),t=W.at(cruise.r,cruise.d),h=Math.atan2(t[0]-n.x,-(t[1]-n.z));bike.x+=(schoolLaneX(n.x,n.z,h)-bike.x)*k;bike.z+=(n.z-bike.z)*k;bike.h+=Math.atan2(Math.sin(h-bike.h),Math.cos(h-bike.h))*k;bike.v=.5;bike.st*=.8}
  const N=Math.ceil(Math.abs(bike.v)*dt/.2)||1;for(let i=0;i<N;i++){let x=bike.x+Math.sin(bike.h)*bike.v*dt/N,z=bike.z-Math.cos(bike.h)*bike.v*dt/N,hit=0;
    for(const w of wallH.get(x,z)){const s=seg(x,z,[w[0],w[1]],[w[2],w[3]]);if(s[0]<.6){const k=(.6-s[0])/(s[0]||1);x+=(x-s[1])*k;z+=(z-s[2])*k;hit=1}}
    for(const t of thingH.get(x,z)){if(t.k===4){const c=Math.cos(t.s),s=Math.sin(t.s),dx=x-t.x,dz=z-t.z;const l=dx*s+dz*c,w=dx*c-dz*s,len=t.halfLength??2.6;if(Math.abs(l)<len&&Math.abs(w)<1.2){const e=Math.sign(w||1)*1.2-w,f=Math.sign(l||1)*len-l;if(Math.abs(e)<Math.abs(f)){x+=e*c;z-=e*s}else{x+=f*s;z+=f*c}hit=1}}else{const r=t.k===3?.4:.5,d=Math.hypot(x-t.x,z-t.z);if(d<r){x+=(x-t.x)*(r-d)/(d||1);z+=(z-t.z)*(r-d)/(d||1);hit=1}}}
    for(const car of veh)if(car.x!=null){
      const contact=vehicleContact(x,z,car);
      if(contact){[x,z]=contact;hit=1}
    }
    if(W.inWater(x,z)&&!(n&&n.e<.5)){bike.v=0;break}
    if(hit)bike.v*=1-Math.min(.5,2.5*dt);[bike.x,bike.z]=constrainBike(x,z,D.box)}
  if(cruise&&pull<=0){stuckT=go>0&&Math.hypot(bike.x-px0,bike.z-pz0)<.2*dt?stuckT+dt:0;if(stuckT>1){stuckT=0;pull=1.3;fails++}
    // still stuck, or pushed through a wall: put the bike back on the road it was following
    if(Math.abs(bike.v)>2)fails=0;if(fails>2||blocked(bike.x,bike.z)){const t=W.at(cruise.r,cruise.d);bike.h=Math.atan2(t[2]*cruise.dir,-t[3]*cruise.dir);bike.x=schoolLaneX(t[0],t[1],bike.h);bike.z=t[1];bike.v=0;fails=0}}
  // Turn towards the brass gate as the guided bike comes to a stop.
  // A manual camera drag or takeover always has priority.
  const autoLook=!ptr.size&&look.t<=0&&!calm;
  const alongVillas=autoLook&&cruise&&tour.active&&eastApproach&&tour.destination===eastApproach.finish;
  const lookingAcross=autoLook&&onRoute;
  if(lookingAcross){
    const {pan,tilt}=district.view(district.route.length-tour.remaining,tour.remaining);
    const blend=1-Math.exp(-dt*3);
    look.x+=(pan-look.x)*blend;
    look.y+=(tilt-look.y)*blend;
  }else if(alongVillas&&tour.remaining>=24){
    // A single unhurried look up at the opposite row. Finish facing
    // along the street before turning right towards the courtyard.
    const d=eastApproach.length-tour.remaining;
    const u=Math.sin(Math.PI*clamp(d/21.5,0,1))**2;
    const k=1-Math.exp(-dt*5);
    look.x+=(.79*u-look.x)*k;
    look.y+=(.332*u-look.y)*k;
  }else if(alongVillas){
    const u=clamp((24-tour.remaining)/22,0,1);
    const bearing=Math.atan2(COURT.x-bike.x,bike.z-COURT.z);
    const k=1-Math.exp(-dt*7);
    look.x+=((bike.h-bearing)*u*u*(3-2*u)-look.x)*k;
    look.y+=(.245*u-look.y)*k;
  }
  const finish=tour.update(bike,dt);
  if(finish){
    if(finish==='arrived' && cruise)bike.v=0;
    setCruise(null);
    if(finish==='off')tip(tour.off);
  }
  const[y,p]=pose();bike.y+=(y-bike.y)*(1-Math.exp(-dt*22));bike.p+=(p-bike.p)*(1-Math.exp(-dt*9));bike.dist+=Math.abs(bike.v)*dt;
  if(look.t>0&&!ptr.size)look.t-=dt;if(!alongVillas&&!lookingAcross&&look.t<=0&&Math.abs(bike.v)>.8){const k=1-Math.exp(-dt*2.2);look.x-=look.x*k;look.y-=look.y*k}
  B.bar.rotation.y=-bike.st*.75;steerBar(B.bar);
  B.wh.rotation.x-=bike.v*dt/.34;B.bw.rotation.x-=bike.v*dt/.34;const c=bike.dist*1.25;B.legs.forEach(([t,s],i)=>{const o=Math.sin(c+i*Math.PI);t.rotation.x=1+o*.28;t.position.y=.8+o*.07;s.position.y=.46+o*.12});
  const buzz=calm?0:Math.min(1,Math.abs(bike.v)/8)*(on?.0016:.007);
  bump=wheels(bike,dt,B.bar.rotation.y);placeRig();
  B.root.position.y+=Math.sin(bike.dist*9)*buzz;
  const d=new Date();B.screen(Math.round(Math.abs(bike.v)*3.6),d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'))}
// ---------- sound
let AC,snd=true,wg,tg,cg,passing,showerSound;
function audio(){
  if(!snd)return;
  if(AC){
    if(!paused && AC.state==='suspended')AC.resume();
    return;
  }
  try{
    AC=new(window.AudioContext||webkitAudioContext)();
    const n=roadNoise(AC);
    const mkN=(type,f,Q)=>{
      const s=AC.createBufferSource();
      s.buffer=n;s.loop=true;
      const b=AC.createBiquadFilter();
      b.type=type;b.frequency.value=f;b.Q.value=Q;
      const g=AC.createGain();
      g.gain.value=0;
      s.connect(b).connect(g).connect(AC.destination);
      s.start();
      return g;
    };
    wg=mkN('lowpass',480,.4);
    tg=mkN('bandpass',1500,.6);
    cg=mkN('bandpass',4700,14);
    const lf=AC.createOscillator(),lg=AC.createGain();
    lf.frequency.value=.35;lg.gain.value=.02;
    lf.connect(lg).connect(cg.gain);lf.start();
    if(AC.createStereoPanner)passing=trafficSound(AC,n);
  }catch{
    AC?.close();
    AC=passing=showerSound=null;
  }
}
// A short, damped tyre thud per axle. Use the active effects context only.
function tyreImpact(speed){
  if(!AC || !snd || AC.state!=='running')return;
  const t=AC.currentTime,osc=AC.createOscillator(),amp=AC.createGain();
  osc.frequency.setValueAtTime(123,t);
  osc.frequency.exponentialRampToValueAtTime(54,t+.074);
  amp.gain.setValueAtTime(0,t);
  amp.gain.linearRampToValueAtTime(Math.min(.085,speed*.012),t+.004);
  amp.gain.exponentialRampToValueAtTime(.0001,t+.105);
  osc.connect(amp).connect(AC.destination);
  osc.start(t);osc.stop(t+.11);
}
function ring(){finds?.ring();audio();if(!AC||!snd)return;for(const t0 of[0,.16])for(const[f,g]of[[2210,.16],[3340,.08],[5600,.04]]){const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+t0;o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+1.2)}B.bell.scale.setScalar(1.12);setTimeout(()=>B.bell.scale.setScalar(1),120)}
// ---------- interface
const pins=mapPlaces(D,W.roads);
let plan;
function planTrip(from,to){
  plan??=routePlanner(W.roads,pins,{landing,nearRoad});
  return plan(from,to);
}
function rideTrip(trip,light){
  if(!trip || paused || fly || mode!=='air')return;
  audio();
  setTime(light);
  placeBike(trip.pose);
  tour.begin(trip);
  cvs.focus({preventScroll:true});
}
document.fonts?.addEventListener('loadingdone',()=>{
  for(const p of pins)p.w=p.h=undefined;
});
const menu=mapControls($,pins,({x,z})=>{
  if(fly || mode!=='air')return;
  audio();
  land(x,z);
});
const updatePlanner=plannerUI($,W,pins,()=>lang,()=>time,planTrip,rideTrip);
function doPins(){const show=mode==='air'&&!fly&&!atGarden&&(!sitePreset||lk.d>=Math.max(245,sitePreset.d*1.14));$('pins').hidden=!show;if(!show)return;const used=[[innerWidth/2-268,innerHeight-155,536,155],[0,0,Math.min(520,innerWidth*.6),110],[innerWidth-480,0,480,innerWidth<410&&placed?118:74]];for(const p of pins){v0.set(p.x,ground(p.x,p.z)+25,p.z).project(cam);const x=(v0.x+1)/2*innerWidth,y=(1-v0.y)/2*innerHeight;p.w??=p.b.offsetWidth;p.h??=p.b.offsetHeight;const a=x-p.w/2,b=y-p.h-16;const ok=v0.z<1&&a>4&&a+p.w<innerWidth-4&&b>4&&y<innerHeight-10&&!used.some(u=>a<u[0]+u[2]+5&&a+p.w+5>u[0]&&b<u[1]+u[3]+5&&b+p.h+5>u[1]);p.b.style.visibility=ok?'':'hidden';if(ok){used.push([a,b,p.w,p.h]);p.b.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`}}}
let tipT;function tip(s){$('tip').textContent=s;$('tip').style.opacity=1;clearTimeout(tipT);tipT=setTimeout(()=>$('tip').style.opacity=0,5200)}
function ui(){
  const air=mode==='air',garden=(atGarden||!!stopHash)&&air&&!fly;
  $('gardenStop').hidden=!garden;
  $('gardenRide').hidden=!stopHash&&!eastApproach;
  $('gardenRide').textContent=stopHash&&schoolStop?(lang==='zh'?'沿校外骑行':'Ride past school'):stopHash?(lang==='zh'?'骑行康怡三街':'Ride 3rd Street'):lang==='zh'?'骑行十八街':'Ride 18th Street';
  $('gardenMap').textContent=lang==='zh'?'全景地图':'Full map';
  const viewpoints=$('gardenFacing');
  viewpoints.setAttribute('aria-label',lang==='zh'?'切换视角 · 位置为估计':'Viewpoint · Approximate site');
  for(const option of viewpoints.options)option.textContent=(stopViews[option.value]||gardenNames[option.value])[lang==='zh'?1:0];
  if(atGarden||stopHash)viewpoints.value=stopHash||gardenHash;
  tour.ui(air&&!fly&&!garden);menu.update(lang,air&&!fly);$('tools').hidden=false;$('head').hidden=!air||!!fly||garden;$('hud').hidden=air;$('bMap').textContent=air?L('back'):L('map');$('bMap').hidden=air&&!placed;$('bCruise').hidden=$('bBell').hidden=air;$('bBook').hidden=air&&!placed}
$('mapMode').onclick=()=>location.assign(qualityURL('map'));
$('quality').onclick=()=>{
  const target=qualityURL(compact?'full':'compact');
  if(target===location.href)location.reload();
  else location.assign(target);
};
function words(){
  $('mapMode').textContent=lang==='zh'?'地图骑行':'Map ride';
  $('quality').hidden=!hdr||maxSize<4096;
  $('quality').textContent=compact
    ?(lang==='zh'?'切换至高清版（需更多内存）':'Reload in full detail (high memory)')
    :(lang==='zh'?'切换至轻量版':'Reload in compact mode');
  updatePlanner();book0();document.documentElement.lang=lang==='zh'?'zh-CN':'en';$('sub').textContent=L('sub');cruiseButton();$('bRain').textContent=L('rain');$('bTime').textContent=L('time')[time];$('bBell').textContent=L('bell');$('bLang').textContent=L('lang');$('bPause').textContent=L('pause');$('pT').textContent='祈福新村';$('resume').textContent=L('resume');$('sound').textContent=L(snd?'on':'off');$('about').textContent=L('about');$('keys').replaceChildren(...L('keys').flatMap(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;return[t,d]}));ui()}
let paused=false;
function pauseWorld(v) {
  paused=v;
  if(v)AC?.suspend();
  else if(AC)AC.resume();
  else if(mode==='ride')audio();
  for(const id of ['view','tools','pins','guidedRides','gardenStop','bLake'])$(id).inert=v;
  for(const k in key)key[k]=0;
}
function pause(v){pauseWorld(v);$('pause').hidden=!v;v?$('resume').focus():cvs.focus({preventScroll:true})}
const tap=(id,f)=>$(id).onclick=e=>{f();if(e.detail)$(id).blur()};tap('bMap',()=>mode==='air'?back():toAir());tap('bCruise',()=>setCruise(!cruise));tap('bTime',()=>setTime((time+1)%3));tap('bRain',()=>setRain(!weather.enabled));tap('bBell',ring);tap('bLang',()=>{lang=lang==='en'?'zh':'en';try{localStorage.setItem('ride-lang',lang)}catch{}words()});tap('bPause',()=>pause(true));tap('bBook',()=>finds&&book(true));tap('kC',()=>book(false));tap('resume',()=>pause(false));tap('sound',()=>{snd=!snd;if(!snd&&AC){AC.close();AC=passing=null}words()});
const mini=$('mini').getContext('2d'),ZP=D.zones.map(z=>[z[0],W.pts(z[3])]).filter(z=>z[1].length>2);let mt=0,hudK='';
function localStreetName(r,x){
  if(D.aqu){
    const name=fuxiangName(r,x);
    if(name!==r.n)return name;
  }
  return D.bqu?fulinName(r,x):r.n;
}
function hud(){mini.save();mini.clearRect(0,0,264,264);mini.beginPath();mini.arc(132,132,132,0,7);mini.clip();mini.fillStyle='#26362f';mini.fillRect(0,0,264,264);mini.translate(132,150);mini.rotate(-bike.h);mini.scale(.95,.95);mini.translate(-bike.x,-bike.z);
  mini.fillStyle='#4a8fa6';for(const w of W.waters)if(bike.x>w.b[0]-170&&bike.x<w.b[1]+170&&bike.z>w.b[2]-170&&bike.z<w.b[3]+170){mini.beginPath();w.o.forEach((p,i)=>mini[i?'lineTo':'moveTo'](...p));mini.fill()}
  mini.lineCap='round';mini.strokeStyle='#dfe5dc';const seen=new Set();for(let x=-168;x<=168;x+=24)for(let z=-168;z<=168;z+=24)for(const s of roadH.get(bike.x+x,bike.z+z))seen.add(s);for(const[a,b,r]of seen){mini.lineWidth=r.c<8?Math.max(3,r.w*.8):1.5;mini.beginPath();mini.moveTo(...a);mini.lineTo(...b);mini.stroke()}tour.draw(mini);if(finds)for(const l of finds.list)if(l.t<2&&!l.o&&!finds.got.has(l.id)&&Math.hypot(l.x-bike.x,l.z-bike.z)<165){mini.fillStyle=l.t?'#8fd0e6':'#ffc14d';mini.beginPath();mini.arc(l.x,l.z,6.5,0,7);mini.fill()}mini.restore();
  mini.fillStyle='#ff6a3d';mini.strokeStyle='#fff';mini.lineWidth=3;mini.beginPath();mini.moveTo(132,134);mini.lineTo(144,164);mini.lineTo(132,157);mini.lineTo(120,164);mini.closePath();mini.fill();mini.stroke();
  const a=-bike.h-Math.PI/2;mini.fillStyle='#fff';mini.font='600 22px Outfit,sans-serif';mini.textAlign='center';mini.textBaseline='middle';mini.fillText(lang==='zh'?'北':'N',132+Math.cos(a)*112,132+Math.sin(a)*112);
  const n=bike.on,nm=n&&n.e<3?((localStreetName(n.r,bike.x))||L('path')):L('grass');let z=ZP.find(z=>W.inside(z[1],bike.x,bike.z)),t=z?z[0]:'';if(!z){let b=null;for(const p of D.pois){const d=Math.hypot(p[2]-bike.x,p[3]-bike.z);if(p[4]!=='peak'&&d<260&&(!b||d<b[0]))b=[d,p]}if(b)t=L('near')+(lang==='en'&&b[1][1]||b[1][0])}const k=nm+t;if(k!==hudK){hudK=k;$('street').textContent=nm;$('zone').textContent=t}}
// ---------- frame
// Leave room for both tiled gateposts on tall phones. In the other
// views preserve the vertical framing of the reference photograph.
function gardenFraming(){
  if(!atGarden)return;
  const wide=(sitePreset?.fov??gardenFov)+
    (gardenHash==='#street18'?4*clamp((cam.aspect-.85)/.72,0,1):0);
  cam.fov=gardenHash==='#no2'?clamp(2*Math.atan(.42/cam.aspect)*180/Math.PI,wide,87):wide;
}
function size(){
  if(graphicsLost||innerWidth<1||innerHeight<1)return;
  const ratio=drawingRatio(innerWidth,innerHeight,devicePixelRatio,compact,maxSize)*resolution.scale;
  R.setDrawingBufferSize(innerWidth,innerHeight,ratio);
  cam.aspect=innerWidth/innerHeight;
  gardenFraming();cam.updateProjectionMatrix();PO.size();
  for(const p of pins)p.w=p.h=undefined;
}
addEventListener('resize',size);
let shK='';
function light(x,z,y,r,far){
  const shadow=sun.shadow;
  fitSunShadow(shadow,r,far);
  const g=r*2/shadow.mapSize.x*4;
  x=Math.round(x/g)*g;z=Math.round(z/g)*g;
  sun.target.position.set(x,y,z);
  sun.position.set(x,y,z).addScaledVector(sdir,far/2);
}
const clock=new T.Clock(),P1=new T.Vector3(),Q1=new T.Quaternion();
function frame(){
  if(graphicsLost)return;
  requestAnimationFrame(frame);
  const raw=clock.getDelta();
  if(paused||document.hidden||$('planner').open||$('places').open){
    resolution.reset();
    return;
  }
  if(resolution.sample(raw))size();
  tick(Math.min(.05,raw));
  PO.render(S,sdir);
}
// ---------- things to find
let finds=null,cardT;function card(l,n,m){const c=$('find'),[a,b]=l[lang];$('fT').textContent=a;$('fD').textContent=b;$('fN').textContent=n+' / '+m;c.classList.add('on');$('tip').style.opacity=0;clearTimeout(cardT);cardT=setTimeout(()=>c.classList.remove('on'),l.t===3?4600:6000);book0();if(AC&&snd&&l.t!==3)for(const[f,d]of[[784,0],[1175,.11]]){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+d;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.55)}}
function note(f,at,len,v,type){if(!AC||!snd||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(type==='sine')o.frequency.linearRampToValueAtTime(f*1.12,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+len+.02)}
function book0(){if(finds)$('bBook').textContent=L('book')+' '+finds.got.size+'/'+finds.list.length}
function book(v){$('book').hidden=!v;pauseWorld(v);if(!v){cvs.focus({preventScroll:true});return}$('kT').textContent=L('book');$('kS').textContent=L('streets')(finds.streets.size,finds.total);$('kC').textContent=L('close');$('kL').replaceChildren(...[0,2,1,3].flatMap(t=>{const A=finds.list.filter(l=>l.t===t),G=A.filter(l=>finds.got.has(l.id)),h=document.createElement('h3'),u=document.createElement('ul');h.textContent=L('groups')[t]+' '+G.length+' / '+A.length;for(const l of G){const i=document.createElement('li'),b=document.createElement('b');b.textContent=l[lang][0];i.append(b,' '+l[lang][1]);u.append(i)}if(!G.length){const i=document.createElement('li');i.textContent=L('none');u.append(i)}return[h,u]}));$('kC').focus({preventScroll:true});$('book').firstElementChild.scrollTop=0}
function tick(dt){
  const oldRain=weather.rain.value;
  weather.tick(dt,calm);
  const rain=weather.rain.value;
  if(oldRain!==rain)atmosphere();
  impact.value=calm?0:rain;
  if(W.mats.clinicFlow&&!calm)W.mats.clinicFlow.map.offset.y=(W.mats.clinicFlow.map.offset.y-1.96*dt)%1;
  if(!calm&&(D.waterClub||D.huoli||D.yuzheng))waterTime.value+=dt;
  wind.value+=dt;SU.tm.value+=dt;W.waterMat.normalMap.offset.x+=dt*.012;W.waterMat.normalMap.offset.y+=dt*.007;
  if(mode==='ride')ride(dt);
  const k=1-Math.exp(-dt*7);
  if(atGarden&&cam.zoom!==gardenZoom){
    cam.zoom=Math.abs(cam.zoom-gardenZoom)<.0001?gardenZoom:cam.zoom+(gardenZoom-cam.zoom)*k;
    cam.updateProjectionMatrix();
  }
  for(const i in lk)lk[i]+=(goal[i]-lk[i])*k;if(mode==='air'&&!fly&&!ptr.size&&!placed&&!calm&&!atGarden&&!sitePreset)goal.yaw+=dt*.012;
  if(fly){fly.t+=dt/fly.T;const t=Math.min(1,fly.t),e=t*t*t*(t*(6*t-15)+10);fly.to==='ride'?rideCam(P1,Q1):airCam(P1,Q1);cam.position.lerpVectors(fly.P,P1,e);cam.position.y+=Math.sin(e*Math.PI)*(fly.to==='ride'?0:30);const g=ground(cam.position.x,cam.position.z)+1.2;if(t<1&&cam.position.y<g)cam.position.y=g;cam.quaternion.slerpQuaternions(fly.Q,Q1,e);if(t>=1){mode=fly.to;fly=null;ui();if(mode==='ride'){if(tour.active){setCruise(true);tip(tour.override)}else tip(L('tip'));hud()}}}
  else{mode==='ride'?rideCam(cam.position,cam.quaternion):airCam(cam.position,cam.quaternion)}
  const c=cam.position,al=c.y-ground(c.x,c.z),low=mode==='ride'||(fly&&al<220);const n=low&&al<20?.1:clamp(al*.05,.1,30);if(Math.abs(n-cam.near)>n*.1){cam.near=n;cam.updateProjectionMatrix()}
  PO.out.sat.value=low?[1.12,1.04,1][time]:1.02;PO.out.con.value=low?[.36,.28,.2][time]:.18;PO.out.ex.value=TIMES[time].exp*(low?1:.82);PO.out.hz.value=low?[.0009,.0035,.0016][time]:.00012;S.fog.density=low?[.0006,.001,.0016][time]:.00011+.0001*clamp(1-al/900,0,1);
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
    // Ground bounce keeps shaded doors and recesses legible from the bike.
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
  if(fill!==gardenFill||bounce!==courtyardLight||shade!==streetLight){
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
  W.details.update(cam,compact?100:230);
  // The outer relief is completely inside the atmospheric fade on the map.
  relief.visible=c.y<380;
  districts.visible=c.y>22&&c.y<380;
  const nearGround=low?1-clamp((al-3)/20,0,1):0;
  drops.update(dt,cam,c.y-al,impact.value*nearGround,TIMES[time].n);
  PO.out.showers.value=weather.wet.value>0&&nearGround>0;
  if(rain>0&&nearGround>0){
    const haze=rain*nearGround;
    S.fog.density+=haze*.00093;
    PO.out.sat.value*=1-.15*haze;
    PO.out.con.value*=1-.29*haze;
  }
  const fx=mode==='air'&&!fly?lk.x:bike.x,fz=mode==='air'&&!fly?lk.z:bike.z;bucket(low?bike.x:fx,low?bike.z:fz,low?'ride':!fly&&lk.d<520?'low':'air',al);
  if(low){
    const a=-bike.h+look.x;
    light(bike.x-Math.sin(a)*38,bike.z-Math.cos(a)*38,bike.y,68,420);
    R.shadowMap.autoUpdate=true;shK='';
  }else{
    // A 5.2 km shadow depth range offsets the shadow by over two metres
    // at the normal bias setting. Bound the near views to the local block.
    const r=lk.d>1500?2000:lk.d>600?1100:lk.d<90?68:lk.d<140?125:500;
    const g=r*.2,K=[r,Math.round(fx/g),Math.round(fz/g),time].join();
    light(Math.round(fx/g)*g,Math.round(fz/g)*g,20,r,r<=125?560:5200);
    R.shadowMap.autoUpdate=false;
    if(K!==shK){shK=K;R.shadowMap.needsUpdate=true}
  }
  finds?.update(dt,bike,mode==='ride',time);rig.visible=low||placed;traffic(dt,fx,fz);
  streetLights.traffic(veh,fx,fz,low?Math.max(TIMES[time].n,rain*.65):0,lampSizes,thingH,wallH);
  life.update(dt,bike.x,bike.z,low,time===2?(reduced?12:34):99,bike,!!cruise,time===2,weather.wet.value);turf.visible=litter.visible=low;if(low){doSigns(bike.x,bike.z);const f=GR*.45;doTurf(bike.x+Math.sin(bike.h)*f,bike.z-Math.cos(bike.h)*f)}if((mt+=dt)>.09&&mode==='ride'){mt=0;hud()}doPins();
  if(AC && AC.state==='running'){
    const riding=mode==='ride',v=riding?Math.abs(bike.v):0,t=AC.currentTime;
    wg.gain.setTargetAtTime(v*v*.0016+.008,t,.2);
    tg.gain.setTargetAtTime(v*.0055,t,.1);
    cg.gain.setTargetAtTime(riding?(time===2?.05:.032):0,t,.6);
    if(!showerSound&&rain>0)showerSound=rainSound(AC,AC.destination);
    showerSound?.update(rain*nearGround,v);
    passing?.(veh,riding?bike:null,look.x,wallH,t);
  }
}
// ---------- go
size();words();setTime(mall&&location.hash==='#eastbridge'?2:0);snap();
performance.mark('L-life');finds=makeFinds({S,W,LM:{inBld,roadGap},items,nearRoad,rideable,card,note});book0();performance.mark('built');const begin=async d=>{if(d?.x!=null&&d.ride){Object.assign(bike,{x:d.x,z:d.z,h:d.h});placed=true;setTime(d.time|0);snap();placeRig();mode='ride'}ui();airCam(cam.position,cam.quaternion);tick(.001);
  if(!graphics.samples)S.traverse(o=>{if(o.material?.alphaToCoverage)o.material.alphaToCoverage=false});
  // Compact mode prepares only the shaders used in the first picture.
  checkGraphics();
  if(!compact){
    R.setRenderTarget(PO.main);
    await Promise.race([R.compileAsync(S,cam),new Promise(r=>setTimeout(r,8000))]);
    R.setRenderTarget(null);
    checkGraphics();
  }
  performance.mark('compiled');PO.render(S,sdir);performance.mark('first');
  checkGraphics();
  requestAnimationFrame(frame);
  setTimeout(()=>{
    if(graphicsLost)return;
    performance.mark('shown');
    $('load').style.opacity=0;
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
      if(!compact)loadPeople(S,touch,24,!!CARS.trim).then(p=>life.dress(p)).catch(e=>console.warn('Using the plain figures',e));
    },750);
  },30);
};
window.ride={quality:compact?'compact':'full',weather,setRain,life,finds,book,SHOPS,bike,look,land,setTime,setCruise,tick,R,S,cam,veh,goal,lk,key,get mode(){return mode},get fly(){return!!fly},PO,TIMES,render:()=>PO.render(S,sdir),hop(x,z,h){land(x,z,h);for(let i=0;i<80;i++)tick(.05)}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({ride:mode==='ride',x:bike.x,z:bike.z,h:bike.h,time}));
if (hot?.ready) {
  hot.ready(d=>begin(d).catch(error=>window.dispatchEvent(new CustomEvent('ride-boot-error',{detail:error}))));
} else {
  const guided=location.hash==='#ride18'?eastApproach:district?.route;
  if(guided){
    const start=safeStart(guided.pose);
    tour.begin(guided);
    // Start on the opening composition instead of whipping the camera
    // through the first glance in a fraction of a second.
    if(!calm&&(district?.view===fuyiView||district?.view===wonderlandView||district?.view===terminalView||district?.view===mingwangView||district?.view===clubView)){
      const {pan,tilt}=district.view(0,guided.length);
      look.x=pan;look.y=tilt;
    }
    await begin({...start,ride:true,time:0});
    setCruise(true);
    tip(tour.override);
  }else await begin(hot?.data);
}
