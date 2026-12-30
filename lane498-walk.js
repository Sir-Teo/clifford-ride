// The private 4.6 m lane between 绿怡南路 and 湖景一街 has no modelled
// pavement. Follow both bends in the road, 15 cm inside the edge.
const edge={offset:2.15,turn:.025,mix:1};
export function lane498Walk(d,side){
  return edge;
}

// Diagonal parking occupies the opposite edge, including the noses
// projecting past the kerb. Both directions share the open side.
export const rowSide=i=>i===486||i===493?1:i===495?-1:0;
const usual={...edge,offset:2.6},narrow={...edge,offset:2.35},third={...edge,offset:2.3};
export function rowWalk(i){
  return i===492||i===494?edge:i===489?narrow:i===490?third:usual;
}

// Lane 498 station followed by the distance along each residential row.
// Values on the two bends account for the shifted centreline vertices.
export const rowTurns=[];
for(const [i,north,a,south,b] of [
  [482,92.01,2.15,97.21,2.15],
  [483,135.71,2.15,140.91,2.15],
  [484,179.51,2.15,184.71,2.15],
  [485,223.21,2.15,228.41,2.15],
  [486,266.91,2.15,272.11,2.15],
  [487,309.92,2.14,315.12,2.16],
  [488,475.12,2.15,480.31,2.15],
  [489,516.06,2.16,520.33,1.85],
  [490,557.03,2.13,561.58,2.19],
  [491,597.38,2.15,602.58,2.15],
  [492,638.53,2.16,642.23,1.78],
  [493,679.04,2.13,684.18,2.19],
  [494,720.13,2.15,724.43,2.14],
  [495,349.61,2.15,354.82,2.16],
  [496,389.52,2.14,394.71,2.15],
  [497,433.33,2.13,438.54,2.18],
]){
  if(rowSide(i)<=0)rowTurns.push([north,i,a,1,-1]);
  if(rowSide(i)>=0)rowTurns.push([south,i,b,1,1]);
}

// Only three of the longer rows reach the southbound carriageway.
export const avenueTurns=[
  [178.44,485,298.83,-1,-1],[183.49,485,298.78,-1,1],
  [511.61,490,296.93,-1,-1],[516.21,490,296.91,-1,1],
  [674.37,494,296.51,-1,-1],[678.67,494,296.51,-1,1]
];

// 康怡径 wraps around the garden from south to north. Both ends
// meet the west side of 青怡路. The three short rows reach its outside.
export const ovalTurns=[
  [162.13,495,83.12,-1,-1],
  [121.06,496,69.80,-1,-1],[116.20,496,69.54,-1,1],
  [76.41,497,79.49,-1,-1],[70.68,497,82.58,-1,1]
];
export const qingyiTurns=[
  [245.09,253,2.13,1,-1],[249.69,253,2.47,1,1],
  [410.43,253,229.98,-1,-1],[405.82,253,229.56,-1,1]
];
