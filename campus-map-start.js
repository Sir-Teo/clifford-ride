// Use tested outdoor landings, never the raw tap on a roof, in water,
// or on the garage below the track. Coordinates follow the painted plans.
import {campusStops,groundStart} from './campus-grounds.js';
import {poolStop,theatreLeft,theatreRight,theatreBack,theatreFront} from './school-pool-stand.js';
import {groundRooms} from './international-ground.js';
import {viewHash} from './explore-position.js';
import {gateStreet} from './dorm-plan.js';
import {sideline} from './school-sports-layout.js';
import {lane,path} from './academy-back-plan.js';

// The lobby opens the existing room tour. On the gallery, retain the
// actual ground position and keep the player off the automatic lift pads.
export const lobby={id:'well',en:'International atrium',zh:'国际楼中庭',x:304.5,z:-331.68,h:0,start:'#school/well'};
const spot=(id,en,zh,x,z,h)=>({id,en,zh,x,z,h,start:viewHash('bike',x,z,h)});
export const atriumStops=[
  spot('lifts','Twin lifts','双电梯',290.3,-342.21,-Math.PI/2),
  spot('hedges','Atrium garden','中庭花园',304.5,-342.67,0),
  spot('eastwell','East gallery','中庭东廊',318.85,-348.85,Math.PI)
];

const {label:[zh,en],road,end,stop}=gateStreet;
const exterior=spot('gate2',en,zh,325,road+(end-road)*stop,0);
const gateThree=spot('gate3','Gate 3 yard','3号门',397.6,-152.6,-Math.PI/2);
const rearLane=spot('rearlane','Rear lane','校园东侧通道',396.4,-204,Math.PI);
const rearCourt=spot('rearcourt','Kindergarten gate','幼儿园东门',396.2,-64,-Math.PI/2);
const notices={...groundStart('#xueyuan/notices'),start:'#xueyuan/notices'};

export function campusMapStart(x,z){
  // Keep the closed leaves on the courtyard side. The angled returns
  // and the paved approach lead to the separate street bookmark.
  if(z>72.71)return z<=road&&Math.abs(x-325)<=Math.min(5.9,3.95+.55*(z-72.4))?exterior:undefined;
  if(x<245||x>405||z< -580)return;
  const at=id=>groundStart('#campus/'+id);
  const inside=(l,t,r,b)=>x>=l&&x<=r&&z>=t&&z<=b;
  // A short radius also selects the garage ramp and pedestrian wicket.
  for(const p of campusStops)if((x-p.x)**2+(z-p.z)**2<4)return p;
  // The walk behind the gym turns north to the east courts.
  if(inside(350,-407,355,-398)||inside(350,-406.5,360.1,-404))return at('volleyball');
  if(z<=-405){
    if(inside(355.9,-580,396.4,-406.5))
      return at(z< -555?'tennis':z> -432?'volleyball':x<362?'tents':'courts');
    if(inside(350,-536,355.9,-524))return at('sandpit');
    if(inside(352,-534,355.5,-424))return at('jump');
    if(inside(253.48,-549,257.23,-433))return at('bleachers');
    // Keep the outside lanes near the north goal on the same bend.
    if(inside(258,-560,352,-543)||Math.hypot(x-305.5,z+531.5)<=46.5&&z< -543)
      return at(x<288?'northbend':x<322?'skipping':'goal');
    if(inside(258,-543,272,-516))return at('startline');
    if(inside(322,-543,348,-535))return at('goal');
    if(inside(292,-507,326,-491.5))return at('midfield');
    if(inside(273.5,-544,337.5,-439))return at('field');
    if(Math.hypot(x-305.5,Math.max(-531.5-z,0,z+451.5))<=46.5||
      inside(259,-560,352,-423))return at(z> -430?'bend':'track');
    return;
  }
  if(inside(253.25,-402,339,-396)||inside(336,-398,350,-394))return at('sports');
  if(inside(350,-398,394,-388))return at('southcourts');
  if(inside(254.1,-351.5,260.6,-323)||inside(250.5,-325,260.6,-315))return at(z< -337?'sports':'gatefive');
  if(inside(338.75,sideline,400.76,-336.53)||inside(400.65,-338.54,402.97,-335.34))return at('sideline');
  if(inside(339.53,-388,395.69,sideline))return at('southcourts');
  if(inside(253,-397.4,334.6,-350.5))return at('sports');
  if(inside(287.5,-350.14,321.5,-341.5))
    return atriumStops[x<294.5?0:x>314.5?2:1];
  if(inside(300.2,-341.5,308.8,-331.49))return z< -337?atriumStops[1]:lobby;
  if(z>=-341.25&&z<=-331.65){
    for(const r of groundRooms)if(x>=r.left&&x<=r.right)return r;
  }
  if(inside(274,-350.4,334.6,-327))return at('international');
  if(inside(338.5,-336,396.5,-279.5))return at(z< -326?'sideline':'high');
  if(inside(334.6,-390.15,339.53,-327))return at(z< -354?'sports':'sideline');
  if(inside(245.3,-302.5,248,-297))return at('wicket');
  // The apron trees and the south pier extend past the kerb.
  if(inside(245.3,-315,281,-302.5)||inside(252.75,-317.2,265,-300.4))return at('gatefive');
  if(inside(290,-306.45,297,-302.5))return at('graduation');
  if(inside(303.07,-301,310.43,-293))return at('ascent');
  if(inside(281,-327,338.5,-309))return at(z< -312?'international':'high');
  if(inside(281,-309,338.5,-306.45)||inside(331,-306.45,338.5,-289.5)||
    inside(303,-306.45,311,-284)||inside(285.4,-306.45,328.1,-293)&&
    Math.abs(x-306.75)<=3.68+17.67*((z+293)/13.45)**2)return at('high');
  // The service lane behind the school, from the boundary trees to the dormitory.
  const back=lane(z);
  if(back&&x>=Math.max(back[0],388.2)&&x<=(z>-159&&z<-143?402:back[1]))
    return z>-73?rearCourt:z>-172&&z<-130?gateThree:rearLane;
  if(inside(path.w,path.n,path.e,path.s))return rearCourt;
  if(inside(383,-214,391,-193))return at('poolwing');
  const pool=poolStop(x,z);
  if(pool)return at(pool);
  if(inside(345.4,-204.32,379,theatreFront)||inside(theatreLeft,theatreFront,theatreRight,theatreBack(x)))
    return at('theatre');
  if(inside(341.5,-204.32,383,-200.5))return at(x<345.4?'pool':'poolwing');
  if(inside(263,-302.5,267,-286)||inside(274,-306.45,276.6,-286))return at('coaches');
  if(inside(263,-202,267,-181)||inside(272.5,-202,276.61,-194.68)||inside(274,-202,276.6,-173))return at('west');
  if(inside(257.5,-286,277.13,-202)||inside(253.625,-254.24,255.935,-249.96))return at(z< -244?'coaches':'west');
  if(inside(335.4,-268.5,342.2,-204.32))return at('pool');
  if(inside(277.2,-291.5,335.4,-188))return at(z< -272?'high':z> -202?'upper':'upperyard');
  if(inside(339,-184,381,-133)||inside(361,theatreBack(x),380,-184))return at('admin');
  if(inside(299.65,-186.45,315.65,-179.45))return at('upper');
  if(inside(245.5,-125,249.5,-121.4))return notices;
  if(inside(245,-158,250.48,-150.6))return at('portico');
  if(inside(246.8,-182,278,-126)||inside(250.3,-189.5,254.7,-119.5))return at(z< -168?'northgate':z> -139?'southgate':'gate');
  if(inside(278,-179.45,342,-125.45)){
    if(x>317)return at('admin');
    if(inside(294,-153,301,-147))return at('stool');
    if(inside(311,-164,317,-156))return at('twinpalms');
    if(inside(300,-161,305,-155))return at('gable');
    if(x<297)return at('courtyard');
    if(z< -158&&x<306)return at('kick');
    return at(z< -152.45?'upper':'lower');
  }
  if(inside(256,-120,271,-53))return at('pitches');
  if(inside(271,-125,278,-53))return at(z< -85?'arcade':'skylights');

  if(inside(338,-59.2,368.6,-27.8)||inside(360.5,-32,364.4,-7.8))return at('kindergarten');
  if(inside(279.2,-125.5,337.7,-16))return at(z< -110?'lower':'loweryard');
  if(inside(320,-13.6,321.92,22.9))return at('dormpath');
  if(inside(307,13.8,326.5,38.63))return at('garden');
  if(inside(320,-13.6,367.6,13.8))return at(x<332?'dormpath':'kindergarten');
  if(inside(260.16,-16.31,261.42,-12.81))return at('dormpath');
  if(inside(261.12,-15.52,321.92,-13.6)||inside(267.6,-53,276.12,-15.52))return at('dormpath');
  if(inside(264,18.4,301,28.7)||inside(271.5,-13.6,273.9,18.4))return at('lightwell');
  if(inside(259.9,-11.3,305.2,57.4))return at('dorms');
  if(inside(345.8,27.1,391,59.1))return at('eastdorm');
  if(inside(321.75,64.39,328.25,72.71)||inside(321.1,72.04,328.9,72.71))return at('gardengate');
  if(inside(305.1,38.63,315,46.37))return at('dorms');
  if(inside(336.23,42.13,345.8,49.87))return at('eastdorm');
  if(Math.hypot(x-325,Math.max(40.3-z,0,z-51.4))<=13.400001)return at('garden');
}
