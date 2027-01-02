import {avenueCorners} from './hujing-walk.js';
import {fuyiCorners} from './fuyi-corners.js';
import {cuiyiBypass} from './cuiyi-bypass.js';
import {lakeLane,lakeRuns} from './lake-lanes.js';
import {westLane,westRuns} from './west-lanes.js';
import {terraceTurns,terraceRuns} from './fuhua-turns.js';
import {pavementProfile} from './pavement-profile.js';

// The Qingyi booth uses its own curved entryLane. The opposite end of
// 479 meets the roundabout on that same curve, not the vehicle line.
export const courtTurns=[
  // Both corners of the kindergarten lane on the north side of 耀福街.
  [567,493.486,268,121.884,-1,-1],[567,503.489,268,121.671,-1,1],
  ...fuyiCorners,
  // Both Watermark walks meet the outside of the fountain ring.
  [455,26.827,454,43.104,-1,1],[455,10.79,456,2.202,1,1],
  [6,14.725,456,37.441,-1,1],
  // The north walk on 湖景一街 links the two long approaches at the south end.
  [622,24.23,647,5.01,1,1,-1],...avenueCorners,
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

// E区. Four vehicle lines run straight across 学院路. Walkers on
// the two halves meet separate kerbs, including the flare at 二十路.
courtTurns.push(
  [681,123.25,675,2.6,1,1],[681,2.15,676,2.601,1,-1],
  [681,81.45,679,253.4,-1,-1],[681,85.75,679,253.401,-1,1],
  [681,43.95,680,2.601,1,-1],[681,39.65,680,2.599,1,1],
  [682,2.15,651,94.501,-1,1],[682,47.86,675,253.405,-1,-1],
  [682,52.15,675,253.4,-1,1],[682,173.151,676,253.401,-1,-1],
  [682,93.951,679,2.601,1,-1],[682,89.651,679,2.599,1,1],
  [682,131.451,680,253.399,-1,-1],[682,135.751,680,253.402,-1,1],
  [192,901.932,651,6.031,1,-1],[192,897.632,651,6.049,1,1],
  [192,851.752,675,152.961,-1,-1,-1],[192,847.452,675,152.961,-1,1,-1],
  [192,851.752,675,165.042,1,-1],[192,847.452,675,165.04,1,1],
  [192,726.452,676,152.961,-1,-1,-1],[192,722.152,676,150.949,-1,1,-1],
  [192,726.452,676,165.041,1,-1],[192,722.152,676,165.04,1,1],
  [192,884.902,677,6.041,1,-1,-1],[192,890.112,677,6.046,1,1,-1],
  [192,918.062,678,6.035,1,-1,-1],[192,922.332,678,6.034,1,1,-1],
  [192,805.652,679,90.961,-1,-1],[192,809.952,679,90.959,-1,1],
  [192,805.652,679,103.04,1,-1,-1],[192,809.952,679,103.04,1,1,-1],
  [192,768.252,680,152.961,-1,-1,-1],[192,763.952,680,152.959,-1,1,-1],
  [192,768.252,680,165.039,1,-1],[192,763.952,680,165.042,1,1],
  [677,91.048,674,2.598,1,-1],[677,86.748,674,2.602,1,1],
  [678,90.952,674,30.548,-1,-1,-1],[678,86.652,674,30.552,-1,1,-1],
  [673,32.656,678,308.396,-1,-1,-1],[673,28.347,678,308.399,-1,1,-1]
);

// Open intervals for new walkers, in street metres. The two arms
// of 二十五路 are staggered. 二十六路 crosses 福荫路 at station 178.
export const cuihuRuns={
  651:[[6.1,94.4]],673:[[3,60]],674:[[2.7,30.5]],
  675:[[2.7,152.9],[165.1,253.3]],676:[[2.7,150.9],[165.1,253.3]],
  677:[[6.1,172]],678:[[6.1,172],[184,308.3]],
  679:[[2.7,90.9],[103.1,253.3]],680:[[2.7,152.9],[165.1,253.3]],
  681:[[2.15,123.25]],682:[[2.15,173.151]]
};
courtTurns.push(...terraceTurns);
// Only the stretches inside the estate are open to local pedestrians.
// The narrow footpaths leave and re-enter it between their two runs.
export const fixedSide={454:1,456:1,610:1,624:-1,538:-1};
export const fittedLanes={...westRuns,...lakeRuns};
export const streetRuns={
  // The ring beside the lake has no walk north of the toilets until the
  // planting of the bend, where people use the walk in the park.
  620:[[5,188.5],[268,620]],
  268:[[5,121.6]],
  454:[[5,43.104]],456:[[2.202,37.441]],...fittedLanes,
  242:[[6,12.5]],280:[[11.5,33]],286:[[5,66.8]],320:[[5,48.2]],321:[[25.8,54.5]],
  449:[[12,26.5]],450:[[5,33]],536:[[11.3,30.5]],725:[[12.8,30]],
  801:[[2,13.5],[36,62]],803:[[2,11.8],[27,47]],
  ...cuihuRuns,...terraceRuns
};
const hospital={offset:2.5,turn:.025,mix:1,kerb:true};
const verge={...hospital,offset:5.05},trail={...hospital,offset:.4};
const narrow={offset:2,turn:.025,mix:1};
const eastEnd=pavementProfile([[213,2.15],[216,2],[219,2],[222,2.15]],.025);
const edge={offset:2.6,turn:.025,mix:1},inset={...edge,offset:2.15};
const shelter=pavementProfile([[35,2.6],[40,2.15]],.025);
export function courtWalk(i,d,side){
  if(i===280||i===286||i===320||i===321)return hospital;
  if(i===576)return cuiyiBypass(d,side);
  if(fittedLanes[i])return westLane(i,d,side)||lakeLane(i,d,side);
  if(i===454||i===456||i===242||i===449||i===450||i===536||i===725)return verge;
  if(i===801||i===803)return trail;
  if(i===92)return side>0?shelter(d):edge;
  if(i>=586&&i<=599){
    if(i===595||i===596)return eastEnd(d);
    return i>=598?narrow:inset;
  }
  if(i===651||i>=673&&i<=682)return i===673||i===677||i>=681?edge:inset;
  if(i===68)return inset;
  if(i===77||i===90||sharedRows[i])return edge;
  if(i===617||i===618||i===21)return inset;
  if(i===447||i===574||i===573||i===619)return edge;
}
