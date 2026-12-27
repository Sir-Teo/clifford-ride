// The outer one-way lane gives enough distance to see the visor above the
// road. Travel east, passing under 6-4 before looking left at the entrance.
import {at} from './world.js';
import {itinerary} from './routing.js';
import {inJunction} from './fuhua-junction.js';
import {fuhuaEdges} from './fuhua-paving.js';

const start=531,end=600;
export const terminalSpeed=1.86;
export function terminalTrip(roads){
  const r=roads[724],p=r?.p;
  if(r?.c!==5||r.w!==7.6||r.one!==1||p?.length!==10||p[8][0]!==750.3||
    p[8][1]!==-889.1||p[9][0]!==877.5||p[9][1]!==-841.1||
    !(Math.abs(r.L?.[8]-529.792)<.01)||!(r.len>end))return null;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  return itinerary([{r,start,end}],{x,z},{x:X,z:Z,en:'Clifford Traffic Center',zh:'祈福交通中心'});
}
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function terminalView(d,remaining){
  const over=ease((d-24)/14)*ease((54-d)/13),reveal=ease((d-42)/17);
  const bridge=Math.atan2(8.1,57-d);
  const door=Math.atan2(17.35,remaining-2.75);
  return {pan:(.32+.32*bridge)*(1-reveal)+door*reveal,
    tilt:.31+.275*over+.118*reveal};
}
export function terminalLook(hash){
  switch(hash){
    case '#boarding':return {x:818.91,z:-879.99,d:16.05,yaw:-.362,p:-.313,focus:9.05,fov:65.62,minHorizontalFov:83};
    case '#hotelwalk':return {x:760,z:-936,d:39.7,yaw:-3.069,p:-.219,focus:9.5};
    case '#trafficbridge':return {x:800,z:-875,d:48.5,yaw:1.295,p:-.179,focus:7.13};
    case '#wonderland2':return {x:824,z:-941,d:57.4,yaw:-2.458,p:-.218,focus:17.9};
  }
}

// The POI for the station is at the far end of the platforms. Use the
// entrance and the boarding lane for the rider's HUD only. Discovery
// markers, bilingual street signs and navigation retain their map IDs.
export function frontageName(n,x,z,lang,metro,terminal,office){
  if(!n||x<546||x>875||z> -790||z< -1000)return;
  const id=n.r.i,zh=lang==='zh';
  if(office&&x<=628.5&&z>=-979.8){
    // The widened approach extends well outside the original road
    // ribbon. The nearest line also flips at both one-way crossings.
    // Use a single name across the two short transverse overlaps.
    const through=id===245,eastWest=id===333||id===724;
    const crossing=inJunction(x,z);
    if(through&&crossing&&x>610&&z< -913.3)
      return zh?['福华路','辅道']:['Fuhua Road','Side lane'];
    if(crossing&&(through||eastWest&&x>=588&&x<=607))
      return zh?['福华路','迎福路口']:['Fuhua Road','Yingfu Road junction'];
    if(through&&z>=-891){
      const [left,right]=fuhuaEdges(z,true);
      if(x>=left&&x<=right){
        if(z< -870)return zh?['福华路','迎福路口']:['Fuhua Road','Yingfu Road junction'];
        return zh?['福华路','缤纷世界天桥']:['Fuhua Road','Wonderland footbridge'];
      }
    }
    if(id===614&&n.e<3&&z<=-832)
      return zh?['祈福俱乐部','出入口']:['Clifford Club','Access lane'];
    if(eastWest&&(n.e<3||crossing))
      return zh?['迎福路','福华路口']:['Yingfu Road','Fuhua Road junction'];
  }
  if(n.e>=3||x<617.7||z> -839)return;
  // A rider on the steps changes nearest segment twice between
  // the access lane and the end of the short B entrance footway.
  if(metro&&(id===721||id===436||id===435)){
    const b=metro.portals.find(p=>p.ref==='B');
    if(b&&Math.hypot(x-b.front[0],z-b.front[1])<(id===721?40:12))
      return zh?['市广路站','B 出入口']:['Shiguanglu','Metro · Exit B'];
  }
  if(id===724&&terminal&&x>=749&&x<865)
    return zh?['祈福交通中心','巴士站台']:['Traffic Center','Bus platforms'];
  if((id===333||id===724)&&office&&x>=620&&x<749){
    const name=x>722?['Clifford Hotel','祈福酒店']:x>678?['Group Centre','祈福集团中心']:
      x>=652?['Convention Centre','祈福会展中心']:['Clifford Club','祈福俱乐部'];
    return [zh?'迎福路':'Yingfu Road',name[zh?1:0]];
  }
}
