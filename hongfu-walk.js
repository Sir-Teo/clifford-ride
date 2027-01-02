import {pavementProfile} from './pavement-profile.js';
// Westbound 鸿福路. Distances from the eastern junction along road 568.
// Road 11 carries walkers on the other side of the divided road.
const profile=[
  [0,5.73],[41,5.73],[46,4.22],[58,4.22],[63,5.73],
  [106,5.73],[111,6.02],[114,6.02],[119,5.73],[157,5.73],[162,5.31],[166,5.31],
  [174,5.96],[179,5.96],[186,5.73],
  [224,5.73],[232,8.36],[293,8.36],[298,5.39],[301,5.39],[304,6.14],[308,6.14],
  [317,5.88],[320.3,5.88],[322.5,6.36],[329,7.14],[457,7.14],[471,6.93],[485,6.93],
  [491,5.21],[493,5.21],[496,5.88],[501,6.05],[510,5.83],[520,5.83],
  [531,8.73],[565,8.6],[574,8.6],
  // Past the end of the planter, then behind it to the gate.
  [580,11],[585,10.8],[589.5,8.2],[596.4,7.8],[600.5,9.7],[608.5,15]
];
export const hongfuWalk=pavementProfile(profile,.04);

// Eastbound, between the avenue and the outer tunnel pavement.
export const eastboundWalk=pavementProfile([
  [0,10.95],[11.3,7],[16,6.95],[45,5.85],[57,5.75],[67,7.3],[81,7.2],[86,5.95],[92,5.6],[98,5.75],
  [185,5.75],[190,5.34],[197,5.34],[202,5.75],[307,5.75],[311,5.34],
  [315,5.34],[320,5.75],[414,5.75],[419,5.34],[421,5.34],[426,5.75],
  [470,5.75],[474,5.34],[477,5.34],[481,5.75],[518,5.75],[522,5.34],
  [525,5.34],[530,5.75],[575,5.75],[579,4.95],[582,4.95],[587,5.75]
],.035);

// Kerbs of the 2022 pictures: in front of the bus bench, and behind the
// planter east of the 活力花园二期 gate.
const approachNorth=pavementProfile([[0,10.45],[193,10.45],[196,9.9],[200,9.9],[203,10.45],
  [259,10.45],[266,13.2],[293.1,13.4]],.035);
const approachSouth=pavementProfile([[0,10.45],[204,10.45],[226,10.85],[293.1,10.6]],.035);
export const hongfuApproach=(d,side)=>side>0?approachSouth(d):approachNorth(d);
