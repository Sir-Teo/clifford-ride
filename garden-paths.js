// Keep the rotating HUD and the street map on the same walking lines.
import {huoliMap} from './huoli-lake.js';
import {huoliGateMap} from './huoli-gate.js';
import {mingduMap} from './mingdu-court.js';
import {sailSections} from './lake-sails.js';
import {pierPoint,pierAxis,pierTip} from './lake-pier.js';

export const strip=(rows,edge)=>[...rows.map(r=>edge(r,-1)),...rows.map(r=>edge(r,1)).reverse()];
export function lakeDecks(){
  return [
    strip(sailSections,([z,w],side)=>[384+side*w,z]),
    [[371.1,840],[396,840],[396,843],[371.1,843]],
    strip([[-14,6.175],[-1.65,6.175],[-1.65,3.32],[3.76,3.32],[3.76,2.5],[pierTip,2.5]],
      ([s,w],side)=>pierPoint(s,(w>6?-.8:pierAxis)+side*w))
  ];
}

export function huoliWalks(){
  const walks=[];
  // Follow the open east half of the gate. The opposite barrier is down.
  const link=(p,inset)=>walks.push({huoli:true,foot:true,c:8,w:2.8,p,inset});
  const {tracks}=huoliMap,[[,west],[,east]]=huoliGateMap.tracks;
  link([[42,-597.75],[42,-613],[45,-622],[45,-629],[42,-633],[37,-635],
    ...tracks.map(([p])=>p),tracks.at(-1)[1]]);
  // These level spurs have clear ends beside the two tower gardens.
  link([west,[30,-622],[29,-626],[30,-630],[33,-633],[37,-635]],.5);
  link([[45,-622],east],.5);
  link([[30,-622],[33,-619],[37.5,-617.5],[42,-619],[45,-622]]);
  return walks;
}

export function mingduWalks(){
  const walks=[];
  // The east opening passes the fountain and rejoins road 20.
  // Follow the tested drive through the gate, keeping cars off the 2D walks.
  let lane;
  for(const [a,b,half] of mingduMap.paths){
    if(half<=2)continue;
    if(lane?.p.at(-1)===a&&lane.w===2*half)lane.p.push(b);
    else{
      lane={mingdu:true,foot:true,c:8,w:2*half,p:[a,b]};
      walks.push(lane);
    }
  }
  walks.push({mingdu:true,foot:true,c:8,w:4,p:[[-607.3,-129.1],[-607.3,-197],[-619,-196]]});
  return walks;
}
