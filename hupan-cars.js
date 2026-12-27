import {laneX} from './hupan-site.js';

// A street scene, not a register of vehicles. Keep the road and each
// pedestrian landing clear. The shallower western aprons take the smaller
// cars, with more room to turn on the wide plots opposite.
const pearl=[.94,.93,.90],slate=[.128,.162,.21],ink=[.018,.02,.024],
  blue=[.023,.087,.21],silver=[.47,.51,.54],wine=[.23,.027,.036];
// Site index, packed model, paint, distance to road axis, yaw in degrees.
const west=[
  [1,4,pearl,4.31,179],[3,2,slate,4.33,-1],[4,7,blue,4.38,178],
  [7,4,silver,4.29,3],[9,2,ink,4.35,180],[13,0,pearl,4.33,1],
  [17,4,wine,4.28,182],[23,2,pearl,4.35,2],[28,4,ink,4.36,177],
  [35,7,silver,4.29,0],[41,4,blue,4.43,0],
  [10,4,silver,4.3,-1],[16,2,slate,4.28,180],[21,4,blue,4.32,2],
  [27,0,ink,4.28,179],[31,4,pearl,4.31,-1],[32,4,slate,4.32,2],
  [38,2,pearl,4.32,180],[39,4,ink,4.29,2],[42,4,slate,4.35,178],
  [45,2,silver,4.31,1]
];
const east=[
  [0,1,ink,4.91,4],[1,3,pearl,4.76,179],[3,5,silver,4.88,7],
  [5,0,ink,4.69,184],[6,1,blue,4.79,12],[8,5,pearl,4.94,170],
  [10,0,silver,4.18,0],[11,6,ink,4.15,180],[13,3,pearl,4.65,-5],
  [16,1,slate,4.78,187],[20,7,pearl,4.58,4],[22,2,ink,4.35,179],
  [30,4,pearl,4.23,178],
  [2,4,silver,4.68,2],[9,7,ink,4.62,179],[12,4,slate,4.5,-3],
  [18,4,blue,4.77,181],[21,4,slate,4.78,-2],[24,4,silver,4.01,180],
  [4,4,ink,4.67,3],[14,4,pearl,4.44,178],[15,4,slate,4.51,-2],
  [31,7,ink,4.19,180]
];

export function hupanCars(sites){
  const cars=[];
  for(const {front,index,width,z} of sites){
    const w=front>0,space=(w?west:east).find(t=>t[0]===index);
    if(!space)continue;
    const [,parkModel,c,d,angle]=space;
    const Z=z-width*(w?.178:.244);
    cars.push({x:laneX(Z)-front*d,z:Z,k:4,parkModel,c,s:angle*Math.PI/180});
  }
  return cars;
}
