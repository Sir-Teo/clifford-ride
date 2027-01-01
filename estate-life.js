import {menuReaders} from './menu-readers.js';
import {northTrailPeople} from './north-trail-people.js';
import {gateThreePeople} from './gate-three-people.js';
import {hongfuVisitor} from './hongfu-kiosk.js';
import {mingwangPeople} from './mingwang-people.js';
import {hujingPeople} from './hujing-people.js';
import {lakeviewSouthPeople} from './lakeview-south-people.js';
import {lakePavilionPeople} from './lake-pavilion-people.js';
import {breezeLevel} from './breeze-pools.js';
import {shanPeople} from './shan-people.js';
import {yiyunPeople} from './yiyun-people.js';
import {cuiyiPeople} from './cuiyi-people.js';
import {banshanPeople} from './banshan-people.js';
// Small groups tied to pedestrian spaces rather than generated road offsets.
// All sites share the existing walking rigs, materials and LOD pools.
import {circuit} from './campus-life.js';
import {trackPaths} from './track-life.js';
import {canalPaths} from './canal-life.js';

import {mallPeople} from './mall-people.js';
import {terminalPeople} from './terminal-people.js';
import {livingPeople} from './living-places.js';
import {residents as played} from './residents.js';
import {lookOf} from './portraits.js';
import {stopPeople} from './stop-people.js';

export function estateWalkers(D,colour){
  const residents=[];
  function add(area,path,top,scale,chat=false){
    const i=residents.length+240;
    path.area=area;
    residents.push({i,path,s:scale,w:i%2,top:colour(top),bot:colour('#303951'),
      hair:colour('#2d2321'),chat,visible:false,el:0,am:0,ph:i});
  }
  if(D?.fuyiSchool){
    // Photo 3, on the pavement side of the red rail, away from both
    // boarding slots. The pair face one another, the other looks up-road.
    const wait=(z,h)=>({x:-498.19,z,h,speed:0,lift:.26});
    add('stop',wait(71.46,Math.PI+.22),'#923958',.95,true);
    add('stop',wait(70.69,-.22),'#4373a2',.99,true);
    add('stop',wait(68.4,2.54),'#e3ab52',.92);
  }
  if(D?.estatesSchool)trackPaths().forEach((path,i)=>
    add('track',path,i%3?'#f1f0e8':'#e2eaf2',.84+i*.017));
  if(D?.clubKerb)canalPaths().forEach((path,i)=>
    add('canal',path,['#d67e58','#399c9a','#efe4c0'][i],.94+i*.025));
  if(D?.cuiyiWalk){
    // Stay between the end panels and in front of the rear bench.
    // Keep the path mouths at 576 and Seventh free, even in the rain.
    const wait=(x,z,h)=>({x,z,h,speed:0,day:true});
    add('northStop',wait(-124.02,-458.25,-1.95),'#3a5265',.97);
    add('seventh',wait(-122.67,-100.85,-.44),'#438b92',.93,true);
    add('seventh',wait(-122.71,-99.91,Math.PI+.46),'#e9d294',.99,true);
    if(D.cuiyiStop)add('twelfth',wait(-122.82,-294.12,-1.13),'#ac5052',.96);
  }
  if(D?.office)add('convention',{...circuit(689.6,-912.65,16,.27,1.08,4),eastWest:true,day:true,dodge:.14},'#43758c',.98);
  const lake=D?.water?.some(w=>w[3]==='祈福湖');
  if(lake){
    // Plaza axis from the jetty to 环湖南路. Stagger the pair and leave
    // room for the third walker on the return side of the pool.
    const offset=19.75*Math.SQRT1_2;
    for(const [start,top,s] of [[3,'#33807f',.94],[5.2,'#f1bc69',.98],[31,'#b34e42',.96]])
      add('lake',{...circuit(562+offset,795+offset,14.5,3.74,1.13,start),diagonal:true,dodge:.41},top,s);
  }
  mallPeople(D,add);
  stopPeople(D,add);
  banshanPeople(D,add);
  cuiyiPeople(D,add);
  yiyunPeople(D,add);
  shanPeople(D,add);
  if(D?.luyiEastCars){
    // 千色园. Walk the same angular pace around the stone inlay.
    for(const [r,top,s] of [[5.3,'#d15545',.96],[6.26,'#377388',1]])
      add('qianse',{...circuit(120,-256.8,0,r,r*.19,r*6),day:true,lift:.098,dodge:.39},top,s);
    // Keep a lane clear between the shop wall and garden screen.
    add('martLink',{...circuit(112.35,-292.83,11.4,.235,1.01,5.7),eastWest:true,day:true,dodge:.065},'#e1b758',.98);
  }
  if(D?.aqu&&D.bqu){
    // Day visitors between the palm garden's crescent and oval basin.
    add('palmWalk',{...circuit(734.9,116,25,.68,1.06,2),day:true,dodge:.39},'#a13c42',.97);
    for(const [z,h,top] of [[101.1,0,'#ebe9e3'],[102.19,Math.PI,'#818c94']])
      add('palmTalk',{x:738.12,z,h,speed:0,day:true},top,.98,true);
  }
  if(D?.funingMart){
    add('funingArcade',{...circuit(1145,68.24,11,.49,.94,4),eastWest:true,day:true,dodge:.29},'#c8707d',.97);
  }
  if(D?.funingGarden){
    // Daytime group on the sand, beside the steps and clear of the coil.
    for(const [x,z,h,top,s] of [[1153.1,6.8,-1.36,'#8a5268',.98],
      [1152.04,8.02,2.55,'#4d9cc6',.67],[1150.7,8.52,-2.67,'#e3dfd6',.74]])
      add('sandPlay',{x,z,h,speed:0,day:true},top,s);
  }
  // 环湖南路 forecourt. Keep the scooter row and the lake approach open.
  if(lake){
    for(const [x,h,top] of [[493.22,1.35,'#c89991'],[494.31,-1.39,'#eee9da']])
      add('fanTalk',{x,z:859.49,h,speed:0,day:true},top,.96,true);
    add('fanWalk',{...circuit(501,862.39,14,.59,1.09,6),eastWest:true,day:true,dodge:.39},'#eee7d6',.94);
  }
  // North shore. Follow the 9.58–10.91 m paving band, including sidesteps.
  if(lake)add('northPool',{...circuit(268.5,398.3,0,10.26,1.04,46),day:true,lift:.065,dodge:.29},'#be6542',.97);
  // 迎风阁. Circle the raised tree bed on the paved landing.
  if(D?.breeze)add('breezeTree',{...circuit(-1070.3,335,0,5.8,.98,2),height:breezeLevel+.405,day:true,dodge:.5},'#dc788d',.96);
  if(D?.avenuePalms&&D.qingyiBays){
    // 青怡居 between Sixth and Seventh. Leave the steps and slide exit open.
    add('qingyiPlay',{x:-181.35,z:-291.53,h:-.45,speed:0,day:true,dry:true,lift:.071},'#367679',.97,true);
    add('qingyiPlay',{...circuit(-182.63,-288.06,4.2,.56,1.15,1),day:true,dry:true,lift:.071,dodge:.39},'#ee8942',.69);
  }
  terminalPeople(D,add);
  lakePavilionPeople(D,add);
  lakeviewSouthPeople(D,add);
  hujingPeople(D,add);
  if(D?.mingjia){
    // On the west landing, between the window return and the portal.
    // Leave the through route at local u = -40 and both doors free.
    const wait=(x,z,h)=>({x,z,h,speed:0,day:true,dry:true});
    add('mingjia',wait(932.81,-608.06,-.29),'#407a78',.98,true);
    add('mingjia',wait(932.50,-607.01,2.85),'#ecad47',.66,true);
  }
  if(D?.eastGardenBays){
    // 海晴居. Walk together on the inner bands, leaving the outer
    // arc for people coming through from 458 and the stone seats.
    for(const [r,top,s] of [[2.92,'#317a82',1],[3.94,'#e99364',.94]])
      add('haiqingRing',{...circuit(-604.4,182.4,0,r,r*.31,r*.05),
        day:true,dry:true,dodge:.36,lift:.146},top,s);
    add('haiqingLane',{...circuit(-575,183,29,.46,1.12,11),
      eastWest:true,day:true,dodge:.33},'#c36071',.96);
  }
  mingwangPeople(D,add,circuit);
  hongfuVisitor(D,add);
  gateThreePeople(D,add,circuit);
  if(lake)northTrailPeople(add,circuit);
  menuReaders(D,add);
  // Timed groups and the invented residents. They only show with a plan.
  livingPeople(D,add,played,r=>lookOf(r).top);
  return residents;
}
