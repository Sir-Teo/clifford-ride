// Match the back of the parallel bays on 48. Return to the narrower
// pavement at the side street, away from the corner poles.
const lane=(offset,turn=.035)=>({offset,turn,mix:1});
const throat=lane(5.18),east=lane(6.9),west=lane(7.8),normal=lane(5.6,.12);
export function gardenWalk(z,side){
  if(z< -16)return;
  if(z< -8&&side<0)return throat;
  if(side<0){
    if(z<2)return normal;
    if(z<5)return lane(5.6+(z-2)*1.3/3);
    if(z<27)return east;
    if(z<30)return lane(6.9-(z-27)*1.3/3);
    if(z<40)return normal;
    if(z<43)return lane(5.6+(z-40)*1.3/3);
    if(z<76)return east;
    if(z<79)return lane(6.9-(z-76)*1.3/3);
    return normal;
  }
  if(z<40)return normal;
  if(z<43)return lane(5.6+(z-40)*2.2/3);
  if(z<68)return west;
  if(z<71)return lane(7.8-(z-68)*2.2/3);
  return normal;
}
