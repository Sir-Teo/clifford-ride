// Keep the rotating HUD and the street map on the same walking lines.
import {palmPoint} from './nineteenth-garden.js';
import {fulinLine} from './bqu-walk.js';
import {links} from './cqu-links.js';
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

// Walking lines only. Keep junctions on the street centrelines, including
// the slight shifts between the four tiled C区 links at the kerbs.
export function villaWalks(D){
  const walks=[];
  function line(villa,w,p,title){
    const r={villa,w,p,foot:true,c:8};
    if(title)r.title=title;
    walks.push(r);
  }
  if(D.aqu){
    const n=-552.8,s=-541.8;
    line('A区',1.6,[[675.34,-575.59],[675.34,-533.98]],['一街至二街','1st to 2nd']);
    // Join short crossbars to their turns so every leg has a walk start.
    line('A区',1.6,[[653,n],[634.8,n],[634.8,s],[670.6,s]],['二街花园','2nd Street garden']);
    line('A区',1.6,[[653,s],[653,n],[675.34,n]]);
    line('A区',1.6,[[670.6,n],[670.6,s],[675.34,s]]);
    line('A区',1.72,[[1066.84,-86.69],[1066.84,-45.83]],['十五街至十六街','15th to 16th']);
  }
  if(D.bqu)line('B区',1.64,fulinLine(),['十三街至十七街','13th to 17th']);
  if(D.cqu){
    const p=links.flatMap(([x,a,b])=>[[x,a],[x,b]]);
    p[0][1]=-575.18;
    p.at(-1)[1]=-411.84;
    // Bin pads narrow the usable part of the 1.7 m paving at the kerbs.
    line('C区',1.2,p,['一街至六街','1st to 6th']);
  }
  return walks;
}

export function gardenLinks(D,alleys){
  const links=[];
  function line(garden,w,p,title,inset){
    const r={garden,w,p,foot:true,c:8};
    if(title)r.title=title;
    if(inset)r.inset=inset;
    links.push(r);
  }
  if(D.aqu&&D.bqu){
    const bend=[[7,0],[7,8.25],[6.5,10.37],[5.4,12],[3.92,13.16],[1.53,15.78],[0,18]];
    for(const side of [-1,1])line('绿怡南路',1.48,bend.map(([u,d])=>palmPoint(u*side,d)));
    line('绿怡南路',3.52,[palmPoint(0,18),palmPoint(0,44.32)],['棕榈步道','Palm walk']);
  }
  if(!D.equ||!alleys)return links;
  line('E区',3.2,[[397.6,218.94],[400.32,218.94],[405,222.45],[416.24,222.45]],
    ['翠湖二十二路入口','Cuihu 22nd Road gate'],6.25);
  line('E区',1.6,[[397.76,150.4],[372.4,150.4]],['翠湖东庭','Cuihu east court']);
  line('E区',1.6,[[397.71,171],[380,171],[380,159.83],[372.4,159.83]]);
  line('E区',1.6,[[392,150.4],[392,171]]);
  // Only through passages. Exclude stairs and short individual door spurs.
  // Adjacent buildings can report the same walk a centimetre apart.
  const round=p=>p.map(n=>+n.toFixed(2));
  let last=-Infinity;
  for(const a of alleys){
    if(a.n||a.road||a.half!==.76||Math.abs(a.a[0]-last)<.02)continue;
    last=a.a[0];
    const north=a.a[1]<100;
    const p=[round(a.point(north?-7.1:-2.87)),round(a.point(a.length+2.87))];
    // The two eastern passages turn around the last wall to the back lane.
    if(a.site===29)p.splice(1,1,round(a.b),[397.8,134.3]);
    if(a.site===39)p.splice(0,1,[397.5,259.7],round(a.a));
    // Reduce the clear width beside the west boundary of the terraces.
    line('E区',last<248?.8:1.2,p,null,north?7.3:undefined);
  }
  return links;
}
