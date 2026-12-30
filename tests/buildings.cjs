// Render the actual building batches in isolation with the game materials.
// CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs [output-directory]
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/buildings.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('buildings.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async()=>{
      const W=await import('./world.js'),T=await import('./lib/three.module.min.js');
      const {makeLandmarks}=await import('./landmarks.js');
      const {westPaver}=await import('./west-park.js');
      const {terraceDoorIndex}=await import('./terrace-doors.js');
      const {hasEntrance}=await import('./architecture.js');
      const [data]=await Promise.all([fetch('./data/world.json').then(r=>r.json()),W.loadTextures(true)]);
      const {setLuyiReflection}=await import('./luyi-mirror.js');
      const junction=new Image();
      junction.src='./tex/luyi-junction.webp';
      await junction.decode();
      setLuyiReflection(junction);
      W.setData(data);W.prepRoads();W.makeMaterials();
      // The school forecourts use these pavers even when the commercial
      // lanes that usually initialise the material are outside this test.
      W.mats.westPaver=westPaver();
      const match=terraceDoorIndex(data.yards,W.rng);
      const aligned=new Set(),projecting=new Set(),solariums=new Set(),quad=W.Buf.prototype.quad;
      let upstairs=0;
      W.Buf.prototype.quad=function(a,b,c,d,n,uv,...rest){
        if(this.m==='solarium')solariums.add(W.tops.at(-1));
        if(this.m==='foyer'&&Math.abs(c[1]-a[1]-.99)<.001){
          const t=W.tops.at(-1);
          if(t.lobby&&t.lobby.base>t.lo+1){
            if(a[1]<=t.lobby.low+.95)throw new Error('Balcony below mall parapet');
            projecting.add(t);
          }
        }
        if(hasEntrance(this.m)){
          const t=W.tops.at(-1),floor=Math.round((a[1]-t.lo)/3.1);
          const start=Math.round(4*uv[0][1]),end=Math.round(4*uv[2][1]);
          for(let v=start;v<end;v++)if(floor+v-start>0&&v%4===0)upstairs++;
          if(floor===0&&start===0){
            const door=match(t.p);
            if(door){
              const [x,z]=t.p[door.edge];
              if(x===a[0]&&z===a[2]&&(4*uv[0][0]+door.bay)%4===1)aligned.add(door.yardIndex);
            }
          }
        }
        return quad.call(this,a,b,c,d,n,uv,...rest);
      };
      try{W.makeBuildings()}finally{W.Buf.prototype.quad=quad}
      const scene=new T.Scene();
      W.makeWater(scene);makeLandmarks(scene);W.flush(scene);
      for(const name of ['yzPaving','yzGold','yzBrick','yzGlass']){
        const image=W.mats[name]?.map?.image;
        if(!image?.width||!image.height)throw new Error('Empty school texture '+name);
      }
      const walkups=W.tops.filter(t=>t.diewu);
      const qingyi=W.tops.filter(t=>t.qingyi),luyi=W.tops.filter(t=>t.luyi),cuiyi=W.tops.filter(t=>t.cuiyi);
      const plates=scene.children.filter(m=>m.material===W.mats.qingyiNumber)
        .reduce((n,m)=>n+m.geometry.index.count/6,0);
      const grilles=scene.children.filter(m=>m.material===W.mats.walkupIron);
      if(!grilles.length||!W.mats.walkupIron.map)throw new Error('Missing walk-up railings');
      const garden=W.tops.filter(t=>t.gardenVilla);
      if(garden.length!==136||garden.filter(t=>t.name==='绿怡花园18街2号').length!==1)
        throw new Error('Villa rows or address missing');
      const hq=W.tops.filter(t=>t.haiqing);
      if(hq.length!==74||hq.some(t=>t.floors!==6||t.p.length!==20)||!W.mats.haiqingFan.map)
        throw new Error('海晴居 blocks or entrance missing');
      if(W.tops.filter(t=>t.yihu).length!==7||W.tops.filter(t=>t.atrium).length!==1||
        W.tops.filter(t=>t.lakeClub).length!==1)throw new Error('Lakeside buildings missing');
      const school=W.tops.filter(t=>t.yuxian);
      if(school.filter(t=>t.yuxian==='school').length!==7||school.filter(t=>t.yuxian==='nursery').length!==3||
        school.filter(t=>t.yuxian==='gallery').length!==3)throw new Error('Yuxian School site missing');
      if(W.tops.filter(t=>t.construction&&t.floors===0&&t.top>64).length!==1||
        W.tops.filter(t=>t.luyi25&&t.floors===4).length!==1)throw new Error('Hongfu pit or 15th Street #25 missing');
      if(W.tops.filter(t=>t.fireStation&&t.floors===3).length!==1)throw new Error('Fire station missing');
      for(const [tag,count,n] of [['banshan',3,32],['huoli2',2,33],['serviceHall',1,4]]){
        const group=W.tops.filter(t=>t[tag]);
        if(group.length!==count||!group.every(t=>t.floors===n&&(tag==='serviceHall'||(tag==='huoli2'?!t.lobby:t.lobby))))
          throw new Error(tag+' profiles or entries missing');
      }
      for(const [name,n] of Object.entries({office:1,academy:10,lakeStreet:2,vehicleYard:2,xiaofeng:5,lakeside:1,eastCourt:1,crescent:3,west:8,estatesSchool:11,cultureClub:2,yuxiu:2,hilltop:2,mingjia:4,waterClub:1,kangyiInfill:2})){
        if(W.tops.filter(t=>t[name]).length!==n)throw new Error(name+' count mismatch');
      }
      const mingdu=W.tops.filter(t=>t.mingdu);
      if(mingdu.length!==11||!mingdu.every(t=>t.floors===32&&t.lobby))throw new Error('Clifford Landmark tower fronts or lobbies missing');
      const huoli=W.tops.filter(t=>t.huoli);
      if(huoli.length!==12||!huoli.every(t=>t.floors===18&&t.lobby))throw new Error('Dynamic Garden tower fronts or lobbies missing');
      const breeze=W.tops.filter(t=>t.breeze);
      if(breeze.length!==14||breeze.filter(t=>t.floors===18).length!==3||
        !breeze.every(t=>t.lobby))throw new Error('Western tower elevations or lobbies missing');
      const equ=W.tops.filter(t=>t.equ);
      if(equ.length!==68||equ.filter(t=>t.equ.k==='T').length!==20)throw new Error('E区 and 翠湖居 roofs missing');
      const aqu=W.tops.filter(t=>t.aqu);
      if(aqu.length!==1035||aqu.filter(t=>t.aqu.first).length!==163)throw new Error('A区 roof groups missing');
      const bqu=W.tops.filter(t=>t.bqu);
      if(bqu.length!==738||bqu.filter(t=>t.bqu.first).length!==293)throw new Error('B区 roof groups missing');
      const cqu=W.tops.filter(t=>t.cqu);
      if(cqu.length!==590||cqu.filter(t=>t.cqu.pitched).length!==92)throw new Error('C区 roof groups missing');
      const hujing=W.tops.filter(t=>t.hujing);
      if(hujing.length!==366||hujing.some(t=>t.floors!==4)||
        W.tops.filter(t=>t.hujingNorth).length!==9||W.tops.some(t=>t.hujingNorth&&t.floors!==3))throw new Error('湖景居 rows missing');
      const shan=W.tops.filter(t=>t.shan);
      if(W.tops.filter(t=>t.shanAncillary).length!==2||shan.length!==44||shan.some(t=>t.floors!==7||t.shan.levels!==6)||
        new Set(shan.map(t=>t.shan.glazed)).size!==2)throw new Error('山泉居 roof variants missing');
      const yue=W.tops.filter(t=>t.yue);
      if(yue.length!==52||yue.some(t=>t.floors!==7||t.p.length!==t.yue.outline.length)||!W.mats.yueGuard)
        throw new Error('月明轩 crescents or glazing missing');
      const ky=W.tops.filter(t=>t.kangyi);
      if(ky.length!==222||ky.some(t=>t.floors!==3||!(t.top-t.lo>10.8)))
        throw new Error('康怡雅园 roofs missing');
      const hupan=W.tops.filter(t=>t.hupan);
      if(hupan.length!==78||hupan.filter(t=>t.hupan.pool).length!==46)
        throw new Error('Hupan villa count or pools missing');
      const dqu=W.tops.filter(t=>t.dqu);
      const {archCourt,threeStoreyD}=await import('./dqu-courts.js');
      if(dqu.filter(t=>archCourt(t.dqu)&&t.floors===3).length!==45)
        throw new Error('Missing three-storey arches by 福临路');
      if(dqu.filter(t=>threeStoreyD(t.dqu)&&t.floors===3).length!==75)
        throw new Error('Missing three-storey sections by 福宁路');
      if(!W.mats.dquEntry.map||!W.mats.dquFoliage.map)throw new Error('Missing D materials');
      const panes=scene.children.filter(m=>m.material===W.mats.dquPane)
        .reduce((n,m)=>n+m.geometry.index.count/6,0);
      const conflicts=[];
      for(const t of [...walkups,...qingyi,...cuiyi,...luyi,...dqu]){
        const entry=t.walkup||t.luyi?.door||t.dqu?.door;
        if(!entry||t.floors!==(t.diewu?6:t.dqu&&threeStoreyD(t.dqu)?3:t.luyi||t.dqu?4:5))throw new Error('Missing residential entrance or floor');
        const {x,z,dx,dz,nx,nz,depth}=entry;
        // Check the full generated collision set, including garden railings.
        // The D paths fit between the actual portico jambs. Leave 5 mm
        // on each side for the round trip through projected coordinates.
        const half=t.dqu?Math.min(2.88,entry.width-.06)/2-.545:.91;
        if(half<.58)throw new Error('Narrow portal');
        const reach=Math.max(6,depth+2);
        for(const [a,b,c,d] of W.walls){
          if(Math.min(a,c)>x+reach||Math.max(a,c)<x-reach||Math.min(b,d)>z+reach||Math.max(b,d)<z-reach)continue;
          const u=(a-x)*dx+(b-z)*dz,v=(a-x)*nx+(b-z)*nz;
          const U=(c-x)*dx+(d-z)*dz,V=(c-x)*nx+(d-z)*nz;
          if(Math.min(u,U)>half||Math.max(u,U)<-half||Math.max(v,V)<.08||Math.min(v,V)>depth)continue;
          if(Math.abs(u*(V-v)-(v-(depth+.08)/2)*(U-u))<=half*Math.abs(V-v)+(depth-.08)/2*Math.abs(U-u))
            conflicts.push([x,z,a,b,c,d]);
        }
      }
      if(conflicts.length)throw new Error('Blocked walk-ups '+conflicts.length+' '+JSON.stringify(conflicts.slice(0,5)));
      const {courtFootprint}=await import('./equ-east-court.js');
      if(W.tops.filter(t=>t.p===courtFootprint&&t.floors===2).length!==1)
        throw new Error('Missing two-storey E court building');
      const mall=W.tops.find(t=>t.mall);
      const deck=scene.children.find(m=>m.material===W.mats.deck);
      const surface=mall.top-.95;
      // Gate 3 recesses the roof by four corners. The extra turns
      // underneath the deck are only part of the ground-level outline.
      const {westRing}=await import('./wonderland-west-plan.js');
      const outline=westRing(mall.p,true),roof=deck?.geometry.attributes.position;
      if(outline.length!==mall.p.length+4||roof?.count!==outline.length)
        throw new Error('Missing shopping centre roof or Gate 3 recess');
      for(const [j,[x,z]] of outline.entries())
        if(Math.hypot(roof.getX(j)-x,roof.getY(j)-surface,roof.getZ(j)-z)>.001)
          throw new Error('Shopping centre roof out of level or position');
      for(const t of W.tops.filter(t=>t.deck!=null)){
        if(Math.abs(t.lobby.low-surface)>.001 || Math.abs(t.top-(surface+.12+31*3.1+1.4))>.001)
          throw new Error('Misaligned tower at '+t.name);
      }
      const hospital=W.tops.find(t=>t.name==='二号楼');
      for(const t of W.tops.filter(t=>t.crown)){
        const planHeight=[0,178.3,177.45,177.45,177.45,177.93][parseInt(t.name)];
        if(!(Math.abs(t.top-t.lo-planHeight)<1e-6))throw Error('Tower height '+t.name);
      }
      if(W.tops.filter(t=>t.jinfu).length!==36)throw new Error('Missing Jinfu roofs');
      if(W.tops.filter(t=>t.yuzhengSchool).length!==7||W.tops.filter(t=>t.yuzhengResidence).length!==2)
        throw new Error('Missing western school or care home');
      const count=W.tops.length,crowns=W.tops.filter(t=>t.crown).length;
      // Catch boxes mistakenly centred on their bottom height. Check both
      // roof tiers and the regular wall panels before Buf releases its arrays.
      let highest=-Infinity,triangles=0,signs=0;
      for(const mesh of scene.children){
        if(!mesh.isMesh||!Object.values(W.mats).includes(mesh.material))continue;
        const g=mesh.geometry;
        triangles+=g.index.count/3;
        if(mesh.material===W.mats.blockNumber)signs+=g.index.count/6;
        const p=g.attributes.position.array;
        for(let i=0;i<p.length;i+=3){
          if(p[i]>-294&&p[i]<-190&&p[i+2]>-729&&p[i+2]<-716)
            highest=Math.max(highest,p[i+1]);
        }
      }
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(800,500);
      const cam=new T.PerspectiveCamera(50,1.6,.2,260);
      const sun=new T.DirectionalLight(0xfff1dc,2.5);
      sun.position.set(1,1,-1);
      scene.add(sun,new T.HemisphereLight(0xe7f2ff,0xc6b89b,1.4));
      const frames={};
      for(const [name,eye,target,night] of [
        ['yuzhengGate',[-1249.25,13.66,-42.7],[-1274,20.36,-36],false],
        ['yuzhengGym',[-1391.3,20.71,147.52],[-1357,24.14,74],false],
        ['yuzhengCourt',[-1350.6,14.8,-54.7],[-1365,17.52,-42.3],false],
        ['hospital',[-248,53,-878],[-242,61,-690],false],
        ['terraces',[256,34.6,217.5],[261,36.7,211],false],
        ['tianhu',[1492,47,417],[1452,49,379],false],
        ['clifford',[763,54,-898],[736,53,-941],false],
        ['balconies',[154,72,796],[179,78,895],false],
        ['lobby',[1464,15.95,384],[1456.9,15.6,379.85],false],
        ['wonderland',[417.78,23.475,-907.48],[420.25,29,-879],false],
        ['eastBridge',[606,34,-890],[602,39,-832],false],
        ['suites',[600,61,-1090],[526,55,-940],false],
        ['deck',[423,150,-798],[411,42,-741],false],
        ['diewu',[-305,24,139],[-335,25,121],false],
        ['kangyi',[-383.3,14.85,810.6],[-383.125,14.95,815.82],false],
        ['qingyi',[-378,21,-16],[-382,22,-42],false],
        ['cuiyi',[109,47,-445],[46,29,-505],false],
        ['luyi',[42,34,-44],[42,31,-70],false],
        ['garden',[204.75,28.99,-508.84],[217,23.2,-523.3],false],
        ['kyPark',[-588,97,593],[-669,21,499],false],
        ['kyPearls',[-578,14.05,510],[-593.35,14.45,511],false],
        ['kyNorth',[-646,15,425],[-641,16,413],false],
        ['kyNight',[-607,14,425],[-613,13,439],true],
        ['hqGarden',[-706,82,98],[-705,15,176],false],
        ['hqBay',[-746,13,148],[-747,17,175],false],
        ['hqSill',[-741,12,193],[-743,14,205],true],
        ['shanBridge',[-1246.8,24.85,165],[-1247,27,141],false],
        ['worksAbove',[857,146,-539],[862,38,-611],false],
        ['worksStreet',[915,47,-600],[865,52,-610],false],
        ['worksLuyi',[-98,23,-425],[-98,26,-440],false],
        ['worksLuyiTop',[-125,53,-475],[-98,25,-448],false],
        ['eastGate',[155,24.6,-601],[157,25.9,-619],false],
        ['eastTower',[182,73,-683],[184,75,-734],false],
        ['eastStreet',[232,45,-673],[181,64,-650],false],
        ['eastSteps',[157,21.8,-734],[169,22,-735.5],false],
        ['hillGarden',[1177,35.8,243],[1201,34,240],false],
        ['hillHigh',[1261,161,480],[1165,55,330],false],
        ['hillApproach',[1167,36,266],[1189,44,283],false],
        ['hillTerrace',[1143,59,372],[1173,30,334],false],
        ['hilltopGate',[-1019,35.6,114],[-1004,40,99],false],
        ['hilltopYards',[-1033,61,42],[-982,28,72],false],
        ['hill454',[-192.2,W.ground(-192.2,-549.5)+1.71,-549.5],[-189,W.ground(-189,-541.85)+2.17,-541.85],false],
        ['hill49',[-114,W.ground(-114,-511)+1.71,-511],[-107.4,W.ground(-107.4,-511)+2.13,-511],false],
        ['mingwangHigh',[696,141,-659],[697,31,-683],false],
        ['mingwangPark',[668,37,-671],[694,31,-676],false],
        ['mingwangEast',[718,42,-676],[736,30,-682],false],
        ['mingwangGate',[686,31.6,-613],[665.1,35,-632],false],
        ['mingwangArcade',[733,33,-619],[730,37,-646],false],
        ['mingwangSky',[740,64,-579],[705,39,-656],false],
        ['mingwangFourth',[805,34,-650],[762,36,-663],false],
        ['mingwangNight',[687,32,-618],[677,34,-634],true],
        ['formerAerial',[262,110,-981],[328,22,-944],false],
        ['formerPier',[299,20.3,-957],[339,21,-965],false],
        ['formerCourt',[272,21,-929],[372,25,-948],false],
        ['formerLanding',[394,25,-951],[377,24,-952],false],
        ['formerPanel',[423,23,-949],[423,28,-921],false],
        ['formerSteps',[499,23,-946],[464,27,-942],false],
        ['formerNight',[401,24,-941],[425,28,-921],true],
        ['officeHigh',[776,150,-842],[665,55,-937],false],
        ['officeLow',[738,35,-909],[659,61,-928],false],
        ['officeLink',[698,32,-908],[673,35,-907],false],
        ['officeLeaf',[707,29.5,-966],[697.8,29,-969],false],
        ['officeDoor',[688,29,-972],[677,31,-968.5],false],
        ['officeNight',[719,38,-994],[673,64,-955],true],
        ['learnTrack',[236,101,-582],[310,37,-447],false],
        ['learnHall',[293,36,-452],[300,40,-397],false],
        ['learnEnd',[245,34,-374],[265,39,-374],false],
        ['learnRec',[247,33.5,-372],[264.45,34.5,-373.95],false],
        ['learnWing',[304.5,36,-296],[304.5,43,-327],false],
        ['learnPool',[346,39,-219],[367,43,-279.5],false],
        ['learnTheatre',[356,39,-224],[362,38,-194],false],
        ['learnStand',[346,37,-235],[380,36,-235],false],
        ['learnGate',[278,35,-153],[333,37,-153],false],
        ['learnAdmin',[299,35,-152.45],[337,38,-152.45],false],
        ['learnNorth',[307.65,35,-145],[307.65,40,-193],false],
        ['learnLower',[307.65,35,-160],[307.65,40,-125],false],
        ['learnYard',[300,40,-89],[315,41,-78],false],
        ['learnDorm',[312,106,86],[322,37,26],false],
        ['clinic1',[-377.4,16.1,-769],[-377,23,-746],false],
        ['clinicWest',[-377,30,-824],[-377,43,-731],false],
        ['clinicWing',[-277,17,-752],[-326,41,-730],false],
        ['clinicJunction',[-166,12.46,-874],[-187,14.7,-854],false],
        ['clinic2',[-245,13.31,-769],[-242.35,22,-725],false],
        ['clinicDoor',[-242.3,13.31,-739],[-242.35,17,-725],false],
        ['clinicNight',[-238.7,13.24,-766.7],[-244,21,-725],true],
        ['clinicAir',[-242,65,-792],[-242,15,-746],false],
        ['clinicWhole',[-305,59,-881],[-313,51,-732],false],
        ['foldedAir',[103,132,-922],[136,16,-880],false],
        ['foldedRide',[149,19,-878],[83,15,-862],false],
        ['foldedDrive',[224,21,-891],[134,19,-880],false],
        ['returnWalk',[-189,W.ground(-189,850)+1.73,850],[-199,18,870],false],
        ['returnSide',[-177,W.ground(-177,867)+1.73,867],[-192,17.6,877],false],
        ['returnRoof',[-156,71,873],[-197,16,889],false],
        ['xfAerial',[-593,239,838],[-605,64,949],false],
        ['xfStreet',[-639,37.6,849],[-579,72,894],false],
        ['xfDoor',[-591.5,35.8,857],[-591.5,40,874],false],
        ['xfCourt',[-628,41,916],[-572,62,948],false],
        ['xfDusk',[-628,42,906],[-580,68,947],true],
        ['xfBalcony',[-624,59,851],[-592,63,872],false],
        ['xfTop',[-636,160,863],[-592,124,898],false],
        ['lakeNewAerial',[684,127,775],[733,39,705],false],
        ['lakeNewGate',[685.1,32.8,714.7],[695.2,34,708.1],false],
        ['lakeNewEntry',[700.3,33.1,717],[719,36.5,717],false],
        ['lakeNewPlay',[712,34.2,712],[706,33.5,705],false],
        ['lakeNewRoof',[763,59,718],[721,39.6,685],false],
        ['lakeNewEast',[868,103,744],[817,64,683],false],
        ['lakeNewHill',[781,61.2,641.6],[785,64,666],false],
        ['lakeNewCrescent',[-1119,77,480],[-1040,32,496],false],
        ['lakeNewCurve',[-1095,29,499],[-1060,31,504],false],
        ['lakeNewPool',[-1110,66,558],[-1048,29,500],false],
        ['lakeNewHub',[760,143,-822],[820,48,-912],false],
        ['lakeNewCanopy',[757.35,W.ground(757.35,-917)+1.74,-917],[757,31,-942],false],
        ['lakeNewCrossing',[773,W.ground(773,-880.5)+1.76,-880.5],[797,32,-871],false],
        ['westWorks',[-917,19,-16],[-836,21.4,-19],false],
        ['westCorner',[-812,85,-49],[-883,11,-22],false],
        ['westAerial',[-938,152,93],[-908,9,-23],false],
        ['westSlab',[-800,14.7,-16],[-813,23.3,-42],false],
        ['westRoof',[-801,18,-78],[-838,14,-86],false],
        ['westReturn',[-801,14.2,50],[-822,18.2,28],false],
        ['westYard',[-1003,17,-41],[-974,20,-28],false],
        ['terrace11',[218,W.ground(218,-214)+2,-214],[209,W.ground(209,-204)+5,-204],false],
        ['terrace9',[182,W.ground(182,-125)+2,-125],[194,W.ground(194,-138)+6,-138],false],
        ['estatesAerial',[-743,129,-137],[-682,15,-29],false],
        ['estatesGeneral',[-688,14.2,-49],[-688,24.5,-13],false],
        ['estatesEntrance',[-688,14,-130],[-688,17,-98],false],
        ['estatesCourt',[-732.5,14,-15.5],[-726,18,-40.5],false],
        ['estatesWing',[-800,14,35],[-777,21,20],false],
        ['estatesTrack',[-487,63,-64],[-565,14,-23],false],
        ['estatesCourtSide',[-700,14,-30],[-712,18,-40.5],false],
        ['estatesCanopy',[-691,14,-25],[-687,15,-13],false],
        ['cultureClubTennis',[696,31.7,-387.6],[683,31,-413],false],
        ['cultureClubHigh',[738,79,-339],[672,29,-437],false],
        ['cultureClubBasketball',[731.5,31.7,-387.6],[713,31,-417],false],
        ['yuxiuApproach',[-1026,35.8,117],[-992,40,135],false],
        ['yuxiuArcade',[-968,35,184],[-968,37.2,150],false],
        ['yuxiuCourt',[-980,35,159],[-959,39,145],false],
        ['yuxiuTrack',[-1107,41,210],[-997,35,172],false],
        ['yuxiuHall',[-997,34.25,232],[-959,37,194],false],
        ['yuxiuGate',[-1116.6,27.95,103],[-1088,36,108],false],
        ['waterClubRoof',[598,96,-762],[655,48,-806],false],
        ['waterClubDoor',[631,29.1,-723],[653,39,-752],false],
        ['kangyiInfill',[-345,15.5,841],[-319,21,829],false],
        ['mingjiaSchool',[950,76,-638],[960,50,-575],false],
        ['mingjiaGate',[963,41.4,-642],[958,49,-610],false],
        ['fireStation',[-445,15.9,891],[-425,19,891],false],
        ['fireCourt',[-466,44,869],[-424,16,886],false],
        ['serviceHall',[-379,17,851],[-379,17,880],false],
        ['mingduHigh',[-663,129,-79],[-636,43,-222],false],
        ['mingduGate',[-612.4,13,-139],[-612.4,15.6,-165],false],
        ['mingduDrive',[-607,12.7,-150],[-617,18,-180],false],
        ['mingduStreet',[-746,14.65,-132],[-721,18,-150],false],
        ['mingduGarden',[-701,32,-196],[-681,18,-240],false],
        ['mingduFrame',[-654,78,-112],[-671,83,-165],false],
        ['huoliHigh',[30,101,-659],[32,32,-713],false],
        ['huoliFrame',[17,64,-702],[16,65,-755],false],
        ['huoliGate',[40,24,-599.55],[39,25.7,-612],false],
        ['huoliBridge',[38,23.5,-682],[34.9,22.4,-705],false],
        ['huoliElephants',[-5,23,-700],[-8,21,-715],false],
        ['huoliHome',[54,31,-597],[75,34,-636],false],
        ['yuxianTrack',[1051,42,176],[1042,46,245],false],
        ['yuxianOverview',[1144,147,162],[1051,36,247],false],
        ['yuxianGate',[1170,37.6,266],[1155,39.8,271],false],
        ['yuxianNursery',[1172,34,189],[1155,35.7,188],false],
        ['yuxianCourts',[1116,76,346],[1091,36,275],false],
        ['yuxianWest',[1120,40,270],[1081,41,271],false],
        ['breezeLane',[-1066,37,440],[-1075,42,427],false],
        ['breezeFrame',[-999,140,346],[-1008,116,262],false],
        ['breezeCourt',[-1045,114,406],[-1041,28,322],false],
        ['breezeSign',[-1107.5,W.ground(-1107.5,431)+1.7,431],[-1101.75,W.ground(-1101.75,426)+1,426.56],false],
        ['breezeRainbow',[-1124,W.ground(-1124,384)+1.7,384],[-1129.7,W.ground(-1129.7,389.86)+1,389.86],false],
        ['breezePool',[-1060,87,552],[-1123,31,511],false],
        ['breezeBridge',[-1105,35,516],[-1120,32,520],false],
        ['breezeNorth',[-1022,75,203],[-1034,74,253],false],
        ['shoreHouses',[181,19,919.3],[176,21.5,927],false],
        ['yihuSeven',[415,22.14,922],[415.6,23.5,914],false],
        ['yihuEight',[470,20.44,922],[469.75,21.3,910],false],
        ['yihuNine',[532,15.2,921],[533.1,16.3,912],false],
        ['shoreLane',[502,20,920],[486,21.8,925],false],
        ['shoreEntrance',[1309,33,200],[1307,35,214],false],
        ['shoreAtrium',[1301,38,262],[1307,33,238],false],
        ['shorePool',[1370,62,395],[1360,18,335],false],
        ['shoreClub',[688,41,853],[651,20,818],false],
        ['equRow',[177,34,217.4],[183,34.7,227],false],
        ['equWings',[284,34,134.5],[291,37,124],false],
        ['equWalk',[301,33,137.9],[300,35,151],false],
        ['equLake',[346,27,367],[347,31,354],false],
        ['equEnd',[524,29.8,330],[529.75,32.5,340],false],
        ['equRoofs',[310,129,384],[320,27,200],false],
        ['aquEighth',[864,W.ground(864,-331)+1.7,-331],[867,W.ground(867,-326)+2.3,-326],false],
        ['aquTenth',[1117,W.ground(1117,-249)+1.68,-249],[1118,W.ground(1118,-254)+2.12,-254],false],
        ['aquSlope',[1072,W.ground(1072,-331)+2.1,-331],[1077,W.ground(1077,-339)+3,-339],false],
        ['aquEaves',[931,W.ground(931,-290)+1.85,-290],[937,W.ground(937,-278)+5,-278],false],
        ['aquRoofs',[935,90,-235],[938,19,-423],false],
        ['aquNight',[1113,W.ground(1113,-249)+2,-249],[1111,W.ground(1111,-256)+2.9,-256],true],
        ['bquSign',[615,W.ground(615,-208)+1.65,-208],[614,W.ground(614,-203)+2,-203],false],
        ['bquNarrow',[700,W.ground(700,-167)+2,-167],[708,W.ground(708,-160)+4.5,-156],false],
        ['bquFront',[745,W.ground(745,-330)+1.8,-330],[751,W.ground(751,-319)+4.8,-319],false],
        ['bquRoofs',[750,75,-110],[712,17,-189],false],
        ['bquNight',[616,W.ground(616,-208)+1.75,-208],[617,W.ground(617,-202)+2.1,-198],true],
        ['cqu11',[598,W.ground(598,-207)+1.7,-207],[587,W.ground(587,-195)+4.3,-198],false],
        ['cqu22',[421,W.ground(421,215)+1.7,215],[431,W.ground(431,225)+4.3,221],false],
        ['cquGate',[571,W.ground(571,-207)+1.7,-207],[572,W.ground(572,-200)+3.2,-198],false],
        ['cquTile',[580,48,-608],[550,16,-536],false],
        ['cquBalcony',[522,W.ground(522,174)+2,174],[521,W.ground(521,169)+4.3,163],true],
        ['hujingDoor',[53, W.ground(53,512.4)+1.8,512.4],[49,W.ground(53,512.4)+4,524],false],
        ['hujingGables',[109,W.ground(109,86.5)+1.7,86.5],[97.94,W.ground(97.94,99.2)+7,99.2],false],
        ['hujingMirror',[109,W.ground(109,94)+2.1,94],[108.6,W.ground(108.6,96.5)+2.38,96.5],false],
        ['hujingNorth',[34,W.ground(34,112)+3,112],[22,W.ground(22,102)+4,102],false],
        ['hujingRoof',[69,75,553],[39,27,510],false],
        ['hujingEnd',[-123, W.ground(-123,412)+4,412],[-95,W.ground(-95,397)+7,397],false],
        ['hujingNight',[-34,W.ground(-34,343)+2,343],[-47,W.ground(-47,344)+5,356],true],
        ['shanGlazed',[-1233,29,165],[-1247,33,132],false],
        ['shanOpen',[-1226,32,165],[-1244,34,194],false],
        ['shanPool',[-1166,49,203],[-1136,23,162],false],
        ['shanEye',[-1173,24.5,167],[-1134,23.7,166],false],
        ['shanGate',[-1118,28.1,203],[-1133,27.5,193],false],
        ['shanCreek',[-1251,26,163],[-1225,24,155],false],
        ['shanNight',[-1194,26,247],[-1169,32,225],true],
        ['yueArcs',[-902,144,756],[-889,35,628],false],
        ['yueStair',[-963.45,40.46,637.44],[-976.05,48.19,612.72],false],
        ['yuePorch',[-928,36.2,626],[-926,39.1,633],false],
        ['yueIsland',[-982,45,679],[-969,42.8,665],false],
        ['yueNight',[-829.25,31.89,637.54],[-819.34,36.93,620.38],true],
        ['kangyiFront',[-232.1,17.1,640.85],[-232.2,22.6,653.35],false],
        ['kangyiRoof',[-209.64,62.2,612.34],[-243,29,657],false],
        ['kangyiEntry',[-234.25,17.3,648.15],[-232.2,18.14,653.35],true],
        ['kyLane',[-608,13,478],[-583,15,458],false],
        ['hupanWest',[116,36,502],[148,26,486],false],
        ['hupanEast',[221,38,562],[184,28,543],false],
        ['gardenHouse',[214.6,26.41,-526.13],[209,26.28,-503],false],
        ['districtD',[893,34.5,82],[888,35.5,99],false],
        ['dPorch',[886.35,33.23,93.6],[886.35,34.25,99.35],false],
        ['dTerrace',[1020,39.26,76],[1020,39.6,69.55],false],
        ['dRooms',[1025,35.41,75],[1025,35.76,69.53],true],
        ['windows',[154,43,976],[155,62,899],true]
      ]){
        for(const [m,k,day=0] of W.night)m.emissiveIntensity=night?k:day;
        W.roomLight.value=night?.004:.2;
        scene.background=new T.Color(night?0x0b152d:0xc7e1fa);
        if(name==='dRooms')for(const o of scene.children)if(o.isLight)o.intensity*=.08;
        cam.position.set(...eye);cam.lookAt(...target);
        renderer.render(scene,cam);
        frames[name]=renderer.domElement.toDataURL().split(',')[1];
      }
      const entries=W.tops.filter(t=>t.lobby);
      const islandOnly=entries.filter(t=>t.lobby.yihuDrive===1136||t.lobby.yihuDrive===1137);
      if(islandOnly.map(t=>t.name).sort().join()!=='8座,9座'||islandOnly.some(t=>t.lobby.edge!==13))
        throw new Error('Wrong 倚湖湾 island entrances');
      const m=entries.filter(t=>t.lobby.mingwang);
      if(m.length!==1||m[0].name!=='5座'||Math.abs(m[0].lobby.z+632.7)>.001)
        throw new Error('Unaligned Mingwang entrance');
      const lobbies=entries.length,plinth=entries.filter(t=>t.lobby.base-t.lo>1).length;
      return {dqu:dqu.length,panes,qingyi:qingyi.length,luyi:luyi.length,cuiyi:cuiyi.length,plates,walkups:walkups.length,lobbies,plinth,signs,projecting:projecting.size,solariums:solariums.size,frames,count,crowns,triangles,aligned:aligned.size,upstairs,above:highest-hospital.top};
    });
    const {frames,...stats}=result;
    console.log(stats);
    if(process.argv[2]){
      fs.mkdirSync(process.argv[2],{recursive:true});
      for(const [name,png] of Object.entries(frames))
        fs.writeFileSync(path.join(process.argv[2],name+'.png'),Buffer.from(png,'base64'));
    }
    assert.deepEqual(errors,[]);
    // Two additions since the original western survey are the west
    // frontage row and the two-storey building at the E court.
    assert.equal(stats.count,5785-4+2-74-51-49+136+3-77+78-169+222-57+74-49+52-40+44+2-986+366+9-820+590-611+738-623+1035-352+68+8+16+12+1+2+3+2+4+1+5+5+5+4+9+36+3+1+2); // Hujing and folded roofs, Xiaofeng, lake campuses and western crescent, west infill, school additions, north club hall, Zhongchuanghui, inspection hut and car park, Hilltop, two infills, Mingjia replaces one site with four, fire station, metro, hospital, paired entrances, Lüyi, Huoli, Hupan, Kangyi, Haiqing, Yueming, Shanquan, Hujing, C, B, A, E, lakeside, south D, 山泉居 notice building
    assert.equal(stats.dqu,265);
    assert.ok(stats.panes>=9000);
    assert.equal(stats.qingyi,163);
    assert.equal(stats.plates,163);
    assert.equal(stats.luyi,348);
    assert.equal(stats.cuiyi,74);
    assert.equal(stats.crowns,5);
    assert.equal(stats.walkups,156);
    assert.equal(stats.lobbies,95);
    assert.equal(stats.plinth,24);
    assert.equal(stats.projecting,24);
    assert.equal(stats.solariums,12);
    // The marker on each of 8 and 9 is modelled in the garden. Neither
    // carries an extra blockNumber texture on the glass doors.
    assert.equal(stats.signs,stats.lobbies-2);
    assert.equal(stats.aligned,3254-49-948-780-574-585-318);
    assert.equal(stats.upstairs,0);
    assert.ok(stats.above>1 && stats.above<1.5);
    for(const png of Object.values(frames))assert.ok(png.length>20000);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
