// See docs/west-lanes.md. Offsets follow the clear part of each drive.
export const westRuns={22:[[5,262]],476:[[5,95]],477:[[5,95]],610:[[5,236]]};
const line=offset=>({offset,mix:1,turn:.025,kerb:true});
const wide=line(2.25),edge=line(1.86),gate=line(.92),post=line(1.51);

// Taper over four metres at each end of the occupied strip.
function inset(d,a,b,base,narrow){
  const gap=Math.max(a-d,d-b);
  if(gap>=4)return base;
  if(gap<=0)return narrow;
  return line(narrow.offset+(base.offset-narrow.offset)*gap/4);
}

export function westLane(i,d,side){
  if(i===22)return side>0?inset(d,14,18,edge,gate):edge;
  if(i===476)return side>0?inset(d,23,43,wide,post):wide;
  if(i===477)return side>0?inset(d,57,77,wide,post):wide;
  // The other edge is used by the hospital parking row.
  if(i===610)return wide;
}
