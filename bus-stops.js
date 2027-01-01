// Shelters already standing in the game. A bus coming up the kerb lane slows,
// waits for its passengers and pulls away. Positions follow stop-people.js.
export const busStops=[
  [-978.3,703.3],[-123.2,-294.1],[-122.7,-100.4],[-124,-458.2],[-111.7,28.5],
  [-498.2,70.5],[382.2,-619.3],[821.7,-858.5]
];
export const dwell=11;
// Speed limit for a bus that has one of these stops ahead on its right.
// h is the heading with 0 towards +z, as for all traffic.
export function busStopLimit(f,dt,stops=busStops){
  const fx=Math.sin(f.h),fz=Math.cos(f.h);
  if(f.served){
    const [x,z]=f.served;
    if((f.x-x)**2+(f.z-z)**2>45**2)f.served=null;
  }
  for(const s of stops){
    if(s===f.served)continue;
    const dx=s[0]-f.x,dz=s[1]-f.z,along=dx*fx+dz*fz,side=dz*fx-dx*fz;
    if(along<-2||along>26||side<.8||side>8.5)continue;
    if(along<1.6&&f.v<.4){
      f.dwell=(f.dwell??0)+dt;
      if(f.dwell>=dwell){f.served=s;f.dwell=0;return Infinity}
      return 0;
    }
    return Math.max(.35,(along-.6)*.75);
  }
  return Infinity;
}
