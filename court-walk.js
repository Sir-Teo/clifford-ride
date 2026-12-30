import {pavementProfile} from './pavement-profile.js';

// The Qingyi booth uses its own curved entryLane. The opposite end of
// 479 meets the roundabout on that same curve, not the vehicle line.
export const courtTurns=[
  // The north walk on 湖景一街 links the two long approaches at the south end.
  [622,24.23,647,5.01,1,1,-1],[647,233.93,17,5.53,1,1],
  [68,216.683,573,211.307,-1,-1],[68,2.41,573,211.287,-1,1],
  [68,111.982,77,1.91,1,-1],[68,107.152,77,1.935,1,1],
  [68,57.672,78,1.905,1,-1],[68,53.627,78,2.07,1,1],
  // The northern loop is wound in the opposite direction.
  [90,2.23,77,223.181,-1,-1,-1],[90,117.595,77,223.151,-1,1,-1],
  [90,57.66,92,2.24,1,-1,-1],[90,62.18,92,2.28,1,1,-1],
  [67,145.98,92,45.61,-1,-1,-1],[67,141.24,92,45.59,-1,1,-1],
  [7,322.83,78,116.295,-1,-1],[7,333.39,78,115.165,-1,1],
  [447,.56,617,35.9,-1,-1],[447,4.46,617,37.3,-1,1],
  [447,88.81,618,3.1,1,-1],[447,85.02,618,1.8,1,1],
  [447,37.91,619,1.6,1,1],[447,47.09,21,107.33,-1,-1],
  [574,103.293,479,49.252,-1,-1],[574,2.04,479,49.257,-1,1],
  [574,54.97,573,2.3,1,-1],[574,50.32,573,2.35,1,1],
  [6,396.66,479,4.805,1,-1,-1],[6,402.425,479,4.85,1,1,-1],
  [85,324.98,617,2.57,1,-1],[85,320.8,617,2.54,1,1],
  [85,330.79,618,36.56,-1,-1],[85,335.09,618,36.62,-1,1]
];

// Roads 586–599. Stations on 祈福大道, west end of the walk,
// 绿怡东路, east end of the walk, and the unobstructed side.
// 十七街 stops short of the avenue, so turn back at the west end.
export const luyiRows=[
  [57.52,6.96,107.26,224.645,-1],
  [87.02,6.44,135.98,225.136,1],
  [24.39,6.87,74.12,224.401,-1],
  [157.84,7.05,206.84,224.702,-1],
  [189.3,7.04,238.51,225.607,-1],
  [124.92,6.8,173.78,224.757,-1],
  [224.3,7.04,273.34,224.873,-1],
  [257.42,7.19,305.86,225.557,-1],
  [288.19,7.2,338.59,224.718,-1],
  [351.05,6.97,401.34,223.297,-1],
  [412.81,6.95,462.99,223.618,-1],
  [469.93,6.63,519.32,224.396,1],
  [537.23,7.05,586.44,224.755,-1],
  [0,5,647.47,180.252,-1]
];
// Index both neighbourhoods by survey road for placement and walking.
export const sharedRows=[];
luyiRows.forEach(([a,b,c,d,side],k)=>{
  sharedRows[586+k]={start:b,end:d,side};
  if(a)courtTurns.push([8,a,586+k,b,1,side]);
  courtTurns.push([580,c,586+k,d,-1,side,-1]);
});

// 湖景居. Each row lists the avenue and street stations at the west
// turn, then the 湖景路 and street stations at the east turn.
// Road 658 runs westward. Its north edge is the positive one.
export const lakeRows={
  16:[544.17,4.98,564.13,234.593],
  650:[508.77,4.98,529.42,234.49],
  654:[672.24,4.87,693.71,234.79],
  655:[640.09,4.99,661.31,234.79],
  656:[607.68,4.99,628.91,234.69],
  657:[575.19,4.99,596.41,234.69],
  658:[38.29,234.01,59.51,5.01],
  659:[71.79,4.99,93,234],
  660:[105.28,4.99,126.51,234.09],
  661:[138.69,4.99,159.91,234.19],
  662:[172.19,4.99,193.41,234.19],
  663:[205.69,4.99,226.91,234.19],
  664:[239.08,4.99,260.31,234.19],
  665:[272.59,4.99,293.81,234.29],
  666:[306.09,4.99,327.3,234.3],
  667:[339.49,5,360.81,234.4],
  668:[372.98,4.99,394.21,234.39],
  669:[406.49,4.99,427.71,234.49],
  670:[439.99,4.99,461.21,234.49],
  671:[473.39,4.99,494.61,234.49]
};
for(const [key,[a,b,c,d]] of Object.entries(lakeRows)){
  const i=+key,dir=b<d?1:-1;
  sharedRows[i]={start:Math.min(b,d),end:Math.max(b,d),side:-dir};
  courtTurns.push([17,a,i,b,dir,-dir],[622,c,i,d,-dir,-dir,-1]);
}

const narrow={offset:2,turn:.025,mix:1};
const eastEnd=pavementProfile([[213,2.15],[216,2],[219,2],[222,2.15]],.025);
const edge={offset:2.6,turn:.025,mix:1},inset={...edge,offset:2.15};
const shelter=pavementProfile([[35,2.6],[40,2.15]],.025);
export function courtWalk(i,d,side){
  if(i===92)return side>0?shelter(d):edge;
  if(i>=586&&i<=599){
    if(i===595||i===596)return eastEnd(d);
    return i>=598?narrow:inset;
  }
  if(i===68)return inset;
  if(i===77||i===90||sharedRows[i])return edge;
  if(i===617||i===618||i===21)return inset;
  if(i===447||i===574||i===573||i===619)return edge;
}
