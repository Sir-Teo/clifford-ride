// A区 · two facing bands of terraces per strip. Road survey uses the
// local segments of the prepared streets, including inserted junctions.
import {sceneBuildings} from './hupan-site.js';

const survey=[
  [693,600.7,-575.4,755.6,-575.8],
  [672,619.3,-533.8,803.3,-534.4],
  [692,670.5,-493.4,897.5,-494.2],
  [691,721.6,-453,961.1,-453.8],
  [690,772.7,-412.7,977.1,-413.4],
  [174,823.8,-372.3,983.8,-372.8],
  [251,856.5,-330.6,1107.1,-331.5],
  [703,856.9,-289.8,1129.6,-290.7],
  [259,857,-249.1,1132.5,-250],
  [261,857.2,-208.3,1120.2,-209.2],
  [702,857.3,-167.5,1107.6,-168.4],
  [701,857.4,-126.8,1108.4,-127.6],
  [700,857.5,-86,1130,-86.9],
  [699,857.7,-45.2,1158.7,-46.1],
];
export const aquRoads=survey.map(([i])=>i);
// Some map features cross several districts. Only change the name and
// kerb profile on the portion between this district's two intersections.
const stretches=new Map(survey.map(([id,x,,X])=>[id,[x,id===174?999.8:X]]));
export function aquStreet(id,x){
  const range=stretches.get(id);
  return !!range&&x>=range[0]&&x<=range[1];
}
const axes=survey.map(([i,x,z,X,Z])=>{
  const slope=(Z-z)/(X-x);
  return {i,slope,z:u=>z+slope*(u-x),offset:2.75*Math.hypot(1,slope)};
});

// Each frontage from north to south, in groups of [west, east, door count].
// Long runs alternate between ~4.15 and ~5 m pitches. End houses and
// roof divisions hidden by later alterations are estimates.
const spans=[
  [[[623.06,633.24,2],[634.61,654.68,4],[656.6,672.55,3]],[[678.05,737.71,12],[739.35,749.53,2]]], // 1N
  [[],[[678.05,750.82,18],[752.43,762.1,2]]], // 1S
  [[[654.96,732.49,19]],[[737.71,787.19,12],[789.67,798.74,2]]], // 2N
  [[[676.73,686.62,2],[688.27,733.09,9]],[[738.31,818.46,17],[820.29,834.6,3]]], // 2S
  [[[709.66,719.56,2],[721.76,775.92,11]],[[781.14,830.9,10]],[[836.13,880.94,9],[882.59,892.76,2]]], // 3N
  [[[731.38,741.28,2],[742.93,775.92,8]],[[781.14,830.9,10]],[[836.13,917.7,20],[919.59,929.07,2]]], // 3S
  [[[761.35,771.25,2],[772.89,847.4,18]],[[852.62,939.5,21],[941.42,951.32,2]]], // 4N
  [[[786.09,795.99,2],[797.64,847.67,10]],[[852.62,947.47,19],[949.12,959.29,2]]], // 4S
  [[[813.03,822.93,2],[824.58,879.56,11]],[[884.51,954.34,14],[955.99,966.16,2]]], // 5N
  [[[830.63,840.52,2],[842.17,879.29,9]],[[884.79,963.41,19],[965.06,974.96,2]]], // 5S
  [[[863.89,873.79,2],[877.09,926.85,12]],[[932.07,981.83,12],[983.48,993.38,2]],[[1001.63,1011.52,2],[1013.17,1062.93,10]]], // 6N
  [[[865.54,875.44,2],[877.09,926.85,10]],[[932.07,981.83,10],[983.48,993.38,2]],[[1001.35,1011.25,2],[1013.17,1062.93,10]],[[1071.18,1083.55,3]]], // 6S
  [[[865.54,875.44,2],[877.09,926.85,10]],[[932.07,981.83,10],[983.48,993.65,2]],[[1001.63,1011.52,2],[1013.17,1062.93,10]],[[1068.16,1087.95,4],[1089.6,1099.5,2]]], // 7N
  [[[865.54,875.44,2],[877.36,926.85,12]],[[932.35,981.83,12],[983.76,993.65,2]],[[1001.63,1011.52,2],[1013.17,1063.21,10]],[[1068.43,1097.85,6],[1099.5,1109.39,2]]], // 7S
  [[[865.54,875.71,2],[877.64,927.12,12]],[[932.35,982.11,12],[983.76,993.93,2]],[[1001.63,1011.52,2],[1013.45,1063.21,12]],[[1068.16,1108.3,8],[1111.59,1121.77,2]]], // 8N
  [[[865.82,875.71,2],[877.36,927.12,10]],[[932.35,982.11,10],[983.76,993.93,2]],[[1001.9,1011.52,2],[1013.45,1063.21,10]],[[1068.43,1108.3,8],[1109.94,1120.12,2]]], // 8S
  [[[865.82,875.99,2],[877.36,927.67,10]],[[932.62,982.38,10],[983.76,993.65,2]],[[1001.9,1011.8,2],[1013.45,1063.48,10]],[[1068.43,1103.35,7],[1105.27,1115.17,2]]], // 9N
  [[[866.09,875.99,2],[877.64,927.4,12]],[[932.62,982.11,12],[983.76,993.93,2]],[[1002.18,1011.8,2],[1013.72,1063.48,12]],[[1068.71,1098.4,6],[1100.32,1110.22,2]]], // 9S
  [[[866.09,875.99,2],[877.91,927.4,12]],[[932.9,982.38,12],[984.03,994.2,2]],[[1002.18,1012.07,2],[1013.72,1063.48,12]],[[1068.71,1088.5,4],[1092.35,1102.25,2]]], // 10N
  [[[866.37,876.26,2],[877.64,927.67,10]],[[932.9,982.66,10],[984.31,994.2,2]],[[1002.18,1012.07,2],[1014.0,1063.48,10]],[[1068.71,1083.55,3],[1087.4,1097.3,2]]], // 10S
  [[[877.91,927.95,10]],[[932.9,987.88,11],[990.63,995.85,1]],[[1000.8,1006.03,1],[1009.05,1063.76,11]],[[1068.98,1083.83,3],[1086.03,1095.92,1]]], // 11N
  [[[878.19,927.67,12]],[[932.9,986.78,13],[990.9,996.13,1]],[[1001.08,1006.03,1],[1010.15,1063.48,13]],[[1068.98,1085.2,4],[1086.58,1096.47,1]]], // 11S
  [[[868.29,875.99,1],[878.46,927.95,12]],[[933.17,986.78,13],[990.9,995.85,1]],[[1001.08,1006.03,1],[1010.15,1064.03,13]],[[1068.98,1085.48,4],[1088.78,1098.67,1]]], // 12N
  [[[868.29,875.99,1],[878.19,927.95,10]],[[933.17,987.88,11],[991.18,996.13,1]],[[1001.08,1006.03,1],[1009.05,1064.03,11]],[[1069.26,1089.05,4],[1091.8,1101.7,1]]], // 12S
  [[[868.29,875.99,1],[878.19,927.95,10]],[[933.17,988.16,11],[991.18,996.13,1]],[[1001.08,1006.3,1],[1009.32,1064.31,11]],[[1069.53,1109.39,8],[1111.87,1121.77,1]]], // 13N
  [[[868.29,876.26,1],[878.74,928.5,12]],[[934.55,988.43,13],[991.45,996.4,1]],[[1001.35,1006.3,1],[1009.32,1054.96,11]],[[1069.53,1115.17,11],[1118.19,1128.09,1]]], // 13S
];

// The seventh street curves north to meet 福宁路. For the last group
// use the actual boundary of that road with its 2.1 m raised pavement.
// Intersect a street-normal approach with the edge of each buffered segment.
const turn=[[983.8,-372.8],[999.8,-379.2]];
const avenue=[[994.6,-382.3],[999.8,-379.2],[1005.4,-377],[1011.3,-375.9],
  [1059.1,-375.1],[1066,-373.8],[1072.6,-371.5]];
// At the other three corners the side pavement crosses the last
// metre or two of the apron diagonally.
const eastVerge=[[789,-540.5],[803.3,-534.4],[897.5,-494.2],[954.9,-469.6]];
const westVerge=[[619.3,-533.8],[670.5,-493.4],[721.6,-453]];
// Work in signed z so the near edge is the maximum on either frontage.
function pavementEdge(line,x,r,side=-1){
  let edge=-Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],m=(d-b)/(c-a),h=Math.hypot(1,m);
    // Clamp the contact point to the span, allowing a round join.
    const u=Math.max(a,Math.min(c,x-side*r*m/h)),dx=x-u;
    if(Math.abs(dx)<=r)edge=Math.max(edge,-side*(b+(u-a)*m)+Math.sqrt(r*r-dx*dx));
  }
  return edge;
}

export const aquPoint=(s,u,v)=>[s.x+u,s.z+s.slope*u+s.side*v];
// Offset paired entrances towards a common pier, as seen on the
// narrow frontages. Leave space for a wider return on detached villas.
export function aquDoor({j,count,group,n,side,width}){
  const hand=count===1?((group+n+side)%2?1:-1):(j%2?-1:1);
  return hand*(width/2-(width>=7?1.12:.87));
}

function plan(){
  const sites=[];
  for(const [i,row] of spans.entries()){
    const n=1+Math.floor(i/2),side=i%2===0?-1:1;
    const north=axes[n-1],south=axes[n],slope=(north.slope+south.slope)/2;
    const face=side<0?north:south;
    for(const [group,runs] of row.entries()){
      for(const [west,east,count] of runs){
        const width=(east-west)/count;
        for(let j=0;j<count;j++){
          const index=sites.length,x=west+(j+.5)*width;
          const z=(north.z(x)+south.z(x))/2+side*1.6;
          const road=face.i===174&&x>999.8?48:face.i;
          // kerb reaches asphalt. apron stops at the outer sidewalk edge.
          let kerb=u=>side*(face.z(x+u)-z-slope*u)-face.offset,apron=kerb;
          if(road===48){
            kerb=u=>z+slope*u-pavementEdge(avenue,x+u,4.25);
            apron=u=>z+slope*u-pavementEdge(avenue,x+u,6.35);
          }else if(road===174&&side<0&&group===1){
            apron=kerb=u=>z+slope*u-Math.max(
              x+u<983.8?face.z(x+u)+face.offset:-Infinity,pavementEdge(turn,x+u,2.75));
          }
          if(side<0&&((n===2&&group===1)||(n===3&&group===2)))
            apron=u=>Math.min(kerb(u),z+slope*u-pavementEdge(eastVerge,x+u,6.35));
          if(n===2&&side>0&&group===0)
            apron=u=>Math.min(kerb(u),-z-slope*u-pavementEdge(westVerge,x+u,6.35,1));
          const s={district:'A',n,group,count,j,side,width,slope,x,z,index,depth:11.4,floors:3,
            first:j===0,last:j===count-1,road,kerb,apron,seed:51821+index*181};
          const h=width/2;
          s.p=[[-h,0],[h,0],[h,s.depth],[-h,s.depth]].map(([u,v])=>aquPoint(s,u,v));
          sites.push(s);
        }
      }
    }
  }
  return sites;
}
export const aquSites=plan();

export function fitAqu(sites,ground){
  const fitted=sites.map(s=>{
    const levels=[];
    for(let i=0;i<=6;i++)for(const v of [0,5.7,s.depth])
      levels.push(ground(...aquPoint(s,s.width*(i/6-.5),v)));
    return {...s,base:Math.max(...levels)+.16,foundation:Math.min(...levels)-.3};
  });
  for(const [i,s] of fitted.entries()){
    s.westBase=s.first?null:fitted[i-1].base;
    s.eastBase=s.last?null:fitted[i+1].base;
  }
  return fitted;
}

const signature=nums=>nums.reduce((s,n)=>Math.imul(s,31)+n|0,0);
export function aquModel(data,ground){
  if(data.aqu||data.zones?.[10]?.[0]!=='祈福新邨A区')return data;
  const prior=data.buildings.slice(2899,3522);
  if(prior.length!==623||!prior.every(([k,h,use,name,p])=>
    k===0&&(h===3||h===4)&&use===1&&!name&&(p.length===16||p.length===8))||
    signature(prior.flatMap(b=>b[4]))!==13539508||
    signature(data.yards?.slice(948,1533).flat()??[])!==-2093240607||
    aquRoads.some(i=>data.roads?.[i]?.[1]!==5.5)||
    signature(aquRoads.flatMap(i=>data.roads[i][5]))!==200289715||
    [48,689,698].some(i=>data.roads[i]?.[1]!==8.5||data.roads[i][2]!==1)||
    signature([48,689,698].flatMap(i=>data.roads[i][5]))!==-1062811818)return data;
  const sites=fitAqu(aquSites,ground),removed=new Set(prior);
  const buildings=sceneBuildings(data).filter(b=>!removed.has(b));
  for(const s of sites)buildings.push([0,s.floors,1,'',s.p.flat().map(v=>10*v),2]);
  return {...data,aqu:{sites,removed,buildings}};
}
