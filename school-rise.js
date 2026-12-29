import {sampleTrack} from './camera-track.js';

// Graduation, BV1w4411K7jb at 01:26. Align the two crests, the last
// row of windows, the front parapet and the distant tower line in turn.
// Seconds from the cut, height above the first eye (m), upward tilt (°).
// This is a visual fit. Camera and drone telemetry were not available.
const climb=[
  [0,0,0],[.5,2.08,.12],[1,4.21,.25],[1.5,6.36,.4],
  [2,7.39,.91],[2.5,8.62,1.84],[3,13.29,4.16],
  [3.5,15.04,4.56],[4,19.82,4.85],[4.5,21.92,4.77],
  [5,22.44,4.45],[5.5,22.76,4.18],[6,22.92,4.07]
];
export const riseDuration=climb.at(-1)[0];
export function schoolRise(seconds){
  const value=sampleTrack(climb,seconds);
  return {height:value(1),tilt:value(2)*Math.PI/180};
}

// 02:00–02:05. Three signs and a bus pass behind the group. Slow the
// turn and hold each elevation briefly. Skip the rapid repeat spins.
export const turnDuration=16;
const turn=[[0,0],[.4,0],[3.8,90],[4.2,90],[7.8,180],[8.2,180],
  [11.8,270],[12.2,270],[15.8,360],[16,360]];
export const plazaTurn=seconds=>sampleTrack(turn,seconds)(1)*Math.PI/180;
