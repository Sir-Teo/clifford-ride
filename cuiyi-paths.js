// Follow the actual garden walks between the streets, including the
// narrow return across Sixteenth. See docs/cuiyi-walk.md.
import {nineProfile} from './luyi-nine.js';
import {cuiyiSouthProfile} from './cuiyi-south.js';
import {fifteenAxis,fifteenNorth,fifteenSouth} from './cuiyi-fifteen.js';
import {sixteenAxis,sixteenNorth,sixteenSouth} from './cuiyi-sixteen.js';
import {hasSeventeen} from './cuiyi-seventeen.js';
import {steppingX} from './cuiyi-stepping.js';

export function cuiyiWalks(D,roads){
  const lines=[];
  if(!D.cuiyiWalk)return lines;
  function link(number,w,inset,p,zh,en,stop){
    const one=number<100&&p.length===2;
    lines.push({c:8,foot:true,cuiyi:number,w,inset,one:one?1:undefined,
      p:p.map(q=>q.map(v=>Math.round(v*100)/100)),stop,title:zh?[zh,en]:undefined});
  }
  // Gate lines follow the tiled returns. The ends are measured at
  // courtEntrances, except for the inferred stair foot at No. 25.
  function side(number,axis,gates,ends,place){
    gates.forEach((x,i)=>{
      // The gap at 62.04 serves the separate stepping-stone path.
      if(ends[i]==null)return;
      const p=[[x,axis(x)],[x,ends[i]]];
      if(place&&x===place[0])link(number,1.6,.4,p,place[1],place[2],place[3]);
      else link(number,1.6,.4,p);
    });
  }
  if(D.cuiyiSouth){
    const eleven=nineProfile(594),twelve=cuiyiSouthProfile(595),thirteen=cuiyiSouthProfile(596);
    side(11,eleven.axis,eleven.north,[-254.93,-255.88,-255.28,-255.08,-253.45,-253.31,-253.28],
      [78.2,'十一街白柱','11th St white posts',.83]);
    side(12,twelve.axis,twelve.north,[-315.78,-316.68,-316.08,-315.88,-314.66,-314.66,-314.66]);
    side(12,twelve.axis,twelve.south,[-304.02,-303.12,-303.62,-303.92,-305.07,-305.07,-305.07],
      [78.15,'十二街绿围栏','12th St green fence',.58]);
    side(13,thirteen.axis,thirteen.north,[-377.28,-377.26,-377.26,-377.38,-376.36,-376.36,-376.36]);
    side(13,thirteen.axis,thirteen.south,[-366.27,-365.32,-365.92,-366.12,-367.01,-367.01,-367.01],
      [77.6,'十三街车罩','13th St car cover',.58]);
  }
  if(D.fifteen&&D.sixteen){
    side(15,fifteenAxis,fifteenNorth,[-437.2,-438.51,-438.68,-438.78,-437.89,-437.89,-437.89],
      [-98,'十五街25号','15th St No. 25',.62]);
    side(15,fifteenAxis,fifteenSouth,[-427.72,-426.77,-427.72,-427.62,-428.54,-428.54,-428.54]);
    side(16,sixteenAxis,sixteenNorth,[-501.86,-501.86,-501.86,-501.68,-500.66,-500.66,-500.65]);
    side(16,sixteenAxis,sixteenSouth,[-490.62,-489.72,-490.62,-490.52,-491.06,-491.06,null,-491.06],
      [14.15,'十六街壁灯','16th St wall lamps',.57]);
  }
  if(hasSeventeen(roads))northLinks(link);
  for(const [i,zh,en] of [
    [575,'十六街北园径','16th St north walk'],[576,'十五街北园径','15th St north walk'],
    [577,'十三街北园径','13th St north walk'],[578,'十二街北园径','12th St north walk'],
    [579,'十一街北园径','11th St north walk']
  ]){
    const r=roads[i];
    if(r?.c!==9)continue;
    let p=r.p;
    if(i===576){
      // Use the northern side of the pinch point at 149 m.
      p=p.slice();
      p.splice(p.findIndex(([x])=>x===-46)+1,0,[-47.43,-465.6],[-49.46,-465.04]);
    }
    lines.push({c:8,foot:true,cuiyi:i,w:r.w,inset:.5,p,title:[zh,en]});
  }
  if(D.sixteen&&D.cuiyiEast){
    const p=[-524,-523.126,-517,-512,-505.25,-499.68,-497.4,-492.04,-487,-479.4,-474,-467.5,-462.733,-461.8]
      .map(z=>[steppingX(z),z]);
    link(598,.74,.4,p,'十六街汀步','16th St stone path',.88);
  }
  // The avenue pavement already joins Twelfth to 579. Turn between
  // the two end frames and face into the shelter on arrival.
  if(D.cuiyiStop)link(595,.9,.15,[[-123.77,-293.4],[-122.48,-293.4]],'大道候车亭','Avenue shelter',.48);
  link(579,.83,.4,[[-112.28,-287],[-112.28,-272]],'西侧平台','West landing',.29);
  link(579,1,.4,[[88.26,-280.51],[88.26,-284.55]],'东侧小径','East side path',.55);
  return lines;
}

// Road 599 to the openings of the twelve paired blocks. The bends move the eastern
// approaches off the long straight. See docs/cuiyi-seventeen.md and
// docs/cuiyi-seventeen-front.md for the pinwheels. The tiled arch uses Photo 2
// as an illustrative reference, as explained in docs/hedge-walk.md.
function northLinks(link){
  for(const [x,z,end] of [
    [-72.35,-555.3,-563.6],[-46.2,-556.14,-563.7],[-17.85,-558.4,-563.9],
    [13.3,-558.3,-562.2],[45.4,-558.3,-562.2],[77.85,-556.47,-562.6],
    [-73.35,-555.3,-550.6],[-45.5,-556.14,-550.4],[-17.2,-558.4,-550.3],
    [14,-558.3,-551.5],[46.05,-558.3,-551.5],[78.5,-556.29,-551.05]
  ]){
    const p=[[x,z],[x,end]];
    if(x===14)link(17,1.6,.4,p,'十七街小风车','17th St pinwheels',.59);
    else if(x===-46.2)link(17,1.6,.4,p,'十七街瓦顶拱门','17th St tiled arch',.34);
    else link(17,1.6,.4,p);
  }
}
