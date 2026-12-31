// 福荫路 runs north from the lake. Keep the footways in road 9's frame,
// with short tapers around seats and bins on the full-detail pavement.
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
    // Hold the turn for both ends of the seat or bin pair. Shorten
    // the approach where a lamp stands immediately before the seat.
    const turns=sign<0?[22.6,339.1,394.1,595.7,715.7,767.5]:[99.1,147.4,222.5,834.6,893.9,919.2];
    for(const d of turns)stations.push(d-(d===339.1?2.4:4),d-1.3,d+1.3,d+4);
    const ds=[9.5,...road.L.slice(1,-1),...stations,road.len-9.5].sort((a,b)=>a-b);
    const points=ds.map(d=>{
      const [x,z,u,v]=at(road,d);
      // Follow the existing pedestrian turns. The selectable strip needs
      // extra clearance at the regular lamp rows and parked car noses.
      let {offset}=cquWalk(9,Math.max(12,d),sign);
      if(sign<0&&d===286.94)offset=4.48; // turn east of the bins
      else if(sign<0&&d===288)offset=3.75;
      else if(sign<0&&(d>=291&&d<=311||d>=323&&d<=330))offset=3.66;
      else if(turns.some(t=>Math.abs(d-t)<1.31))offset=5.05;
      else if(sign<0&&d>=138&&d<=141)offset=5.49;
      else if(sign<0&&d>=74.8&&d<=77)offset=4.67;
      else if(offset===5.4)offset=sign>0?5.52:d>=144&&d<280?5.6:5.8;
      return [x-v*sign*offset,z+u*sign*offset].map(n=>Math.round(n*100)/100);
    });
    return {points,index:d=>ds.indexOf(d)};
  }
  const west=side(-1,[71.8,74.8,77,80,117,122,135,138,141,144,272,286.94,288,291,311,314,315.94,320,323,330,333,955]);
  const north=side(1,[872.4,875.4,879.4,882.4]),east=north.points;
  const p=west.points,a=west.index(122),b=west.index(135);
  path(p.slice(0,a+1)).w=.6;
  const stop=path(p.slice(a,b+1));
  stop.w=.48;
  stop.stop=.375; // centre canopy, heading north
  stop.title=['翠湖居巴士站','Cuihu bus stop'];
  path(p.slice(b)).w=.5;
  // Between the mature tree and the north hedge the centre can move 13 cm either way.
  const neck=north.index(872.4),end=north.index(882.4);
  path(east.slice(0,neck+1)).w=.44;
  path(east.slice(neck,end+1)).w=.26;
  path(east.slice(end)).w=.44;
  path([p[0],east[0]]);
  path([p.at(-1),east.at(-1)]);
  // Round the west tree into the existing North Lake Road junction.
  // Meet the north shore path at its first point, before the dropped kerb.
  path([p[0],[411.1,364.42],[413.55,370.29]]).w=.6;
  // Enter between the scooters, turn on the mat and follow the windows.
  path([p[west.index(315.94)],[406.46,54.38],[404.86,54.38],[405.46,55.4],[405.46,59.31]]);
  // Stay on the terrace along the glass. The ride leaves a narrower
  // landing between the pier and the drop to the parked cars.
  path([[405.46,59.31],[405.56,59.72],[405.56,61.08],[405,62.25],[405,73]]).w=.6;
  path([[398.68,82.96],[398.68,77.2],[405,77.2],[405,73]]).w=.44;
  return paths;
}
