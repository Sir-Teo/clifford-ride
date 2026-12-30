// The track, school hall and basketball courts occupy a terrace cut into
// the hill. Source plan signatures use decimetres, from OpenStreetMap.
import {yardSurface} from './yuxian-yard.js';
import {sceneBuildings} from './hupan-site.js';
import {yuxianPlan} from './yuxian-school.js';
import {nurseryPlan} from './yuxian-nursery.js';

export const schoolBase=36.32,nurseryBase=33.41;
export const apron=[[1171,226],[1170.1,240.8],[1168.4,253.1],[1167.8,267.2]];
export const gallery=[
  {id:'west',p:[[1080.45,266],[1095.5,266],[1095.5,276.1],[1080.56,276.1]]},
  {id:'walk',p:[[1087.6,257],[1144,256.1],[1144,266],[1087.6,266]]},
  {id:'gate',p:[[1144,256.1],[1155.7,266],[1155.7,282],[1146,282],[1146,266],[1144,266]]}
].map(s=>({...s,floors:1,height:5.7}));

const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const hash=a=>a?.reduce((h,v)=>31*h+v|0,0);
function grade({H,nx,nz,step},box){
  for(let j=0;j<nz;j++){
    const z=box[2]+j*step;
    if(z<164||z>=416)continue;
    for(let i=0;i<nx;i++){
      const x=box[0]+i*step,n=j*nx+i;
      if(x===1166&&z>=224&&z<=236){H[n]=33.25;continue}
      if(x<890||x>1154)continue;
      const edge=z<=224?950:Math.min(986,950+(z-224)*.75);
      // Keep the playing fields away from the foundation of 3栋 at the
      // hill’s southeast foot. The forest can rise more slowly to the west.
      const south=416-60*smooth((x-1034)/72);
      // Carry the school terrace under the parking row at the rear.
      const rear=x>=1010&&x<=1094?344:332;
      const f=smooth((x-(edge-78))/78)*smooth((south-z)/(south-rear));
      if(x>=1118&&z<=236){
        // Preserve all samples used by the turning lane at z=168.
        if(z===164||z===176&&x>=1130)continue;
        // At the east edge the unchanged kerb is above the terrace.
        const east=H[n+1];
        H[n]=x===1154&&z<=212?Math.min(33.25,33.25-2*(east-33.25)):33.25;
      }else{
        const slope=z<=224?0:Math.max(0,x-1142)*.037;
        H[n]+=(schoolBase-.16-slope-H[n])*f;
      }
    }
  }
}

export function yuxianModel(data,terr,box){
  const old=data.buildings[3];
  if(data.yuxian||old?.[0]!==2||old[3]||hash(old[4])!==-1933346898||
     hash(data.areas?.[11]?.[1])!==-1431792613||
     hash(data.areas.slice(144,148).flatMap(a=>a[1]))!==-1283696705||
     hash(data.roads?.[705]?.[5])!==1000086064||hash(data.roads?.[707]?.[5])!==257346938||
     data.pois?.[25]?.[0]!=='祈福精英幼儿园'||data.pois[56]?.[0]!=='广州番禺区毓贤学校'||
     terr.step!==12||box[0]!==-2350||box[2]!==-1900)return data;
  const source=sceneBuildings(data);
  if(!source.includes(old))return data;
  grade(terr,box);
  const plan=[...yuxianPlan,...nurseryPlan,...gallery];
  const buildings=source.filter(b=>b!==old);
  for(const {p,floors} of plan)buildings.push([5,floors,1,'',p.flat().map(v=>10*v),0]);
  // Preserve each canopy for the planner. Only its columns, guard room
  // and grille reach the ground in the walking and driving collision data.
  const canopies=new Set(buildings.slice(-gallery.length));
  return {...data,yuxian:{source,old,buildings,plan,apron,canopies}};
}

// Keep the forest above the retaining bank and the line of trees north
// of the covered walk. Clear the four courts, playgrounds and arrival.
export function schoolGround({x,z,k}){
  // Unmarked generated cars on the west kerb occupied the steps and
  // obscured the portal as soon as the rider turned towards the nursery.
  if(k===4)return x>1164&&x<1170&&(z>180&&z<198||
    x===1167.6&&(z===103.2||z===109.4)||x===1167.7&&z===140.4||x===1167.8&&z===152.8);
  if(k<=2&&yardSurface(x,z))return true;
  if(k>2||x<946||x>1180||z<158||z>338)return false;
  return x>=950&&x<1099&&z<230||
    x>=1111&&x<1168&&z<=239||
    z>=224&&x>991&&x<1096||
    z>=239&&x>=1096&&x<=1157&&x+z<=1446||
    z>=210&&x>=1156&&z<=288;
}
