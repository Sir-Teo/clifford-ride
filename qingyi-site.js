import {eastArm} from './qingyi-east.js';
// The three dark, flush-sided decks east of 青怡路. The export assigns the
// district's five floors by default. See docs/qingyi-low.md for parallax.
export const lowOutlines=[
  [291,'五街12栋',[-3024,-1953,-3023,-1823,-2835,-1825,-2836,-1955]],
  [373,'九街12栋',[-3036,-5003,-3035,-4873,-2846,-4875,-2847,-5005]],
  [374,'七街9栋',[-3016,-3123,-3015,-2993,-2827,-2995,-2828,-3125]]
];
export function qingyiLowId(b){
  if(b?.[0]!==1||b[1]!==5||b[2]!==1||b[5]!==2||b[4]?.length!==8)return null;
  return lowOutlines.find(([,name,p])=>name===b[3]&&p.every((v,i)=>v===b[4][i]))?.[0]??null;
}

// Map data © OpenStreetMap contributors, ODbL. The building names and
// footprints are in data/world.json, zone 6. See docs/footprint-sources.md.
// Approximate the missing passages halfway between opposing address rows,
// after the export's 7 m northward shift. End before the angled east wings.
// These strips are scenery only, not evidence of a public through route.
const rows=[
  ['一', 45,-218,42.5],
  ['二',-22.6,-191,-23.7],
  ['三',-96.3,-191,-97.7],
  ['五',-171,-191,-172.8],
  ['六',-247.6,-349,-248.4], // west arm meets the large 青怡路 circle
  ['七',-324.9,-177,-326.7],
  ['八',-400.5,-177,-402],
  ['九',-475.8,-177,-477.6],
  ['十',-551,-180,-553.5],
];

export function qingyiLanes(roads=[]){
  const lanes=rows.map(([number,z,x,end])=>({
    street:'青怡'+number+'街',path:[[-455,z],[x,end]],width:4.6,roadIndex:null,
  }));
  // The eastern arm of 六街 already exists. Keep its mapped alignment
  // separate from the west arm and never draw paving across the island.
  const east=roads.find(r=>r.n==='青怡六街');
  if(east)lanes.push({street:east.n,path:eastArm(east)?east.p.slice(4,6):east.p,width:east.w,roadIndex:east.i});
  return lanes;
}

// Use the same clockwise winding as makeBuildings. A long edge alone
// would select the angled ends or rear wall on several of these outlines.
export function qingyiSite(building,roads){
  if(building?.[0]!==1||building[1]!==5||building[2]!==1||building[5]!==2)return null;
  if(qingyiLowId(building))return null;
  const address=building[3],ring=building[4];
  const match=/^([一二三五六七八九十])街([1-9]\d?)栋$/.exec(address);
  if(!match||![8,32,40,50].includes(ring?.length))return null;
  let area=0,cx=0,cz=0;
  const p=[];
  for(let i=0;i<ring.length;i+=2){
    const j=(i+2)%ring.length,x=ring[i]/10,z=ring[i+1]/10;
    area+=ring[i]*ring[j+1]-ring[j]*ring[i+1];
    p.push([x,z]);
    cx+=x;cz+=z;
  }
  if(area>0)p.reverse();
  cx/=p.length;cz/=p.length;
  if(cx< -466||cx> -169||cz< -579||cz>78)return null;
  const street='青怡'+match[1]+'街';
  // The two rows can differ in length. Every even address lies
  // north of its lane and every odd address south. Check both independently.
  const north=Number(match[2])%2===0;
  for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[c,d]=p[(i+1)%p.length],width=Math.hypot(c-a,d-b);
    if(width<9)continue;
    const dx=(c-a)/width,dz=(d-b)/width;
    if((north?dx:-dx)<.98)continue;
    const mid=(a+c)/2;
    const lane=qingyiLanes(roads).find(l=>l.street===street&&mid>=l.path[0][0]&&mid<=l.path[1][0]);
    if(!lane)continue;
    const [[x,z],[u,v]]=lane.path;
    const offset=(z+(mid-x)*(v-z)/(u-x)-cz)*(north?1:-1);
    if(offset<10||offset>31)continue;
    const shape=p.length===25?'angled':p.length===16?'notched':
      p.length===4?'rect':width<15?'small':'long';
    return {group:'qingyi',cx,cz,side:north?'north':'south',shape,frontEdge:i,
      frontEdges:[i],dx,dz,width,street,roadIndex:lane.roadIndex,address,lane};
  }
  return null;
}
