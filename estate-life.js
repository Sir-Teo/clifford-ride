// Small groups tied to pedestrian spaces rather than generated road offsets.
// All sites share the existing walking rigs, materials and LOD pools.
import {trackPaths} from './track-life.js';
import {canalPaths} from './canal-life.js';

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
  return residents;
}
