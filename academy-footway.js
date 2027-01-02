// 学院路, measured south from 鸿福路. Keep pedestrians on the pavement
// between parallel parking and the gate hedges. Negative side is school.
const lane=offset=>({offset,mix:1,turn:.035});
const verge=lane(6.04),outer=lane(6.81),north=lane(6.54),crossing=lane(8.13);
function widen(d,a,b,line){
  const gap=Math.max(a-d,d-b);
  if(gap<=0)return line;
  return gap<4?lane(line.offset+(verge.offset-line.offset)*gap/4):verge;
}
export function academyWalk(d,side){
  if(side<0){
    if(d<81)return widen(d,12,77,north);
    // Bays run straight off the lane beside the garage.
    if(d<193)return widen(d,85,187,lane(4.95));
    if(d<310)return widen(d,271,289,outer);
    if(d<620)return widen(d,397,403,outer);
    if(d<664)return widen(d,653,659,outer);
    return widen(d,674,722,crossing);
  }
  // No side walk on the villa side: people keep to the edge of the lane,
  // just clear of the parked cars.
  if(d<722)return widen(d,20,716,lane(4.95));
  if(d<185)return widen(d,46,178,outer);
  if(d<270)return widen(d,238,242,outer);
  if(d<321)return widen(d,302,306,outer);
  if(d<710)return verge;
  const lamp=Math.round((d-48)/64)*64+48;
  return widen(d,lamp-1,lamp+1,outer);
}
