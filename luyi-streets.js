// 绿怡一街 runs through the garden gap. Fit the road between both rows of
// four-storey houses, keeping the original junctions and carriageway width.
import {courtShoulder} from './cuiyi-shoulder.js';
import {eastProfile as courtProfile} from './luyi-east-axis.js';

const old='-1015,582,1061,485';
const line=[-1015,582,-975,577,-938,567,-836,514,-800,500,-760,494,-711,492,
  -413,490,490,489,939,486,1061,485];
export const firstStreet=B=>B.join()===old?line:B;
function axis(x){
  let i=2;
  while(line[i]<x*10&&i<line.length-2)i+=2;
  const a=line[i-2],b=line[i];
  return (line[i-1]+(line[i+1]-line[i-1])*(10*x-a)/(b-a))/10;
}

// Carry the generated north-side shrub and tree row with the kerb. Work on
// the runtime copy only. The door planner fits its walks against this row too.
export function firstPlant(t){
  const {x,z,k}=t;
  if((k!==0&&k!==2)||x< -94||x>102||z>60||z<42)return t;
  const d=z-(58.2-(x+101.5)*9.7/207.6);
  if((d> -4.35&&d< -2.85)||(x===-89.5&&z===52.6))
    t.z=axis(x)-(x< -80?3.48:k===0?3.28:2.95);
  // Two independent trunks at the west bend and by the lower garden wall.
  if(x===-29&&z===46.4)t.z=44.58;
  if(x===-79.5&&z===47.7)t.z=46.3;
  return t;
}

// These twelve survey outlines share six stairs facing 绿怡南路.
export const southSeams=[-51.4,-27.2,-5,17.2,52.3,80.8];
export function southStair(l){
  if(l?.roadIndex===4&&l.street==='绿怡南路')
    return southSeams.find(x=>Math.abs(Math.abs(x-l.cx)-l.span/2)<.15);
}

export const tenth=courtProfile(593,'绿怡十街',
  [-1292,-2134,-1247,-2134,-1210,-2141,-1140,-2160,-1100,-2164,-400,-2167,
    430,-2172,820,-2173,860,-2166,934,-2131,962,-2127,984,-2126],
  [-103.6,-89.2,-74.8,-60.4,-46,-23.6,-1.4,20.8,50.8,79.4],
  [-102.9,-88.5,-74.1,-59.7,-45.3,-22.9,-.7,21.5,51.55,80.1],[],5.92,5.74);
export const tenthAxis=tenth.axis,isTenthStreet=tenth.fitted;
export const tenthLine=(B,east=true)=>B.join()===tenth.before?(east?tenth.line:tenth.survey):B;
// One stair per pair of shallow outlines. The kerb bends back to
// the mapped junctions at the two ends of the block.
export function tenthStair(l){
  if(l?.roadIndex===593&&l.street===tenth.name&&l.type==='row')
    return (l.door.nz>0?tenth.north:tenth.south).find(x=>Math.abs(Math.abs(x-l.cx)-l.span/2)<.11);
}
tenth.left=-119.5;tenth.right=85;
tenth.edge=x=>Math.min(5.67+.21*Math.min(1,Math.max(0,(x+50)/70)),2.34+Math.min(x+119.5,85-x)*1.305);
tenth.drains=[-108.24,-70.6,-29.87,11.1,46.33,74.28];
export function tenthCut(x,z,i){
  return i===593&&x>=tenth.left&&x<=tenth.right&&
    (z>tenthAxis(x)||tenth.north.some(u=>Math.abs(u-x)<1.25));
}
export function tenthLift(x,z){
  if(x<tenth.left||x>tenth.right||z< -216||z> -207)return 0;
  const u=z-tenthAxis(x);
  return u>=2.24&&u<=tenth.edge(x)?.13:0;
}

// The western panoramas show pairs of low exposed pipe runs beside the
// archways. Keep them against the plinth and out of the door openings.
function meters({ground,cyl,box},c,x){
  const side=c.north?1:-1,z=c.z+.218*side,y=ground(x,z);
  const iron='#48443c',bronze='#837152';
  for(const s of [-1,1]){
    const u=x+s*.312;
    cyl('metal',u,y-.08,z,.025,.714,iron,7);
    for(const h of [.21,.567])
      cyl('metal',u,y+h,z,.043,.046,bronze,7);
  }
  for(const [i,h] of [.346,.572].entries()){
    const u=x+(i?.115:-.115);
    box('metal',x,y+h,z,.669,.039,.039,iron);
    box('metal',u,y+h-.027,z,.146,.097,.092,bronze);
    cyl('metal',u,y+h+.066,z,.048,.015,'#c4b9a1',8);
    box('metal',x+(i?-.16:.16),y+h+.054,z,.095,.021,.035,'#775043');
  }
}

export function tenthShoulder(site,courts){
  const {roads,ground,box,cyl}=site;
  if(!isTenthStreet(roads[593]))return;
  courtShoulder(site,tenth);
  for(const [north,x] of [[false,-106.37],[false,-99.24],[true,-99.6],[false,-92.05],[true,-86.41],[false,-77.65]]){
    const c=courts.find(g=>g.north===north&&g.left<x&&g.right>x);
    if(c)meters(site,c,x);
  }
  const x=-90.76;
  const p=(u,h)=>[u,ground(u,tenthAxis(u)+2.727)+h,tenthAxis(u)+2.727];
  cyl('metal',...p(x,.124),.294,.021,'#48443c',18);
  cyl('metal',...p(x,.145),.251,.008,'#666155',18);
  for(const s of [-1,1])
    box('metal',...p(x+s*.158,.153),.035,.005,.074,'#272722');
}
