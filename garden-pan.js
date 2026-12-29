import {sampleTrack} from './camera-track.js';
// 绿怡花园十八街, phone video at 29 fps. Relative rotations from tracked
// corners, anchored to the two traffic poles, lamps and inspection covers.
// Frame number, bearing from west towards north, down tilt, clockwise bank.
// Angles are in ten-thousandths of a radian. Retain the small correction
// at the end and hold the last frame until the end of the recording.
const angles=[
  [0,-9132,-1206,135],[5,-8947,-1172,148],[15,-8670,-1062,179],
  [20,-8441,-990,228],[28,-8070,-853,240],[39,-7420,-655,316],
  [57,-6373,-356,271],[66,-5638,-206,252],[69,-5351,-147,256],
  [72,-5137,-93,249],[74,-4973,-51,242],[76,-4867,-17,230],
  [79,-4647,46,198],[84,-4351,135,124],[89,-4005,235,48],
  [92,-3764,304,-2],[94,-3681,327,-24],[99,-3375,391,-65],
  [106,-2891,451,-115],[111,-2581,492,-192],[122,-1898,585,-126],
  [127,-1597,574,-53],[130,-1314,490,25],[133,-988,468,63],
  [144,42,408,101],[149,461,434,8],[151,630,504,-12],
  [154,882,564,-41],[157,1265,611,-117],[159,1451,631,-149],
  [161,1754,665,-173],[163,2155,708,-179],[169,3022,767,-170],
  [182,4508,910,112],[186,5046,980,151],[189,5482,1030,82],
  [192,6062,1093,52],[196,6631,1151,-14],[200,7144,1206,-36],
  [204,7446,1253,-6],[207,7765,1293,-23],[211,8057,1282,-41],
  [215,8483,1214,-69],[217,8714,1116,-82],[219,8888,1084,-79],
  [221,8996,1070,-58],[226,9104,1049,28],[233,9293,1050,-48],
  [235,9402,1050,-74],[244,9832,1078,-142],[248,10023,1092,-91],
  [249,10053,1089,-48],[252,9921,1084,111]
];
// Estimated translation from the street viewpoint in millimetres.
// The operator steps towards the gate, leans back, then turns to the SUV.
const path=[
  [0,106,-41,-648],[48,-263,14,-179],[86,-239,54,-16],
  [109,-252,66,-33],[145,-148,78,-239],[181,118,19,-481],
  [208,18,-63,-459],[242,-180,-30,-397],[252,-198,-19,-328]
];
export const panDuration=8.73;
export const panFov=69.92;

export function streetPan(seconds){
  const angle=sampleTrack(angles,seconds*29);
  return {yaw:Math.PI/2-angle(1)/10000,p:angle(2)/10000,roll:angle(3)/10000};
}
export function panOffset(seconds){
  const coord=sampleTrack(path,seconds*29);
  return {dx:coord(1)/1000,dy:coord(2)/1000,dz:coord(3)/1000};
}
