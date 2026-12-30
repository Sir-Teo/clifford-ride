import {pavementProfile} from './pavement-profile.js';
// Distances along each carriageway. Both walks lie outside the parking median.
// Follow the 1.65 m strip west of the diagonal bays and pass the tip of
// the planted island at the 青怡六街 gate.
const west=[
  [49.75,11.15],[56,12.94],[218,13.61],[302.25,13.57],[307,12.05],[314.85,11.91],
  [316.5,10.67],[320,10.67],[331,12.18],[334.9,12.3],[335.9,12.99],
  [344.5,13],[347.8,12.59],[354,12.61],[367.8,12.82],[372,13.4],
  [376,13.35],[384,12.57],[400,12.14],[480,12.14],[500,11.86],
  [591,11.86],[598,9.15],[604,5.05]
];
// East side. The walk narrows past the green shelter below 十二街.
const east=[
  [127,6.5],[128.5,6.03],[129.75,6.03],[132,6.75],[136.5,6.75],
  [139.25,7.5],[144,7.5],[145.5,6.75],[328,6.75],[329,6.5],[331.5,6.5],
  [333,5.875],[335.25,5.875],[336,5.5],[338.5,5.5],[341,6.625],
  [454.75,6.625],[455,6.5],[457.25,6.5],[458,6.75],[496,6.75],
  [497.75,7.625],[502.25,7.625],[504,6.75]
];
const westSide=pavementProfile(west,.035),eastSide=pavementProfile(east,.035);
export function northAvenueWalk(i,d){
  return i===7?westSide(d):eastSide(d);
}
