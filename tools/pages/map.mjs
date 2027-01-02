import {garageOpenings} from '../../school-garage.js';
import {lawnBeds} from '../../aqu-lawn.js';
import {amenityRoofs} from '../../estate-annexes.js';
import {zebraCrossings} from '../../tactile.js';
import {schoolStreet,southRoad,collegeStripe} from '../../college-road.js';
import {collegeBlockFits} from '../../college-verges.js';
import {hujingCourts} from '../../hujing-courts.js';
import {ridgeClear} from '../../ridge-court.js';
import {strandEdge} from '../../ridge-garden.js';
import {ridgePools,roundCourt} from '../../ridge-court-plan.js';
import {fuyinWalks} from './fuyin-walks.mjs';
import {campusWalks} from './campus-walks.mjs';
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
import {luyiSiteIndex} from '../../luyi-site.js';
import {firstCourt} from '../../luyi-one.js';
import {nineCourt} from '../../luyi-nine.js';
import {tenthCourt} from '../../luyi-courts.js';
import {eastBay,tenthFrame} from '../../luyi-ten-frame.js';
import {cuiyiWalks} from '../../cuiyi-paths.js';
import {luyiStripe,stripeSites,avenueStops} from '../../luyi-crossings.js';
import {rowWays} from '../../row-ways.js';
import {luyiWalks} from '../../luyi-paths.js';
import {eastPavement,qianseLinks} from '../../qianse-paths.js';
import {plazaOutline} from '../../qianse.js';
import {mushroomSites} from '../../qianse-mushrooms.js';
import {columns} from '../../qianse-court.js';
import {frameRings} from '../../qianse-frames.js';
import {parkRoute,parkBranch,parkCentre,parkCourtEdge} from '../../park-walk.js';
import {tortoise,rabbit} from '../../park-animals.js';
import {sailRim} from '../../lake-view.js';
import {sailMasts} from '../../lake-lighting.js';
import {pierPoint,dockRows,dockHalfWidth,dockEnd,shortDock} from '../../lake-pier.js';
import {reflectingRim,plazaPoint} from '../../lake-plaza.js';
import {sandOutline} from '../../lake-south-links.js';
import {northEntrance,northTerrace,northPath,shades,shadeRadius} from '../../lake-north.js';
import {tileShade,northTrail} from '../../lake-north-trail.js';
import {lookoutPoint,lookoutEdge,roofRadius} from '../../lake-lookout.js';
import {galleryPoint,galleryRoof,galleryRow,galleryStation} from '../../lake-gallery.js';
import {lakeLinks} from './lake-links.mjs';
import {lakeRoute,westApproach} from '../../lake-walk.js';
import {westParkPlan} from '../../west-park-plan.js';
import {hallName,doorPoint} from '../../haiqing-hall-plan.js';
import {eastPlans} from '../../lakeview-east-plan.js';
import {stopX,stopZ,pitch,boardX,boardZ} from '../../fuyin-stop.js';
import {fuyinRing} from '../../fuyin-mart-plan.js';
import {villas,COURT,courtPoint} from '../../garden-lane.js';
import {mapPlans,mapFootprints,layout} from '../../ride-charts.js';
import {dquSiteIndex} from '../../dqu-site.js';
import {isWonderland} from '../../architecture.js';
import {binfenWalks} from '../../binfen-walk.js';
import {banshanWalks} from '../../banshan-garden.js';
import {yiyunWalks} from '../../yiyun-parking.js';
import {equPaths} from '../../equ-paths.js';
import {lanes,courtRoundel} from '../../equ-east-court.js';
import {bedEdge,palmBeds,palmBasin} from '../../nineteenth-garden.js';
import {gardenLinks,villaWalks,huoliWalks,mingduWalks,lakeDecks,strip} from '../../garden-paths.js';
import {huoliGateMap} from '../../huoli-gate.js';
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
function sitePlans(walks){
  const details=[];
  function add(kind,points){
    details.push([kind,points.map(pair=>pair.map(n=>Math.round(n*100)/100))]);
  }
  const oval=(x,z,w,d,n=24)=>Array.from({length:n},(_,i)=>
    [x+w*Math.cos(2*Math.PI*i/n),z+d*Math.sin(2*Math.PI*i/n)]);
  const rect=(ink,x,z,w,d)=>add(ink,[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);
  if(world.D.luyiNine){
    // Use the actual screen openings. The Ninth Street axes in the
    // parking survey can differ from the door centres by several cm.
    const jambs=[];
    for(const l of luyiSiteIndex(world.D,world).values()){
      const c=firstCourt(l,world.ground)??nineCourt(l,world.ground)??tenthCourt(l,world.ground);
      if(!c||c.partner)continue;
      const k=c.scale||1,z=c.z-c.e.nz*(c.short?.56:c.e.run-.05)*k/2;
      jambs.push([c.x-.91*k,z],[c.x+.91*k,z]);
      const bay=eastBay(l);
      if(bay?.x===80.1&&bay.side<0){
        const {point}=tenthFrame({buf(){}},bay);
        for(const u of [3.338,6.407]){
          const [X,,Z]=point(u,0,1.074);
          add('lantern',oval(X,Z,.44,.44).filter((_,i)=>i%3===0));
        }
      }
    }
    if(jambs.length)add('jambs',jambs);
    rect('busRoof',-110.73,28.44,1.96,.76);
    rect('mast',-108.01,28.44,.735,.0775);
    for(const x of [-115.16,-112.29,-109.24])rect('mast',x,31.83,.1875,.1875);
    for(const [x,z] of [[-89.84,29.83],[-77.84,32.99]]){
      rect('bench',x,z,.246,.9645);
      for(const dz of [-1.407,1.407])add('pad',oval(x,z+dz,.43,.43).filter((_,i)=>i%4===0));
    }
  }
  // Match the 3D zebra-paint.js stencil in the local road frame.
  function stripes(road,d,length){
    const [x,z,u,v]=world.at(road,d),half=road.w/2;
    const point=(o,k)=>[x-v*o+u*k,z+u*o+v*k];
    const bars=[];
    for(let o=-half+.55;o<half-.3;o+=.95)bars.push(point(o,-length/2),point(o,length/2));
    add(road.i===8?'yellowBars':'zebra',bars);
  }
  if(world.D.cuiyiWalk){
    for(const [i,d] of stripeSites){
      const road=world.roads[i],length=luyiStripe(road,d);
      if(length)stripes(road,d,length);
    }
    // Two rolled canopies and their freestanding notice cases.
    for(const [x,z] of avenueStops){
      rect('busRoof',x,z,1,1.94);
      rect('mast',x-.45,z+2.86,.14,.76);
    }
    for(const [x,z] of [[-120.78,-108.25],[-116.9,-72.6]])rect('bench',x,z,.2725,1.05);
    const c=Math.cos(.53)*.73,s=Math.sin(.53)*.73;
    add('bench',[[c+s,c-s],[c-s,-s-c],[-c-s,s-c],[s-c,s+c]].map(([x,z])=>[x-121.2,z-87.52]));
    // The paired blocks have wider gateposts than the lower garden rows.
    // No. 25 and two south stairs on Seventeenth have no separate posts.
    const posts=[];
    for(const {cuiyi,one,p} of walks){
      if(!cuiyi||!one)continue;
      const [x,z]=p[1];
      if(cuiyi===15&&x===-98||cuiyi===17&&z> -555&&x< -20)continue;
      let mid=z,half=1.54;
      if(cuiyi===17){
        if(x<0){mid+=z> -555?-.3:.3;half=1.65}
        else if(z< -555){mid=x>70?-562.116:-562.204;half=1.683}
        if(x===-46.2)for(const side of [-1,1])rect('gate',x+side*1.38,-559.386,.215,.37);
      }
      posts.push([x-half,mid],[x+half,mid]);
    }
    if(posts.length)add('jambs',posts);
    if(world.D.cuiyiStop){
      rect('court',-122.77,-293.4,1.23,1.743);
      rect('busRoof',-122.61,-293.4,.761,1.72);
      rect('mast',-123.42,-295.81,.095,.756);
      rect('bench',-122.04,-289.49,.24,.962);
    }
    if(world.D.sixteen&&world.D.cuiyiEast){
      // The chute descends west and the stair faces the stepping stones.
      rect('sand',59.235,-466.62,2.745,1.76);
      rect('slide',57.93,-466.62,1.01,.37);
      rect('stair',60.674,-466.62,.71,.38);
      rect('slide',59.45,-466.62,.798,.798);
    }
  }
  if(world.D.aqu&&world.D.bqu){
    add('pool',oval(...palmBasin));
    palmBeds((path,half,colour)=>{
      const ring=strip(path.map((_,i)=>i),(i,side)=>bedEdge(path,i,side*half));
      add(colour[2]>.5&&colour[1]<.2?'flowers':'pad',ring);
    });
  }
  if(world.D.equ){
    add('roundel',oval(...courtRoundel).filter((_,i)=>i%2===0));
    for(const [l,n,r,s] of lanes)add('court',[[l,n],[r,n],[r,s],[l,s]]);
    add('pad',[[383.13,152.83],[390.08,152.83],[390.08,168.84],[383.13,168.84]]);
  }
  if(world.D.aqu){
    // Match the three oval beds and the bench beside the southern path.
    for(const [x,z,w,d,,colour] of lawnBeds)
      add(colour==='#ff5177'?'flowers':'pad',oval(x,z,w,d).filter((_,i)=>i%3===0));
    add('bench',[[657,-544.29],[659,-544.29],[659,-543.71],[657,-543.71]]);
  }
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
  const [promenade,crossing,pier]=lakeDecks();
  add('sand',sandOutline);
  add('boundary',[[347.8,831.55],[363.8,831.55],[363.8,839.55],[347.8,839.55]]);
  add('gate',[[355.69,830.55],[355.91,830.55],[355.91,840.55],[355.69,840.55]]);
  add('deck',promenade);
  add('deck',crossing);
  for(const [x,z] of sailMasts){
    const rim=Array.from({length:24},(_,j)=>{
      const [u,,v]=sailRim(x,z,0,Math.PI*j/12);
      return [u,v];
    });
    add('sail',rim);
    add('fold',[[x,z],...rim.slice(0,10)]);
    add('mast',oval(x,z,.43,.43));
  }
  // The two clearings run across the slope. Their connecting walk
  // uses the opposite axis. Keep the white route visible over the paving.
  for(const rows of [northEntrance,northTerrace])
    add('court',strip(rows,([z,l,r],s)=>[s<0?l:r,z]));
  add('court',strip([...northTrail,...northPath.slice(1)],([x,l,r],s)=>[x,s<0?l:r]));
  for(const [x,z] of shades){
    add('silver',oval(x,z,shadeRadius,shadeRadius,16));
    add('mast',oval(x,z,.43,.43,8));
  }
  const [sx,sz,sw,sd]=tileShade;
  rect('tileSun',sx,sz-sd/2,sw,sd/2);
  rect('tileShade',sx,sz+sd/2,sw,sd/2);
  add('court',strip([-16.45,6,16,18,20,22.78],(v,side)=>galleryStation(galleryRow(v)[side<0?0:1],v)));
  const [back,front,width]=galleryRoof;
  for(const side of [-1,1])
    add(side<0?'awningSun':'awningShade',strip([back,front],(v,t)=>galleryPoint(t<0?0:side*width,v)));
  add('court',strip(lookoutEdge,([v,l,r],side)=>lookoutPoint(side<0?l:r,v)));
  add('hipRoof',Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4;
    return lookoutPoint(roofRadius*Math.cos(a),roofRadius*Math.sin(a));
  }));
  add('pool',oval(268.5,398.3,8.92,8.92));
  add('pool',reflectingRim.map(([d,u])=>plazaPoint(d,u)));
  for(const row of dockRows)
    add('deck',strip([dockEnd(row),18.05],(t,side)=>pierPoint(row+side*dockHalfWidth,t)));
  const [a,b,l,r]=shortDock;
  add('deck',strip([a,b],(s,side)=>pierPoint(s,side<0?l:r)));
  add('deck',pier);
  const half=COURT.width/2;
  add('court',strip([0,-COURT.depth],(v,side)=>courtPoint(side*half,v)));
  add('gate',strip([.17,-.17],(v,side)=>courtPoint(side*2.17,v)));
  add('court',strip(Array.from({length:35},(_,i)=>i*.5-7),parkCourtEdge));
  for(const [model,w,d] of [[tortoise,2.44,2.94],[rabbit,1.61,1.85]]){
    const x=parkCentre[0]-model.u,z=parkCentre[1]+model.d;
    add('pad',oval(x,z,w,d));
    add(model===tortoise?'tortoise':'rabbit',oval(x,z,w*.59,d*.6));
  }
  add('court',plazaOutline().filter((_,i)=>i%2===0||i===9||i===31||i===65));
  add('roundel',oval(120,-256.8,3.12,3.12));
  add('mast',oval(120,-256.8,.75,.75).filter((_,i)=>i%3===0));
  for(const [x,z] of columns)add('mast',oval(x,z,.35,.35).filter((_,i)=>i%4===0));
  add('mast',oval(109.72,-76.98,1.443,1.443).filter((_,i)=>i%3===0));
  // The two long sides give the walking direction of each stair symbol.
  // The narrow stair passes between the pool and the eight seating tiers.
  const foot=116.89,top=foot+24*.347;
  add('court',[[107.12,-21.5],[112.6,-21.5],[112.6,-6.47],[foot,-6.47],
    [top,-8.08],[top,-16.9],[128.55,-16.9],[128.55,4.7],[112.6,4.7],[112.6,8.6],[107.12,8.6]]);
  add('pool',[[112.6,-16.9],[top,-16.9],[top,-8.08],[121.05,-6.87],[foot,-6.47],[112.6,-6.47]]);
  add('gate',[[125.33,-12.64],[126.08,-12.64],[126.08,-8.3],[125.33,-8.3]]);
  add('steps',[[foot,-6.47],[top,-8.08],[top,4.7],[foot,4.7]]);
  add('steps',[[117.25,67.15],[119.51,67.15],[119.51,69.61],[117.25,69.61]]);
  add('steps',[[122.24,67.15],[123.27,67.15],[123.27,69.61],[122.24,69.61]]);
  add('court',[[117.25,67.15],[124.26,67.15],[124.26,69.61],[117.25,69.61]]);
  add('gate',[[124.26,67.15],[124.74,67.15],[124.74,69.61],[124.26,69.61]]);
  add('court',[[112.19,27.86],[118.8,27.86],[118.8,29.61],[114.15,29.61],[114.15,32.86],[112.19,32.86]]);
  add('steps',[[112.19,29.61],[112.19,32.86],[114.15,32.86],[114.15,29.61]]);
  add('court',[[111.62,32.86],[120.28,32.86],[120.28,41.06],[127.67,41.06],
    [127.67,51.94],[114.06,51.94],[111.62,45.477]]);
  // Short returns flank the pink and grey flags at the crossing.
  rect('flowers',106.36,-520.85,.857,3.57);
  rect('gate',107.22,-520.85,.1,3.57);
  for(const z of [-524.42,-517.28])rect('gate',106.45,z,.775,.1);
  rect('mast',105.28,-517.94,.247,.242);
  for(const [x,z,r] of [[122.27,-512.56,1.65],[110.27,-485.24,1.57]]){
    add('court',oval(x,z,2.22,2.22).filter((_,i)=>i%2===0));
    add('mushroom',oval(x,z,r,r).filter((_,i)=>i%2===0));
  }
  rect('court',106.0855,-412.415,.8285,5.385);
  add('steps',[[105.257,-410.06],[105.257,-408.68],[106.914,-408.68],[106.914,-410.06]]);
  // Tile returns bound the recess. The five-globe lamp stands just north.
  rect('gate',106.19,-417.8,.84,.13);
  rect('gate',107.02,-412.415,.1,5.385);
  rect('gate',105.35,-408.545,.13,1.515);
  add('mast',oval(104.92,-418.56,.64,.64).filter((_,i)=>i%3===0));
  rect('gate',106.0855,-406.77,.8285,.26);
  const z=-162.9;
  add('court',[[106.17,-164.9],[109.15,-164.9],[109.15,-166.9],[122.56,-166.9],
    [122.56,-158.9],[109.15,-158.9],[109.15,-160.9],[106.17,-160.9]]);
  for(const side of [-1,1])rect('gate',107.29,z+side*3.99,.05,1.69);
  for(const x of [112,118.5]){
    add('bench',oval(x,z,1.945,1.945).filter((_,i)=>i%2===0));
    add('pad',oval(x,z,1.394,1.394).filter((_,i)=>i%2===0));
  }
  for(const {x,z,r,edge} of mushroomSites){
    add('bank',edge);
    add('mushroom',oval(x,z,r,r));
  }
  rect('bench',104.95,-268.97,.7,.77);
  add('parasol',oval(104.94,-275.39,1.045,1.045).filter((_,i)=>i%3===0));
  rect('cycle',106.14,-239.98,.224,.82);
  for(const ring of frameRings)add('shelter',ring);
  if(world.D.qiEntry)add('gate',entryRoof);
  const school=world.roads[192],south=world.roads[4];
  if(world.D.academy&&schoolStreet(school)){
    // Gate 5 already has its own painted apron in gate-five-map.js.
    const crossings=zebraCrossings(world.roads),fuyin=world.roads[9];
    for(const d of crossings.get(fuyin))stripes(fuyin,d,3.2);
    // Two lanes share the south apron. The exit farther north has one arm.
    for(const [a,b] of garageOpenings){
      const mid=(a+b)/2,single=b-a<16;
      rect('court',250.05,mid,4.2,(b-a)/2-.1);
      for(const z of single?[mid]:[mid-5.3,mid+5.3])
        rect('gate',254.25,z-.03,.09,3.605);
      for(const z of single?[a+.38,b-.38]:[a+.38,mid,b-.38])
        rect('mast',251.88,z,2.37,.26);
    }
    // Mark only the solid parts of the canopy so both lanes stay visible.
    rect('gate',240.26,-523.45,.69,1.68);
    for(const x of [229.66,249.16])for(const z of [-525.55,-521.35])
      rect('mast',x,z,.39,.39);
    // The folded stair sits between the Hongfu pavement and the track.
    // Keep the bridge over the traffic separate from ground level.
    add('court',[[350.66,-587],[352.16,-587],[352.16,-583.67],[355.17,-583.67],
      [355.17,-586.6],[361.9,-586.6],[361.9,-581.85],[350.66,-581.85]]);
    for(const z of [-584.76,-582.76])
      add('steps',[[355.17,z-.915],[360.22,z-.915],[360.22,z+.915],[355.17,z+.915]]);
    rect('gate',353,-585.6,.705,.585);
    rect('shaft',363.315,-584.53,1.415,2.81);
    rect('gate',249.266,-584.68,.784,.756);
    // Stop at the reader islands on the street side of the barriers.
    add('court',[[396.55,-590.65],[406.1,-591.07],[406.1,-583.42],[396.55,-583.42]]);
    for(const x of [397.72,401.71]){
      rect('mast',x,-585.45,.305,2.03);
      rect('gate',x+1.93,-586.94,1.77,.09);
    }
    const bars=[];
    for(let i=0;i<11;i++){
      const x=397.43+.8*i,z=-595.9+(413.5-x)*4.9/111.1+4.5*Math.hypot(1,4.9/111.1)+.73;
      bars.push([x,z],[x,z+1.247]);
    }
    add('zebra',bars);
    // Shop terrace, entrance and the return through the hedge.
    // Cover the original canopy symbols only where the shop was built.
    add('court',[[394.9,41.76],[411.25,41.76],[411.25,78.19],[399.27,78.19],
      [399.27,81.72],[398.09,81.72],[398.09,78.19],[394.9,78.19]]);
    // The mat extends inside the doors. Expose only the part on the terrace.
    const face=fuyinRing[1][0],edge=404.38+1.39/2;
    rect('mat',(face+edge)/2,54.38,(edge-face)/2,1.085);
    // Trace all twelve bay outlines in one stroke. Follow the kerb back
    // from the last bay to close the path without a diagonal across it.
    const bays=[];
    for(let j=0;j<=12;j++){
      const z=43.26+2.89*j;
      bays.push([411.2,z],[405.9,z],[411.2,z]);
    }
    add('boundary',bays);
    // The boards stand in the planted bed just north of the clay hips.
    rect('bank',409.84,231.23,.73,4.23);
    rect('court',409.375,243.92,.845,8.46);
    rect('bank',409.84,254.16,.73,1.78);
    for(let i=0;i<3;i++)rect('notice',boardX,boardZ(i),.06,.78);
    // Round each shared eave once on the map's centimetre grid.
    const left=stopX-pitch/2,right=stopX+pitch/2;
    const eave=k=>stopZ+(k-2.5)*pitch;
    for(let k=0;k<5;k++)add('hipRoof',[[left,eave(k)],[right,eave(k)],
      [right,eave(k+1)],[left,eave(k+1)]]);
    for(const d of crossings.get(school))if(d!==291.5)stripes(school,d,3.2);
    if(southRoad(south))stripes(south,collegeStripe,3.2);
  }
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
  if(D.huoli)walks.push(...huoliWalks());
  if(D.mingdu)walks.push(...mingduWalks());
  walks.push(...villaWalks(D));
  const alleys=D.equ&&equPaths(D.equ.sites,world.ground,world.roads).walks;
  walks.push(...gardenLinks(D,alleys),...lakeLinks());
  function parkLink(w,inset,p,zh,en,stop,one){
    walks.push({...walk(p,w),park:true,foot:true,one,inset,stop,title:zh?[zh,en]:undefined});
  }
  const pavement=eastPavement(world.roads[580]);
  if(pavement.length){
    qianseLinks(parkLink);
    parkLink(.8,.5,pavement,'绿怡东路步道','Lüyi East footway');
  }
  walks.push(...luyiWalks(D),...cuiyiWalks(D,world.roads),...rowWays(D,world.roads));
  if(D.academy)walks.push(...campusWalks(),...fuyinWalks(world.roads[9]));
  // Cross the kerbs but keep selectable starts on the paving.
  walks[1].p.unshift([237.84,697]);
  walks[1].inset=5.5;
  walks[2].p.unshift([237.75,762.6]);
  walks[2].inset=5;
  return {
    walks,
    D:{zones:D.zones,areas:D.areas,pois:D.pois,estate:D.estate,buildings,trees,views:viewpoints(),sitePlans:sitePlans(walks),
      sport:D.sport,pools:D.pools,floorsByRoof,water:D.water,breeze:{pools:D.breeze?.pools},huoli:{pools:D.huoli?.pools},
      mingwang:!!D.mingwang,oldYard:!!D.oldYard},
    pins:mapPlaces(D,world.roads),layout,footprints:mapFootprints(world),
    roads:world.roads.map(({L,len,...road})=>road),
    box,cause:D.cause,terrain:{nx,nz,step,h,grades,edge,bend:!!world.terr.bend,star:!!world.terr.star,eighth:!!world.terr.eighth,ninth:!!world.terr.ninth,third:!!world.terr.third,qingyi:!!world.terr.qingyi,porches:!!world.terr.porches,sixth:!!world.terr.sixth,coach:!!world.terr.coach}
  };
}
