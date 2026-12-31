// 福荫路 runs north from the lake. Keep the footways in road 9's frame,
// with an 80 cm strip past lamps and bus seats, narrower beside the ride.
import {at} from '../../road-surface.js';
import {cquWalk} from '../../funing-walk.js';

export function fuyinWalks(road){
  const paths=[];
  function path(p){
    const line={campus:'fuyin',p,w:.8,c:8,foot:true,inset:.14};
    paths.push(line);
    return line;
  }
  function side(sign,stations){
    const ds=[9.5,...road.L.slice(1,-1),...stations,road.len-9.5].sort((a,b)=>a-b);
    const points=ds.map(d=>{
      const [x,z,u,v]=at(road,d);
      // Follow the existing pedestrian turns. The selectable strip needs
      // extra clearance at the regular lamp rows and parked car noses.
      let {offset}=cquWalk(9,Math.max(12,d),sign);
      if(sign<0&&d===286.94)offset=4.48; // turn east of the bins
      else if(sign<0&&d===288)offset=3.75;
      else if(sign<0&&d>=122&&d<=135)offset=5.15;
      else if(sign<0&&(d>=291&&d<=311||d>=323&&d<=330))offset=3.66;
      else if(offset===5.4)offset=5.8;
      return [x-v*sign*offset,z+u*sign*offset].map(n=>Math.round(n*100)/100);
    });
    return {points,index:d=>ds.indexOf(d)};
  }
  const west=side(-1,[71.8,74.8,77,80,118,122,135,138,286.94,288,291,311,314,315.94,320,323,330,333,955]);
  const east=side(1,[872.4,875.4,879.4,882.4]).points;
  const p=west.points,a=west.index(122),b=west.index(135);
  path(p.slice(0,a+1));
  const stop=path(p.slice(a,b+1));
  stop.stop=.375; // centre canopy, heading north
  stop.title=['翠湖居巴士站','Cuihu bus stop'];
  path(p.slice(b));
  path(east);
  path([p[0],east[0]]);
  path([p.at(-1),east.at(-1)]);
  // Enter between the scooters, turn on the mat and follow the windows.
  path([p[west.index(315.94)],[406.46,54.38],[404.86,54.38],[405.46,55.4],[405.46,59.31]]);
  // Stay on the terrace along the glass. The ride leaves a narrower
  // landing between the pier and the drop to the parked cars.
  path([[405.46,59.31],[405.56,59.72],[405.56,61.08],[405,62.25],[405,73]]).w=.6;
  path([[398.68,82.96],[398.68,77.5],[405,77.5],[405,73]]);
  return paths;
}
