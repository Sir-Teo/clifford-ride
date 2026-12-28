// Most streets allow either the entire reverse direction or none of it.
// At a change of direction the fork itself belongs to both approaches.
// From the fork, taking the preceding segment backwards is prohibited.
export function canReverse(road,d){
  return !road.one&&(road.inboundEnd==null||d>road.inboundEnd);
}
