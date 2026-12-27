// Handheld turn at the east end of 十八街. Seconds, bearing from west
// toward north, downward tilt (radians). Fit to the arrow, gate lamps,
// inspection covers, then the two road signs above the spare wheel.
const keys=[
  [0,-.757,-.103],[.87,-.663,-.086],[1.74,-.574,-.053],
  [2,-.536,-.039],[2.61,-.468,-.007],[3.49,-.296,.022],
  [3.75,-.257,.026],[4.35,-.146,.028],[4.99,.009,.031],
  [5.37,.105,.036],[6.24,.446,.079],[6.48,.536,.09],
  [7.11,.746,.098],[7.76,.878,.109],[8.0,.924,.11],
  [8.62,.988,.111],[8.73,.991,.111]
];
export const panDuration=keys.at(-1)[0];

// Match the changing pace without stopping at each measurement. The
// harmonic mean of neighbouring rates keeps the turn monotone and
// levels the lens at a change in pitch direction.
function tangent(i,k){
  const a=keys[i-1],b=keys[i],c=keys[i+1];
  if(!a||!c)return 0;
  const u=(b[k]-a[k])/(b[0]-a[0]),v=(c[k]-b[k])/(c[0]-b[0]);
  return u*v>0?2*u*v/(u+v):0;
}
export function streetPan(seconds){
  const t=Math.max(0,Math.min(panDuration,seconds));
  const i=keys.findIndex((key,index)=>index>0&&key[0]>=t);
  const a=keys[i-1],b=keys[i],span=b[0]-a[0],u=(t-a[0])/span;
  function interpolate(k){
    return a[k]+(b[k]-a[k])*u*u*(3-2*u)+
      span*u*(1-u)*((1-u)*tangent(i-1,k)-u*tangent(i,k));
  }
  return {yaw:Math.PI/2-interpolate(1),p:interpolate(2)};
}

// A short approach during the opening turn fits the apparent size
// of the sign and the parked saloon. Settle at the existing stationary
// eye before the two inspection covers come into view together.
export function panOffset(seconds){
  const u=Math.min(1,Math.max(0,seconds/3.49));
  const t=1-u*u*(3-2*u);
  return {dx:t*.98,dz:-t*.53};
}
