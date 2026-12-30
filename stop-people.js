import {corner} from './breeze-kerb.js';
// Shelters from the May 2017 views in docs/yue-stop.md, club-street.md
// and luyi-first-stop.md. Daytime passengers and their poses are inferred.
import {yiyunPoint} from './yiyun-parking.js';

export function stopPeople(D,add){
  const wait=(x,z,h)=>({x,z,h,speed:0,day:true});
  if(D?.yue){
    // 月明轩. One looks along the loop, two talk under the other end.
    // Keep the through path behind both cases and the bins open.
    add('yueStop',wait(-977.52,704.20,-.53),'#536b82',.98);
    add('yueStop',wait(-978.34,703.31,-2.23),'#f2c076',.94,true);
    add('yueStop',wait(-978.88,702.72,.49),'#39807f',1,true);
  }
  if(D?.clubKerb&&D.yiyunCourt){
    // 半山会所. A reader facing the uphill end panel and a passenger
    // looking out towards the yellow bay, clear of the low rail.
    add('clubStop',wait(...yiyunPoint(717.71,8.12),-2.82),'#8c4358',.96);
    add('clubStop',wait(...yiyunPoint(715.48,8.24),-1.06),'#ece0c4',.99);
  }
  // 绿怡一街. Face the roundabout beside the walk to Second Street.
  if(D?.luyiNine)add('firstStop',wait(-111.66,28.52,.18),'#466d57',.98);
  if(D?.breeze){
    add('breezeStop',wait(...corner(53.8,7.52),-1.15),'#f2ac42',.94);
    add('breezeStop',wait(...corner(56.04,7.55),2.76),'#d96329',.99);
  }
}
