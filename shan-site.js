import {square} from './shan-eighth-plan.js';
import {fifthZ} from './shan-fifth-plan.js';
import {noticeRing} from './shan-notices.js';
// 山泉居. Index each pair by the centre of its straight roof core.
// See docs/shanquan-evidence.md for alignment and floor estimates.
import {sceneBuildings} from './hupan-site.js';
import {shanAncillary} from './shan-ancillary.js';
import {bowedOutline} from './yue-site.js';

// Traced pixels, bearing, profile, source building ID (null if missing).
const sizes={L:[28.4,13.7,5.42,4.65],M:[22.8,12.1,5.42,3.1],B:[21.8,11.0,5.2,3.0],S:[18.1,8.7,4.5,3.0]};
const rows={
  e1:[[769,158,0,'S',null],[855,159,1,'S',5431]],
  w1:[[505,263,1,'B',null],[602,263,0,'B',5430]],
  e2:[[762,331,1,'M',5432],[856,318,0,'S',5433]],
  w2:[[409,413,-1,'S',5434],[503,421,1,'M',5435],[603,423,1,'B',5436]],
  e3:[[765,487,0,'B',5437],[856,477,0,'S',5438]],
  w3:[[308,574,0,'S',5439],[402,590,0,'M',5440],[504,589,0,'M',5441],[603,586,0,'B',5442]],
  e4:[[763,653,1,'M',5443],[857,649,1,'S',5444]],
  w4:[[360,769,1,'L',5445],[481,772,0,'L',5446],[611,790,-2,'L',5447]],
  court:[[180,882,-2,'M',5448]],
  w5:[[371,997,1,'L',5449],[490,999,0,'L',5450],[612,976,0,'L',5451]],
  e5:[[766,1110,0,'M',null],[859,1105,0,'S',null]],
  w6:[[290,1172,0,'L',5452],[400,1172,-1,'M',5453],[501,1172,0,'M',5454],[602,1170,0,'M',5455]],
  e6:[[770,1268,2,'B',5456],[860,1261,1,'S',5457]],
  w7:[[325,1336,0,'S',5458],[418,1344,-1,'M',5459],[519,1342,-1,'M',5460],[613,1332,-1,'S',5461]],
  e7:[[770,1415,2,'B',5462],[861,1426,2,'S',5463]],
  w8:[[519,1522,-3,'S',5464],[607,1509,-4,'B',5465]],
  e8:[[776,1569,0,'S',5466],[862,1574,1,'S',5467]],
  w9:[[514,1680,-4,'B',5468],[609,1675,-4,'B',5469]],
};

// Eight short east–west promenades meet the existing spine roads. The
// western garden has its own shared walk and bridge between w4 and w5.
// The gaps between roofs fix the corridors better than the tree-covered
// ends, where the branches and entry orientations have been inferred.
const spine=(x,z,X,Z)=>v=>x+(X-x)*(v-z)/(Z-z);
const north=spine(-1188.9,106.7,-1190.2,-37.7);
const south=spine(-1191.5,365.9,-1191.1,223.8);
const gardens=[
  ['e1','e2',-12.3,-1137,north],
  ['w1','w2',13.5,-1273,north],
  ['e3','e4',76,-1137,north],
  ['e5','e6',245,-1136,south],
  ['w6','w7',264,-1305,south],
  ['e7','e8',329.5,-1136,south],
  ['w8','w9',357,-1244,south],
  // This second walk between e2 and e3 is on the garden sides. Keep
  // the existing door approaches to e1 and e4 as their primary routes.
  ['e2','e3',33.25,-1137,north]
];
export const shanWalks=gardens.map(([up,down,z,x,road])=>{
  const dir=x>-1190?1:-1;
  const kerb=v=>road(v)+dir*2.73;
  return {up,down,x,z,kerb,width:3.2,p:[[kerb(z),z],[x,z]]};
});
function link(s){
  const line=shanWalks.find(w=>[w.up,w.down].includes(s.row));
  const bridge=s.source===5446;
  const entry=line?(s.row===line.up?1:-1):['w5','court'].includes(s.row)?-1:1;
  // The short south entrance meets the square, before the narrow path.
  const target=s.source===5458?square[3]:line?line.z-entry*line.width/2:
    s.row==='w5'?165.5:s.row==='court'?140:bridge?151.5:160.5;
  function edge(u){
    if(s.row==='w3'){
      // Meet the same edge of the curving 五街 as the paving.
      const x=s.x+s.fz*u,z=s.z-s.fx*u;
      return (fifthZ(x,-2.73)-z)/(s.fz-s.fx*(fifthZ(x+1,-2.73)-fifthZ(x,-2.73)));
    }
    return entry*(target-s.z+s.fx*u)/s.fz;
  }
  // On 九街 the ground falls nearly half a metre across one door.
  // Start twisting into the walk earlier, particularly downhill from w9.
  const apron=s.row==='w8'?2.5:s.row==='w9'?4.25:undefined;
  return {edge,entry,apron,reach:edge(0),walkHeight:s.row==='w3'?.15:.16};
}
export const shanSites=Object.entries(rows).flatMap(([row,values])=>values.map(
  ([u,v,bearing,type,source])=>({row,x:-1379+.274918*u,z:-79+.27351*v,bearing,type,source})
)).map((unit,index)=>{
  const {bearing,type}=unit,t=bearing*Math.PI/180,fx=-Math.sin(t),fz=Math.cos(t);
  const [width,depth,projection,cut]=sizes[type],small=type==='S';
  const core={...unit,northDoor:unit.row==='w1',index,width,depth,cut,fx,fz,seed:40561+109*index};
  const approach=link(core);
  const reach=side=>small?(approach.entry===side?3.45:2.66):projection;
  return bowedOutline({...core,...approach,levels:6,glazed:(index*17+3)%7<4,
    reachFront:reach(1),reachBack:reach(-1),bow:small?5.35:5.82,well:small?1.15:1.77});
});

// Keep the original palm reservation during automatic garden generation.
// Releasing the old slot changes the seeded distribution on later rows.
export function northPalm(items,original=false){
  const from=original?-12184:-12141;
  const i=items?.findIndex(([x,z,k,s])=>x===from&&z===-219&&k===1&&s===100);
  if(!(i>=0))return items;
  const out=items.slice();
  out[i]=[original?-12141:-12184,...items[i].slice(1)];
  return out;
}

const spineRoads=[12,13,15,22];
export function shanModel(data){
  if(data.shan||!data.roads?.[22])return data;
  const prior=data.buildings.slice(5430,5470);
  if(prior.length!==40||!prior.every(([kind,floors,use,name,p,roof])=>
    kind===1&&floors===7&&use===1&&!name&&p.length===32&&roof===2))return data;
  const signature=nums=>nums.reduce((s,n)=>Math.imul(s,31)+n|0,0);
  if(signature(prior.flatMap(b=>b[4]))!==-1046346160||
    signature(spineRoads.flatMap(i=>data.roads[i]?.[5]??[]))!==-1433549926)return data;
  const buildings=sceneBuildings(data).slice();
  for(const s of shanSites)
    buildings[s.source??buildings.length]=[1,7,1,'',s.p.flat().map(n=>n*10),2];
  const ancillary=shanAncillary.map(s=>[3,1,1,'',s.p.flat().map(n=>n*10),0]);
  buildings.push(...ancillary);
  const notice=[3,1,1,'',noticeRing.flat().map(n=>n*10),0];
  buildings.push(notice);
  return {...data,items:northPalm(data.items),shan:{sites:shanSites,notice,service:ancillary[0],low:ancillary[1],removed:new Set(prior),buildings}};
}

export const shanWaterLevel=ground=>ground(-1173.65,168.15)+.38;

// On the 12 m grid the hill east of the entrance continues up through
// the basin. Cut the two columns beneath the water and brick paving.
// The eastern edge of the pool sits one third of the way up the last
// triangle. Allow for that rise without moving the road at its top.
export function shanBasin({H,nx,step},box,ground){
  if(step!==12||box[0]!==-2350||box[2]!==-1900)return;
  const floor=shanWaterLevel(ground)-.33;
  for(let z=152;z<=188;z+=step){
    const i=(z-box[2])/step*nx+(-1150-box[0])/step;
    // The outer two western triangles reach the drive. Leave them intact.
    if(z===164||z===176)H[i]=Math.min(H[i],floor);
    H[i+1]=Math.min(H[i+1],floor-(H[i+2]-floor)/2);
  }
}
