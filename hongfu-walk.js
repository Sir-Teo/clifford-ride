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
  [531,8.73],[624,8.73]
];
export const hongfuWalk=pavementProfile(profile,.04);
