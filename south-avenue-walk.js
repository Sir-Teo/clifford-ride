// 祈福大道 below the circle. Offsets are measured toward the outer
// shoulder of each one-way carriageway. The median holds angled bays.
const edge={offset:5,mix:1,turn:.06};
export function southAvenueWalk(i,d){
  if(i===17)return edge;
  // The road bends toward the straight row at X -159.4 and then away.
  // Keep the walking line close to X -156.4 through the narrow part.
  const delta=d-181;
  const offset=3.70+Math.abs(delta)*(delta<0?.0309:.00357);
  return offset>=5?edge:{offset,mix:1,turn:.045};
}
