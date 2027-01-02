// Kerbs, beds and parked cars of 绿怡南路 between 绿怡花园一街 and 福荫路,
// with the junction of 学院路. Read from the twelve 2017 circles along it.
// See docs/street-view-school.md for the stops and for what is inferred.
const inside=(p,x,z)=>{
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
};
export const west=181,east=405.4,lane=.157;
// Kerb lines, west to east. The carriageway runs on to them from the
// mapped edges at z 84.1 and 94.1, and from 学院路 at x 233.4 and 244.3.
export const onFront=x=>x>west&&x<east;
// Round covers in the concrete as x, z pairs, west to east.
export const frontCovers=[207.3,82.2,211.4,87.3,216.3,87.1,215,85.2,213,83.9,228.2,85.8,235.8,91.1,241.8,85.8,245.1,88,240.8,95.4,
  255.6,83.6,256.6,84.6,257.4,85.6,265.3,87.7,270.7,95.4,286,84.8,286.5,87.2,294.2,84.2,295.5,84.6,307.4,84.9,308.6,87.3,315.8,86.1,
  312.3,93,307.6,94.8,325.4,96.5,332.3,85,330.8,87,343.8,84.7,349.9,86.9,353.7,84.5,352.1,86.9,364.2,84.9,369.9,86.9,372.9,83.3,
  388.6,84.9,389.5,87.2,390.9,84.1,393.5,81.4,397.7,84.4];
// No drift of leaves along the old edge: the slabs run on past it.
export const frontSwept=(x,z)=>x>121&&x<405.5&&z>80.2&&z<(x>181?97.4:88)||x>230&&x<234.8&&z>58&&z<128;
// The wear of a street's edge belongs at the real kerb, out past the slabs.
export const frontWide=(i,x,z)=>i===4&&x>west&&x<east||i===192&&z>66&&z<127?1.8:0;
export const southWest=[[180.4,94.1],[183,97.1],[190,97.1],[200,97.1],[210,97.1],[218,97.1],[224,97.1],[227.5,97.25],[229.3,97.95],[230.4,99.2],
  [230.9,101],[231,104],[231.1,112],[231.3,121],[233.4,127.6]];
export const southEast=[[244.3,126],[244.2,112],[243,103.6],[242,101.4],[242.4,99.8],[243.9,98.55],[246.5,97.95],[252,97.8],[262,97.7],[282,97.7],[302,97.7],
  [322,97.7],[342,97.7],[362,97.7],[382,97.7],[401.5,97.7],[404,96.7],[405.2,94.1]];
export const northWest=[[217.6,80.3],[221.2,80.1],[223.4,78.7],[224.5,76.8],[224.6,74.2]];
export const island=[[228.6,59],[228.6,78.4],[229.5,79.6],[230.2,79.95],[230.9,79.6],[231.2,78.5]];
export const northEast=[[244.4,66],[244.6,70],[245.4,73.6],[247,76.8],[249.2,79.1],[251.6,80]];
export const gate=[319.2,331.2],service=[390.6,394.9],north=80;
export const northRuns=[[251.6,gate[0]],[gate[1],service[0]]];
// Ways between the walk-ups, through the wall and the stone terrace.
export const passages=[247.2,273.2,299.9,327.3,354.9,381.6];

const back=(line,z)=>[...line,...line.toReversed().map(([x])=>[x,z])];
const side=(line,x)=>[...line,...line.toReversed().map(([,z])=>[x,z])];
export const sheets=[
  back(southWest.slice(0,10),94),side(southWest.slice(9),233.5),[[230.4,99.2],[230.4,94],[233.5,94],[233.5,99.2]],
  back(southEast.slice(4),94),
  back(northWest.slice(0,3),84.2),[[223.4,78.7],[223.4,84.2],[228.7,84.2],[228.7,78.7]],[[228.6,78.4],[228.6,84.2],[233.5,84.2],[233.5,78.6]],
  side(northEast.slice(0,4),244.2),[[244.2,76.8],[247,76.8],[247,84.2],[244.2,84.2]],back(northEast.slice(3),84.2)
];
const walkW=[...southWest.slice(1,8),[227.5,99.2],[183,99.2]];
const bedE=[...southEast.slice(2,16),[401.5,100.25],[283,100.25],[282.6,101.2],[248.3,101.2],[248.3,126],[244.2,126],[244.2,112],[243,103.6]];
const bedN=[...northEast,[255.6,80],[255.6,75.6],[254.4,75.6],[250.5,68],[250.2,66]];
export function frontLift(x,z){
  if(x<west-.6||x>east||z<65.9||z>127.7)return 0;
  if(inside(bedE,x,z)||inside(bedN,x,z))return .2;
  if(inside(walkW,x,z))return .1;
  for(const s of sheets)if(inside(s,x,z))return lane;
  return 0;
}
// Everything the generic street lays along these kerbs gives way.
export const frontCut=(i,x,z)=>i===4?x>west-1&&x<405.6&&(z>89||x>217&&x<251.7):
  i===192?z>65.6&&z<127.8:i===635&&(x>225.8?z>58:z>73.8)&&z<85;
// How far the door paths of the walk-ups reach towards the kerb.
export const pathEnd=x=>x>182&&x<224?97.3:x>245&&x<404?100.1:null;

// Where people walk, as an offset from the axis at z 89.1. On the south
// side they take the flags behind the hedge and the strip behind the
// grass. On the north there is no footway: they pass outside the cars.
const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
export function frontWalk(x,side){
  if(x<174||x>411)return;
  if(side<0)return x>240?6.2-1.1*ramp(x,248,254)*(1-ramp(x,388,394)):undefined;
  const w=ramp(x,178,184),e=ramp(x,242,248);
  return 6.2+3.05*w+1.35*e-4.4*ramp(x,401,407);
}

const black=[.019,.022,.028],white=[.86,.86,.84],silver=[.5,.52,.54],red=[.33,.012,.018],blue=[.02,.05,.13],dark=[.03,.045,.045],
  slate=[.07,.12,.17],taupe=[.2,.16,.14],brown=[.045,.028,.022],graphite=[.06,.062,.075],maroon=[.09,.012,.02];
// [x, z, model, paint]. North side: noses west, drifting to the kerb.
export const northCars=[[269.5,81.85,1,blue],[280,81.9,0,red],[292.2,81.7,0,white],[297.7,81.85,1,dark],
  [311.6,81.8,0,black],[317.1,81.75,0,white],[341.7,81.9,2,white],[356.3,81.85,1,silver],[373.4,81.8,0,black]];
// South side: bays at 34 degrees, noses to the grass.
export const southCars=[[264.9,1,white],[269.6,1,silver],[274.3,0,black],[279.4,0,black],[298.3,4,slate],[332.3,0,taupe],
  [350.5,1,brown],[355.4,1,white],[363.9,4,white],[381.4,0,silver],[386.5,0,graphite],[393,1,white],[402,1,maroon]];
export const parallelCars=[[195.6,95.75,0,white],[214.6,95.7,0,silver],[224.1,95.75,1,black]];
// Southbound along the kerb of 学院路, just past the table.
export const westCars=[[232.35,107.9,2,black],[232.4,114.3,0,white],[232.35,120.6,0,white]];
export const tilt=34*Math.PI/180;
export function frontCars(){
  const out=[];
  for(const [i,[x,z,parkModel,c]] of northCars.entries())out.push({x,z,k:4,s:-Math.PI/2-.33-.03*Math.sin(i*4),parkModel,c});
  for(const [i,[x,parkModel,c]] of southCars.entries())out.push({x,z:95.76+.04*Math.sin(i*3),k:4,s:Math.PI/2-tilt,parkModel,c});
  for(const [x,z,parkModel,c] of parallelCars)out.push({x,z,k:4,s:Math.PI/2,parkModel,c});
  for(const [x,z,parkModel,c] of westCars)out.push({x,z,k:4,s:0,parkModel,c});
  return out;
}
export {inside};
