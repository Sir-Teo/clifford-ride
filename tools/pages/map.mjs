// Bake only what the WebGL-free planner draws or queries. Run after grading
// the terrain, adjusting streets and replacing surveyed building footprints.
import * as world from '../../world.js';
import {parkRoute} from '../../park-walk.js';
import {lakeRoute,westApproach} from '../../lake-walk.js';
import {westParkPlan} from '../../west-park-plan.js';
import {villas} from '../../garden-lane.js';
import {mapPlans,mapFootprints,layout} from '../../ride-charts.js';
import {mapPlaces} from '../../navigation.js';

export function snapshot(){
  const {D,box,terr:{nx,nz,step,H,edge}}=world;
  // Most heights are still multiples of 5 cm. Keep the original integers
  // plus the few floating-point overrides so grading survives exactly.
  const h=D.terrain.h, grades=[];
  for(let i=0;i<H.length;i++)if(H[i]!==Math.fround(h[i]/20))grades.push(i,H[i]);
  const buildings=[],floorsByRoof=[],plans=mapPlans(world);
  for(const [id,[,floors,,name,ring]] of plans.entries()){
    floorsByRoof.push(floors);
    if(!name)continue;
    const half=ring.length/2;
    let x=0,z=0;
    for(let i=0;i<ring.length;i+=2){x+=ring[i];z+=ring[i+1]}
    buildings.push([name,Math.round(x/half)/10,Math.round(z/half)/10,floors,id]);
  }
  for(const v of villas){
    if(v.feature)buildings.push(['绿怡花园十八街2号',v.x,v.z,3,floorsByRoof.length]);
    floorsByRoof.push(v.feature?3:null);
  }
  for(const shop of D.mingdu?.shops??[])floorsByRoof.push(null);
  for(const row of westParkPlan)floorsByRoof.push(3);
  // A sparse survey of canopy positions keeps the vector map independent
  // of the 3D instance list. Retain one tree per occupied 12 m square.
  const trees=[],cells=new Set();
  for(const [x,z,k] of D.items)if(k===0||k===1){
    const cell=Math.floor(x/120)*1024+Math.floor(z/120);
    if(cells.has(cell))continue;
    cells.add(cell);
    trees.push(Math.round(x/10),Math.round(z/10));
  }
  // Paths in the photo scenes are walkable but separate from the road
  // graph used by the fixed-stop planner. Bake the curves at centimetre
  // precision, so the map never needs to load their meshes or Three.js.
  const walks=[[parkRoute,2.12,'千色园'],[lakeRoute,2.68,'祈福湖'],[westApproach,4,'祈福湖']]
    .map(([path,w,n])=>({n,w,c:8,p:path.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100])}));
  return {
    walks,
    D:{zones:D.zones,areas:D.areas,pois:D.pois,estate:D.estate,buildings,trees,
      sport:D.sport,pools:D.pools,floorsByRoof,water:D.water,breeze:{pools:D.breeze?.pools},huoli:{pools:D.huoli?.pools},
      mingwang:!!D.mingwang,oldYard:!!D.oldYard},
    pins:mapPlaces(D,world.roads),layout,footprints:mapFootprints(world),
    roads:world.roads.map(({L,len,...road})=>road),
    box,cause:D.cause,terrain:{nx,nz,step,h,grades,edge}
  };
}
